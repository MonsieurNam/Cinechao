const { DataTypes } = require("sequelize");

module.exports = (sequelize) => {
  const Role = sequelize.define(
    "Role",
    {
      role_id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        field: "ROLE_ID",
      },
      role_name: {
        type: DataTypes.STRING,
        allowNull: false,
        field: "ROLE_NAME",
      },
    },
    {
      tableName: "ROLES",
      timestamps: false,
    }
  );

  Role.associate = function (models) {
    Role.hasMany(models.Account, {
      foreignKey: "role_id",
      as: "accounts",
    });
  };

  return Role;
};
