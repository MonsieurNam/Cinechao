// src/services/aiService.js

const { GoogleGenerativeAI } = require('@google/generative-ai');
const axios = require('axios');

// Biến toàn cục để lưu trữ thông tin về provider đang hoạt động
let activeProvider;
let modelInfo;

// --- LOGIC LỰA CHỌN DỊCH VỤ TỰ ĐỘNG ---
// Ưu tiên Jina AI nếu có key, nếu không thì dùng Gemini làm dự phòng.
if (process.env.JINA_API_KEY) {
  console.log('✅ Đã phát hiện JINA_API_KEY. Kích hoạt Jina AI Embedding Provider.');
  activeProvider = 'jina';
  modelInfo = { 
    name: 'jina-embeddings-v2-base-en', 
    dims: 768,
    supportsLongContext: true 
  };
} else if (process.env.GOOGLE_API_KEY) {
  console.log('✅ Không tìm thấy Jina key. Kích hoạt Gemini Embedding Provider làm phương án dự phòng.');
  activeProvider = 'gemini';
  modelInfo = { 
    name: 'text-embedding-004', 
    dims: 768,
    supportsLongContext: false 
  };
} else {
  console.error('❌ LỖI KHỞI TẠO: Không tìm thấy JINA_API_KEY hoặc GOOGLE_API_KEY trong file .env.');
  console.error('   Vui lòng cung cấp ít nhất một API key để dịch vụ AI có thể hoạt động.');
  process.exit(1); // Dừng server ngay lập tức nếu không có key nào
}

