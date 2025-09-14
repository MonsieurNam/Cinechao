# 🛣️ Routes

> **API Endpoints Layer** - Định nghĩa các routes và endpoints cho API

## 📋 Mục đích

Routes chịu trách nhiệm:

- Định nghĩa API endpoints và HTTP methods
- Áp dụng middleware cho authentication/authorization
- Validation input data
- Kết nối requests với controllers
- Organize API structure theo RESTful conventions

## 📁 Cấu trúc

```
routes/
├── auth.js           # Authentication routes
├── movies.js         # Movie management routes
├── bookings.js       # Booking operations routes
├── users.js          # User management routes
├── theaters.js       # Theater management routes
├── admin.js          # Admin specific routes
└── index.js          # Main router file
```

## 🎯 Route Pattern

### Cấu trúc chuẩn cho một route file:

```javascript
const express = require("express");
const router = express.Router();
const {
  getItems,
  getItem,
  createItem,
  updateItem,
  deleteItem,
} = require("../controllers/itemController");

const { auth, authorize } = require("../middleware/auth");
const { validateCreate, validateUpdate } = require("../middleware/validation");

// Public routes
router.get("/", getItems);
router.get("/:id", getItem);

// Protected routes
router.use(auth); // Áp dụng authentication cho các routes phía dưới

router.post("/", validateCreate, createItem);
router.put("/:id", validateUpdate, updateItem);
router.delete("/:id", authorize("admin"), deleteItem);

module.exports = router;
```

## 📚 Routes chi tiết

### auth.js

```javascript
const express = require("express");
const router = express.Router();
const {
  register,
  login,
  logout,
  forgotPassword,
  resetPassword,
  updatePassword,
  getProfile,
  updateProfile,
} = require("../controllers/authController");

const { auth } = require("../middleware/auth");
const {
  validateRegister,
  validateLogin,
  validateForgotPassword,
  validateResetPassword,
} = require("../middleware/validation");

// @route   POST /api/auth/register
// @desc    Register new user
// @access  Public
router.post("/register", validateRegister, register);

// @route   POST /api/auth/login
// @desc    Login user
// @access  Public
router.post("/login", validateLogin, login);

// @route   POST /api/auth/logout
// @desc    Logout user
// @access  Private
router.post("/logout", auth, logout);

// @route   POST /api/auth/forgot-password
// @desc    Send password reset email
// @access  Public
router.post("/forgot-password", validateForgotPassword, forgotPassword);

// @route   PUT /api/auth/reset-password/:token
// @desc    Reset password
// @access  Public
router.put("/reset-password/:token", validateResetPassword, resetPassword);

// @route   PUT /api/auth/update-password
// @desc    Update password
// @access  Private
router.put("/update-password", auth, updatePassword);

// @route   GET /api/auth/profile
// @desc    Get current user profile
// @access  Private
router.get("/profile", auth, getProfile);

// @route   PUT /api/auth/profile
// @desc    Update user profile
// @access  Private
router.put("/profile", auth, updateProfile);

module.exports = router;
```

### movies.js

