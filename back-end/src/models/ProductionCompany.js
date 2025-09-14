// src/models/ProductionCompany.js (Đã sửa)
const { DataTypes } = require("sequelize");

module.exports = (sequelize) => {
  const ProductionCompany = sequelize.define(
    "ProductionCompany",
    {
      company_id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        field: "COMPANY_ID",
      },
      company_name: {
        type: DataTypes.STRING,
        allowNull: false,
        field: "COMPANY_NAME",
      },
      address: {
        type: DataTypes.STRING,
        field: "ADDRESS",
      },
      phone: {
        type: DataTypes.STRING,
        field: "PHONE",
      },
      email: {
        type: DataTypes.STRING,
        field: "EMAIL",
        validate: {
          isEmail: true,
        },
      },
    },
    {
      timestamps: false,
      tableName: "PRODUCTION_COMPANY",
    }
  );

  ProductionCompany.associate = function (models) {
    ProductionCompany.hasMany(models.Movie, {
      foreignKey: "company_id",
      as: "movies",
    });
  };

  return ProductionCompany;
};
