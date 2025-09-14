# 🗄️ Models

> **Data Layer** - Sequelize models cho SQL Server database

## 📋 Mục đích

Models định nghĩa cấu trúc dữ liệu và quan hệ trong database:

- Schema definition với Sequelize
- Data validation và constraints
- Relationships (associations) giữa các tables
- Model methods và hooks
- Database migrations support

## 📁 Cấu trúc

```
models/
├── index.js           # Models initialization và associations
├── User.js            # User model
├── Movie.js           # Movie model  
├── Theater.js         # Theater và Room models
├── Booking.js         # Booking system models
├── Review.js          # Review và Rating models
├── Category.js        # Movie categories
└── Payment.js         # Payment records
```

## 🎯 Model Pattern

### Cấu trúc chuẩn cho Sequelize models:

```javascript
const { DataTypes } = require("sequelize");

module.exports = (sequelize) => {
  const ModelName = sequelize.define(
    "ModelName",
    {
      // Primary key (UUID)
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },

      // Required fields
      name: {
        type: DataTypes.STRING(100),
        allowNull: false,
        validate: {
          notEmpty: true,
          len: [2, 100],
        },
      },

      // Optional fields với default
      status: {
        type: DataTypes.ENUM("active", "inactive"),
        defaultValue: "active",
      },

      // JSON field
      metadata: {
        type: DataTypes.JSON,
        defaultValue: {},
      },

      // Timestamps (tự động)
      createdAt: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW,
      },
      updatedAt: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW,
      },
    },
    {
      // Model options
      tableName: "model_names",
      timestamps: true,
      paranoid: true, // Soft delete
      indexes: [
        {
          fields: ["status"],
        },
        {
          fields: ["createdAt"],
        },
      ],
    }
  );

  // Instance methods
  ModelName.prototype.toJSON = function () {
    const values = { ...this.get() };
    delete values.password; // Hide sensitive fields
    return values;
  };

  // Class methods
  ModelName.findActive = function () {
    return this.findAll({
      where: { status: "active" },
    });
  };

  // Associations (defined in index.js)
  ModelName.associate = function (models) {
    // Define associations here
  };

  return ModelName;
};
```

---

## 📚 Models chi tiết

### User.js - User Management

```javascript
const { DataTypes } = require("sequelize");
const bcrypt = require("bcryptjs");

module.exports = (sequelize) => {
  const User = sequelize.define(
    "User",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      name: {
        type: DataTypes.STRING(100),
        allowNull: false,
        validate: {
          notEmpty: true,
          len: [2, 100],
        },
      },
      email: {
        type: DataTypes.STRING(255),
        allowNull: false,
        unique: true,
        validate: {
          isEmail: true,
        },
      },
      password: {
        type: DataTypes.STRING(255),
        allowNull: false,
        validate: {
          len: [6, 255],
        },
      },
      role: {
        type: DataTypes.ENUM("customer", "employee", "admin"),
        defaultValue: "customer",
      },
      phone: {
        type: DataTypes.STRING(20),
        validate: {
          is: /^[0-9+\-\s()]+$/,
        },
      },
      avatar: {
        type: DataTypes.JSON,
        defaultValue: null,
      },
      isActive: {
        type: DataTypes.BOOLEAN,
        defaultValue: true,
      },
      emailVerified: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
      },
      emailVerificationToken: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      passwordResetToken: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      passwordResetExpires: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      lastLogin: {
        type: DataTypes.DATE,
        allowNull: true,
      },
    },
    {
      tableName: "users",
      timestamps: true,
      paranoid: true,
      hooks: {
        beforeCreate: async (user) => {
          if (user.password) {
            user.password = await bcrypt.hash(user.password, 12);
          }
        },
        beforeUpdate: async (user) => {
          if (user.changed("password")) {
            user.password = await bcrypt.hash(user.password, 12);
          }
        },
      },
      indexes: [
        {
          unique: true,
          fields: ["email"],
        },
        {
          fields: ["role"],
        },
        {
          fields: ["isActive"],
        },
      ],
    }
  );

  // Instance methods
  User.prototype.comparePassword = async function (candidatePassword) {
    return bcrypt.compare(candidatePassword, this.password);
  };

  User.prototype.toJSON = function () {
    const values = { ...this.get() };
    delete values.password;
    delete values.passwordResetToken;
    delete values.emailVerificationToken;
    return values;
  };

  // Class methods
  User.findByEmail = function (email) {
    return this.findOne({
      where: { email: email.toLowerCase() },
    });
  };

  User.findActive = function () {
    return this.findAll({
      where: { isActive: true },
    });
  };

  // Associations
  User.associate = function (models) {
    User.hasMany(models.Booking, {
      foreignKey: "userId",
      as: "bookings",
    });
    User.hasMany(models.Review, {
      foreignKey: "userId",
      as: "reviews",
    });
  };

  return User;
};
```

