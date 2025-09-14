module.exports = (sequelize, DataTypes) => {
  const InvoiceSeat = sequelize.define(
    "InvoiceSeat",
    {
      INVOICE_SEAT_ID: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      INVOICE_ID: {
        type: DataTypes.STRING(36),
        allowNull: false,
      },
      SEAT_ID: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
    },
    {
      tableName: "INVOICE_SEAT",
      timestamps: false,
    }
  );

  InvoiceSeat.associate = function (models) {
    InvoiceSeat.belongsTo(models.Invoice, {
      foreignKey: "INVOICE_ID",
      as: "invoice",
    });
    // Có thể thêm: InvoiceSeat.belongsTo(models.Seat, { foreignKey: 'SEAT_ID', as: 'seat' });
  };

  return InvoiceSeat;
};
