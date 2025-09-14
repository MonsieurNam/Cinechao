# 🎮 Controllers

> **Business Logic Layer** - Xử lý logic nghiệp vụ và điều khiển flow của ứng dụng

## 📋 Mục đích

Controllers chịu trách nhiệm:

- Xử lý HTTP requests từ routes
- Thực hiện business logic
- Tương tác với Models (Sequelize ORM)
- Trả về responses cho client
- Handle errors và validation

## 📁 Cấu trúc

```
controllers/
├── authController.js      # Authentication & Authorization
├── movieController.js     # Movie management
├── bookingController.js   # Booking operations
├── userController.js      # User management
├── theaterController.js   # Theater & showtime management
└── adminController.js     # Admin operations
```

## 🎯 Controller Pattern

### Cấu trúc chuẩn cho một controller:

```javascript
const asyncHandler = require("express-async-handler");
const { validationResult } = require("express-validator");
const { Model } = require("../models");
const { successResponse, errorResponse } = require("../utils/response");

// @desc    Get all items
// @route   GET /api/items
// @access  Public/Private
const getItems = asyncHandler(async (req, res) => {
  // 1. Query parameters
  const { page = 1, limit = 10, search, sort = "createdAt" } = req.query;
  const offset = (page - 1) * limit;

  // 2. Build where conditions
  const whereConditions = {};
  if (search) {
    const { Op } = require("sequelize");
    whereConditions.name = {
      [Op.like]: `%${search}%`,
    };
  }

  // 3. Database query với Sequelize
  const { count, rows: items } = await Model.findAndCountAll({
    where: whereConditions,
    offset: parseInt(offset),
    limit: parseInt(limit),
    order: [[sort, "DESC"]],
    include: [
      {
        model: require("../models").RelatedModel,
        as: "relatedItems",
        attributes: ["id", "name"],
      },
    ],
  });

  // 4. Response
  const { response, statusCode } = successResponse(
    {
      items,
      pagination: {
        total: count,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(count / limit),
        hasNext: page < Math.ceil(count / limit),
        hasPrev: page > 1,
      },
    },
    "Items retrieved successfully"
  );

  res.status(statusCode).json(response);
});

// @desc    Get single item
// @route   GET /api/items/:id
// @access  Public/Private
const getItem = asyncHandler(async (req, res) => {
  const { id } = req.params;

  // Find item với relationships
  const item = await Model.findByPk(id, {
    include: [
      {
        model: require("../models").RelatedModel,
        as: "relatedItems",
      },
    ],
  });

  if (!item) {
    const { response, statusCode } = errorResponse("Item not found", 404);
    return res.status(statusCode).json(response);
  }

  const { response, statusCode } = successResponse(
    item,
    "Item retrieved successfully"
  );
  res.status(statusCode).json(response);
});

// @desc    Create new item
// @route   POST /api/items
// @access  Private
const createItem = asyncHandler(async (req, res) => {
  // 1. Validation check
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const { response, statusCode } = errorResponse(
      "Validation failed",
      400,
      errors.array()
    );
    return res.status(statusCode).json(response);
  }

  // 2. Create item với transaction
  const { sequelize } = require("../models");
  const transaction = await sequelize.transaction();

  try {
    const item = await Model.create(req.body, { transaction });

    // Commit transaction
    await transaction.commit();

    const { response, statusCode } = successResponse(
      item,
      "Item created successfully",
      201
    );
    res.status(statusCode).json(response);
  } catch (error) {
    // Rollback transaction
    await transaction.rollback();
    throw error;
  }
});

// @desc    Update item
// @route   PUT /api/items/:id
// @access  Private
const updateItem = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const item = await Model.findByPk(id);

  if (!item) {
    const { response, statusCode } = errorResponse("Item not found", 404);
    return res.status(statusCode).json(response);
  }

  // Update với Sequelize
  await item.update(req.body);

  const { response, statusCode } = successResponse(
    item,
    "Item updated successfully"
  );
  res.status(statusCode).json(response);
});

// @desc    Delete item
// @route   DELETE /api/items/:id
// @access  Private (Admin only)
const deleteItem = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const item = await Model.findByPk(id);

  if (!item) {
    const { response, statusCode } = errorResponse("Item not found", 404);
    return res.status(statusCode).json(response);
  }

  // Soft delete hoặc hard delete
  await item.destroy(); // Hard delete
  // await item.update({ deletedAt: new Date() }); // Soft delete

  const { response, statusCode } = successResponse(
    null,
    "Item deleted successfully"
  );
  res.status(statusCode).json(response);
});

module.exports = {
  getItems,
  getItem,
  createItem,
  updateItem,
  deleteItem,
};
```

## 📚 Controllers chi tiết

### authController.js - Authentication

