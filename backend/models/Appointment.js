// models/Appointment.js - Counseling Appointment Schema
const mongoose = require('mongoose');

const appointmentSchema = new mongoose.Schema({
    anonymousId: {
        type: String,
        required: true,
        index: true
    },
    counselorId: {
        type: String,
        required: true,
        index: true
    },
    counselorName: String,
    date: {
        type: Date,
        required: true,
        index: true
    },
    time: {
        type: String,
        required: true,
        match: /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/
    },
    duration: { type: Number, default: 50 }, // minutes
    concerns: { type: String, maxlength: 500 },
    appointmentType: {
        type: String,
        enum: ['individual', 'group', 'crisis'],
        default: 'individual'
    },
    status: {
        type: String,
        enum: ['scheduled', 'confirmed', 'completed', 'cancelled', 'no-show'],
        default: 'scheduled'
    },
    confirmationCode: {
        type: String,
        required: true,
        unique: true
    },
    reminderSent: { type: Boolean, default: false },
    notes: String,
    followUpRequired: { type: Boolean, default: false }
}, {
    timestamps: true
});

module.exports = mongoose.model('Appointment', appointmentSchema);