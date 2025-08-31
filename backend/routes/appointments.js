// routes/appointments.js - Appointment Management Routes
const express = require('express');
const router = express.Router();
const { validateAppointment } = require('../middleware/validation');
const Appointment = require('../models/Appointment');
const Counselor = require('../models/Counselor');

// Helper function to generate a random anonymous ID (if needed)
const generateAnonymousId = () => 'anon_' + Math.random().toString(36).substr(2, 9);

// Book new appointment
router.post('/', validateAppointment, async (req, res) => {
    try {
        const { counselorId, date, time, anonymousId, concerns, appointmentType } = req.body;

        // Verify counselor exists and is active
        const counselor = await Counselor.findOne({ counselorId, isActive: true });
        if (!counselor) {
            return res.status(404).json({ error: 'Counselor not found or unavailable' });
        }

        // Check if the time slot is already booked
        const appointmentDate = new Date(date);
        const existingAppt = await Appointment.findOne({
            counselorId,
            date: appointmentDate,
            time,
            status: { $in: ['scheduled', 'confirmed'] }
        });

        if (existingAppt) {
            return res.status(409).json({ error: 'Time slot already booked' });
        }

        // Generate a unique confirmation code
        const confirmationCode = Math.random().toString(36).substr(2, 8).toUpperCase();

        // Create the new appointment document
        const appointment = new Appointment({
            anonymousId: anonymousId || generateAnonymousId(),
            counselorId,
            counselorName: counselor.name,
            date: appointmentDate,
            time,
            concerns: concerns || '',
            appointmentType: appointmentType || 'individual',
            confirmationCode
        });

        await appointment.save();

        res.status(201).json({
            message: 'Appointment booked successfully',
            appointmentId: appointment._id,
            confirmationCode: confirmationCode,
            counselor: counselor.name,
            date: date,
            time: time,
            instructions: 'Please arrive 10 minutes early. Bring your confirmation code.'
        });

    } catch (error) {
        console.error('Booking error:', error);
        res.status(500).json({ error: 'Unable to book appointment' });
    }
});

// Get available slots for a counselor on a specific date
router.get('/availability/:counselorId/:date', async (req, res) => {
    try {
        const { counselorId, date } = req.params;

        // Find the counselor
        const counselor = await Counselor.findOne({ counselorId, isActive: true });
        if (!counselor) {
            return res.status(404).json({ error: 'Counselor not found' });
        }

        // Get all booked appointments for that counselor on that date
        const appointmentDate = new Date(date);
        const bookedAppointments = await Appointment.find({
            counselorId,
            date: appointmentDate,
            status: { $in: ['scheduled', 'confirmed'] }
        });

        const bookedTimes = bookedAppointments.map(appt => appt.time);

        // Filter the counselor's total availability to find free slots
        const availableSlots = counselor.availability.timeSlots.filter(slot =>
            !bookedTimes.includes(slot)
        );

        res.json({
            counselorId,
            counselorName: counselor.name,
            date,
            availableSlots,
            bookedSlots: bookedTimes,
            totalSlots: counselor.availability.timeSlots.length
        });

    } catch (error) {
        console.error('Availability error:', error);
        res.status(500).json({ error: 'Unable to check availability' });
    }
});

// Cancel an appointment
router.patch('/:appointmentId/cancel', async (req, res) => {
    try {
        const { appointmentId } = req.params;
        const { confirmationCode } = req.body;

        // Find the appointment by its ID
        const appointment = await Appointment.findById(appointmentId);
        if (!appointment) {
            return res.status(404).json({ error: 'Appointment not found' });
        }

        // Verify the confirmation code to ensure the user has the right to cancel
        if (appointment.confirmationCode !== confirmationCode) {
            return res.status(403).json({ error: 'Invalid confirmation code' });
        }

        // Update the status to 'cancelled'
        appointment.status = 'cancelled';
        await appointment.save();

        res.json({ message: 'Appointment cancelled successfully' });

    } catch (error) {
        console.error('Cancellation error:', error);
        res.status(500).json({ error: 'Unable to cancel appointment' });
    }
});

// Get a user's appointment history
router.get('/my-appointments', async (req, res) => {
    try {
        const { anonymousId } = req.query;

        if (!anonymousId) {
            return res.status(400).json({ error: 'Anonymous ID required' });
        }

        // Find appointments for the given anonymous user ID
        const appointments = await Appointment.find({ anonymousId })
            .sort({ date: -1, time: -1 })
            .limit(10);

        res.json(appointments);

    } catch (error) {
        console.error('Appointments retrieval error:', error);
        res.status(500).json({ error: 'Unable to retrieve appointments' });
    }
});

module.exports = router;
