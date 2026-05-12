const conversionFactors = require("../utils/conversionData");

function convertTemperature(value, from, to) {
  if (from === to) return value;

  let celsius;

  if (from === "CELSIUS") {
    celsius = value;
  } else if (from === "FAHRENHEIT") {
    celsius = (value - 32) * (5 / 9);
  } else {
    celsius = value - 273.15;
  }

  if (to === "CELSIUS") {
    return celsius;
  } else if (to === "FAHRENHEIT") {
    return celsius * (9 / 5) + 32;
  } else {
    return celsius + 273.15;
  }
}

function convert(value, from, to) {
  if (
    ["CELSIUS", "FAHRENHEIT", "KELVIN"].includes(from)
  ) {
    return convertTemperature(value, from, to);
  }

  const baseValue = value * conversionFactors[from];

  return baseValue / conversionFactors[to];
}

function compare(value1, unit1, value2, unit2) {
  const converted = convert(value2, unit2, unit1);

  if (value1 > converted) return "GREATER";

  if (value1 < converted) return "LESS";

  return "EQUAL";
}

function arithmetic(value1, unit1, value2, unit2, arithmeticType) {
  const converted = convert(value2, unit2, unit1);

  switch (arithmeticType) {
    case "ADD":
      return value1 + converted;

    case "SUBTRACT":
      return value1 - converted;

    case "MULTIPLY":
      return value1 * converted;

    case "DIVIDE":
      return value1 / converted;

    default:
      throw new Error("Invalid arithmetic type");
  }
}

module.exports = {
  convert,
  compare,
  arithmetic,
};