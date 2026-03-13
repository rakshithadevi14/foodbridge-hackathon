// 🚀 Core imports
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const dotenv = require("dotenv");
const http = require("http");
const { Server } = require("socket.io");

// 🛡️ Security imports
const helmet = require("helmet");
const mongoSanitize = require("express-mongo-sanitize");
const rateLimit = require("express-rate-limit");

// 🌱 Load environment variables FIRST
dotenv.config();

// 🧠 Initialize app
const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

// Make io accessible to routes
app.set("io", io);

// ==========================
// 🧩 GLOBAL MIDDLEWARE
// ==========================

// 🛡️ Security Middleware
app.use(helmet());
app.use(mongoSanitize());

// 🚦 Rate Limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: "Too many requests from this IP, please try again later."
});

app.use("/api", limiter);

app.use(cors());
app.use(express.json());

// ==========================
// 📂 ROUTE IMPORTS
// ==========================
const authRoutes = require("./routes/authRoutes");
const adminRoutes = require("./routes/adminRoutes");
const foodRoutes = require("./routes/foodRoutes");
const trackingRoutes = require("./routes/tracking");

// ==========================
// 🛣️ ROUTE MOUNTS
// ==========================
app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/food", foodRoutes);
app.use("/api/tracking", trackingRoutes);

// ==========================
// 🔌 SOCKET.IO EVENTS
// ==========================
io.on("connection", (socket) => {
  console.log("📡 Client connected:", socket.id);

  socket.on("location:subscribe", (trackingId) => {
    socket.join(`tracking:${trackingId}`);
    console.log(`📍 Client ${socket.id} subscribed to tracking ${trackingId}`);
  });

  socket.on("location:unsubscribe", (trackingId) => {
    socket.leave(`tracking:${trackingId}`);
    console.log(`📍 Client ${socket.id} unsubscribed from tracking ${trackingId}`);
  });

  socket.on("disconnect", () => {
    console.log("📡 Client disconnected:", socket.id);
  });
});

// ==========================
// 🧪 TEST ROUTE
// ==========================
app.get("/", (req, res) => {
  res.send("FoodBridge Backend is running 🚀");
});

// ==========================
// 🗄️ MONGODB CONNECTION
// ==========================
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB connected ✅");
  })
  .catch((err) => {
    console.error("MongoDB connection error ❌", err.message);
  });

// ==========================
// 🔊 START SERVER
// ==========================

const PORT = process.env.PORT || 5001;

server.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});