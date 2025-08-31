// models/User.js - MongoDB User Schema
const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    anonymousId: {
        type: String,
        required: true,
        unique: true,
        index: true
    },
    demographics: {
        age: { type: Number, min: 16, max: 30 },
        gender: { type: String, enum: ['male', 'female', 'non-binary', 'prefer-not-to-say'] },
        year: { type: String, enum: ['1st', '2nd', '3rd', '4th', 'postgrad'] },
        department: String,
        hostel: Boolean
    },
    preferences: {
        language: { type: String, default: 'en' },
        notifications: { type: Boolean, default: true },
        reminderFrequency: { type: String, enum: ['daily', 'weekly', 'never'], default: 'weekly' }
    },
    privacySettings: {
        dataSharing: { type: Boolean, default: false },
        researchParticipation: { type: Boolean, default: false }
    },
    lastActive: { type: Date, default: Date.now },
    isActive: { type: Boolean, default: true }
}, {
    timestamps: true
});

module.exports = mongoose.model('User', userSchema);