### Movie.js - Movie Management

```javascript
const { DataTypes } = require("sequelize");

module.exports = (sequelize) => {
  const Movie = sequelize.define(
    "Movie",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      title: {
        type: DataTypes.STRING(255),
        allowNull: false,
        validate: {
          notEmpty: true,
          len: [1, 255],
        },
      },
      description: {
        type: DataTypes.TEXT,
        allowNull: false,
      },
      duration: {
        type: DataTypes.INTEGER,
        allowNull: false,
        validate: {
          min: 1,
          max: 500,
        },
      },
      genre: {
        type: DataTypes.JSON,
        defaultValue: [],
        validate: {
          isArray(value) {
            if (!Array.isArray(value)) {
              throw new Error("Genre must be an array");
            }
          },
        },
      },
      director: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      cast: {
        type: DataTypes.JSON,
        defaultValue: [],
      },
      releaseDate: {
        type: DataTypes.DATE,
        allowNull: false,
      },
      rating: {
        type: DataTypes.ENUM("G", "PG", "PG-13", "R", "NC-17"),
        allowNull: false,
      },
      language: {
        type: DataTypes.STRING(50),
        defaultValue: "Vietnamese",
      },
      poster: {
        type: DataTypes.JSON,
        defaultValue: null,
      },
      trailer: {
        type: DataTypes.STRING(500),
        validate: {
          isUrl: true,
        },
      },
      status: {
        type: DataTypes.ENUM("coming-soon", "now-showing", "ended"),
        defaultValue: "coming-soon",
      },
      averageRating: {
        type: DataTypes.DECIMAL(3, 2),
        defaultValue: 0,
        validate: {
          min: 0,
          max: 5,
        },
      },
      totalReviews: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
        validate: {
          min: 0,
        },
      },
    },
    {
      tableName: "movies",
      timestamps: true,
      paranoid: true,
      hooks: {
        beforeSave: (movie) => {
          // Auto update status based on release date
          const now = new Date();
          const releaseDate = new Date(movie.releaseDate);

          if (releaseDate > now) {
            movie.status = "coming-soon";
          } else if (movie.status === "coming-soon") {
            movie.status = "now-showing";
          }
        },
      },
      indexes: [
        {
          fields: ["status"],
        },
        {
          fields: ["releaseDate"],
        },
        {
          fields: ["title"],
        },
        {
          fields: ["averageRating"],
        },
      ],
    }
  );

  // Instance methods
  Movie.prototype.updateRating = async function () {
    const reviews = await this.getReviews();
    if (reviews.length > 0) {
      const totalRating = reviews.reduce((sum, review) => sum + review.rating, 0);
      this.averageRating = (totalRating / reviews.length).toFixed(2);
      this.totalReviews = reviews.length;
      await this.save();
    }
  };

  // Class methods
  Movie.findByStatus = function (status) {
    return this.findAll({
      where: { status },
      order: [["releaseDate", "DESC"]],
    });
  };

  Movie.findNowShowing = function () {
    return this.findByStatus("now-showing");
  };

  Movie.search = function (query) {
    const { Op } = require("sequelize");
    return this.findAll({
      where: {
        [Op.or]: [
          { title: { [Op.like]: `%${query}%` } },
          { description: { [Op.like]: `%${query}%` } },
          { director: { [Op.like]: `%${query}%` } },
        ],
      },
    });
  };

  // Associations
  Movie.associate = function (models) {
    Movie.hasMany(models.Showtime, {
      foreignKey: "movieId",
      as: "showtimes",
    });
    Movie.hasMany(models.Review, {
      foreignKey: "movieId",
      as: "reviews",
    });
    Movie.belongsToMany(models.Category, {
      through: "MovieCategories",
      foreignKey: "movieId",
      as: "categories",
    });
  };

  return Movie;
};
```

