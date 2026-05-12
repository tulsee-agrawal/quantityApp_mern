const express = require("express");

const router = express.Router();

const {
  convertQuantity,
  compareQuantity,
  arithmeticQuantity,
  getHistory,
} = require("../controllers/quantityController");

// router.post("/convert", convertQuantity);

// router.post("/compare", compareQuantity);

// router.post("/arithmetic", arithmeticQuantity);

// router.get("/history", getHistory);

const authMiddleware = require(
  "../middleware/authMiddleware"
);

router.post(
  "/convert",
  authMiddleware,
  convertQuantity
);

router.post(
  "/compare",
  authMiddleware,
  compareQuantity
);

router.post(
  "/arithmetic",
  authMiddleware,
  arithmeticQuantity
);

router.get(
  "/history",
  authMiddleware,
  getHistory
);
module.exports = router;