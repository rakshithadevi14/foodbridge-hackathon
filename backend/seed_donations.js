const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Food = require('./models/Food');
const User = require('./models/User');

dotenv.config();

const connectDB = async () => {
    try {
        const conn = await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/foodbridge');
        console.log(`MongoDB Connected: ${conn.connection.host}`);
    } catch (error) {
        console.error(`Error: ${error.message}`);
        process.exit(1);
    }
};

const sampleDonations = [
    {
        foodName: 'Dal Rice',
        quantity: 10,
        condition: 'cooked',
        location: 'Alkapuri, Vadodara, Gujarat',
        gst: '27AABCU9603R1ZM'
    },
    {
        foodName: 'Paneer Handi and Chapati',
        quantity: 8,
        condition: 'cooked',
        location: 'Sayajigunj, Vadodara, Gujarat',
        gst: '07AABCU9603R1ZN'
    },
    {
        foodName: 'Rice Bags',
        quantity: 50,
        condition: 'raw',
        location: 'Manjalpur, Vadodara, Gujarat',
        gst: '29AABCU9603R1ZO'
    },
    {
        foodName: 'Wheat Flour',
        quantity: 25,
        condition: 'raw',
        location: 'Fatehgunj, Vadodara, Gujarat',
        gst: '27AABCU9603R1ZP'
    },
    {
        foodName: 'Packaged Biscuits',
        quantity: 15,
        condition: 'packaged',
        location: 'Akota, Vadodara, Gujarat',
        gst: '33AABCU9603R1ZQ'
    },
    {
        foodName: 'Leftover Bread and Grains',
        quantity: 12,
        condition: 'feed',
        location: 'Gotri, Vadodara, Gujarat',
        gst: '24AABCU9603R1ZS'
    },
    {
        foodName: 'Vegetable Peels',
        quantity: 5,
        condition: 'compost',
        location: 'Vasna, Vadodara, Gujarat',
        gst: '36AABCU9603R1ZR'
    }
];

const seedDonations = async () => {
    try {
        await connectDB();

        // Find a restaurant user to assign donations to
        let restaurant = await User.findOne({ role: 'restaurant' });

        if (!restaurant) {
            console.log('No restaurant user found. Creating one...');
            const bcrypt = require('bcryptjs');
            const hashedPassword = await bcrypt.hash('123456', 10);

            restaurant = await User.create({
                name: 'Test Restaurant',
                email: 'restaurant@test.com',
                password: hashedPassword,
                role: 'restaurant',
                isVerified: true
            });
            console.log('✅ Created test restaurant user');
        }

        // Clear existing donations
        await Food.deleteMany({});
        console.log('🗑️  Cleared existing donations');

        // Create sample donations with varied dates
        const now = new Date();
        const donations = sampleDonations.map((donation, index) => ({
            ...donation,
            donor: restaurant._id,
            status: 'available',
            createdAt: new Date(now - index * 24 * 60 * 60 * 1000) // Each donation 1 day older
        }));

        await Food.insertMany(donations);
        console.log(`✅ Successfully created ${donations.length} sample donations!`);

        console.log('\n📋 Sample Donations:');
        donations.forEach((d, i) => {
            console.log(`${i + 1}. ${d.foodName} - ${d.quantity}kg (${d.condition})`);
        });

        console.log('\n🎉 Database seeded! You can now view these on the NGO dashboard.');
        process.exit(0);
    } catch (error) {
        console.error('Error seeding database:', error);
        process.exit(1);
    }
};

seedDonations();
