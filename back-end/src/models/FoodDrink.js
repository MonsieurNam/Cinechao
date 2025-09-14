// src/models/FoodDrink.js

const { DataTypes } = require("sequelize");

module.exports = (sequelize) => {
  const FoodDrink = sequelize.define(
    "FoodDrink",
    {
      // Dùng camelCase cho thuộc tính
      foodDrinkId: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        field: "FOOD_DRINK_ID", // Map với tên cột trong DB
      },
      foodDrinkName: {
        type: DataTypes.STRING,
        allowNull: false,
        field: "FOOD_DRINK_NAME",
      },
      quantity: {
        type: DataTypes.INTEGER,
        allowNull: false,
        field: "QUANTITY",
      },
      price: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
        field: "PRICE",
      },
      type: {
        type: DataTypes.STRING,
        allowNull: true,
        field: "TYPE",
      },
      status: {
        type: DataTypes.INTEGER,
        allowNull: true,
        defaultValue: 1,
        field: "STATUS",
      },
      food_drink_url: {
        type: DataTypes.STRING,
        allowNull: true,
        field: "FOOD_DRINK_URL",
      },
    },
    {
      timestamps: false,
      tableName: "food_drink",
    }
  );

  FoodDrink.associate = function (models) {
    // Ví dụ: Một sản phẩm có thể thuộc nhiều vé trong hóa đơn
    FoodDrink.hasMany(models.InvoiceTicket, {
      foreignKey: "foodDrinkId", // Khóa ngoại trong model InvoiceTicket
      as: "invoiceTickets",
    });
  };

  return FoodDrink;
};
