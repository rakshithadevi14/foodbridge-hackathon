const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');

// Load env vars
dotenv.config();

// Connect to DB
const connectDB = async () => {
    try {
        const conn = await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/foodbridge');
        console.log(`MongoDB Connected: ${conn.connection.host}`);
    } catch (error) {
        console.error(`Error: ${error.message}`);
        process.exit(1);
    }
};

const users = [
    {
        name: "Admin User",
        email: "admin@foodbridge.com",
        password: "password123",
        role: "admin"
    },
    {
        name: "Pizza Palace",
        email: "restaurant@foodbridge.com",
        password: "password123",
        role: "restaurant",
        gstNumber: "12ABCDE3456F1Z5"
    },
    {
        name: "Helping Hands NGO",
        email: "ngo@foodbridge.com",
        password: "password123",
        role: "ngo"
    },
    {
        name: "City Compost",
        email: "compost@foodbridge.com",
        password: "password123",
        role: "compost"
    }
];

const seedDB = async () => {
    try {
        await connectDB();

        // Clear existing users
        await User.deleteMany({});
        console.log('🗑️  Users cleared');

        // Create new users
        // Note: We use User.create instead of insertMany to ensure pre-save middleware (hashing) runs
        for (const user of users) {
            const newUser = new User(user);
            await newUser.save();
            console.log(`✅ Created ${user.role}: ${user.email}`);
        }

        console.log('✨ Database seeded successfully! Use these credentials to login.');
        process.exit();
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
};

seedDB();
