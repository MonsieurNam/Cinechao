// src/models/Feedback.js (ĐÃ SỬA LỖI)

const { DataTypes, Sequelize } = require("sequelize"); // Import thêm Sequelize

module.exports = (sequelize) => {
  const Feedback = sequelize.define(
    "Feedback",
    {
      feedback_id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true, field: 'FEEDBACK_ID' },
      account_id: { type: DataTypes.STRING(36), allowNull: false, field: 'ACCOUNT_ID' },
      movie_id: { type: DataTypes.STRING(36), allowNull: false, field: 'MOVIE_ID' },
      rating: { type: DataTypes.INTEGER, allowNull: false, field: 'RATING', validate: { min: 1, max: 5 } },
      comment: { type: DataTypes.STRING(1000), allowNull: true, field: 'COMMENT' },
      
      // [SỬA LỖI]
      // Sử dụng hàm GETDATE() của SQL Server
      created_at: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('GETDATE()'),
        field: 'CREATE_AT'
      },
      updated_at: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('GETDATE()'),
        field: 'UPDATE_AT'
      },
    },
    {
      tableName: "FEEDBACK",
      // [SỬA LỖI]
      // Bỏ timestamps vì chúng ta đã tự định nghĩa created_at và updated_at
      timestamps: false,
    }
  );

  Feedback.associate = function (models) {
    Feedback.belongsTo(models.Account, {
      foreignKey: "account_id",
      targetKey: "account_id", 
      as: "account",
    });
    Feedback.belongsTo(models.Movie, {
      foreignKey: "movie_id",
      targetKey: "movie_id",
      as: "movie",
    });
  };

  return Feedback;
};