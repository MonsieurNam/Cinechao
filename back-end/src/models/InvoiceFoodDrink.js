module.exports = (sequelize, DataTypes) => {
  const InvoiceFoodDrink = sequelize.define(
    "InvoiceFoodDrink",
    {
      INVOICE_FOODDRINK_ID: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      INVOICE_ID: {
        type: DataTypes.STRING(36),
        allowNull: false,
      },
      FOOD_DRINK_ID: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      QUANTITY: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
    },
    {
      tableName: "INVOICE_FOODDRINK",
      timestamps: false,
    }
  );

  InvoiceFoodDrink.associate = function (models) {
    InvoiceFoodDrink.belongsTo(models.Invoice, {
      foreignKey: "INVOICE_ID",
      as: "invoice",
    });
    // Có thể thêm: InvoiceFoodDrink.belongsTo(models.FoodDrink, { foreignKey: 'FOOD_DRINK_ID', as: 'foodDrink' });
  };

  return InvoiceFoodDrink;
};