// --- KHỞI TẠO CÁC CLIENT CẦN THIẾT ---
// Client cho Jina AI (sử dụng axios)
const jinaClient = axios.create({
  baseURL: 'https://api.jina.ai/v1',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${process.env.JINA_API_KEY}`
  }
});

// Client cho Google AI (Gemini)
// Khởi tạo ngay cả khi không dùng để tránh lỗi, nhưng chỉ dùng khi activeProvider là 'gemini'
let geminiEmbeddingModel;
let geminiGenerationModel;
if (process.env.GOOGLE_API_KEY) {
    const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY);
    geminiEmbeddingModel = genAI.getGenerativeModel({ model: "text-embedding-004" });
    geminiGenerationModel = genAI.getGenerativeModel({ model: "gemini-1.5-flash-latest" });
}

// ======================= HÀM HELPER XỬ LÝ LỖI MỚI =======================
/**
 * Một hàm "wrapper" đa năng để gọi API với cơ chế retry thông minh.
 * @param {Function} apiCallFunction - Một hàm async thực hiện lệnh gọi API thực tế.
 * @param {string} callDescription - Mô tả ngắn về lệnh gọi để logging.
 * @param {number} maxRetries - Số lần thử lại tối đa.
 * @returns {Promise<any>} - Kết quả từ lệnh gọi API thành công.
 * @throws {Error} - Ném ra lỗi nếu thất bại sau tất cả các lần thử.
 */
async function apiCallWithRetry(apiCallFunction, callDescription, maxRetries = 5) {
  let attempt = 0;
  let delay = 10000; // Bắt đầu với 1 giây

  while (attempt < maxRetries) {
    try {
      // Thực thi hàm gọi API được truyền vào
      return await apiCallFunction(); 
    } catch (error) {
      attempt++;
      
      // Kiểm tra xem đây có phải là lỗi có thể thử lại được không.
      // Thư viện Google AI trả về lỗi có `status` code.
      // 429: Too Many Requests. >= 500: Server error.
      const isRetryable = error.status === 429 || error.status >= 500;

      console.error(`❌ Lỗi khi ${callDescription} (lần ${attempt}/${maxRetries}): ${error.message}`);

      if (isRetryable && attempt < maxRetries) {
        console.log(`   - Đây là lỗi có thể thử lại. Đang chờ ${delay / 1000} giây...`);
        await sleep(delay);
        delay *= 2; // Tăng thời gian chờ cho lần sau
      } else {
        // Nếu không phải lỗi có thể thử lại (ví dụ: 400 Bad Request) hoặc đã hết lần thử
        console.error(`   🚫 Không thể khắc phục lỗi. Ném ra lỗi cuối cùng.`);
        throw error; // Ném lại lỗi để hàm gọi nó có thể xử lý
      }
    }
  }
}

// --- CẬP NHẬT CÁC HÀM CŨ ĐỂ SỬ DỤNG HELPER MỚI ---

async function createEmbedding(text, taskType) {
  if (!text || typeof text !== 'string' || text.trim() === '') return null;
  text = text.replace(/\n/g, ' ');

  if (activeProvider === 'jina') {
    // Jina client (axios) đã có cơ chế retry riêng, nhưng chúng ta cũng có thể bọc nó
    // Tuy nhiên, để đơn giản, chúng ta giả định axios đủ tốt.
    try {
      const response = await jinaClient.post('/embeddings', { input: [text], model: modelInfo.name });
      return response.data.data[0].embedding;
    } catch (error) {
      console.error(`Lỗi khi tạo Jina embedding:`, error.response?.data?.detail || error.message);
      return null;
    }
  } 
  
  if (activeProvider === 'gemini') {
    if (!geminiEmbeddingModel) return null;
    try {
      const apiCall = () => geminiEmbeddingModel.embedContent({ content: text, taskType });
      const result = await apiCallWithRetry(apiCall, "tạo Gemini embedding");
      return result.embedding.values;
    } catch (error) {
        // apiCallWithRetry đã log lỗi, ở đây ta chỉ cần trả về null
        return null;
    }
  }

  return null;
}

/**
 * HÀM MỚI: Sử dụng LLM của Gemini để mở rộng thông tin cho một bộ phim.
 * @param {object} movieData - Object chứa thông tin phim (tên, nội dung).
 * @returns {Promise<object|null>} - Một object chứa keywords, themes, review hoặc null nếu lỗi.
 */
async function expandMovieData(movieData) {
  if (!geminiGenerationModel) {
    console.warn('⚠️ Bỏ qua bước làm giàu dữ liệu vì model sinh văn bản Gemini không khả dụng (thiếu GOOGLE_API_KEY).');
    return null;
  }

  const prompt = `
    Bạn là một chuyên gia phân tích và review phim. Dựa vào thông tin sau:
    - Tên phim: "${movieData.movie_name_english}"
    - Tóm tắt: "${movieData.content}"

    Hãy thực hiện các nhiệm vụ sau và CHỈ trả về một đối tượng JSON hợp lệ, không có bất kỳ văn bản giải thích nào khác xung quanh nó:
    1. "keywords": Liệt kê 3 đến 5 từ khóa (bằng tiếng Anh) quan trọng nhất mô tả các yếu tố chính trong phim.
    2. "themes": Xác định 2 đến 3 chủ đề (bằng tiếng Anh) chính mà bộ phim khai thác.
    3. "review": Viết một câu review ngắn (khoảng 20-30 từ, bằng tiếng Anh) tóm tắt sức hấp dẫn của bộ phim.

    Ví dụ định dạng JSON output:
    {
      "keywords": ["heist", "dream", "subconscious", "corporate espionage", "memory"],
      "themes": ["reality vs. illusion", "grief and loss", "the nature of time"],
      "review": "An ambitious and intellectual sci-fi action masterpiece with a multi-layered plot that challenges the audience's perception of reality."
    }
  `;
  
  try {
    const result = await geminiGenerationModel.generateContent(prompt);
    const responseText = result.response.text();
    
    // Kỹ thuật dọn dẹp output của LLM để đảm bảo nó là JSON hợp lệ
    const jsonStringMatch = responseText.match(/\{[\s\S]*\}/);
    if (!jsonStringMatch) {
        throw new Error("LLM không trả về một đối tượng JSON hợp lệ.");
    }
    
    // Parse chuỗi JSON đã tìm thấy
    const expandedData = JSON.parse(jsonStringMatch[0]);
    return expandedData;

  } catch (error) {
    console.error(`❌ Lỗi khi mở rộng dữ liệu cho phim "${movieData.movie_name_english}":`, error);
    return null;
  }
}

module.exports = {
  createEmbedding,
  expandMovieData, // <-- Export hàm mới
  modelInfo,
};