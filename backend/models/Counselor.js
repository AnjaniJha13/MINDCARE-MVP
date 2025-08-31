// models/Counselor.js - Counselor Information Schema
const mongoose = require('mongoose');

const counselorSchema = new mongoose.Schema({
    counselorId: {
        type: String,
        required: true,
        unique: true
    },
    name: {
        type: String,
        required: true
    },
    title: String,
    qualifications: [String],
    specialization: [String],
    experience: Number, // years
    languages: [String],
    availability: {
        days: [{ type: String, enum: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'] }],
        timeSlots: [String],
        maxAppointmentsPerDay: { type: Number, default: 8 }
    },
    contactInfo: {
        email: String,
        phone: String,
        office: String
    },
    rating: {
        average: { type: Number, min: 0, max: 5, default: 0 },
        count: { type: Number, default: 0 }
    },
    isActive: { type: Boolean, default: true }
}, {
    timestamps: true
});

module.exports = mongoose.model('Counselor', counselorSchema);