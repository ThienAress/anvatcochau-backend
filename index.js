require("dotenv").config();
const express = require("express");
const cors = require("cors");
require("./db");

const multer = require("multer");
const path = require("path");
const app = express();
const Order = require("./models/Order");
const Product = require("./models/Product");

const PORT = process.env.PORT || 5000;

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "uploads/");
  },

  filename: function (req, file, cb) {
    cb(null, Date.now() + path.extname(file.originalname));
  },
});

const upload = multer({ storage });

const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const Admin = require("./models/Admin");

app.use(
  cors({
    origin: ["https://anvatcochau.netlify.app", "http://localhost:5173"],
    methods: ["GET", "POST", "PUT", "DELETE"],
    credentials: true,
  }),
);
app.use(express.json());
app.use("/uploads", express.static("uploads"));

// Order
app.post("/api/orders", async (req, res) => {
  try {
    const order = new Order(req.body);

    await order.save();

    res.json({
      message: "Order saved successfully",
      order,
    });
  } catch (error) {
    res.status(500).json({
      error: "Failed to save order",
    });
  }
});

app.get("/api/orders", async (req, res) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch orders" });
  }
});

app.put("/api/orders/:id/confirm", async (req, res) => {
  try {
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status: "Preparing" },
      { new: true },
    );

    setTimeout(
      async () => {
        await Order.findByIdAndUpdate(req.params.id, { status: "Shipping" });
      },
      15 * 60 * 1000,
    ); // 15 phút

    res.json(order);
  } catch (error) {
    res.status(500).json({ error: "Confirm order failed" });
  }
});

app.put("/api/orders/:id/cancel", async (req, res) => {
  await Order.findByIdAndUpdate(req.params.id, { status: "Cancelled" });

  res.json({ message: "Order cancelled" });
});

app.put("/api/orders/:id/complete", async (req, res) => {
  await Order.findByIdAndUpdate(req.params.id, { status: "Completed" });

  res.json({ message: "Order completed" });
});

// Products
app.get("/api/products", async (req, res) => {
  const products = await Product.find();

  res.json(products);
});

app.post("/api/products", async (req, res) => {
  const product = new Product(req.body);

  await product.save();

  res.json(product);
});

app.put("/api/products/:id", async (req, res) => {
  const updated = await Product.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
  });

  res.json(updated);
});

app.delete("/api/products/:id", async (req, res) => {
  await Product.findByIdAndDelete(req.params.id);

  res.json({ message: "Deleted" });
});

// Upload
app.post("/api/upload", upload.single("image"), (req, res) => {
  res.json({
    imageUrl: `${req.protocol}://${req.get("host")}/uploads/${req.file.filename}`,
  });
});

// Admin
app.post("/api/admin/login", async (req, res) => {
  const { username, password } = req.body;

  const admin = await Admin.findOne({ username });

  if (!admin) {
    return res.status(401).json({ message: "Admin not found" });
  }

  const valid = await bcrypt.compare(password, admin.password);

  if (!valid) {
    return res.status(401).json({ message: "Wrong password" });
  }

  const token = jwt.sign(
    { id: admin._id, role: "admin" },
    process.env.JWT_SECRET,
    {
      expiresIn: "7d",
    },
  );

  res.json({ token });
});

app.get("/api/orders/:id", async (req, res) => {
  const order = await Order.findById(req.params.id);

  res.json(order);
});

app.delete("/api/orders/:id", async (req, res) => {
  await Order.findByIdAndDelete(req.params.id);

  res.json({ message: "Order deleted" });
});

app.get("/", (req, res) => {
  res.send("Backend server is running 🚀");
});

app.listen(PORT, () => {
  console.log("Server running on port", PORT);
});
