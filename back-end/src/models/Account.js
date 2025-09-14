const { DataTypes, Sequelize } = require("sequelize");

module.exports = (sequelize) => {
  const Account = sequelize.define(
    "Account",
    {
      account_id: {
        type: DataTypes.STRING(36),
        primaryKey: true,
        defaultValue: DataTypes.UUIDV4,
        field: "ACCOUNT_ID",
      },
      username: {
        type: DataTypes.STRING,
        allowNull: false,
        field: "USERNAME",
      },
      password_hash: {
        type: DataTypes.STRING,
        allowNull: false,
        field: "PASSWORD_HASH",
      },
      email: {
        type: DataTypes.STRING,
        allowNull: false,
        field: "EMAIL",
      },
      full_name: {
        type: DataTypes.STRING,
        allowNull: false,
        field: "FULL_NAME",
      },
      phone_number: {
        type: DataTypes.STRING,
        allowNull: true,
        field: "PHONE_NUMBER",
      },
      address_detail: {
        type: DataTypes.STRING,
        allowNull: true,
        field: "ADDRESS_DETAIL",
      },
      avatar_url: {
        type: DataTypes.STRING(500),
        allowNull: true,
        field: "AVATAR_URL",
      },
      role_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        field: "ROLE_ID",
      },
      status: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 1,
        field: "STATUS",
      },
      created_at: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal("GETDATE()"),
        field: "CREATED_AT",
      },
    },
    {
      timestamps: false,
      tableName: "ACCOUNT",
      indexes: [
        {
          unique: true,
          fields: ["USERNAME"],
        },
        {
          unique: true,
          fields: ["EMAIL"],
        },
      ],
    }
  );

  Account.associate = function (models) {
    Account.belongsTo(models.Role, {
      foreignKey: "role_id",
      as: "role",
    });

    Account.hasMany(models.SeatHold, {
      foreignKey: "account_id",
      as: "seatHolds",
    });

    Account.hasMany(models.Invoice, {
      foreignKey: "account_id",
      as: "invoices",
    });

    Account.hasMany(models.ScoreLog, {
      foreignKey: "account_id",
      as: "scoreLogs",
    });
    Account.hasMany(models.ShowtimeSeat, {
      foreignKey: "booked_by",
      sourceKey: "account_id",
      as: "booked_seats",
    });
  };

  return Account;
};
