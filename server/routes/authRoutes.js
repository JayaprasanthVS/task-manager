const express = require('express');
const router = express.Router();
const User = require('../models/User');
const jwt = require('jsonwebtoken');

// Helper function to generate a JWT Token string
const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET || 'fallback_secret_key', { expiresIn: '30d' });
};

// ==========================================
// @route   POST /api/auth/register
// @desc    Register a new user account
// ==========================================
router.post('/register', async (req, res) => {
    try {
        const { name, email, password } = req.body;

        // 1. Explicit Validation Input Check
        if (!name || !email || !password) {
            return res.status(400).json({ 
                message: 'Registration failed. Please fill in all fields (Name, Email, Password).' 
            });
        }

        // 2. Check if user already exists
        const userExists = await User.findOne({ email: email.toLowerCase().trim() });
        if (userExists) {
            return res.status(400).json({ message: 'User account already exists with this email' });
        }

        // 3. Create user (the pre-save hook in your model will hash the password)
        const user = await User.create({ 
            name: name.trim(), 
            email: email.toLowerCase().trim(), 
            password 
        });

        // 4. Send session data back on success
        res.status(201).json({
            _id: user._id,
            name: user.name,
            email: user.email,
            token: generateToken(user._id)
        });
    } catch (error) {
        res.status(500).json({ message: 'Server Error during registration', error: error.message });
    }
});

// ==========================================
// @route   POST /api/auth/login
// @desc    Authenticate user & get token
// ==========================================
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ 
                message: 'Please provide both an email and a password' 
            });
        }

        // Find user by email
        const user = await User.findOne({ email: email.toLowerCase().trim() });
        
        // Check if user exists and password matches the decrypted hash
        if (user && (await user.matchPassword(password))) {
            res.json({
                _id: user._id,
                name: user.name,
                email: user.email,
                token: generateToken(user._id)
            });
        } else {
            res.status(401).json({ message: 'Invalid email or password' });
        }
    } catch (error) {
        res.status(500).json({ message: 'Server Error during login', error: error.message });
    }
});

module.exports = router;