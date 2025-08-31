// routes/assessment.js - Assessment Routes
const express = require('express');
const router = express.Router();
const { validateAssessment } = require('../middleware/validation');
const { assessRiskLevel, generateRecommendations } = require('../utils/riskAssessment');
const Assessment = require('../models/Assessment');

// Submit assessment
router.post('/', validateAssessment, async (req, res) => {
    try {
        const { responses, anonymousId, assessmentType } = req.body;

        // Calculate scores
        const anxietyScore = parseInt(responses.anxiety1 || 0) + parseInt(responses.anxiety2 || 0);
        const depressionScore = parseInt(responses.depression1 || 0) + parseInt(responses.depression2 || 0);
        const academicStress = parseInt(responses.academic_stress || 0);

        const scores = {
            anxiety: anxietyScore,
            depression: depressionScore,
            academicStress: academicStress,
            total: anxietyScore + depressionScore + academicStress
        };

        const riskLevel = assessRiskLevel(scores);
        const recommendations = generateRecommendations(scores, riskLevel);
        const needsProfessionalHelp = riskLevel === 'high' || riskLevel === 'crisis';

        // Create assessment record
        const assessment = new Assessment({
            anonymousId: anonymousId || generateAnonymousId(),
            assessmentType: assessmentType || 'PHQ-4',
            responses: responses,
            scores: scores,
            riskLevel: riskLevel,
            recommendations: recommendations,
            needsProfessionalHelp: needsProfessionalHelp
        });

        await assessment.save();

        res.json({
            assessmentId: assessment._id,
            scores: scores,
            riskLevel: riskLevel,
            recommendations: recommendations,
            needsProfessionalHelp: needsProfessionalHelp,
            suggestedActions: needsProfessionalHelp ?
                ['Book counseling appointment', 'Contact crisis helpline if needed', 'Reach out to trusted friend/family'] :
                ['Explore self-help resources', 'Practice stress management techniques', 'Monitor your mental health regularly']
        });

    } catch (error) {
        console.error('Assessment error:', error);
        res.status(500).json({ error: 'Unable to process assessment' });
    }
});

// Get assessment history
router.get('/history', async (req, res) => {
    try {
        const { anonymousId } = req.query;

        if (!anonymousId) {
            return res.status(400).json({ error: 'Anonymous ID required' });
        }

        const assessments = await Assessment.find({ anonymousId })
            .sort({ createdAt: -1 })
            .limit(10);

        res.json(assessments);

    } catch (error) {
        console.error('Assessment history error:', error);
        res.status(500).json({ error: 'Unable to retrieve assessment history' });
    }
});

module.exports = router;