const mongoose = require("mongoose");

// Food donation schema
const FoodSchema = new mongoose.Schema(
  {
    foodName: String,
    quantity: Number,
    location: String,

    status: {
      type: String,
      enum: ["available", "claimed", "collected"],
      default: "available"
    },

    donor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User"
    },

    claimedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User"
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Food", FoodSchema);
