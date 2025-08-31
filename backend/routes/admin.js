// routes/admin.js - Admin Dashboard Routes
const express = require('express');
const router = express.Router();
const Assessment = require('../models/Assessment');
const Appointment = require('../models/Appointment');
const ChatSession = require('../models/ChatSession');
const ForumPost = require('../models/ForumPost');
const User = require('../models/User');

// Get dashboard analytics
router.get('/analytics', async (req, res) => {
    try {
        const now = new Date();
        const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

        // Basic statistics
        const [
            totalUsers,
            activeThisWeek,
            totalAssessments,
            highRiskAssessments,
            totalAppointments,
            totalChatSessions,
            totalForumPosts
        ] = await Promise.all([
            User.countDocuments({ isActive: true }),
            User.countDocuments({ lastActive: { $gte: weekAgo }, isActive: true }),
            Assessment.countDocuments(),
            Assessment.countDocuments({ riskLevel: { $in: ['high', 'crisis'] } }),
            Appointment.countDocuments(),
            ChatSession.countDocuments(),
            ForumPost.countDocuments()
        ]);

        // Risk distribution for recent assessments
        const riskDistribution = await Assessment.aggregate([
            { $match: { createdAt: { $gte: monthAgo } } },
            { $group: { _id: '$riskLevel', count: { $sum: 1 } } }
        ]);

        // Most common concerns
        const concernStats = await Assessment.aggregate([
            { $match: { createdAt: { $gte: monthAgo } } },
            {
                $project: {
                    highAnxiety: { $gte: ['$scores.anxiety', 4] },
                    highDepression: { $gte: ['$scores.depression', 4] },
                    highStress: { $gte: ['$scores.academicStress', 4] }
                }
            },
            {
                $group: {
                    _id: null,
                    anxiety: { $sum: { $cond: ['$highAnxiety', 1, 0] } },
                    depression: { $sum: { $cond: ['$highDepression', 1, 0] } },
                    stress: { $sum: { $cond: ['$highStress', 1, 0] } }
                }
            }
        ]);

        // Crisis alerts
        const crisisAlerts = await ChatSession.find({
            flaggedForReview: true,
            overallRiskLevel: { $in: ['high', 'crisis'] }
        }).sort({ updatedAt: -1 }).limit(10);

        res.json({
            overview: {
                totalUsers,
                activeThisWeek,
                totalAssessments,
                highRiskAssessments,
                totalAppointments,
                totalChatSessions,
                totalForumPosts
            },
            riskDistribution: riskDistribution.reduce((acc, item) => {
                acc[item._id] = item.count;
                return acc;
            }, {}),
            concerns: concernStats[0] || { anxiety: 0, depression: 0, stress: 0 },
            crisisAlerts: crisisAlerts.length,
            recommendations: generateAdminRecommendations(concernStats[0], riskDistribution)
        });

    } catch (error) {
        console.error('Analytics error:', error);
        res.status(500).json({ error: 'Unable to generate analytics' });
    }
});

// Get crisis alerts for immediate attention
router.get('/crisis-alerts', async (req, res) => {
    try {
        const [crisisChats, crisisAssessments] = await Promise.all([
            ChatSession.find({
                flaggedForReview: true,
                overallRiskLevel: { $in: ['high', 'crisis'] }
            }).sort({ updatedAt: -1 }).limit(20),

            Assessment.find({
                riskLevel: { $in: ['high', 'crisis'] },
                createdAt: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) } // Last 24 hours
            }).sort({ createdAt: -1 })
        ]);

        res.json({
            crisisChats: crisisChats.map(chat => ({
                sessionId: chat.sessionId,
                anonymousId: chat.anonymousId,
                riskLevel: chat.overallRiskLevel,
                lastActivity: chat.updatedAt,
                messageCount: chat.messages.length,
                needsReview: chat.flaggedForReview
            })),
            crisisAssessments: crisisAssessments.map(assessment => ({
                assessmentId: assessment._id,
                anonymousId: assessment.anonymousId,
                riskLevel: assessment.riskLevel,
                scores: assessment.scores,
                timestamp: assessment.createdAt,
                needsProfessionalHelp: assessment.needsProfessionalHelp
            }))
        });

    } catch (error) {
        console.error('Crisis alerts error:', error);
        res.status(500).json({ error: 'Unable to retrieve crisis alerts' });
    }
});

const generateAdminRecommendations = (concerns, riskDistribution) => {
    const recommendations = [];

    if (concerns && concerns.stress > concerns.anxiety && concerns.stress > concerns.depression) {
        recommendations.push('High academic stress detected - consider stress management workshops');
    }

    if (concerns && concerns.anxiety > 10) {
        recommendations.push('Increase anxiety support resources and group therapy sessions');
    }

    if (concerns && concerns.depression > 8) {
        recommendations.push('Focus on depression screening and preventive interventions');
    }

    const highRisk = riskDistribution.find(r => r._id === 'high');
    if (highRisk && highRisk.count > 5) {
        recommendations.push('Consider expanding counseling staff due to high-risk cases');
    }

    return recommendations.length > 0 ? recommendations : [
        'Continue monitoring mental health trends',
        'Maintain current support services',
        'Regular review of intervention effectiveness'
    ];
};

module.exports = router;
