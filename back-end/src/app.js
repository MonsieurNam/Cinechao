const express = require("express");
const cors = require("cors");
const swaggerUi = require("swagger-ui-express");
const swaggerSpec = require("./config/swagger");
const authRoutes = require("./routes/auth-routes");
const movieRoutes = require("./routes/movie-routes");
const bookingRoutes = require("./routes/booking-routes");
const showtimeRoutes = require("./routes/showtime-routes");
const userRoutes = require("./routes/user-routes");
const errorHandler = require("./middlewares/errorHandler");
const environment = require("./config/environment");
const fileUploadRoutes = require("./routes/file-upload-routes");
const sellingRoutes = require("./routes/selling-routes");
const cinemaRoomRoutes = require("./routes/cinema-room-routes");
const employeeRoutes = require("./routes/employee-routes");
const promotionRoutes = require("./routes/promotion-routes");
const analyticsRoutes = require("./routes/analytics-routes");
const invoiceRoutes = require("./routes/invoice-routes");
const adminMovieRoutes = require("./routes/admin-movie-routes");
const paymentRoutes = require("./routes/payment-routes");
const foodDrinkRoutes = require("./routes/food-drink-routes");
const feedbackRoutes = require("./routes/feedback-routes");
const chatbotRoutes = require("./routes/chatbot-routes");
const searchRouter = require("./routes/search-routes");
const emailRoutes = require("./routes/email-routes");
const { startScheduler } = require("./utils/autoUpdateScheduler");

const app = express();

// CORS configuration for front-end
const corsOptions = {
  origin: [
    "http://localhost:5173", // Vite dev server
    "http://localhost:3000", // React dev server (backup)
    "http://127.0.0.1:5173", // Alternative localhost
    "http://127.0.0.1:3000", // Alternative localhost
  ],
  credentials: true, // Allow cookies and authentication headers
  methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
  allowedHeaders: [
    "Origin",
    "X-Requested-With",
    "Content-Type",
    "Accept",
    "Authorization",
  ],
};

// Middleware
app.use(cors(corsOptions));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Swagger UI setup
app.use(
  "/api-docs",
  swaggerUi.serve,
  swaggerUi.setup(swaggerSpec, {
    explorer: true,
    customCss: ".swagger-ui .topbar { display: none }",
  })
);

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/movies", movieRoutes);
app.use("/api/showtimes", showtimeRoutes);
app.use("/api/booking", bookingRoutes);
app.use("/api/users", userRoutes);
app.use("/api/files", fileUploadRoutes);
app.use("/api/search", searchRouter);
app.use("/api/selling", sellingRoutes);
app.use("/api/cinemas", cinemaRoomRoutes);
app.use("/api/employees", employeeRoutes);
app.use("/api/promotions", promotionRoutes);
app.use("/api/analytics", analyticsRoutes);
app.use("/api/invoices", invoiceRoutes);
app.use("/api/admin", adminMovieRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/food-drinks", foodDrinkRoutes);
app.use("/api/feedbacks", feedbackRoutes);
app.use("/api/chatbot", chatbotRoutes);
app.use("/api/email", emailRoutes);

// Root route
app.get("/", (req, res) => {
  res.json({
    message: "🎬 CineChao Backend API",
    version: "1.0.0",
    status: "active",
    docs: "/api-docs",
  });
});

app.use(errorHandler);

// Khởi động auto update scheduler
startScheduler();

// RẤT QUAN TRỌNG: LOẠI BỎ TẤT CẢ CÁC LỆNH app.listen() TẠI ĐÂY.
// Ứng dụng chỉ được định nghĩa và sau đó export.
// Việc lắng nghe cổng sẽ được thực hiện trong server.js.

module.exports = app; // Export app để server.js có thể import và sử dụng
