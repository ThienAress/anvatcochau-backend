require("./db");
const mongoose = require("mongoose");

mongoose
  .connect(
    "mongodb+srv://hoangthiengym99_db_user:Hello2104hn@cluster0.j3ozgwy.mongodb.net/snackstore",
  )
  .then(() => {
    console.log("MongoDB connected");
  })
  .catch((err) => {
    console.log(err);
  });

module.exports = mongoose;
