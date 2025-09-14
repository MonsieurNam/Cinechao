// src/models/index.js

"use strict";

const fs = require("fs");
const path = require("path");
const Sequelize = require("sequelize");
const basename = path.basename(__filename);
const db = {};

// Import sequelize instance đã được khởi tạo từ file config
const { sequelize } = require("../config/database");

fs.readdirSync(__dirname)
  .filter((file) => {
    return (
      file.indexOf(".") !== 0 && file !== basename && file.slice(-3) === ".js"
    );
  })
  .forEach((file) => {
    const model = require(path.join(__dirname, file))(
      sequelize,
      Sequelize.DataTypes
    );
    db[model.name] = model;
  });

Object.keys(db).forEach((modelName) => {
  if (db[modelName].associate) {
    db[modelName].associate(db);
  }
});

const InvoiceSeat = require("./InvoiceSeat")(sequelize, Sequelize.DataTypes);
const InvoiceFoodDrink = require("./InvoiceFoodDrink")(
  sequelize,
  Sequelize.DataTypes
);
const ShowtimeSeat = require("./ShowtimeSeat")(sequelize, Sequelize.DataTypes);

db.InvoiceSeat = InvoiceSeat;
db.InvoiceFoodDrink = InvoiceFoodDrink;
db.ShowtimeSeat = ShowtimeSeat;

if (InvoiceSeat.associate) InvoiceSeat.associate(db);
if (InvoiceFoodDrink.associate) InvoiceFoodDrink.associate(db);
if (ShowtimeSeat.associate) ShowtimeSeat.associate(db);

db.sequelize = sequelize;
db.Sequelize = Sequelize;

module.exports = db;
