// src/models/MovieVersion.js (Đã sửa)
const { DataTypes } = require("sequelize");

module.exports = (sequelize) => {
  const MovieVersion = sequelize.define(
    "MovieVersion",
    {
      version_id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        field: "VERSION_ID",
      },
      version_name: {
        type: DataTypes.STRING,
        allowNull: false,
        field: "VERSION_NAME",
      },
      price: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
        field: "PRICE",
      },
    },
    {
      timestamps: false,
      tableName: "MOVIE_VERSION",
    }
  );

  MovieVersion.associate = function (models) {
    MovieVersion.hasMany(models.Movie, {
      foreignKey: "version_id",
      as: "movies",
    });
  };

  return MovieVersion;
};
