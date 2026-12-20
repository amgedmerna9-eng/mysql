const express = require("express");
const app = express();
const PORT = 3000;
// mysql2

const bootstrap = require("./bootstrap.js");
bootstrap(app, express);
app.listen(PORT, () => {
  console.log("server is running", PORT);
});
