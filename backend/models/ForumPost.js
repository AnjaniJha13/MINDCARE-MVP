// models/ForumPost.js - Peer Support Forum Schema
const mongoose = require('mongoose');

const forumPostSchema = new mongoose.Schema({
    anonymousId: {
        type: String,
        required: true,
        index: true
    },
    content: {
        type: String,
        required: true,
        maxlength: 1000
    },
    category: {
        type: String,
        enum: ['general', 'academic', 'social', 'anxiety', 'depression', 'success-story'],
        default: 'general'
    },
    isModerated: { type: Boolean, default: false },
    moderatedBy: String,
    flaggedCount: { type: Number, default: 0 },
    likes: { type: Number, default: 0 },
    replies: [{
        anonymousId: String,
        content: { type: String, maxlength: 500 },
        timestamp: { type: Date, default: Date.now },
        likes: { type: Number, default: 0 }
    }],
    tags: [String],
    isAnonymous: { type: Boolean, default: true },
    visibility: {
        type: String,
        enum: ['public', 'restricted', 'hidden'],
        default: 'public'
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('ForumPost', forumPostSchema);