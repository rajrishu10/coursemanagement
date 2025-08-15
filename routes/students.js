const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const Course = require('../models/Course');

// Mock database (replace with actual database in production)
const students = [];
const enrollments = [];

// Middleware to verify JWT token
const auth = (req, res, next) => {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    if (!token) {
        return res.status(401).json({ message: 'No token, authorization denied' });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key');
        req.user = decoded;
        next();
    } catch (error) {
        res.status(401).json({ message: 'Token is not valid' });
    }
};

// Get student profile (protected route)
router.get('/profile', auth, async (req, res) => {
    try {
        const user = await User.findById(req.user.userId)
            .select('-password')
            .populate('enrolledCourses');
            
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }
        res.json(user);
    } catch (error) {
        console.error('Profile fetch error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Update student profile (protected route)
router.put('/profile', auth, [
    body('name').trim().notEmpty().withMessage('Name is required'),
    body('email').isEmail().withMessage('Please enter a valid email')
], async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const { name, email } = req.body;

        // Check if email is already taken by another user
        const existingUser = await User.findOne({ email, _id: { $ne: req.user.userId } });
        if (existingUser) {
            return res.status(400).json({ message: 'Email is already in use' });
        }

        // Update user
        const user = await User.findByIdAndUpdate(
            req.user.userId,
            { name, email },
            { new: true }
        ).select('-password').populate('enrolledCourses');

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        res.json(user);
    } catch (error) {
        console.error('Profile update error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Get student's enrolled courses (protected route)
router.get('/courses', auth, async (req, res) => {
    try {
        const user = await User.findById(req.user.userId)
            .populate('enrolledCourses');
            
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }
        res.json(user.enrolledCourses);
    } catch (error) {
        console.error('Error fetching enrolled courses:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Enroll in a course (protected route)
router.post('/courses/:courseId/enroll', auth, async (req, res) => {
    try {
        const courseId = req.params.courseId;
        const userId = req.user.userId;

        // Check if course exists
        const course = await Course.findById(courseId);
        if (!course) {
            return res.status(404).json({ message: 'Course not found' });
        }

        // Check if user is already enrolled
        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        if (user.enrolledCourses.includes(courseId)) {
            return res.status(400).json({ message: 'Already enrolled in this course' });
        }

        // Add course to user's enrolled courses
        user.enrolledCourses.push(courseId);
        await user.save();

        // Add user to course's enrolled students
        course.enrolledStudents.push(userId);
        await course.save();

        // Return updated course data
        const updatedCourse = await Course.findById(courseId);
        res.json({ message: 'Successfully enrolled in course', course: updatedCourse });
    } catch (error) {
        console.error('Enrollment error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Admin routes (protected)
router.get('/', auth, (req, res) => {
    // Check if user is admin
    if (req.user.userId !== 1) {
        return res.status(403).json({ message: 'Not authorized' });
    }

    res.json(students);
});

router.get('/:id', auth, (req, res) => {
    // Check if user is admin
    if (req.user.userId !== 1) {
        return res.status(403).json({ message: 'Not authorized' });
    }

    const student = students.find(s => s.id === parseInt(req.params.id));
    if (!student) {
        return res.status(404).json({ message: 'Student not found' });
    }

    // Get student's enrollments
    const studentEnrollments = enrollments.filter(e => e.studentId === student.id);
    
    res.json({
        ...student,
        enrollments: studentEnrollments
    });
});

module.exports = router; 