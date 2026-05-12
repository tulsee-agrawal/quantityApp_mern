const quantityService = require("../services/quantityService");

const History = require("../models/History");

const convertQuantity = async (req, res) => {
  try {
    const { value1, unit1, unit2 } = req.body;

    const outputValue = quantityService.convert(
      value1,
      unit1,
      unit2
    );

    await History.create({
      operationType: "CONVERSION",
      value1,
      unit1,
      unit2,
      outputValue,
    });

    res.json({
      outputValue,
      unit2,
    });
  } catch (error) {
    res.status(400).json({
      message: error.message,
    });
  }
};

const compareQuantity = async (req, res) => {
  try {
    const { value1, unit1, value2, unit2 } = req.body;

    const outputValue = quantityService.compare(
      value1,
      unit1,
      value2,
      unit2
    );

    await History.create({
      operationType: "COMPARISON",
      value1,
      unit1,
      value2,
      unit2,
      outputValue,
    });

    res.json({
      outputValue,
    });
  } catch (error) {
    res.status(400).json({
      message: error.message,
    });
  }
};

const arithmeticQuantity = async (req, res) => {
  try {
    const {
      value1,
      unit1,
      value2,
      unit2,
      arithmeticType,
    } = req.body;

    const outputValue = quantityService.arithmetic(
      value1,
      unit1,
      value2,
      unit2,
      arithmeticType
    );

    await History.create({
      operationType: "ARITHMETIC",
      value1,
      unit1,
      value2,
      unit2,
      arithmeticType,
      outputValue,
    });

    res.json({
      outputValue,
      unit2: unit1,
    });
  } catch (error) {
    res.status(400).json({
      message: error.message,
    });
  }
};

const getHistory = async (req, res) => {
  try {
    const history = await History.findAll({
      order: [["createdAt", "DESC"]],
    });

    res.json(history);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

module.exports = {
  convertQuantity,
  compareQuantity,
  arithmeticQuantity,
  getHistory,
};