### Theater.js - Theater Management

```javascript
const { DataTypes } = require("sequelize");

module.exports = (sequelize) => {
  const Theater = sequelize.define(
    "Theater",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      name: {
        type: DataTypes.STRING(255),
        allowNull: false,
      },
      address: {
        type: DataTypes.STRING(500),
        allowNull: false,
      },
      city: {
        type: DataTypes.STRING(100),
        allowNull: false,
      },
      district: {
        type: DataTypes.STRING(100),
        allowNull: true,
      },
      coordinates: {
        type: DataTypes.JSON,
        defaultValue: {},
        validate: {
          hasLatLng(value) {
            if (value && (!value.lat || !value.lng)) {
              throw new Error("Coordinates must have lat and lng");
            }
          },
        },
      },
      facilities: {
        type: DataTypes.JSON,
        defaultValue: [],
      },
      isActive: {
        type: DataTypes.BOOLEAN,
        defaultValue: true,
      },
    },
    {
      tableName: "theaters",
      timestamps: true,
      indexes: [
        {
          fields: ["city"],
        },
        {
          fields: ["isActive"],
        },
      ],
    }
  );

  // Room model
  const Room = sequelize.define(
    "Room",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      name: {
        type: DataTypes.STRING(100),
        allowNull: false,
      },
      type: {
        type: DataTypes.ENUM("2D", "3D", "IMAX", "VIP"),
        allowNull: false,
      },
      totalSeats: {
        type: DataTypes.INTEGER,
        allowNull: false,
        validate: {
          min: 1,
          max: 500,
        },
      },
      rows: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      seatsPerRow: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      seatMap: {
        type: DataTypes.JSON,
        defaultValue: {},
      },
      isActive: {
        type: DataTypes.BOOLEAN,
        defaultValue: true,
      },
    },
    {
      tableName: "rooms",
      timestamps: true,
    }
  );

  // Associations
  Theater.associate = function (models) {
    Theater.hasMany(models.Room, {
      foreignKey: "theaterId",
      as: "rooms",
    });
    Theater.hasMany(models.Showtime, {
      foreignKey: "theaterId",
      as: "showtimes",
    });
  };

  Room.associate = function (models) {
    Room.belongsTo(models.Theater, {
      foreignKey: "theaterId",
      as: "theater",
    });
    Room.hasMany(models.Showtime, {
      foreignKey: "roomId",
      as: "showtimes",
    });
  };

  return { Theater, Room };
};
```

### Booking.js - Booking System

