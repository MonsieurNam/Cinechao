// src/models/Genres.js (Đã sửa)
const { DataTypes } = require("sequelize");

module.exports = (sequelize) => {
  const Genres = sequelize.define(
    "Genres",
    {
      genresId: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        field: "GENRES_ID",
      },
      genresName: {
        type: DataTypes.STRING,
        allowNull: false,
        field: "GENRES_NAME",
      },
    },
    {
      timestamps: false,
      tableName: "GENRES",
    }
  );

  // Genres.associate = function (models) {
  //   Genres.hasMany(models.Movie, {
  //     // foreignKey trỏ đến tên thuộc tính trong model Movie
  //     foreignKey: "genresId",
  //     as: "movies",
  //   });
  // };

  return Genres;
};
