// scripts/sync-es.js

const path = require('path');
// Chỉ định đường dẫn rõ ràng đến file .env ở thư mục gốc của dự án
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

const { Client } = require('@elastic/elasticsearch');
const { sequelize } = require('../src/config/database');
const db = require('../src/models');
// Import service AI tập trung
const { createEmbedding, expandMovieData, modelInfo } = require('../src/services/aiService');

// --- KHỞI TẠO CÁC BIẾN VÀ MODEL ---
const Movie = db.Movie; 

if (!Movie) {
  console.error('❌ Không thể tìm thấy model "Movie". Vui lòng kiểm tra lại file /src/models/index.js.');
  process.exit(1);
}

const esClient = new Client({ node: 'http://localhost:9200' });
const indexName = 'movies_cinechao';

// --- CÁC HÀM HELPER ---

/**
 * Hàm sleep để tạo độ trễ giữa các lần gọi API.
 * @param {number} ms - Thời gian chờ (mili giây).
 */
const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

/**
 * Lấy tên của hãng sản xuất từ company_id bằng câu lệnh SQL thuần túy.
 * @param {number} companyId - ID của hãng sản xuất.
 * @returns {Promise<string>} - Tên của hãng.
 */
async function getCompanyName(companyId) {
  if (!companyId) return 'Không rõ';
  try {
    const result = await sequelize.query(
      'SELECT COMPANY_NAME FROM PRODUCTION_COMPANY WHERE COMPANY_ID = :companyId',
      {
        replacements: { companyId },
        type: sequelize.QueryTypes.SELECT,
        plain: true
      }
    );
    return result ? result.COMPANY_NAME : 'Không rõ';
  } catch (error) {
    console.error(`   - Lỗi khi lấy tên công ty cho ID ${companyId}:`, error.message);
    return 'Không rõ';
  }
}

/**
 * Lấy danh sách tên các thể loại từ movie_id bằng câu lệnh SQL thuần túy.
 * @param {string} movieId - ID của bộ phim.
 * @returns {Promise<string>} - Một chuỗi các thể loại, nối với nhau bằng dấu phẩy.
 */
async function getGenresForMovie(movieId) {
  if (!movieId) return 'Chưa phân loại';
  try {
    const results = await sequelize.query(
      `SELECT G.GENRES_NAME 
       FROM GENRES AS G
       INNER JOIN MOVIE_GENRES AS MG ON G.GENRES_ID = MG.genres_id
       WHERE MG.movie_id = :movieId`,
      {
        replacements: { movieId },
        type: sequelize.QueryTypes.SELECT
      }
    );
    return results.length > 0 ? results.map(r => r.GENRES_NAME).join(', ') : 'Chưa phân loại';
  } catch (error) {
    console.error(`   - Lỗi khi lấy thể loại cho phim ID ${movieId}:`, error.message);
    return 'Chưa phân loại';
  }
}

/**
 * Hàm kiểm tra và thiết lập index trong Elasticsearch.
 * Sẽ xóa index cũ nếu tồn tại để đảm bảo mapping được cập nhật.
 */
async function setupIndex() {
  console.log(`🔎 Đang kiểm tra sự tồn tại của index "${indexName}"...`);
  const indexExists = await esClient.indices.exists({ index: indexName });

  if (indexExists) {
    console.log(`   👍 Index "${indexName}" đã tồn tại. Đang xóa để áp dụng mapping mới nhất...`);
    await esClient.indices.delete({ index: indexName });
  }

  console.log(`   ⚠️ Đang tạo index mới "${indexName}" với mapping đã được làm giàu...`);
  try {
    await esClient.indices.create({
      index: indexName,
      mappings: {
        properties: {
          movie_name_english: { "type": "text", "analyzer": "english" },
          director: { "type": "text" },
          actor: { "type": "text" },
          content: { "type": "text", "analyzer": "english" },
          poster_url: { "type": "keyword", "index": false },
          duration: { "type": "integer" },
          genres: { "type": "keyword" },
          production_company: { "type": "keyword" },
          // Các trường mới được làm giàu bởi LLM
          keywords: { "type": "keyword" },
          themes: { "type": "text", "analyzer": "english" },
          generated_review: { "type": "text", "analyzer": "english" },
          movie_vector: {
            "type": "dense_vector",
            "dims": modelInfo.dims,
            "index": true,
            "similarity": "cosine"
          }
        }
      }
    });
    console.log(`   ✅ Tạo thành công index "${indexName}".`);
  } catch (error) {
    console.error(`   ❌ Lỗi khi tạo index:`, error);
    throw error;
  }
}

// --- HÀM ĐỒNG BỘ HÓA CHÍNH ---

