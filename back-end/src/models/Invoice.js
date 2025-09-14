module.exports = (sequelize, DataTypes) => {
  const Invoice = sequelize.define(
    "Invoice",
    {
      INVOICE_ID: {
        type: DataTypes.STRING(36),
        primaryKey: true,
        defaultValue: DataTypes.UUIDV4,
      },
      ACCOUNT_ID: {
        type: DataTypes.STRING(36),
        allowNull: true,
      },
      BOOKING_DATE: {
        type: DataTypes.DATE,
        allowNull: false,
      },
      TOTAL_AMOUNT: {
        type: DataTypes.DECIMAL(18, 2),
        allowNull: false,
      },
      USE_SCORE: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      ADD_SCORE: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      PROMOTION_ID: {
        type: DataTypes.STRING(36),
        allowNull: true,
      },
      PAYMENT_METHOD: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      MOVIE_ID: {
        type: DataTypes.STRING(36),
        allowNull: false,
      },
      MOVIE_SHOWTIME_ID: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      STATUS: {
        type: DataTypes.STRING(20),
        allowNull: false,
        defaultValue: "pending",
      },
      CREATED_AT: {
        type: DataTypes.DATE,
        allowNull: false,
      },
      PAYMENT_URL: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
    },
    {
      tableName: "INVOICE",
      timestamps: false,
      hooks: {
        beforeCreate: (invoice) => {
          if (invoice.USE_SCORE === undefined) invoice.USE_SCORE = 0;
          if (invoice.ADD_SCORE === undefined) invoice.ADD_SCORE = 0;
        },
      },
    }
  );

  Invoice.associate = function (models) {
    Invoice.belongsTo(models.Account, {
      foreignKey: "ACCOUNT_ID",
      as: "account",
    });
    Invoice.belongsTo(models.Promotion, {
      foreignKey: "PROMOTION_ID",
      as: "promotion",
    });
    Invoice.belongsTo(models.Movie, {
      foreignKey: "MOVIE_ID",
      as: "movie",
    });
    Invoice.belongsTo(models.MovieShowtime, {
      foreignKey: "MOVIE_SHOWTIME_ID",
      as: "movieShowtime",
    });
    Invoice.hasMany(models.InvoiceTicket, {
      foreignKey: "INVOICE_ID",
      as: "invoice_tickets",
    });
    Invoice.hasMany(models.InvoiceSeat, {
      foreignKey: "INVOICE_ID",
      as: "invoice_seats",
    });
    Invoice.hasMany(models.InvoiceFoodDrink, {
      foreignKey: "INVOICE_ID",
      as: "invoice_food_drinks",
    });
    Invoice.hasMany(models.ScoreLog, {
      foreignKey: "INVOICE_ID",
      as: "scoreLogs",
    });
  };

  return Invoice;
};
