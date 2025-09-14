const path = require("path");
const authRouter = require("../routes/auth-routes");
const moviesRouter = require("../routes/movie-routes");
const showtimesRouter = require("../routes/showtime-routes");
const bookingRouter = require("../routes/booking-routes");
const searchRouter = require("../routes/search-routes");

const initializeRoutes = (app) => {
  // Authentication routes
  app.use("/api/auth", authRouter);

  // Movie routes
  app.use("/api/movies", moviesRouter);

  // Showtime routes
  app.use("/api/showtimes", showtimesRouter);

  // Booking routes
  app.use("/api/booking", bookingRouter);

  // Search routes
  app.use("/api/search", searchRouter); 
};

module.exports = initializeRoutes;
