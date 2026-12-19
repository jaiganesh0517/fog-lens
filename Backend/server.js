require("dotenv").config();

const app = require("./src/app.js");

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`FogGuard Backend running on port ${PORT}`);
});