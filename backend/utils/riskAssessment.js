// utils/riskAssessment.js - Risk Assessment Utilities
const assessRiskLevel = (scores) => {
    const { anxiety, depression, academicStress } = scores;

    // Crisis indicators
    if (anxiety >= 15 || depression >= 20) {
        return 'crisis';
    }

    // High risk indicators
    if (anxiety >= 10 || depression >= 15 || academicStress >= 4) {
        return 'high';
    }

    // Moderate risk indicators
    if (anxiety >= 5 || depression >= 10 || academicStress >= 3) {
        return 'moderate';
    }

    return 'low';
};

const generateRecommendations = (scores, riskLevel) => {
    const recommendations = [];

    if (scores.anxiety >= 5) {
        recommendations.push("Practice anxiety management techniques like deep breathing and progressive muscle relaxation");
        if (scores.anxiety >= 10) {
            recommendations.push("Consider scheduling an appointment with a mental health professional");
        }
    }

    if (scores.depression >= 10) {
        recommendations.push("Maintain social connections and engage in activities you previously enjoyed");
        if (scores.depression >= 15) {
            recommendations.push("We strongly recommend speaking with a counselor or mental health professional");
        }
    }

    if (scores.academicStress >= 3) {
        recommendations.push("Explore time management strategies and study techniques to reduce academic pressure");
        if (scores.academicStress >= 4) {
            recommendations.push("Consider accessing academic support services and stress management workshops");
        }
    }

    // General recommendations based on risk level
    if (riskLevel === 'high' || riskLevel === 'crisis') {
        recommendations.push("Please consider booking a counseling session through our platform");
        recommendations.push("Remember that crisis support is available 24/7 at 14416");
    }

    return recommendations;
};

const detectCrisisKeywords = (text) => {
    const crisisPatterns = [
        /suicid/i, /kill.*myself/i, /hurt.*myself/i, /end.*it.*all/i,
        /want.*to.*die/i, /self.*harm/i, /cutting/i, /overdose/i,
        /no.*point.*living/i, /better.*off.*dead/i
    ];

    return crisisPatterns.some(pattern => pattern.test(text));
};

module.exports = {
    assessRiskLevel,
    generateRecommendations,
    detectCrisisKeywords
};