// routes/user.js - User Authentication and Registration
const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { generateToken } = require('../middleware/auth');
const { validationResult, body } = require('express-validator');

// Helper function to generate a random anonymous ID
const generateAnonymousId = () => 'anon_' + Math.random().toString(36).substr(2, 9);

// User Registration (Anonymous)
router.post('/register', [
    body('anonymousId').optional().isLength({ min: 3, max: 50 }).escape(),
    body('demographics').optional().isObject()
], async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }

    const anonymousId = req.body.anonymousId || generateAnonymousId();

    try {
        let user = await User.findOne({ anonymousId });
        if (user) {
            // If user already exists, just generate a new token and return their ID
            const token = generateToken({ userId: user._id, anonymousId: user.anonymousId });
            return res.status(200).json({
                message: 'User already registered, returning existing ID',
                token: token,
                anonymousId: anonymousId
            });
        }

        // Create a new anonymous user
        user = new User({
            anonymousId: anonymousId,
            demographics: req.body.demographics
        });

        await user.save();

        // Generate a JWT token for the new user
        const token = generateToken({ userId: user._id, anonymousId: user.anonymousId });

        res.status(201).json({
            message: 'User registered successfully',
            token: token,
            anonymousId: anonymousId
        });

    } catch (error) {
        console.error('User registration error:', error);
        res.status(500).json({ error: 'Unable to register user' });
    }
});

module.exports = router;
