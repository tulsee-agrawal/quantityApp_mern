require("dotenv").config();

const app = require("./src/app");

const db = require("./src/models");

const PORT = process.env.PORT || 8080;

db.sequelize
  .sync()
  .then(() => {
    console.log("Database Connected");

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.log(err);
  });