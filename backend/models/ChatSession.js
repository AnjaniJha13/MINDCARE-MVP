// models/ChatSession.js - Chat History Schema
const mongoose = require('mongoose');

const chatSessionSchema = new mongoose.Schema({
    sessionId: {
        type: String,
        required: true,
        unique: true,
        index: true
    },
    anonymousId: {
        type: String,
        required: true,
        index: true
    },
    messages: [{
        sender: { type: String, enum: ['user', 'ai'], required: true },
        content: { type: String, required: true, maxlength: 1000 },
        timestamp: { type: Date, default: Date.now },
        intent: String,
        riskLevel: { type: String, enum: ['low', 'moderate', 'high', 'crisis'] },
        needsAttention: { type: Boolean, default: false }
    }],
    overallRiskLevel: {
        type: String,
        enum: ['low', 'moderate', 'high', 'crisis'],
        default: 'low'
    },
    flaggedForReview: { type: Boolean, default: false },
    reviewedBy: String,
    sessionDuration: Number, // in minutes
    isActive: { type: Boolean, default: true }
}, {
    timestamps: true
});

module.exports = mongoose.model('ChatSession', chatSessionSchema);