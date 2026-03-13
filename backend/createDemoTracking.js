// 🧪 Demo script to create sample tracking data for testing

const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config();

// Import models
const Tracking = require('./models/Tracking');
const User = require('./models/User');
const Food = require('./models/Food');

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log('✅ MongoDB connected'))
    .catch(err => console.error('❌ MongoDB error:', err));

async function createDemoData() {
    try {
        console.log('🚀 Creating demo tracking data...');

        // Find or create a demo user (driver)
        let driver = await User.findOne({ email: 'driver@test.com' });
        if (!driver) {
            driver = await User.create({
                name: 'Demo Driver',
                email: 'driver@test.com',
                password: 'hashed_password_placeholder',
                role: 'ngo',
                verified: true
            });
            console.log('✅ Created demo driver');
        }

        // Create demo tracking entries
        const demoDeliveries = [
            {
                vehicleId: 'DL-01-AB-1234',
                pickupLocation: {
                    lat: 28.6139,
                    lng: 77.2090,
                    address: 'Connaught Place, New Delhi',
                    name: 'The Great Kabab Factory'
                },
                deliveryLocation: {
                    lat: 28.5355,
                    lng: 77.3910,
                    address: 'Sector 18, Noida',
                    name: 'Hope Foundation NGO'
                },
                currentLocation: {
                    lat: 28.5747,
                    lng: 77.3000
                },
                status: 'in_transit'
            },
            {
                vehicleId: 'DL-02-CD-5678',
                pickupLocation: {
                    lat: 28.7041,
                    lng: 77.1025,
                    address: 'Pitampura, Delhi',
                    name: 'Barbeque Nation'
                },
                deliveryLocation: {
                    lat: 28.4595,
                    lng: 77.0266,
                    address: 'Gurgaon',
                    name: 'Smile Foundation'
                },
                currentLocation: {
                    lat: 28.5821,
                    lng: 77.0646
                },
                status: 'in_transit'
            },
            {
                vehicleId: 'DL-03-EF-9012',
                pickupLocation: {
                    lat: 28.5494,
                    lng: 77.2501,
                    address: 'Nehru Place, Delhi',
                    name: 'Haldirams'
                },
                deliveryLocation: {
                    lat: 28.6692,
                    lng: 77.4538,
                    address: 'Ghaziabad',
                    name: 'Green Compost Facility'
                },
                currentLocation: {
                    lat: 28.6093,
                    lng: 77.3520
                },
                status: 'picked_up'
            }
        ];

        // Clear existing demo data
        await Tracking.deleteMany({ vehicleId: { $in: demoDeliveries.map(d => d.vehicleId) } });

        // Create new tracking entries
        for (const delivery of demoDeliveries) {
            // Calculate distance
            const totalDistance = calculateDistance(
                delivery.pickupLocation.lat,
                delivery.pickupLocation.lng,
                delivery.deliveryLocation.lat,
                delivery.deliveryLocation.lng
            );

            const distanceRemaining = calculateDistance(
                delivery.currentLocation.lat,
                delivery.currentLocation.lng,
                delivery.deliveryLocation.lat,
                delivery.deliveryLocation.lng
            );

            const tracking = await Tracking.create({
                deliveryId: new mongoose.Types.ObjectId(), // Placeholder
                vehicleId: delivery.vehicleId,
                driverId: driver._id,
                currentLocation: delivery.currentLocation,
                pickupLocation: delivery.pickupLocation,
                deliveryLocation: delivery.deliveryLocation,
                status: delivery.status,
                totalDistance,
                distanceRemaining,
                estimatedArrival: new Date(Date.now() + (distanceRemaining / 30) * 60 * 60 * 1000), // 30 km/h avg
                pickupTime: delivery.status !== 'pending' ? new Date(Date.now() - 30 * 60 * 1000) : null,
                routeHistory: [
                    {
                        lat: delivery.pickupLocation.lat,
                        lng: delivery.pickupLocation.lng,
                        timestamp: new Date(Date.now() - 30 * 60 * 1000),
                        speed: 0,
                        heading: 0
                    },
                    {
                        lat: delivery.currentLocation.lat,
                        lng: delivery.currentLocation.lng,
                        timestamp: new Date(),
                        speed: 35,
                        heading: 90
                    }
                ]
            });

            console.log(`✅ Created tracking for ${tracking.vehicleId}`);
        }

        console.log('🎉 Demo data created successfully!');
        console.log('📍 You can now view the tracking page at: location.html');

    } catch (err) {
        console.error('❌ Error creating demo data:', err);
    } finally {
        mongoose.connection.close();
    }
}

function calculateDistance(lat1, lon1, lat2, lon2) {
    const R = 6371;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
        Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
}

createDemoData();
