const express = require("express");

const cors = require("cors");

const quantityRoutes = require("./routes/quantityRoutes");
const authRoutes = require("./routes/authRoutes");

const app = express();

app.use(cors());

app.use(express.json());

app.use("/api/quantity", quantityRoutes);
app.use("/api/auth", authRoutes);

module.exports = app;