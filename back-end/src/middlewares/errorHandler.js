// src/middleware/errorHandler.js

const errorHandler = (err, req, res, next) => {
  console.error("ERROR LOG: ", new Date().toLocaleString());
  console.error("Request:", req.method, req.originalUrl);
  console.error(err.stack);

  const statusCode = err.statusCode || 500;
  
  res.status(statusCode).json({
    success: false,
    error: {
      message: err.message || "Internal Server Error",
    },
  });
};

module.exports = errorHandler;