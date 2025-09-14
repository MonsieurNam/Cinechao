"use strict";

const { DataTypes } = require("sequelize");

module.exports = (sequelize) => {
  const MovieGenres = sequelize.define(
    "MovieGenres",
    {
      movie_id: {
        type: DataTypes.STRING(36),
        allowNull: false,
        primaryKey: true,
        field: "MOVIE_ID",
        references: {
          model: "MOVIE",
          key: "MOVIE_ID",
        },
      },
      genres_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        primaryKey: true,
        field: "GENRES_ID",
        references: {
          model: "GENRES",
          key: "GENRES_ID",
        },
      },
    },
    {
      tableName: "MOVIE_GENRES",
      timestamps: false,
    }
  );

  MovieGenres.associate = function (models) {
    MovieGenres.belongsTo(models.Movie, {
      foreignKey: "movie_id",
      targetKey: "movie_id",
      as: "movie",
    });
    MovieGenres.belongsTo(models.Genres, {
      foreignKey: "genres_id",
      targetKey: "genresId",
      as: "genre",
    });
  };

  return MovieGenres;
};