```javascript
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const asyncHandler = require("express-async-handler");
const { User } = require("../models");
const { generateToken } = require("../utils/jwt");
const { sendWelcomeEmail } = require("../utils/email");

// @desc    Register new user
// @route   POST /api/auth/register
// @access  Public
const register = asyncHandler(async (req, res) => {
  const { name, email, password, phone } = req.body;

  // Check if user exists
  const existingUser = await User.findOne({
    where: { email: email.toLowerCase() },
  });

  if (existingUser) {
    const { response, statusCode } = errorResponse(
      "User already exists with this email",
      400
    );
    return res.status(statusCode).json(response);
  }

  // Create user (password will be hashed in model hook)
  const user = await User.create({
    name,
    email: email.toLowerCase(),
    password,
    phone,
  });

  // Generate JWT token
  const token = generateToken(user.id);

  // Send welcome email
  await sendWelcomeEmail(user.email, user.name);

  const { response, statusCode } = successResponse(
    {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
      token,
    },
    "User registered successfully",
    201
  );

  res.status(statusCode).json(response);
});

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  // Find user và include password
  const user = await User.scope("withPassword").findOne({
    where: { email: email.toLowerCase() },
  });

  if (!user || !(await user.comparePassword(password))) {
    const { response, statusCode } = errorResponse(
      "Invalid email or password",
      401
    );
    return res.status(statusCode).json(response);
  }

  if (!user.isActive) {
    const { response, statusCode } = errorResponse(
      "Account is deactivated",
      401
    );
    return res.status(statusCode).json(response);
  }

  // Update last login
  await user.update({ lastLogin: new Date() });

  // Generate token
  const token = generateToken(user.id);

  const { response, statusCode } = successResponse(
    {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
      token,
    },
    "Login successful"
  );

  res.status(statusCode).json(response);
});

module.exports = {
  register,
  login,
};
```

### movieController.js - Movie Management

```javascript
const asyncHandler = require("express-async-handler");
const { Movie, Category, Review, Theater, Showtime } = require("../models");
const { Op } = require("sequelize");
const { uploadImage } = require("../config/cloudinary");

// @desc    Get all movies với filtering
// @route   GET /api/movies
// @access  Public
const getMovies = asyncHandler(async (req, res) => {
  const {
    page = 1,
    limit = 10,
    search,
    genre,
    status,
    sort = "releaseDate",
    order = "DESC",
  } = req.query;

  const offset = (page - 1) * limit;
  const whereConditions = {};

  // Search filter
  if (search) {
    whereConditions[Op.or] = [
      { title: { [Op.like]: `%${search}%` } },
      { description: { [Op.like]: `%${search}%` } },
      { director: { [Op.like]: `%${search}%` } },
    ];
  }

  // Genre filter (JSON array search trong SQL Server)
  if (genre) {
    whereConditions.genre = {
      [Op.like]: `%"${genre}"%`,
    };
  }

  // Status filter
  if (status) {
    whereConditions.status = status;
  }

  // Execute query
  const { count, rows: movies } = await Movie.findAndCountAll({
    where: whereConditions,
    offset: parseInt(offset),
    limit: parseInt(limit),
    order: [[sort, order.toUpperCase()]],
    include: [
      {
        model: Review,
        as: "reviews",
        attributes: ["id", "rating"],
        separate: true,
        limit: 5,
      },
    ],
    distinct: true,
  });

  const { response, statusCode } = successResponse(
    {
      movies,
      pagination: {
        total: count,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(count / limit),
        hasNext: page < Math.ceil(count / limit),
        hasPrev: page > 1,
      },
    },
    "Movies retrieved successfully"
  );

  res.status(statusCode).json(response);
});

// @desc    Create new movie
// @route   POST /api/movies
// @access  Private (Admin only)
const createMovie = asyncHandler(async (req, res) => {
  const {
    title,
    description,
    duration,
    genre,
    director,
    cast,
    releaseDate,
    rating,
    language,
    trailer,
  } = req.body;

  // Check if movie already exists
  const existingMovie = await Movie.findOne({
    where: { title },
  });

  if (existingMovie) {
    const { response, statusCode } = errorResponse(
      "Movie with this title already exists",
      400
    );
    return res.status(statusCode).json(response);
  }

  // Create movie
  const movie = await Movie.create({
    title,
    description,
    duration,
    genre,
    director,
    cast,
    releaseDate,
    rating,
    language,
    trailer,
  });

  const { response, statusCode } = successResponse(
    movie,
    "Movie created successfully",
    201
  );

  res.status(statusCode).json(response);
});

// @desc    Upload movie poster
// @route   POST /api/movies/:id/upload-image
// @access  Private (Admin only)
const uploadMovieImage = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const movie = await Movie.findByPk(id);

  if (!movie) {
    const { response, statusCode } = errorResponse("Movie not found", 404);
    return res.status(statusCode).json(response);
  }

  if (!req.file) {
    const { response, statusCode } = errorResponse("No image file provided", 400);
    return res.status(statusCode).json(response);
  }

  // Upload to Cloudinary
  const result = await uploadImage(req.file.buffer, {
    folder: "cinechao/movies",
    transformation: [{ width: 500, height: 750, crop: "fill" }],
  });

  // Update movie với poster info
  await movie.update({
    poster: {
      public_id: result.public_id,
      url: result.secure_url,
    },
  });

  const { response, statusCode } = successResponse(
    {
      poster: movie.poster,
    },
    "Movie poster uploaded successfully"
  );

  res.status(statusCode).json(response);
});

module.exports = {
  getMovies,
  createMovie,
  uploadMovieImage,
};
```

