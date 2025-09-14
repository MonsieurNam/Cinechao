const { DataTypes } = require("sequelize");

module.exports = (sequelize) => {
  const SeatType = sequelize.define(
    "SeatType",
    {
      seat_type_id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        field: "SEAT_TYPE_ID",
      },
      seat_type_name: {
        type: DataTypes.STRING(20),
        allowNull: false,
        field: "SEAT_TYPE_NAME",
      },
      price: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
        field: "PRICE",
      },
    },
    {
      timestamps: false,
      tableName: "SEAT_TYPE",
    }
  );

  SeatType.associate = function (models) {
    SeatType.hasMany(models.Seat, {
      foreignKey: "seat_type_id",
      as: "seats",
    });
  };

  return SeatType;
};
