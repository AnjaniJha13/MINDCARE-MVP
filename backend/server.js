// Complete server.js with all routes integrated
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const compression = require('compression');
const mongoose = require('mongoose');
const { validationResult, body } = require('express-validator');
require('dotenv').config();

// Mongoose Schemas (All in one file for simplicity)
const userSchema = new mongoose.Schema({
    anonymousId: { type: String, required: true, unique: true, index: true },
    demographics: { age: Number, gender: String, year: String, department: String, hostel: Boolean },
    preferences: { language: { type: String, default: 'en' }, notifications: { type: Boolean, default: true }, reminderFrequency: { type: String, enum: ['daily', 'weekly', 'never'], default: 'weekly' } },
    privacySettings: { dataSharing: { type: Boolean, default: false }, researchParticipation: { type: Boolean, default: false } },
    lastActive: { type: Date, default: Date.now },
    isActive: { type: Boolean, default: true }
}, { timestamps: true });
const User = mongoose.model('User', userSchema);

const assessmentSchema = new mongoose.Schema({
    anonymousId: { type: String, required: true, index: true },
    assessmentType: { type: String, enum: ['PHQ-4', 'GAD-7', 'PHQ-9', 'academic-stress'], default: 'PHQ-4' },
    responses: { type: Map, of: mongoose.Schema.Types.Mixed, required: true },
    scores: { anxiety: { type: Number, min: 0, max: 21 }, depression: { type: Number, min: 0, max: 27 }, academicStress: { type: Number, min: 1, max: 5 }, total: { type: Number, min: 0 } },
    riskLevel: { type: String, enum: ['low', 'moderate', 'high', 'crisis'], required: true },
    recommendations: [String],
    needsProfessionalHelp: { type: Boolean, default: false },
    followUpScheduled: { type: Boolean, default: false },
    notes: String
}, { timestamps: true });
const Assessment = mongoose.model('Assessment', assessmentSchema);

const chatSessionSchema = new mongoose.Schema({
    sessionId: { type: String, required: true, unique: true, index: true },
    anonymousId: { type: String, required: true, index: true },
    messages: [{ sender: { type: String, enum: ['user', 'ai'], required: true }, content: { type: String, required: true, maxlength: 1000 }, timestamp: { type: Date, default: Date.now }, intent: String, riskLevel: { type: String, enum: ['low', 'moderate', 'high', 'crisis'] }, needsAttention: { type: Boolean, default: false } }],
    overallRiskLevel: { type: String, enum: ['low', 'moderate', 'high', 'crisis'], default: 'low' },
    flaggedForReview: { type: Boolean, default: false },
    reviewedBy: String,
    sessionDuration: Number,
    isActive: { type: Boolean, default: true }
}, { timestamps: true });
const ChatSession = mongoose.model('ChatSession', chatSessionSchema);

const appointmentSchema = new mongoose.Schema({
    anonymousId: { type: String, required: true, index: true },
    counselorId: { type: String, required: true, index: true },
    counselorName: String,
    date: { type: Date, required: true, index: true },
    time: { type: String, required: true, match: /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/ },
    duration: { type: Number, default: 50 },
    concerns: { type: String, maxlength: 500 },
    appointmentType: { type: String, enum: ['individual', 'group', 'crisis'], default: 'individual' },
    status: { type: String, enum: ['scheduled', 'confirmed', 'completed', 'cancelled', 'no-show'], default: 'scheduled' },
    confirmationCode: { type: String, required: true, unique: true },
    reminderSent: { type: Boolean, default: false },
    notes: String,
    followUpRequired: { type: Boolean, default: false }
}, { timestamps: true });
const Appointment = mongoose.model('Appointment', appointmentSchema);

const forumPostSchema = new mongoose.Schema({
    anonymousId: { type: String, required: true, index: true },
    content: { type: String, required: true, maxlength: 1000 },
    category: { type: String, enum: ['general', 'academic', 'social', 'anxiety', 'depression', 'success-story'], default: 'general' },
    isModerated: { type: Boolean, default: false },
    moderatedBy: String,
    flaggedCount: { type: Number, default: 0 },
    likes: { type: Number, default: 0 },
    replies: [{ anonymousId: String, content: { type: String, maxlength: 500 }, timestamp: { type: Date, default: Date.now }, likes: { type: Number, default: 0 } }],
    tags: [String],
    isAnonymous: { type: Boolean, default: true },
    visibility: { type: String, enum: ['public', 'restricted', 'hidden'], default: 'public' }
}, { timestamps: true });
const ForumPost = mongoose.model('ForumPost', forumPostSchema);

