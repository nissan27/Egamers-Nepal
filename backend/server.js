require("dotenv").config();
const express = require("express");
const cors = require("cors");
const productRoutes = require("./routes/productRoutes");
const authRoutes = require("./routes/authRoutes");
const orderRoutes = require("./routes/orderRoutes");
const paymentRoutes = require("./routes/paymentRoutes");
const giftCodeRoutes = require("./routes/giftCodeRoutes");
const testRoutes = require("./routes/testRoutes");
const testG2BulkRoutes = require("./routes/testG2BulkRoutes");

const app = express();
const PORT = process.env.PORT || 5001;

app.use(cors());
app.use(express.json());

app.use((req, res, next) => {
  console.log("Incoming request:", req.method, req.originalUrl);
  next();
});

app.get("/", (req, res) => {
  res.json({ message: "Gaming Store API is running" });
});

app.use("/api/products", productRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/gift-codes", giftCodeRoutes);
app.use("/api", testRoutes);
app.use("/api/test", testG2BulkRoutes);

console.log("Auth route mounted at /api/auth");
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
