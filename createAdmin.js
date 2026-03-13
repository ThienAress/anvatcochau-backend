const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

require("./db");

const Admin = require("./models/Admin");

async function createAdmin() {
  const password = await bcrypt.hash("123456", 10);

  const admin = new Admin({
    username: "admin",
    password,
  });

  await admin.save();

  console.log("Admin created");

  process.exit();
}

createAdmin();
