// src/models/CinemaRoom.js
const { DataTypes } = require("sequelize");

module.exports = (sequelize) => {
  const CinemaRoom = sequelize.define(
    "CinemaRoom",
    {
      cinema_room_id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        field: "CINEMA_ROOM_ID",
      },
      cinema_room_name: {
        type: DataTypes.STRING,
        allowNull: false,
        field: "CINEMA_ROOM_NAME",
      },
    },
    {
      timestamps: false,
      tableName: "CINEMA_ROOM",
    }
  );

  CinemaRoom.associate = function (models) {
    // Một phòng chiếu có nhiều suất chiếu
    CinemaRoom.hasMany(models.MovieShowtime, {
      foreignKey: "cinema_room_id",
      as: "showtimes",
    });

    CinemaRoom.hasMany(models.SeatMap, {
      foreignKey: "cinema_room_id",
      as: "seat_maps",
    });
  };

  return CinemaRoom;
};
