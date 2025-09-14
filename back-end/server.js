const app = require("./src/app");
const { connectDB } = require("./src/config/database"); // Hàm kết nối DB chính của bạn
const chatbotService = require("./src/services/chatbot-service"); // <-- THÊM: Import chatbotService
const environment = require("./src/config/environment");

const PORT = environment.PORT;

async function startServer() {
  try {
    // Kết nối database chính của ứng dụng
    await connectDB();
    console.log("✅ SQL Server connected successfully!"); // Log kết nối DB chính

    // *** LOẠI BỎ configureRoutes(app); ***
    // Các routes đã được cấu hình trực tiếp trong src/app.js.
    // Dòng này có thể gây lỗi nếu configureRoutes không còn tồn tại hoặc cấu hình trùng lặp.
    // configureRoutes(app); 

    // Khởi tạo các dịch vụ chatbot (quan trọng: phải hoàn thành trước khi server lắng nghe)
    await chatbotService.initSqlDatabase();
    console.log("Chatbot SQL service đã được khởi tạo thành công!");

    // Khởi động server
    app.listen(PORT, () => {
      console.log(`🚀 Server is running on port ${PORT}`);
      console.log(
        `📚 API Documentation available at ${environment.API_BASE_URL}/api-docs`
      );
    });
  } catch (error) {
    console.error("LỖI NGHIÊM TRỌNG: KHÔNG THỂ KẾT NỐI DATABASE HOẶC KHỞI ĐỘNG SERVER:", error);
    process.exit(1); // Thoát ứng dụng nếu có lỗi
  }
}

startServer();