```javascript
const { DataTypes } = require("sequelize");
const { v4: uuidv4 } = require("uuid");

module.exports = (sequelize) => {
  const Booking = sequelize.define(
    "Booking",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      bookingCode: {
        type: DataTypes.STRING(50),
        unique: true,
        allowNull: false,
      },
      userId: {
        type: DataTypes.UUID,
        allowNull: false,
      },
      showtimeId: {
        type: DataTypes.UUID,
        allowNull: false,
      },
      totalPrice: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
        validate: {
          min: 0,
        },
      },
      status: {
        type: DataTypes.ENUM("pending", "confirmed", "cancelled", "expired"),
        defaultValue: "pending",
      },
      paymentMethod: {
        type: DataTypes.ENUM("cash", "credit-card", "vnpay", "momo"),
        allowNull: false,
      },
      paymentStatus: {
        type: DataTypes.ENUM("pending", "paid", "failed", "refunded"),
        defaultValue: "pending",
      },
      expiresAt: {
        type: DataTypes.DATE,
        allowNull: false,
      },
      notes: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
    },
    {
      tableName: "bookings",
      timestamps: true,
      hooks: {
        beforeCreate: (booking) => {
          // Generate unique booking code
          booking.bookingCode = `BK${Date.now()}${uuidv4().slice(0, 8).toUpperCase()}`;

          // Set expiration time (15 minutes from creation)
          booking.expiresAt = new Date(Date.now() + 15 * 60 * 1000);
        },
      },
      indexes: [
        {
          unique: true,
          fields: ["bookingCode"],
        },
        {
          fields: ["userId"],
        },
        {
          fields: ["status"],
        },
        {
          fields: ["paymentStatus"],
        },
      ],
    }
  );

  // BookingSeat junction table
  const BookingSeat = sequelize.define(
    "BookingSeat",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      bookingId: {
        type: DataTypes.UUID,
        allowNull: false,
      },
      seatId: {
        type: DataTypes.UUID,
        allowNull: false,
      },
      price: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
      },
    },
    {
      tableName: "booking_seats",
      timestamps: true,
    }
  );

  // Instance methods
  Booking.prototype.isExpired = function () {
    return new Date() > this.expiresAt && this.status === "pending";
  };

  Booking.prototype.confirm = async function () {
    this.status = "confirmed";
    this.paymentStatus = "paid";
    await this.save();
  };

  Booking.prototype.cancel = async function () {
    this.status = "cancelled";
    await this.save();
  };

  // Class methods
  Booking.findByUser = function (userId) {
    return this.findAll({
      where: { userId },
      order: [["createdAt", "DESC"]],
    });
  };

  Booking.findExpired = function () {
    const { Op } = require("sequelize");
    return this.findAll({
      where: {
        status: "pending",
        expiresAt: { [Op.lt]: new Date() },
      },
    });
  };

  // Associations
  Booking.associate = function (models) {
    Booking.belongsTo(models.User, {
      foreignKey: "userId",
      as: "user",
    });
    Booking.belongsTo(models.Showtime, {
      foreignKey: "showtimeId",
      as: "showtime",
    });
    Booking.belongsToMany(models.Seat, {
      through: models.BookingSeat,
      foreignKey: "bookingId",
      as: "seats",
    });
  };

  BookingSeat.associate = function (models) {
    BookingSeat.belongsTo(models.Booking, {
      foreignKey: "bookingId",
    });
    BookingSeat.belongsTo(models.Seat, {
      foreignKey: "seatId",
    });
  };

  return { Booking, BookingSeat };
};
```

---

## 🔗 Model Relationships

### Association Patterns:

```javascript
// models/index.js
const { Sequelize } = require("sequelize");
const config = require("../config/database");

const sequelize = new Sequelize(config);

// Import models
const User = require("./User")(sequelize);
const Movie = require("./Movie")(sequelize);
const Theater = require("./Theater")(sequelize);
const { Booking } = require("./Booking")(sequelize);

// Define associations
const models = {
  User,
  Movie,
  Theater,
  Booking,
};

// Setup associations
Object.keys(models).forEach((modelName) => {
  if (models[modelName].associate) {
    models[modelName].associate(models);
  }
});

models.sequelize = sequelize;
models.Sequelize = Sequelize;

module.exports = models;
```

### Association Types:

```javascript
// One-to-Many
User.hasMany(Booking, { foreignKey: "userId", as: "bookings" });
Booking.belongsTo(User, { foreignKey: "userId", as: "user" });

// Many-to-Many
Movie.belongsToMany(Category, {
  through: "MovieCategories",
  foreignKey: "movieId",
  otherKey: "categoryId",
});

// One-to-One
User.hasOne(Profile, { foreignKey: "userId", as: "profile" });
Profile.belongsTo(User, { foreignKey: "userId", as: "user" });
```

---

## 🔧 Model Utilities

### Validation Patterns:

