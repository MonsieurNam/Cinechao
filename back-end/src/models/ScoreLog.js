const { DataTypes } = require("sequelize");

module.exports = (sequelize) => {
  const ScoreLog = sequelize.define(
    "ScoreLog",
    {
      SCORE_ID: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        field: "SCORE_ID",
      },
      ACCOUNT_ID: {
        type: DataTypes.STRING(36),
        allowNull: false,
        field: "ACCOUNT_ID",
      },
      ACTION_TYPE: {
        type: DataTypes.STRING,
        allowNull: false,
        field: "ACTION_TYPE",
      },
      INVOICE_ID: {
        type: DataTypes.STRING(36),
        allowNull: true,
        field: "INVOICE_ID",
      },
      SCORE: {
        type: DataTypes.INTEGER,
        allowNull: false,
        field: "SCORE",
      },
      TIMESTAMP: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW,
        field: "TIMESTAMP",
      },
    },
    {
      timestamps: false,
      tableName: "SCORE_LOG",
    }
  );

  ScoreLog.associate = function (models) {
    ScoreLog.belongsTo(models.Account, {
      foreignKey: "ACCOUNT_ID",
      as: "account",
    });

    ScoreLog.belongsTo(models.Invoice, {
      foreignKey: "INVOICE_ID",
      as: "invoice",
    });
  };

  return ScoreLog;
};
