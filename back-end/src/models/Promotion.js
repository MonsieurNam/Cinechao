const { DataTypes } = require("sequelize");

module.exports = (sequelize) => {
  const Promotion = sequelize.define(
    "Promotion",
    {
      promotion_id: {
        type: DataTypes.STRING(36),
        primaryKey: true,
        defaultValue: DataTypes.UUIDV4,
        field: "PROMOTION_ID",
      },
      promotion_code: {
        type: DataTypes.STRING,
        allowNull: false,
        field: "PROMOTION_CODE",
      },
      title: {
        type: DataTypes.STRING,
        allowNull: false,
        field: "TITLE",
      },
      discount_level: {
        type: DataTypes.INTEGER,
        allowNull: false,
        field: "DISCOUNT_LEVEL",
      },
      detail: {
        type: DataTypes.TEXT,
        field: "DETAIL",
      },
      start_time: {
        type: DataTypes.DATE,
        allowNull: false,
        field: "START_TIME",
      },
      end_time: {
        type: DataTypes.DATE,
        allowNull: false,
        field: "END_TIME",
      },
      image: {
        type: DataTypes.STRING,
        field: "IMAGE",
      },
      quantity: {
        type: DataTypes.INTEGER,
        allowNull: false,
        field: "QUANTITY",
      },
    },
    {
      timestamps: false,
      tableName: "PROMOTION",
    }
  );

  Promotion.associate = function (models) {
    Promotion.hasMany(models.Invoice, {
      foreignKey: "promotion_id",
      as: "invoices",
    });
  };

  return Promotion;
};
