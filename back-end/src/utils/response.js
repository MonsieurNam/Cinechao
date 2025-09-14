const successResponse = (data = null, message = "Success", res, statusCode = 200) => {
  const response = {
    success: true,
    message,
    data,
  };
  res.status(statusCode).json(response);
};

const errorResponse = (message = "Error", res, error = null, statusCode = 500) => {
  const response = {
    success: false,
    message,
  };
  if (error) {
    console.error("Error:", error); // Log the error for debugging
    response.errorDetails = error.message; // Optionally include more details in production
  }
  res.status(statusCode).json(response);
};


module.exports = { successResponse, errorResponse };