```javascript
const express = require("express");
const router = express.Router();
const {
  getMovies,
  getMovie,
  createMovie,
  updateMovie,
  deleteMovie,
  uploadMovieImage,
  getMovieShowtimes,
  getMovieReviews,
  addMovieReview,
} = require("../controllers/movieController");

const { auth, authorize } = require("../middleware/auth");
const { upload } = require("../middleware/upload");
const {
  validateCreateMovie,
  validateUpdateMovie,
  validateReview,
} = require("../middleware/validation");

// @route   GET /api/movies
// @desc    Get all movies with filtering, sorting, pagination
// @access  Public
// Query params: ?page=1&limit=10&genre=action&search=avengers&sort=releaseDate
router.get("/", getMovies);

// @route   GET /api/movies/:id
// @desc    Get single movie
// @access  Public
router.get("/:id", getMovie);

// @route   GET /api/movies/:id/showtimes
// @desc    Get movie showtimes
// @access  Public
router.get("/:id/showtimes", getMovieShowtimes);

// @route   GET /api/movies/:id/reviews
// @desc    Get movie reviews
// @access  Public
router.get("/:id/reviews", getMovieReviews);

// Protected routes (require authentication)
router.use(auth);

// @route   POST /api/movies/:id/reviews
// @desc    Add movie review
// @access  Private
router.post("/:id/reviews", validateReview, addMovieReview);

// Admin only routes
router.use(authorize("admin"));

// @route   POST /api/movies
// @desc    Create new movie
// @access  Private (Admin only)
router.post("/", validateCreateMovie, createMovie);

// @route   PUT /api/movies/:id
// @desc    Update movie
// @access  Private (Admin only)
router.put("/:id", validateUpdateMovie, updateMovie);

// @route   DELETE /api/movies/:id
// @desc    Delete movie
// @access  Private (Admin only)
router.delete("/:id", deleteMovie);

// @route   POST /api/movies/:id/upload-image
// @desc    Upload movie poster
// @access  Private (Admin only)
router.post("/:id/upload-image", upload.single("poster"), uploadMovieImage);

module.exports = router;
```

### bookings.js

```javascript
const express = require("express");
const router = express.Router();
const {
  createBooking,
  getBookings,
  getBooking,
  updateBooking,
  cancelBooking,
  confirmPayment,
  getBookingStats,
} = require("../controllers/bookingController");

const { auth, authorize } = require("../middleware/auth");
const {
  validateCreateBooking,
  validateUpdateBooking,
} = require("../middleware/validation");

// All booking routes require authentication
router.use(auth);

// @route   POST /api/bookings
// @desc    Create new booking
// @access  Private
router.post("/", validateCreateBooking, createBooking);

// @route   GET /api/bookings
// @desc    Get user's bookings (or all bookings for admin)
// @access  Private
router.get("/", getBookings);

// @route   GET /api/bookings/:id
// @desc    Get single booking
// @access  Private
router.get("/:id", getBooking);

// @route   PUT /api/bookings/:id
// @desc    Update booking
// @access  Private
router.put("/:id", validateUpdateBooking, updateBooking);

// @route   PUT /api/bookings/:id/cancel
// @desc    Cancel booking
// @access  Private
router.put("/:id/cancel", cancelBooking);

// @route   POST /api/bookings/:id/confirm-payment
// @desc    Confirm payment for booking
// @access  Private
router.post("/:id/confirm-payment", confirmPayment);

// Admin only routes
// @route   GET /api/bookings/stats
// @desc    Get booking statistics
// @access  Private (Admin only)
router.get("/admin/stats", authorize("admin"), getBookingStats);

module.exports = router;
```

### users.js

```javascript
const express = require("express");
const router = express.Router();
const {
  getUsers,
  getUser,
  updateUser,
  deleteUser,
  updateUserRole,
  blockUser,
} = require("../controllers/userController");

const { auth, authorize } = require("../middleware/auth");
const { validateUpdateUser } = require("../middleware/validation");

// All user management routes require authentication
router.use(auth);

// @route   GET /api/users/:id
// @desc    Get user profile (own profile or admin can see any)
// @access  Private
router.get("/:id", getUser);

// @route   PUT /api/users/:id
// @desc    Update user profile (own profile or admin can update any)
// @access  Private
router.put("/:id", validateUpdateUser, updateUser);

// Admin only routes
router.use(authorize("admin"));

// @route   GET /api/users
// @desc    Get all users
// @access  Private (Admin only)
router.get("/", getUsers);

// @route   DELETE /api/users/:id
// @desc    Delete user
// @access  Private (Admin only)
router.delete("/:id", deleteUser);

// @route   PUT /api/users/:id/role
// @desc    Update user role
// @access  Private (Admin only)
router.put("/:id/role", updateUserRole);

// @route   PUT /api/users/:id/block
// @desc    Block/unblock user
// @access  Private (Admin only)
router.put("/:id/block", blockUser);

module.exports = router;
```

## 🛡️ Middleware Integration

### Authentication & Authorization:

