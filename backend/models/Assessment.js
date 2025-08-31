// models/Assessment.js - Mental Health Assessment Schema
const mongoose = require('mongoose');

const assessmentSchema = new mongoose.Schema({
    anonymousId: {
        type: String,
        required: true,
        index: true
    },
    assessmentType: {
        type: String,
        enum: ['PHQ-4', 'GAD-7', 'PHQ-9', 'academic-stress'],
        default: 'PHQ-4'
    },
    responses: {
        type: Map,
        of: mongoose.Schema.Types.Mixed,
        required: true
    },
    scores: {
        anxiety: { type: Number, min: 0, max: 21 },
        depression: { type: Number, min: 0, max: 27 },
        academicStress: { type: Number, min: 1, max: 5 },
        total: { type: Number, min: 0 }
    },
    riskLevel: {
        type: String,
        enum: ['low', 'moderate', 'high', 'crisis'],
        required: true
    },
    recommendations: [String],
    needsProfessionalHelp: { type: Boolean, default: false },
    followUpScheduled: { type: Boolean, default: false },
    notes: String
}, {
    timestamps: true
});

module.exports = mongoose.model('Assessment', assessmentSchema);