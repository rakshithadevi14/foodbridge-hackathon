// ===============================
// Load environment variables
// ===============================
console.log("🔥 RUNNING UPDATED SERVER.JS 🔥");
require("dotenv").config();

// ===============================
// Core imports
// ===============================
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const http = require("http");
const { Server } = require("socket.io");

// ===============================
// Initialize app
// ===============================
const app = express();
const server = http.createServer(app);

// ===============================
// Socket.IO setup
// ===============================
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST", "PUT"]
  }
});

// ===============================
// Middlewares
// ===============================
app.use(cors());
app.use(express.json());

// ===============================
// PORT
// ===============================
const PORT = process.env.PORT || 5000;

// ===============================
// MongoDB Connection
// ===============================
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("🟢 MongoDB connected"))
  .catch((err) => console.error("🔴 MongoDB error:", err));

// ===============================
// Food Schema & Model
// ===============================
const foodSchema = new mongoose.Schema({
  restaurantName: { type: String, required: true },
  foodItem: { type: String, required: true },
  quantity: { type: Number, required: true },
  gst: { type: String, required: true },
  condition: { type: String, required: true },
  target: { type: String, required: true },
  status: { type: String, default: "available" },
  address: { type: String, required: true },

  // ✅ COLLECTOR LOCATION (NGO / COMPOST)
  collectorLocation: {
    lat: Number,
    lng: Number
  },

  createdAt: { type: Date, default: Date.now }
});

const Food = mongoose.model("Food", foodSchema);

// ===============================
// Socket.IO Events
// ===============================
io.on("connection", (socket) => {
  console.log("🟢 Client connected:", socket.id);

  socket.on("sendLocation", async ({ foodId, location }) => {
    try {
      const updatedFood = await Food.findByIdAndUpdate(
        foodId,
        { collectorLocation: location },
        { new: true }
      );

      io.emit("locationUpdated", {
        foodId,
        location: updatedFood.collectorLocation
      });

      console.log("📍 Location saved:", location);
    } catch (err) {
      console.error("🔴 Location update failed:", err.message);
    }
  });

  socket.on("disconnect", () => {
    console.log("🔴 Client disconnected:", socket.id);
  });
});

// ===============================
// Health Routes
// ===============================
app.get("/", (req, res) => {
  res.send("🍽️ FoodBridge Backend is running");
});

app.get("/health", (req, res) => {
  res.json({ status: "OK", port: PORT });
});

// ===============================
// ADD FOOD
// ===============================
app.post("/api/food/add", async (req, res) => {
  try {
    let {
      restaurantName,
      foodItem,
      quantity,
      gst,
      condition,
      address
    } = req.body;

    if (!restaurantName || !foodItem || !quantity || !gst || !condition || !address) {
      return res.status(400).json({ message: "All fields are required" });
    }

    quantity = Number(quantity);
    if (isNaN(quantity) || quantity < 3) {
      return res.status(400).json({ message: "Minimum donation quantity is 3 kg" });
    }

    condition = condition.toLowerCase();
    const target = condition === "edible" ? "ngo" : "compost";

    const newFood = new Food({
      restaurantName,
      foodItem,
      quantity,
      gst,
      condition,
      target,
      address
    });

    await newFood.save();
    io.emit("foodAdded", newFood);

    res.json({ message: "Food submitted successfully", data: newFood });
  } catch (err) {
    res.status(500).json({ message: "Failed to submit food", error: err.message });
  }
});

// ===============================
// FETCH NGO FOOD
// ===============================
app.get("/api/food/ngo", async (req, res) => {
  const food = await Food.find({ target: "ngo", status: "available" });
  res.json(food);
});

// ===============================
// FETCH COMPOST FOOD
// ===============================
app.get("/api/food/compost", async (req, res) => {
  const food = await Food.find({ target: "compost", status: "available" });
  res.json(food);
});
// ===============================
// STEP 3: GET FOOD WITH LOCATION
// ===============================
app.get("/api/food/:id", async (req, res) => {
  try {
    const food = await Food.findById(req.params.id);
    if (!food) {
      return res.status(404).json({ message: "Food not found" });
    }
    res.json(food);
  } catch (err) {
    res.status(500).json({ message: "Error fetching food" });
  }
});

// ===============================
// GET SINGLE FOOD
// ===============================
app.get("/api/food/:id", async (req, res) => {
  const food = await Food.findById(req.params.id);
  if (!food) return res.status(404).json({ message: "Food not found" });
  res.json(food);
});

// ===============================
// CLAIM FOOD
// ===============================
app.put("/api/food/claim/:id", async (req, res) => {
  const food = await Food.findById(req.params.id);
  if (!food) return res.status(404).json({ message: "Food not found" });

  food.status = "claimed";
  await food.save();

  io.emit("foodUpdated", food);
  res.json({ message: "Food claimed successfully", data: food });
});

// ===============================
// Start Server
// ===============================
server.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