```javascript
const { auth, authorize } = require("../middleware/auth");

// Require authentication for all routes
router.use(auth);

// Require specific role
router.post("/admin-only", authorize("admin"), controllerFunction);

// Multiple roles
router.post("/staff-only", authorize("admin", "employee"), controllerFunction);
```

### Validation Middleware:

```javascript
const { validateCreateMovie } = require("../middleware/validation");

router.post("/movies", validateCreateMovie, createMovie);
```

### File Upload:

```javascript
const { upload } = require("../middleware/upload");

// Single file
router.post("/upload", upload.single("file"), uploadController);

// Multiple files
router.post("/upload-multiple", upload.array("files", 5), uploadController);
```

## 📊 Query Parameters & Filtering

### Pagination:

```
GET /api/movies?page=2&limit=10
```

### Filtering:

```
GET /api/movies?genre=action,comedy&rating=PG-13
```

### Searching:

```
GET /api/movies?search=avengers
```

### Sorting:

```
GET /api/movies?sort=releaseDate&order=desc
```

### Combined:

```
GET /api/movies?page=1&limit=10&genre=action&search=marvel&sort=releaseDate&order=desc
```

## 🎯 RESTful Conventions

| HTTP Method | Endpoint          | Description         | Body         | Response        |
| ----------- | ----------------- | ------------------- | ------------ | --------------- |
| GET         | `/api/movies`     | Get all movies      | -            | Array of movies |
| GET         | `/api/movies/:id` | Get specific movie  | -            | Single movie    |
| POST        | `/api/movies`     | Create new movie    | Movie data   | Created movie   |
| PUT         | `/api/movies/:id` | Update entire movie | Movie data   | Updated movie   |
| PATCH       | `/api/movies/:id` | Partial update      | Partial data | Updated movie   |
| DELETE      | `/api/movies/:id` | Delete movie        | -            | Success message |

## ⚡ Performance & Caching

### Implement caching for frequent requests:

```javascript
const cache = require("../middleware/cache");

// Cache GET requests for 10 minutes
router.get("/movies", cache(600), getMovies);

// Cache individual movie for 30 minutes
router.get("/movies/:id", cache(1800), getMovie);
```

### Rate limiting:

```javascript
const rateLimit = require("express-rate-limit");

const createBookingLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // Limit each IP to 5 booking requests per windowMs
  message: "Too many booking attempts, please try again later",
});

router.post("/bookings", createBookingLimiter, createBooking);
```

## 🧪 Testing Routes

```javascript
// movies.test.js
describe("Movie Routes", () => {
  describe("GET /api/movies", () => {
    it("should return all movies", async () => {
      const res = await request(app).get("/api/movies").expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.data).toBeInstanceOf(Array);
    });

    it("should filter movies by genre", async () => {
      const res = await request(app)
        .get("/api/movies?genre=action")
        .expect(200);

      expect(
        res.body.data.every((movie) => movie.genre.includes("action"))
      ).toBe(true);
    });
  });

  describe("POST /api/movies", () => {
    it("should create movie with admin token", async () => {
      const movieData = {
        title: "Test Movie",
        description: "Test Description",
        duration: 120,
      };

      const res = await request(app)
        .post("/api/movies")
        .set("Authorization", `Bearer ${adminToken}`)
        .send(movieData)
        .expect(201);

      expect(res.body.data.title).toBe(movieData.title);
    });

    it("should reject without admin token", async () => {
      await request(app)
        .post("/api/movies")
        .set("Authorization", `Bearer ${userToken}`)
        .send({})
        .expect(403);
    });
  });
});
```

## 🔄 Best Practices

1. **RESTful Design**: Tuân theo RESTful conventions
2. **Middleware Order**: Đặt middleware theo thứ tự đúng
3. **Error Handling**: Để error middleware handle errors
4. **Validation**: Validate input ở route level
5. **Authorization**: Check permissions trước khi access controller
6. **Documentation**: Comment rõ ràng cho mỗi route
7. **Versioning**: Chuẩn bị cho API versioning (`/api/v1/...`)
8. **Consistent Naming**: Sử dụng naming convention nhất quán
