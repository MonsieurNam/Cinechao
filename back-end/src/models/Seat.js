const { DataTypes } = require("sequelize");

module.exports = (sequelize) => {
  const Seat = sequelize.define(
    "Seat",
    {
      seat_id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        field: "SEAT_ID",
      },
      seat_type_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        field: "SEAT_TYPE_ID",
      },
      seat_code: {
        type: DataTypes.STRING,
        allowNull: false,
        field: "SEAT_CODE",
      },
      is_active: {
        type: DataTypes.BOOLEAN,
        field: "IS_ACTIVE",
      },
      status: {
        type: DataTypes.STRING(20),
        allowNull: false,
        defaultValue: "available",
        field: "STATUS",
      },
    },
    {
      timestamps: false,
      tableName: "SEAT",
    }
  );

  Seat.associate = function (models) {
    Seat.belongsTo(models.SeatType, {
      foreignKey: "seat_type_id",
      as: "seatType",
    });

    Seat.hasMany(models.SeatMap, {
      foreignKey: "seat_id",
      as: "seatMaps",
    });

    Seat.hasMany(models.SeatHold, {
      foreignKey: "seat_id",
      as: "seatHolds",
    });

    Seat.hasMany(models.InvoiceTicket, {
      foreignKey: "seat_id",
      as: "invoiceTickets",
    });
    Seat.hasMany(models.ShowtimeSeat, {
      foreignKey: "seat_id",
      sourceKey: "seat_id",
      as: "showtime_seats",
    });
  };

  return Seat;
};
