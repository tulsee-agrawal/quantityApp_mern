const { DataTypes } = require("sequelize");

const sequelize = require("../config/database");

const History = sequelize.define("History", {
  operationType: {
    type: DataTypes.STRING,
  },

  value1: {
    type: DataTypes.DOUBLE,
  },

  unit1: {
    type: DataTypes.STRING,
  },

  value2: {
    type: DataTypes.DOUBLE,
  },

  unit2: {
    type: DataTypes.STRING,
  },

  arithmeticType: {
    type: DataTypes.STRING,
  },

  outputValue: {
    type: DataTypes.STRING,
  },
});

module.exports = History;