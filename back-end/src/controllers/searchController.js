// src/controllers/searchController.js

const { Client } = require('@elastic/elasticsearch');
const asyncHandler = require('express-async-handler');
// Import module service AI tập trung
const { createEmbedding } = require('../services/aiService');

// --- KHỞI TẠO CLIENT ---
const esClient = new Client({ node: 'http://localhost:9200' });
const indexName = 'movies_cinechao';


/**
 * @desc    Thực hiện tìm kiếm kết hợp (Hybrid Search)
 * @route   GET /api/search
 * @access  Public
 */
const combinedSearch = asyncHandler(async (req, res) => {
  const { q } = req.query;

  if (!q) {
    res.status(400);
    throw new Error('Vui lòng cung cấp từ khóa tìm kiếm (query parameter "q").');
  }

  console.log(`🔎 Nhận được yêu cầu tìm kiếm kết hợp cho: "${q}"`);

  // Bước 1: Tạo vector cho truy vấn của người dùng
  const queryVector = await createEmbedding(q, 'RETRIEVAL_QUERY');
  
  if (!queryVector) {
    res.status(500);
    throw new Error('Không thể tạo vector ngữ nghĩa cho truy vấn. Vui lòng thử lại.');
  }

  // Bước 2: Xây dựng và gửi truy vấn kết hợp đến Elasticsearch
  try {
    const { hits } = await esClient.search({
      index: indexName,
      // Tham số `size` ở cấp cao nhất để giới hạn tổng số kết quả trả về
      size: 5,
      body: {
        query: {
          bool: {
            // "should" hoạt động như một câu lệnh OR, điểm số của các điều kiện khớp sẽ được cộng lại.
            should: [
              // Điều kiện 1: Tìm kiếm Ngữ nghĩa (Semantic Search)
              // Sử dụng kNN query để so sánh vector.
              {
                knn: {
                  field: "movie_vector",
                  query_vector: queryVector,
                  boost: 0.5 // Giảm nhẹ trọng số của semantic search để cân bằng
                }
              },
              // Điều kiện 2: Tìm kiếm Khớp Cụm từ (Phrase Match)
              // Ưu tiên cao cho các kết quả chứa chính xác cụm từ người dùng nhập.
              {
                multi_match: {
                  query: q,
                  type: "phrase",
                  fields: ["movie_name_english^2", "content"],
                  boost: 2.0 // Tăng mạnh điểm nếu khớp chính xác cụm từ
                }
              },
              // Điều kiện 3: Tìm kiếm Từ khóa Mờ (Fuzzy Keyword Match)
              // Bắt các trường hợp sai chính tả và khớp từ đơn lẻ.
              {
                multi_match: {
                  query: q,
                  type: "best_fields",
                  fields: [
                    "movie_name_english^4",
                    "production_company^3",
                    "genres^3",
                    "director^2",
                    "actor",
                    "content",
                    // Các trường mới được làm giàu
                    "keywords^3",
                    "themes^2",
                    "generated_review"
                  ],
                  fuzziness: "AUTO",
                  boost: 1.0 // Giữ nguyên trọng số cho khớp từ đơn
                }
              }
            ]
          }
        },
      }
    });
    
    // Bước 3: Định dạng lại kết quả trả về
    const results = hits.hits.map(hit => ({
      id: hit._id,
      score: hit._score,
      ...hit._source,
    }));

    res.status(200).json({
      success: true,
      message: `Tìm thấy ${results.length} kết quả phù hợp cho từ khóa "${q}".`,
      data: results,
    });

  } catch (error) {
    console.error("Lỗi khi thực hiện tìm kiếm trên Elasticsearch:", error.meta?.body || error);
    res.status(500);
    throw new Error('Đã có lỗi xảy ra trong quá trình tìm kiếm.');
  }
});

// Export hàm controller
module.exports = {
  searchMovies: combinedSearch,
};