async function syncMoviesToES() {
  console.log(`--- BẮT ĐẦU ĐỒNG BỘ HÓA (Provider: ${modelInfo.name}) ---`);
  try {
    console.log('🔄 Đang kiểm tra kết nối...');
    await sequelize.authenticate();
    console.log('✅ Kết nối thành công tới SQL Server.');
    await esClient.ping();
    console.log('✅ Kết nối thành công tới Elasticsearch.');
    
    // Luôn chạy setupIndex để đảm bảo mapping mới nhất được áp dụng
    await setupIndex();

    console.log('🚚 Đang lấy dữ liệu phim cơ bản từ SQL Server...');
    const movieInstances = await Movie.findAll({
        attributes: [
            'movie_id',
            'movie_name_english',
            'director',
            'actor',
            'content',
            'poster_url',
            'duration',
            'company_id',
        ],
        where: {
            status: 1 // Chỉ lấy những phim có status là 1
        }
    });

    if (!movieInstances || movieInstances.length === 0) {
      console.log('⚠️ Không tìm thấy phim nào trong database.');
      return;
    }
    console.log(`🔍 Tìm thấy tổng cộng ${movieInstances.length} bộ phim.`);

    console.log('📦 Đang chuẩn bị dữ liệu, làm giàu bằng LLM và tạo embeddings...');
    const operations = [];

    for (const [index, instance] of movieInstances.entries()) {
      const movieData = instance.toJSON();
      if (!movieData.movie_id) continue;
      
      console.log(`\n[${index + 1}/${movieInstances.length}] Đang xử lý phim: "${movieData.movie_name_english}"...`);

      // Bước 1: Làm giàu dữ liệu
      console.log(`   - Đang gọi Gemini để phân tích và mở rộng dữ liệu...`);
      const expandedData = await expandMovieData(movieData);
      const companyName = await getCompanyName(movieData.company_id);
      const genresList = await getGenresForMovie(movieData.movie_id);
      
      // Bước 2: Xây dựng siêu văn bản
      let textToEmbed = '';
      
      const keywords = expandedData?.keywords?.join(', ') || '';
      const themes = expandedData?.themes?.join(', ') || '';
      const review = expandedData?.review || '';

      if (modelInfo.supportsLongContext) {
        textToEmbed = `Tiêu đề phim: ${movieData.movie_name_english || ''}. Thể loại: ${genresList}. Hãng sản xuất: ${companyName}. Từ khóa chuyên ngành: ${keywords}. Chủ đề chính: ${themes}. Mô tả ngắn: ${review}. Tóm tắt cốt truyện: ${movieData.content || ''}`.trim().replace(/\s+/g, ' ');
      } else {
        textToEmbed = `${movieData.movie_name_english || ''}. ${review || movieData.content || ''}`;
      }
      
      console.log(`   - Đang tạo embedding...`);
      const vector = await createEmbedding(textToEmbed, 'RETRIEVAL_DOCUMENT');
      
      if(vector) console.log(`   👍 Tạo embedding thành công.`);

      // Bước 3: Chuẩn bị document cho Elasticsearch
      operations.push({ index: { _index: indexName, _id: movieData.movie_id } });
      operations.push({
        movie_name_english: movieData.movie_name_english,
        director: movieData.director,
        actor: movieData.actor,
        content: movieData.content,
        poster_url: movieData.poster_url,
        duration: movieData.duration,
        genres: genresList.split(', ').filter(g => g),
        production_company: companyName,
        keywords: expandedData?.keywords || [],
        themes: themes,
        generated_review: review,
        movie_vector: vector,
      });

      if (index < movieInstances.length - 1) {
          await sleep(2000); // Tăng thời gian nghỉ để tránh quá tải API
      }
    }
    
    if (operations.length === 0) {
        console.log('⚠️ Không có dữ liệu hợp lệ để index. Dừng lại.');
        return;
    }
    
    console.log(`\n⏳ Đang thực hiện bulk index ${operations.length / 2} document vào Elasticsearch...`);
    const bulkResponse = await esClient.bulk({ refresh: true, body: operations });
    
    if (bulkResponse.errors) {
      console.error('❌ Có lỗi xảy ra trong quá trình bulk indexing.');
    } else {
      console.log(`🎉 Đồng bộ hóa thành công ${bulkResponse.items.length} bộ phim!`);
    }

  } catch (error) {
    console.error('❌ Đã xảy ra lỗi nghiêm trọng trong script:', error);
  } finally {
    await sequelize.close();
    console.log('--- KẾT THÚC QUÁ TRÌNH ĐỒNG BỘ HÓA ---');
  }
}

// Gọi hàm để thực thi
syncMoviesToES();