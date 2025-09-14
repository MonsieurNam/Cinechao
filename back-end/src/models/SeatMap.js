const { DataTypes } = require("sequelize");

module.exports = (sequelize) => {
  const SeatMap = sequelize.define(
    "SeatMap",
    {
      SEAT_MAP_ID: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        field: "SEAT_MAP_ID",
      },
      CINEMA_ROOM_ID: {
        type: DataTypes.INTEGER,
        allowNull: false,
        field: "CINEMA_ROOM_ID",
      },
      SEAT_ID: {
        type: DataTypes.INTEGER,
        allowNull: false,
        field: "SEAT_ID",
      },
      MOVIE_SHOWTIME_ID: {
        type: DataTypes.INTEGER,
        allowNull: false,
        field: "MOVIE_SHOWTIME_ID",
      },
    },
    {
      timestamps: false,
      tableName: "SEAT_MAP",
      indexes: [
        {
          unique: true,
          fields: ["CINEMA_ROOM_ID", "SEAT_ID", "MOVIE_SHOWTIME_ID"],
        },
      ],
    }
  );

  SeatMap.associate = function (models) {
    SeatMap.belongsTo(models.CinemaRoom, {
      foreignKey: "CINEMA_ROOM_ID",
      as: "cinemaRoom",
    });

    SeatMap.belongsTo(models.Seat, {
      foreignKey: "SEAT_ID",
      as: "seat",
    });

    SeatMap.belongsTo(models.MovieShowtime, {
      foreignKey: "MOVIE_SHOWTIME_ID",
      as: "movieShowtime",
    });
  };

  return SeatMap;
};
