const mongoose = require('mongoose');
const Course = require('../models/Course');
const path = require('path');
const dotenv = require('dotenv');

// Load environment variables with explicit path
const envPath = path.join(__dirname, '..', '.env');
console.log('Loading .env file from:', envPath);
dotenv.config({ path: envPath });

// For testing, let's try to read the .env file directly
const fs = require('fs');
try {
    const envContent = fs.readFileSync(envPath, 'utf8');
    console.log('Raw .env content:', envContent);
} catch (error) {
    console.error('Error reading .env file:', error);
}

const courses = [
    {
        title: "Introduction to Web Development",
        description: "Learn the basics of HTML, CSS, and JavaScript to build modern websites.",
        duration: "8 weeks",
        instructor: "John Smith"
    },
    {
        title: "Advanced JavaScript",
        description: "Deep dive into modern JavaScript concepts, ES6+, and best practices.",
        duration: "6 weeks",
        instructor: "Sarah Johnson"
    },
    {
        title: "Node.js Backend Development",
        description: "Build scalable backend applications using Node.js and Express.",
        duration: "10 weeks",
        instructor: "Mike Wilson"
    },
    {
        title: "MongoDB Database Design",
        description: "Learn to design and implement efficient MongoDB databases.",
        duration: "4 weeks",
        instructor: "Emily Brown"
    }
];

async function seedCourses() {
    try {
        // Connect to MongoDB
        const mongoURI = process.env.MONGODB_URI;
        console.log('MongoDB URI:', mongoURI ? 'URI is set' : 'URI is not set');
        
        if (!mongoURI) {
            throw new Error('MONGODB_URI is not defined in .env file');
        }

        console.log('Attempting to connect to MongoDB...');
        await mongoose.connect(mongoURI, {
            useNewUrlParser: true,
            useUnifiedTopology: true
        });

        console.log('Connected to MongoDB successfully');

        // Clear existing courses
        console.log('Clearing existing courses...');
        await Course.deleteMany({});
        console.log('Cleared existing courses');

        // Insert new courses
        console.log('Inserting new courses...');
        const insertedCourses = await Course.insertMany(courses);
        console.log('Courses seeded successfully:', insertedCourses);

        process.exit(0);
    } catch (error) {
        console.error('Error details:', {
            name: error.name,
            message: error.message,
            stack: error.stack
        });
        process.exit(1);
    }
}

seedCourses(); 