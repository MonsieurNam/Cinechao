const { DataTypes } = require("sequelize");

module.exports = (sequelize) => {
  const MovieShowtime = sequelize.define(
    "MovieShowtime",
    {
      movie_showtime_id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        field: "MOVIE_SHOWTIME_ID",
      },
      movie_id: {
        type: DataTypes.STRING(36),
        allowNull: false,
        field: "MOVIE_ID",
      },
      cinema_room_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        field: "CINEMA_ROOM_ID",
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
    },
    {
      timestamps: false,
      tableName: "MOVIE_SHOWTIME",
    }
  );

  MovieShowtime.associate = function (models) {
    // Một suất chiếu thuộc về một phim
    MovieShowtime.belongsTo(models.Movie, {
      foreignKey: "movie_id",
      targetKey: "movie_id",
      as: "movie",
    });

    // Một suất chiếu thuộc về một phòng chiếu
    MovieShowtime.belongsTo(models.CinemaRoom, {
      foreignKey: "cinema_room_id",
      targetKey: "cinema_room_id",
      as: "cinema_room",
    });

    // Các quan hệ hasMany
    MovieShowtime.hasMany(models.SeatMap, {
      foreignKey: "movie_showtime_id",
      as: "seat_maps",
    });
    MovieShowtime.hasMany(models.SeatHold, {
      foreignKey: "movie_showtime_id",
      as: "seat_holds",
    });
    MovieShowtime.hasMany(models.InvoiceTicket, {
      foreignKey: "movie_showtime_id",
      as: "invoice_tickets",
    });
    MovieShowtime.hasMany(models.ShowtimeSeat, {
      foreignKey: "showtime_id",
      sourceKey: "movie_showtime_id",
      as: "showtime_seats",
    });
  };

  return MovieShowtime;
};
