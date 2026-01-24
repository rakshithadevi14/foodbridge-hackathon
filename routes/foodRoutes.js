// 📦 Imports
const express = require("express");
const router = express.Router(); // ✅ THIS WAS MISSING
const Food = require("../models/Food");
const auth = require("../middleware/authMiddleware");
const roleCheck = require("../middleware/roleCheck");

// ===================================================
// 🍱 DONOR: Donate food
// POST /api/food
// ===================================================
router.post("/", auth, roleCheck(["donor"]), async (req, res) => {
  try {
    const { foodName, quantity, location } = req.body;

    const food = new Food({
      foodName,
      quantity,
      location,
      donor: req.user.id,
      status: "available"
    });

    await food.save();

    res.status(201).json({
      message: "Food donated successfully",
      food
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ===================================================
// 🏢 NGO: View available food by location
// GET /api/food/ngo/:location
// ===================================================
router.get("/ngo/:location", auth, roleCheck(["ngo"]), async (req, res) => {
  try {
    const foods = await Food.find({
      location: req.params.location,
      status: "available"
    });

    res.json(foods);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ===================================================
// 🤝 NGO: Accept / Claim food
// PUT /api/food/claim/:id
// ===================================================
router.put("/claim/:id", auth, roleCheck(["ngo"]), async (req, res) => {
  try {
    const food = await Food.findById(req.params.id);

    if (!food) {
      return res.status(404).json({ message: "Food not found" });
    }

    if (food.status !== "available") {
      return res.status(400).json({ message: "Food already claimed" });
    }

    food.status = "claimed";
    food.claimedBy = req.user.id;
    await food.save();

    res.json({
      success: true,
      message: "Food accepted successfully"
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ===================================================
// ♻️ COMPOST: Collect claimed food
// PUT /api/food/collect/:id
// ===================================================
router.put("/collect/:id", auth, roleCheck(["compost"]), async (req, res) => {
  try {
    const food = await Food.findById(req.params.id);

    if (!food) {
      return res.status(404).json({ message: "Food not found" });
    }

    if (food.status !== "claimed") {
      return res.status(400).json({ message: "Food not ready for compost" });
    }

    food.status = "collected";
    await food.save();

    res.json({ message: "Food sent to compost successfully" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ===================================================
// 📤 EXPORT ROUTER (CRITICAL)
// ===================================================
module.exports = router;