### bookingController.js - Booking System

```javascript
const asyncHandler = require("express-async-handler");
const { Booking, User, Movie, Showtime, Seat, BookingSeat, Theater } = require("../models");
const { sequelize } = require("../models");
const { sendBookingConfirmation } = require("../utils/email");

// @desc    Create new booking
// @route   POST /api/bookings
// @access  Private
const createBooking = asyncHandler(async (req, res) => {
  const { showtimeId, seats, paymentMethod } = req.body;
  const userId = req.user.id;

  // Start transaction
  const transaction = await sequelize.transaction();

  try {
    // Verify showtime exists
    const showtime = await Showtime.findByPk(showtimeId, {
      include: [
        { model: Movie, as: "movie" },
        { model: Theater, as: "theater" },
      ],
      transaction,
    });

    if (!showtime) {
      await transaction.rollback();
      const { response, statusCode } = errorResponse("Showtime not found", 404);
      return res.status(statusCode).json(response);
    }

    // Verify seats availability
    const seatIds = seats.map((seat) => seat.seatId);
    const existingBookings = await BookingSeat.findAll({
      where: {
        seatId: { [Op.in]: seatIds },
      },
      include: [
        {
          model: Booking,
          where: {
            showtimeId,
            status: { [Op.in]: ["pending", "confirmed"] },
          },
        },
      ],
      transaction,
    });

    if (existingBookings.length > 0) {
      await transaction.rollback();
      const { response, statusCode } = errorResponse(
        "Some seats are already booked",
        400
      );
      return res.status(statusCode).json(response);
    }

    // Calculate total price
    const totalPrice = seats.reduce((sum, seat) => sum + seat.price, 0);

    // Create booking
    const booking = await Booking.create(
      {
        userId,
        showtimeId,
        totalPrice,
        paymentMethod,
        status: "pending",
      },
      { transaction }
    );

    // Create booking seats
    const bookingSeats = await Promise.all(
      seats.map((seat) =>
        BookingSeat.create(
          {
            bookingId: booking.id,
            seatId: seat.seatId,
            price: seat.price,
          },
          { transaction }
        )
      )
    );

    // Commit transaction
    await transaction.commit();

    // Send confirmation email
    const bookingWithDetails = await Booking.findByPk(booking.id, {
      include: [
        { model: User, as: "user" },
        { model: Showtime, as: "showtime", include: ["movie", "theater"] },
        { model: Seat, as: "seats" },
      ],
    });

    await sendBookingConfirmation(
      bookingWithDetails.user.email,
      bookingWithDetails
    );

    const { response, statusCode } = successResponse(
      bookingWithDetails,
      "Booking created successfully",
      201
    );

    res.status(statusCode).json(response);
  } catch (error) {
    await transaction.rollback();
    throw error;
  }
});

// @desc    Get user bookings
// @route   GET /api/bookings
// @access  Private
const getBookings = asyncHandler(async (req, res) => {
  const { page = 1, limit = 10, status } = req.query;
  const offset = (page - 1) * limit;

  const whereConditions = {};

  // Non-admin users can only see their own bookings
  if (req.user.role !== "admin") {
    whereConditions.userId = req.user.id;
  }

  // Status filter
  if (status) {
    whereConditions.status = status;
  }

  const { count, rows: bookings } = await Booking.findAndCountAll({
    where: whereConditions,
    offset: parseInt(offset),
    limit: parseInt(limit),
    order: [["createdAt", "DESC"]],
    include: [
      {
        model: Showtime,
        as: "showtime",
        include: [
          { model: Movie, as: "movie", attributes: ["id", "title", "poster"] },
          { model: Theater, as: "theater", attributes: ["id", "name"] },
        ],
      },
      {
        model: Seat,
        as: "seats",
        attributes: ["id", "number", "row"],
        through: { attributes: ["price"] },
      },
    ],
  });

  const { response, statusCode } = successResponse(
    {
      bookings,
      pagination: {
        total: count,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(count / limit),
      },
    },
    "Bookings retrieved successfully"
  );

  res.status(statusCode).json(response);
});

module.exports = {
  createBooking,
  getBookings,
};
```

