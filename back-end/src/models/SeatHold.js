const { DataTypes } = require("sequelize");

module.exports = (sequelize) => {
  const SeatHold = sequelize.define(
    "SeatHold",
    {
      SEAT_HOLD_ID: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        field: "SEAT_HOLD_ID",
      },
      MOVIE_SHOWTIME_ID: {
        type: DataTypes.INTEGER,
        allowNull: false,
        field: "MOVIE_SHOWTIME_ID",
      },
      SEAT_ID: {
        type: DataTypes.INTEGER,
        allowNull: false,
        field: "SEAT_ID",
      },
      ACCOUNT_ID: {
        type: DataTypes.STRING(36),
        allowNull: true,
        field: "ACCOUNT_ID",
      },
      HOLD_TIME: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW,
        field: "HOLD_TIME",
      },
      EXPIRE_TIME: {
        type: DataTypes.DATE,
        allowNull: false,
        field: "EXPIRE_TIME",
      },
    },
    {
      timestamps: false,
      tableName: "SEAT_HOLD",
    }
  );

  SeatHold.associate = function (models) {
    SeatHold.belongsTo(models.MovieShowtime, {
      foreignKey: "MOVIE_SHOWTIME_ID",
      as: "movieShowtime",
    });

    SeatHold.belongsTo(models.Seat, {
      foreignKey: "SEAT_ID",
      as: "seat",
    });

    SeatHold.belongsTo(models.Account, {
      foreignKey: "ACCOUNT_ID",
      as: "account",
    });
  };

  return SeatHold;
};
