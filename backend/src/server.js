console.log("SERVER FILE LOADED");

const app = require("./app");

const PORT = 5050;

app.listen(PORT, () => {
  console.log("SERVER RUNNING ON PORT", PORT);
});
