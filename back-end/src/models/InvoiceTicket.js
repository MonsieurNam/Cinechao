module.exports = (sequelize, DataTypes) => {
  const InvoiceTicket = sequelize.define(
    "InvoiceTicket",
    {
      INVOICE_TICKET_ID: {
        type: DataTypes.STRING(36),
        primaryKey: true,
        defaultValue: DataTypes.UUIDV4,
      },
      INVOICE_TICKET_CODE: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      INVOICE_ID: {
        type: DataTypes.STRING(36),
        allowNull: false,
        references: {
          model: "INVOICE",
          key: "INVOICE_ID",
        },
      },
      MOVIE_ID: {
        type: DataTypes.STRING(36),
        allowNull: true,
      },
      SEAT_ID: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      FOOD_DRINK_ID: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      MOVIE_SHOWTIME_ID: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      IS_SCORE_CONVERTED: {
        type: DataTypes.BOOLEAN,
        allowNull: true,
      },
      STATUS: {
        type: DataTypes.STRING(20),
        allowNull: true,
      },
      PRICE: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: true,
      },
      QR_CODE: {
        type: DataTypes.STRING,
        allowNull: true,
      },
    },
    {
      tableName: "INVOICE_TICKET",
      timestamps: false,
    }
  );

  InvoiceTicket.associate = function (models) {
    InvoiceTicket.belongsTo(models.Invoice, {
      foreignKey: "INVOICE_ID",
      as: "invoice",
    });
  };

  return InvoiceTicket;
};
