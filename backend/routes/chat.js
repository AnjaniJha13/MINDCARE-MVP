// routes/chat.js - Chat Routes
const express = require('express');
const router = express.Router();
const { validateChatMessage } = require('../middleware/validation');
const { generateResponse } = require('../utils/aiResponses');
const { detectCrisisKeywords } = require('../utils/riskAssessment');
const ChatSession = require('../models/ChatSession');

// Send message to AI
router.post('/message', validateChatMessage, async (req, res) => {
    try {
        const { message, sessionId, anonymousId } = req.body;

        // Generate AI response
        const aiResult = generateResponse(message);

        // Find or create chat session
        let session = await ChatSession.findOne({ sessionId: sessionId || 'new' });

        if (!session) {
            session = new ChatSession({
                sessionId: sessionId || generateId(),
                anonymousId: anonymousId || generateAnonymousId(),
                messages: [],
                overallRiskLevel: 'low'
            });
        }

        // Add user message
        session.messages.push({
            sender: 'user',
            content: message,
            timestamp: new Date(),
            intent: aiResult.intent,
            riskLevel: aiResult.riskLevel,
            needsAttention: aiResult.needsImmediateAttention
        });

        // Add AI response
        session.messages.push({
            sender: 'ai',
            content: aiResult.response,
            timestamp: new Date()
        });

        // Update overall risk level
        if (aiResult.riskLevel === 'crisis' || aiResult.riskLevel === 'high') {
            session.overallRiskLevel = aiResult.riskLevel;
            session.flaggedForReview = true;
        }

        await session.save();

        res.json({
            response: aiResult.response,
            sessionId: session.sessionId,
            riskLevel: aiResult.riskLevel,
            needsImmediateAttention: aiResult.needsImmediateAttention,
            suggestedActions: aiResult.suggestedActions,
            resources: aiResult.needsImmediateAttention ? {
                crisis_helpline: '14416',
                icall_helpline: '9152987821',
                campus_emergency: 'Contact Campus Security'
            } : null
        });

    } catch (error) {
        console.error('Chat error:', error);
        res.status(500).json({ error: 'Unable to process message' });
    }
});

// Get chat history
router.get('/history/:sessionId', async (req, res) => {
    try {
        const { sessionId } = req.params;
        const session = await ChatSession.findOne({ sessionId });

        if (!session) {
            return res.status(404).json({ error: 'Chat session not found' });
        }

        res.json({
            sessionId: session.sessionId,
            messages: session.messages,
            overallRiskLevel: session.overallRiskLevel
        });

    } catch (error) {
        console.error('Chat history error:', error);
        res.status(500).json({ error: 'Unable to retrieve chat history' });
    }
});

module.exports = router;