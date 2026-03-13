const mongoose = require('mongoose');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config();

// Connect to Database
const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/foodbridge');
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

// Import Models
const User = require('./models/User');
const Food = require('./models/Food');
// const Tracking = require('./models/Tracking'); // Assuming this exists based on file list

const resetData = async () => {
  try {
    await connectDB();

    console.log('🗑️  Clearing database...');

    // Delete all data
    await User.deleteMany({});
    console.log('✅ Users cleared');

    await Food.deleteMany({});
    console.log('✅ Food donations cleared');
    
    // Check if Tracking model exists and clear it if possible
    try {
        const Tracking = require('./models/Tracking');
        await Tracking.deleteMany({});
        console.log('✅ Tracking data cleared');
    } catch (e) {
        console.log('⚠️  Tracking model not found or error clearing it (skipping)');
    }

    console.log('✨ Database successfully reset! You can now start fresh.');
    process.exit();
  } catch (error) {
    console.error(`❌ Error with data import: ${error.message}`);
    process.exit(1);
  }
};

resetData();
