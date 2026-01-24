const mongoose = require("mongoose");

// User schema for login & role-based access
const UserSchema = new mongoose.Schema({
  name: String,
  email: {
    type: String,
    unique: true
  },
  password: String,
  role: {
    type: String,
    enum: ["donor", "ngo", "compost", "admin"],
    required: true
  }
});

module.exports = mongoose.model("User", UserSchema);