```javascript
// Custom validators
const validateEmail = {
  isEmail: {
    msg: "Must be a valid email address",
  },
  notEmpty: {
    msg: "Email cannot be empty",
  },
};

const validatePassword = {
  len: {
    args: [6, 100],
    msg: "Password must be between 6 and 100 characters",
  },
  isStrongPassword(value) {
    if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(value)) {
      throw new Error("Password must contain uppercase, lowercase and number");
    }
  },
};
```

### Hooks Usage:

```javascript
// Before create hook
beforeCreate: async (instance, options) => {
  instance.id = uuidv4();
  instance.slug = slugify(instance.title);
};

// After create hook
afterCreate: async (instance, options) => {
  // Send welcome email, log creation, etc.
  await emailService.sendWelcome(instance.email);
};

// Before update hook
beforeUpdate: async (instance, options) => {
  if (instance.changed("password")) {
    instance.password = await bcrypt.hash(instance.password, 12);
  }
};
```

### Scopes and Virtual Fields:

```javascript
// Scopes
Movie.addScope("active", {
  where: { status: "now-showing" },
});

Movie.addScope("withReviews", {
  include: [{ model: Review, as: "reviews" }],
});

// Virtual fields
Movie.prototype.getVirtual = DataTypes.VIRTUAL(DataTypes.STRING, [
  "title",
  "releaseDate",
]);
```

---

## 🧪 Testing Models

```javascript
// models.test.js
const { User, Movie } = require("../models");

describe("User Model", () => {
  it("should create user with valid data", async () => {
    const userData = {
      name: "John Doe",
      email: "john@example.com",
      password: "password123",
    };

    const user = await User.create(userData);

    expect(user.id).toBeDefined();
    expect(user.email).toBe(userData.email);
    expect(user.password).not.toBe(userData.password); // Should be hashed
  });

  it("should validate email format", async () => {
    const userData = {
      name: "John Doe",
      email: "invalid-email",
      password: "password123",
    };

    await expect(User.create(userData)).rejects.toThrow();
  });

  it("should compare passwords correctly", async () => {
    const user = await User.create({
      name: "John Doe",
      email: "john@example.com",
      password: "password123",
    });

    const isValid = await user.comparePassword("password123");
    expect(isValid).toBe(true);

    const isInvalid = await user.comparePassword("wrongpassword");
    expect(isInvalid).toBe(false);
  });
});

describe("Movie Model", () => {
  it("should update rating when reviews change", async () => {
    const movie = await Movie.create({
      title: "Test Movie",
      duration: 120,
      releaseDate: new Date(),
      rating: "PG-13",
    });

    // Add reviews and test rating update
    await movie.updateRating();
    expect(movie.averageRating).toBeDefined();
  });
});
```

---

## 🔄 Migration Patterns

### Create Migration:

```bash
# Generate migration file
npx sequelize-cli migration:generate --name create-users-table
```

```javascript
// migrations/20231201000000-create-users-table.js
module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable("users", {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        primaryKey: true,
      },
      name: {
        type: Sequelize.STRING(100),
        allowNull: false,
      },
      email: {
        type: Sequelize.STRING(255),
        allowNull: false,
        unique: true,
      },
      createdAt: {
        type: Sequelize.DATE,
        defaultValue: Sequelize.NOW,
      },
      updatedAt: {
        type: Sequelize.DATE,
        defaultValue: Sequelize.NOW,
      },
    });

    // Add indexes
    await queryInterface.addIndex("users", ["email"]);
    await queryInterface.addIndex("users", ["isActive"]);
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable("users");
  },
};
```

---

## 🔄 Best Practices

1. **UUID as Primary Keys**: Sử dụng UUID thay vì auto-increment integers
2. **Soft Delete**: Sử dụng `paranoid: true` cho soft deletes
3. **Validation**: Validate data ở model level
4. **Indexes**: Thêm indexes cho các fields thường query
5. **Hooks**: Sử dụng hooks cho business logic
6. **Associations**: Define associations rõ ràng
7. **Scopes**: Sử dụng scopes cho reusable queries
8. **Testing**: Test tất cả model methods và validations