## 🛡️ Error Handling

### Sequelize Error Handling:

```javascript
const handleSequelizeError = (error) => {
  let message = "Database error";
  let statusCode = 500;

  // Validation error
  if (error.name === "SequelizeValidationError") {
    message = "Validation failed";
    statusCode = 400;
    const errors = error.errors.map((err) => ({
      field: err.path,
      message: err.message,
    }));
    return { message, statusCode, errors };
  }

  // Unique constraint error
  if (error.name === "SequelizeUniqueConstraintError") {
    message = "Duplicate entry";
    statusCode = 400;
  }

  // Foreign key constraint error
  if (error.name === "SequelizeForeignKeyConstraintError") {
    message = "Invalid reference";
    statusCode = 400;
  }

  return { message, statusCode };
};
```

## ✅ Validation Patterns

### Sequelize Model Validation:

```javascript
// In model definition
email: {
  type: DataTypes.STRING,
  allowNull: false,
  unique: true,
  validate: {
    isEmail: {
      msg: "Must be a valid email address",
    },
    notEmpty: {
      msg: "Email cannot be empty",
    },
  },
},
```

### Controller-level Validation:

```javascript
const { body, validationResult } = require("express-validator");

// Validation rules
const validateCreateMovie = [
  body("title").notEmpty().withMessage("Title is required"),
  body("duration").isInt({ min: 1 }).withMessage("Duration must be positive"),
  body("releaseDate").isISO8601().withMessage("Invalid date format"),
];

// Use in controller
const createMovie = asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      errors: errors.array(),
    });
  }
  // Continue...
});
```

## 🔐 Authorization Patterns

### Role-based Access:

```javascript
// Check admin role
const requireAdmin = (req, res, next) => {
  if (req.user.role !== "admin") {
    return res.status(403).json({
      success: false,
      message: "Admin access required",
    });
  }
  next();
};

// Resource ownership check
const checkOwnership = (Model) => {
  return asyncHandler(async (req, res, next) => {
    const { id } = req.params;
    const resource = await Model.findByPk(id);

    if (!resource) {
      return res.status(404).json({
        success: false,
        message: "Resource not found",
      });
    }

    if (resource.userId !== req.user.id && req.user.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    req.resource = resource;
    next();
  });
};
```

## 📊 Pagination & Filtering

### Advanced Query Builder:

```javascript
const buildQueryOptions = (req) => {
  const { page = 1, limit = 10, sort, order, ...filters } = req.query;
  const offset = (page - 1) * limit;

  const options = {
    offset: parseInt(offset),
    limit: parseInt(limit),
    where: {},
  };

  // Sorting
  if (sort) {
    options.order = [[sort, order?.toUpperCase() || "DESC"]];
  }

  // Dynamic filters
  Object.keys(filters).forEach((key) => {
    if (filters[key]) {
      options.where[key] = filters[key];
    }
  });

  return options;
};
```

## 🧪 Testing Controllers

```javascript
// controllers.test.js
const request = require("supertest");
const app = require("../app");
const { User, Movie } = require("../models");

describe("Movie Controller", () => {
  let authToken;
  let adminToken;

  beforeEach(async () => {
    // Setup test data
    const user = await User.create({
      name: "Test User",
      email: "test@example.com",
      password: "password123",
    });

    authToken = generateToken(user.id);
  });

  describe("GET /api/movies", () => {
    it("should return all movies", async () => {
      const response = await request(app)
        .get("/api/movies")
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.movies).toBeInstanceOf(Array);
    });

    it("should filter movies by status", async () => {
      const response = await request(app)
        .get("/api/movies?status=now-showing")
        .expect(200);

      expect(
        response.body.data.movies.every(
          (movie) => movie.status === "now-showing"
        )
      ).toBe(true);
    });
  });

  describe("POST /api/movies", () => {
    it("should create movie with admin token", async () => {
      const movieData = {
        title: "Test Movie",
        description: "Test Description",
        duration: 120,
        releaseDate: "2024-01-01",
        rating: "PG-13",
      };

      const response = await request(app)
        .post("/api/movies")
        .set("Authorization", `Bearer ${adminToken}`)
        .send(movieData)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data.title).toBe(movieData.title);
    });
  });
});
```

## 🔄 Best Practices

1. **Transaction Usage**: Sử dụng transactions cho complex operations
2. **Error Handling**: Consistent error responses
3. **Validation**: Validate data ở cả model và controller level
4. **Security**: Check permissions và ownership
5. **Performance**: Use includes và pagination appropriately
6. **Testing**: Test tất cả endpoints và edge cases
7. **Documentation**: Document API endpoints với Swagger
8. **Logging**: Log important operations cho debugging
