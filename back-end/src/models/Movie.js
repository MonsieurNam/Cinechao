const { DataTypes } = require("sequelize");

module.exports = (sequelize) => {
  const Movie = sequelize.define(
    "Movie",
    {
      // Khóa chính
      movie_id: {
        type: DataTypes.STRING(36),
        primaryKey: true,
        field: "MOVIE_ID",
        defaultValue: DataTypes.UUIDV4,
      },
      // ... (các cột tên, đạo diễn, diễn viên, nội dung, ngày tháng, url, rating)
      movie_name_english: {
        type: DataTypes.STRING,
        field: "MOVIE_NAME_ENGLISH",
      },
      director: { type: DataTypes.STRING, field: "DIRECTOR" },
      actor: { type: DataTypes.STRING, field: "ACTOR" },
      content: { type: DataTypes.TEXT, field: "CONTENT" },
      from_date: {
        type: DataTypes.DATEONLY,
        field: "FROM_DATE",
      },
      to_date: { type: DataTypes.DATEONLY, field: "TO_DATE" },
      trailer_url: {
        type: DataTypes.STRING,
        field: "TRAILER_URL",
        validate: { isUrl: true },
      },
      poster_url: {
        type: DataTypes.STRING,
        field: "POSTER_URL",
        validate: { isUrl: true },
      },
      banner_url: {
        type: DataTypes.STRING,
        field: "BANNER_URL",
        allowNull: true,
        validate: {
          isUrl: function (value) {
            if (value && value.trim() !== "") {
              const urlRegex = /^https?:\/\/.+/;
              if (!urlRegex.test(value)) {
                throw new Error("Banner URL must be a valid URL");
              }
            }
          },
        },
      },
      rating: { type: DataTypes.INTEGER, field: "RATING" },
      duration: {
        type: DataTypes.INTEGER,
        field: "DURATION",
        allowNull: false,
        validate: {
          min: 1,
          max: 500, // Tối đa 500 phút (8h20)
        },
      },
      age_rating: {
        type: DataTypes.STRING(10),
        field: "AGE_RATING",
        allowNull: false,
        validate: {
          isIn: [["G", "PG", "PG-13", "R", "NC-17", "NR"]], // Các giá trị hợp lệ
        },
      },
      status: {
        type: DataTypes.TINYINT,
        field: "STATUS",
        allowNull: false,
        defaultValue: 1,
        validate: {
          isIn: [[0, 1]], // 0: inactive, 1: active
        },
      },

      // Khóa ngoại (CHỈ CÓ 2 CÁI)
      version_id: {
        type: DataTypes.INTEGER,
        field: "VERSION_ID",
      },
      company_id: {
        type: DataTypes.INTEGER,
        field: "COMPANY_ID",
      },

      // ĐÃ XÓA HOÀN TOÀN 'genresId' RA KHỎI ĐÂY
    },
    {
      timestamps: false,
      tableName: "MOVIE",
    }
  );

  Movie.associate = function (models) {
    // Quan hệ với MovieVersion và ProductionCompany
    Movie.belongsTo(models.MovieVersion, {
      foreignKey: "version_id",
      targetKey: "version_id",
      as: "version",
    });

    Movie.belongsTo(models.ProductionCompany, {
      foreignKey: "company_id",
      targetKey: "company_id",
      as: "company",
    });

    // Các quan hệ hasMany không cần thay đổi nếu khóa ngoại đã đúng
    Movie.hasMany(models.MovieShowtime, {
      foreignKey: "movie_id",
      as: "showtimes",
    });

    Movie.hasMany(models.InvoiceTicket, {
      foreignKey: "movie_id",
      as: "invoice_tickets",
    });
  };

  return Movie;
};
