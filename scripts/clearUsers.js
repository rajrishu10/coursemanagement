const mongoose = require('mongoose');
const User = require('../models/User');
require('dotenv').config();

async function clearUsers() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to MongoDB');

        // Delete all users
        await User.deleteMany({});
        console.log('All users deleted successfully');

        process.exit(0);
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
}

clearUsers(); 