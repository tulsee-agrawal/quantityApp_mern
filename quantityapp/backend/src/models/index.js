const sequelize = require("../config/database");

const History = require("./History");
const User = require("./User");

const db = {};

db.sequelize = sequelize;

db.History = History;
db.User = User;

module.exports = db;