const counselorSchema = new mongoose.Schema({
    counselorId: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    title: String,
    qualifications: [String],
    specialization: [String],
    experience: Number,
    languages: [String],
    availability: { days: [{ type: String, enum: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'] }], timeSlots: [String], maxAppointmentsPerDay: { type: Number, default: 8 } },
    contactInfo: { email: String, phone: String, office: String },
    rating: { average: { type: Number, min: 0, max: 5, default: 0 }, count: { type: Number, default: 0 } },
    isActive: { type: Boolean, default: true }
}, { timestamps: true });
const Counselor = mongoose.model('Counselor', counselorSchema);

// JWT & Authentication Helpers (All in one file for simplicity)
const jwt = require('jsonwebtoken');
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';
const generateToken = (payload) => jwt.sign(payload, JWT_SECRET, { expiresIn: '24h' });

// AI Response & Risk Assessment Helpers (All in one file for simplicity)
const aiResponses = {
    greeting: ["Hello! I'm here to provide mental health support. How are you feeling today?", "Welcome to MindCare. I'm here to listen and support you. What's on your mind?", "Hi there! Thank you for reaching out. How can I help you today?"],
    anxiety: ["I understand you're feeling anxious. Try the 4-7-8 breathing technique: breathe in for 4, hold for 7, exhale for 8.", "It's brave of you to share your anxiety with me. Let's work through this together. Can you identify what specific situations trigger your anxiety?", "For immediate relief, try grounding yourself with the 5-4-3-2-1 technique: name 5 things you can see, 4 you can touch, 3 you can hear, 2 you can smell, and 1 you can taste."],
    stress: ["Academic stress can feel overwhelming. Break your tasks into smaller, manageable chunks. What's your biggest source of stress right now?", "Stress is your body's natural response to challenges. Some stress is normal, but chronic stress needs attention. Have you been getting enough sleep and exercise?", "Consider the Pomodoro Technique: 25 minutes of focused work, then a 5-minute break. This can help manage overwhelming workloads."],
    depression: ["Thank you for sharing this with me. Depression is treatable, and you're not alone. Have you been able to maintain your daily routines?", "I'm concerned about what you're going through. It's important to stay connected with others. Do you have someone you trust to talk to?", "Depression can make everything feel harder. Remember that small accomplishments count too. What's one small thing you accomplished today?"],
    crisis: ["I'm very concerned about what you've shared. Your life has value and there are people who want to help. Please contact the crisis helpline immediately at 14416.", "This sounds like you're in crisis. Please reach out for immediate help: National Suicide Prevention Helpline 14416 or iCALL 9152987821. You don't have to go through this alone."],
    default: ["Thank you for sharing. I'm here to listen and support you. Can you tell me more about how you're feeling?", "I appreciate your trust in reaching out. Mental health is just as important as physical health. What would be most helpful for you right now?", "Your feelings are valid, and seeking support shows strength. Would you like to explore some coping strategies or talk about what's troubling you?"]
};
const detectCrisisKeywords = (text) => {
    const crisisPatterns = [/suicid/i, /kill.*myself/i, /hurt.*myself/i, /end.*it.*all/i, /want.*to.*die/i, /self.*harm/i, /cutting/i, /overdose/i, /no.*point.*living/i, /better.*off.*dead/i];
    return crisisPatterns.some(pattern => pattern.test(text));
};
const detectIntent = (message) => {
    const lowerMessage = message.toLowerCase();
    if (detectCrisisKeywords(message)) return 'crisis';
    if (lowerMessage.includes('anxious') || lowerMessage.includes('anxiety') || lowerMessage.includes('worried') || lowerMessage.includes('panic')) return 'anxiety';
    if (lowerMessage.includes('stress') || lowerMessage.includes('overwhelmed') || lowerMessage.includes('pressure')) return 'stress';
    if (lowerMessage.includes('sad') || lowerMessage.includes('depressed') || lowerMessage.includes('hopeless') || lowerMessage.includes('down')) return 'depression';
    if (lowerMessage.includes('sleep') || lowerMessage.includes('tired') || lowerMessage.includes('insomnia')) return 'sleep';
    if (lowerMessage.includes('lonely') || lowerMessage.includes('friends') || lowerMessage.includes('social')) return 'social';
    if (lowerMessage.includes('exam') || lowerMessage.includes('study') || lowerMessage.includes('grade') || lowerMessage.includes('academic')) return 'academic';
    if (lowerMessage.includes('hello') || lowerMessage.includes('hi') || lowerMessage.includes('hey')) return 'greeting';
    return 'default';
};
const generateAIResponse = (message) => {
    const intent = detectIntent(message);
    const responseList = aiResponses[intent] || aiResponses.default;
    const selectedResponse = responseList[Math.floor(Math.random() * responseList.length)];
    const getSuggestedActions = (intent) => {
        const actions = {
            crisis: ['Contact emergency services', 'Call crisis helpline: 14416', 'Reach out to trusted person immediately'],
            depression: ['Book counseling appointment', 'Reach out to friend/family', 'Explore self-help resources'],
            anxiety: ['Practice breathing exercises', 'Try grounding techniques', 'Consider counseling if persistent'],
            stress: ['Use time management techniques', 'Take regular breaks', 'Practice stress reduction activities'],
            default: ['Explore our resources', 'Take mental health assessment', 'Connect with peer support']
        };
        return actions[intent] || actions.default;
    };
    return {
        response: selectedResponse,
        intent: intent,
        riskLevel: intent === 'crisis' ? 'crisis' : intent === 'depression' ? 'moderate' : 'low',
        needsImmediateAttention: intent === 'crisis',
        suggestedActions: getSuggestedActions(intent)
    };
};

const assessRiskLevel = (scores) => {
    const { anxiety, depression, academicStress } = scores;
    if (anxiety >= 15 || depression >= 20) return 'crisis';
    if (anxiety >= 10 || depression >= 15 || academicStress >= 4) return 'high';
    if (anxiety >= 5 || depression >= 10 || academicStress >= 3) return 'moderate';
    return 'low';
};
const generateRecommendations = (scores, riskLevel) => {
    const recommendations = [];
    if (scores.anxiety >= 5) {
        recommendations.push("Practice anxiety management techniques like deep breathing and progressive muscle relaxation");
        if (scores.anxiety >= 10) recommendations.push("Consider scheduling an appointment with a mental health professional");
    }
    if (scores.depression >= 10) {
        recommendations.push("Maintain social connections and engage in activities you previously enjoyed");
        if (scores.depression >= 15) recommendations.push("We strongly recommend speaking with a counselor or mental health professional");
    }
    if (scores.academicStress >= 3) {
        recommendations.push("Explore time management strategies and study techniques to reduce academic pressure");
        if (scores.academicStress >= 4) recommendations.push("Consider accessing academic support services and stress management workshops");
    }
    if (riskLevel === 'high' || riskLevel === 'crisis') {
        recommendations.push("Please consider booking a counseling session through our platform");
        recommendations.push("Remember that crisis support is available 24/7 at 14416");
    }
    return recommendations;
};

// Database Connection
const connectDB = async () => {
    try {
        const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/mindcare';
        await mongoose.connect(mongoURI, { useNewUrlParser: true, useUnifiedTopology: true });
        console.log('✅ MongoDB connected successfully');
    } catch (error) {
        console.error('❌ MongoDB connection error:', error);
        process.exit(1);
    }
};

const app = express();
const PORT = process.env.PORT || 3000;

// Main server initialization function
const initServer = async () => {
    await connectDB();

    // Middleware
    app.use(helmet());
    app.use(compression());
    app.use(cors({ origin: process.env.CORS_ORIGIN || '*', credentials: true }));
    app.use(express.json({ limit: '10mb' }));
    app.use(express.urlencoded({ extended: true }));
    app.use(morgan('combined'));

    // Rate limiting
    const limiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 100, message: 'Too many requests from this IP, please try again later.' });
    app.use('/api/', limiter);

    // Health check
    app.get('/api/health', (req, res) => {
        res.json({ status: 'OK', timestamp: new Date().toISOString(), version: '1.0.0', environment: process.env.NODE_ENV || 'development' });
    });

    // Helper function to generate a random anonymous ID
    const generateAnonymousId = () => 'anon_' + Math.random().toString(36).substr(2, 9);

    // User Registration (Anonymous)
    app.post('/api/register', [
        body('anonymousId').optional().isLength({ min: 3, max: 50 }).escape(),
        body('demographics').optional().isObject()
    ], async (req, res) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

        const anonymousId = req.body.anonymousId || generateAnonymousId();

        try {
            let user = await User.findOne({ anonymousId });
            if (user) {
                const token = generateToken({ userId: user._id, anonymousId: user.anonymousId });
                return res.status(200).json({ message: 'User already registered, returning existing ID', token, anonymousId });
            }

            user = new User({ anonymousId, demographics: req.body.demographics });
            await user.save();
            const token = generateToken({ userId: user._id, anonymousId: user.anonymousId });
            res.status(201).json({ message: 'User registered successfully', token, anonymousId });
        } catch (error) {
            console.error('User registration error:', error);
            res.status(500).json({ error: 'Unable to register user' });
        }
    });

    // Chat API
    app.post('/api/chat/message', [body('message').isLength({ min: 1, max: 1000 }).escape(), body('sessionId').optional()], async (req, res) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

        const { message, sessionId, anonymousId } = req.body;
        let currentSessionId = sessionId || generateAnonymousId();

        try {
            let session = await ChatSession.findOne({ sessionId: currentSessionId });
            if (!session) {
                session = new ChatSession({ sessionId: currentSessionId, anonymousId: anonymousId || generateAnonymousId(), messages: [] });
            }

            const aiResult = generateAIResponse(message);

            session.messages.push({ sender: 'user', content: message, timestamp: new Date(), intent: aiResult.intent, riskLevel: aiResult.riskLevel, needsAttention: aiResult.needsImmediateAttention });
            session.messages.push({ sender: 'ai', content: aiResult.response, timestamp: new Date() });

            if (aiResult.riskLevel === 'crisis' || aiResult.riskLevel === 'high') {
                session.overallRiskLevel = aiResult.riskLevel;
                session.flaggedForReview = true;
            }

            await session.save();

            res.json({ response: aiResult.response, sessionId: session.sessionId, riskLevel: aiResult.riskLevel, needsImmediateAttention: aiResult.needsImmediateAttention, suggestedActions: aiResult.suggestedActions });
        } catch (error) {
            console.error('Chat error:', error);
            res.status(500).json({ error: 'Unable to process message' });
        }
    });

    // Mental Health Assessment API
    app.post('/api/assessment', [
        body('responses').isObject().notEmpty(),
        body('anonymousId').optional()
    ], async (req, res) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

        const { responses, anonymousId } = req.body;

        try {
            const anxietyScore = parseInt(responses.anxiety1 || 0) + parseInt(responses.anxiety2 || 0);
            const depressionScore = parseInt(responses.depression1 || 0) + parseInt(responses.depression2 || 0);
            const academicStress = parseInt(responses.academic_stress || 0);
            const scores = { anxiety: anxietyScore, depression: depressionScore, academicStress, total: anxietyScore + depressionScore + academicStress };

            const riskLevel = assessRiskLevel(scores);
            const recommendations = generateRecommendations(scores, riskLevel);
            const needsProfessionalHelp = riskLevel === 'high' || riskLevel === 'crisis';

            const assessment = new Assessment({ anonymousId: anonymousId || generateAnonymousId(), assessmentType: 'PHQ-4', responses, scores, riskLevel, recommendations, needsProfessionalHelp });
            await assessment.save();

            res.json({ assessmentId: assessment._id, scores, riskLevel, recommendations, needsProfessionalHelp });
        } catch (error) {
            console.error('Assessment error:', error);
            res.status(500).json({ error: 'Unable to process assessment' });
        }
    });

    // Get Counselors
    app.get('/api/counselors', async (req, res) => {
        try {
            const counselors = await Counselor.find({ isActive: true }).select('-contactInfo.email -contactInfo.phone');
            res.json(counselors);
        } catch (error) {
            res.status(500).json({ error: 'Unable to retrieve counselors' });
        }
    });

    // Book Appointment
    app.post('/api/appointments', [
        body('counselorId').isLength({ min: 1 }),
        body('date').isISO8601().toDate(),
        body('time').matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/),
        body('anonymousId').optional(),
        body('concerns').optional().isLength({ max: 500 })
    ], async (req, res) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

        const { counselorId, date, time, anonymousId, concerns } = req.body;

        try {
            const counselor = await Counselor.findOne({ counselorId, isActive: true });
            if (!counselor) return res.status(404).json({ error: 'Counselor not found or unavailable' });

            const appointmentDate = new Date(date);
            const existingAppt = await Appointment.findOne({ counselorId, date: appointmentDate, time, status: { $in: ['scheduled', 'confirmed'] } });
            if (existingAppt) return res.status(409).json({ error: 'Time slot already booked' });

            const confirmationCode = Math.random().toString(36).substr(2, 8).toUpperCase();
            const appointment = new Appointment({ anonymousId: anonymousId || generateAnonymousId(), counselorId, counselorName: counselor.name, date: appointmentDate, time, concerns: concerns || '', appointmentType: 'individual', confirmationCode });
            await appointment.save();

            res.status(201).json({ message: 'Appointment booked successfully', appointmentId: appointment._id, confirmationCode, counselor: counselor.name, date, time });
        } catch (error) {
            console.error('Booking error:', error);
            res.status(500).json({ error: 'Unable to book appointment' });
        }
    });

    // Get Available Slots
    app.get('/api/appointments/availability/:counselorId/:date', async (req, res) => {
        const { counselorId, date } = req.params;
        try {
            const counselor = await Counselor.findOne({ counselorId, isActive: true });
            if (!counselor) return res.status(404).json({ error: 'Counselor not found' });

            const appointmentDate = new Date(date);
            const bookedAppointments = await Appointment.find({ counselorId, date: appointmentDate, status: { $in: ['scheduled', 'confirmed'] } });
            const bookedTimes = bookedAppointments.map(appt => appt.time);
            const availableSlots = counselor.availability.timeSlots.filter(slot => !bookedTimes.includes(slot));

            res.json({ counselorId, counselorName: counselor.name, date, availableSlots, bookedSlots: bookedTimes });
        } catch (error) {
            console.error('Availability error:', error);
            res.status(500).json({ error: 'Unable to check availability' });
        }
    });

    // Get wellness tips
    app.get('/api/wellness-tips', (req, res) => {
        const tips = [
            { id: 1, category: 'stress', title: 'Quick Stress Relief', content: 'Take 10 deep breaths, counting each exhale. This activates your parasympathetic nervous system.', duration: '2 minutes', difficulty: 'easy' },
            { id: 2, category: 'sleep', title: 'Better Sleep Tonight', content: 'Create a bedtime routine: dim lights 1 hour before bed, no screens, and try progressive muscle relaxation.', duration: '30 minutes', difficulty: 'medium' },
            { id: 3, category: 'anxiety', title: 'Anxiety Management', content: 'Use the 5-4-3-2-1 technique: Name 5 things you see, 4 you can touch, 3 you hear, 2 you smell, 1 you taste.', duration: '5 minutes', difficulty: 'easy' },
            { id: 4, category: 'mood', title: 'Mood Boost', content: 'Write down 3 things you\'re grateful for today. Gratitude practice can improve mood and outlook.', duration: '5 minutes', difficulty: 'easy' },
            { id: 5, category: 'academic', title: 'Study Smart', content: 'Use the Pomodoro Technique: 25 minutes focused study, 5 minute break. This improves concentration and reduces fatigue.', duration: '30 minutes', difficulty: 'medium' }
        ];

        const requestedCategory = req.query.category;
        let filteredTips = tips;
        if (requestedCategory) filteredTips = tips.filter(tip => tip.category === requestedCategory);
        const randomTips = filteredTips.sort(() => 0.5 - Math.random()).slice(0, 3);
        res.json(randomTips);
    });

    // Admin Analytics (simplified)
    app.get('/api/admin/analytics', async (req, res) => {
        try {
            const totalUsers = await User.countDocuments();
            const totalAssessments = await Assessment.countDocuments();
            const highRiskAssessments = await Assessment.countDocuments({ riskLevel: { $in: ['high', 'crisis'] } });
            const totalAppointments = await Appointment.countDocuments();

            res.json({ totalUsers, totalAssessments, highRiskAssessments, totalAppointments });
        } catch (error) {
            console.error('Analytics error:', error);
            res.status(500).json({ error: 'Unable to retrieve analytics' });
        }
    });

    // 404 handler
    app.use('*', (req, res) => {
        res.status(404).json({ error: 'Endpoint not found', availableEndpoints: ['GET /api/health', 'POST /api/register', 'POST /api/chat/message', 'POST /api/assessment', 'GET /api/counselors', 'POST /api/appointments', 'GET /api/admin/analytics', 'GET /api/wellness-tips'] });
    });

    app.listen(PORT, () => {
        console.log(`🚀 MindCare API Server running on port ${PORT}`);
        console.log(`📊 Environment: ${process.env.NODE_ENV || 'development'}`);
        console.log(`🔗 API Base URL: http://localhost:${PORT}/api`);
        console.log(`🏥 Mental Health Support System - Backend Ready`);
    });
};

// Graceful shutdown
process.on('SIGINT', async () => {
    console.log('\n🛑 Received SIGINT. Gracefully shutting down...');
    try {
        await mongoose.connection.close();
        console.log('✅ Database connection closed');
        process.exit(0);
    } catch (error) {
        console.error('❌ Error during shutdown:', error);
        process.exit(1);
    }
});

// Start the server
initServer();

module.exports = app;
