const { DataTypes } = require("sequelize");

module.exports = (sequelize) => {
  const ShowtimeSeat = sequelize.define(
    "ShowtimeSeat",
    {
      showtime_id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        allowNull: false,
        field: "SHOWTIME_ID",
      },
      seat_id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        allowNull: false,
        field: "SEAT_ID",
      },
      status: {
        type: DataTypes.STRING(20),
        allowNull: false,
        defaultValue: "available",
        field: "STATUS",
        validate: {
          isIn: [["available", "booked", "holded"]],
        },
      },
      booked_by: {
        type: DataTypes.INTEGER,
        allowNull: true,
        field: "BOOKED_BY",
      },
      booked_at: {
        type: DataTypes.DATE,
        allowNull: true,
        field: "BOOKED_AT",
      },
    },
    {
      timestamps: false,
      tableName: "SHOWTIMESEAT",
      indexes: [
        {
          fields: ["showtime_id"],
          name: "idx_ss_showtime",
        },
        {
          fields: ["seat_id"],
          name: "idx_ss_seat",
        },
        {
          fields: ["status"],
          name: "idx_ss_status",
        },
      ],
    }
  );

  ShowtimeSeat.associate = function (models) {
    // Belongs to MovieShowtime (showtime)
    ShowtimeSeat.belongsTo(models.MovieShowtime, {
      foreignKey: "showtime_id",
      targetKey: "movie_showtime_id",
      as: "showtime",
    });

    // Belongs to Seat
    ShowtimeSeat.belongsTo(models.Seat, {
      foreignKey: "seat_id",
      targetKey: "seat_id",
      as: "seat",
    });

    // Belongs to Account (user who booked)
    ShowtimeSeat.belongsTo(models.Account, {
      foreignKey: "booked_by",
      targetKey: "account_id",
      as: "bookedByUser",
    });
  };

  return ShowtimeSeat;
};
