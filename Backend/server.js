const app = require("./src/app.js");

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`FogLens Backend running on port ${PORT}`);
});