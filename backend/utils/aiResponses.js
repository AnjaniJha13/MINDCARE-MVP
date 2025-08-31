// utils/aiResponses.js - AI Response Generation
const responses = {
    greeting: [
        "Hello! I'm here to provide mental health support. How are you feeling today?",
        "Welcome to MindCare. I'm here to listen and support you. What's on your mind?",
        "Hi there! Thank you for reaching out. How can I help you today?"
    ],
    anxiety: [
        "I understand you're feeling anxious. Anxiety is very common among students. Try the 4-7-8 breathing technique: breathe in for 4, hold for 7, exhale for 8.",
        "It's brave of you to share your anxiety with me. Let's work through this together. Can you identify what specific situations trigger your anxiety?",
        "For immediate relief, try grounding yourself with the 5-4-3-2-1 technique: name 5 things you can see, 4 you can touch, 3 you can hear, 2 you can smell, and 1 you can taste."
    ],
    stress: [
        "Academic stress can feel overwhelming. Break your tasks into smaller, manageable chunks. What's your biggest source of stress right now?",
        "Stress is your body's natural response to challenges. Some stress is normal, but chronic stress needs attention. Have you been getting enough sleep and exercise?",
        "Consider the Pomodoro Technique: 25 minutes of focused work, then a 5-minute break. This can help manage overwhelming workloads."
    ],
    depression: [
        "Thank you for sharing this with me. Depression is treatable, and you're not alone. Have you been able to maintain your daily routines?",
        "I'm concerned about what you're going through. It's important to stay connected with others. Do you have someone you trust to talk to?",
        "Depression can make everything feel harder. Remember that small accomplishments count too. What's one small thing you accomplished today?"
    ],
    crisis: [
        "I'm very concerned about what you've shared. Your life has value and there are people who want to help. Please contact the crisis helpline immediately at 14416.",
        "This sounds like you're in crisis. Please reach out for immediate help: National Suicide Prevention Helpline 14416 or iCALL 9152987821. You don't have to go through this alone."
    ],
    sleep: [
        "Sleep problems are very common among students. Try to maintain a consistent sleep schedule and avoid screens 1 hour before bed.",
        "Good sleep hygiene includes: regular bedtime, cool dark room, no caffeine after 2 PM, and relaxation techniques before bed.",
        "Sleep affects mood, concentration, and overall health. Have you noticed what factors might be disrupting your sleep?"
    ],
    social: [
        "Social connections are important for mental health. It's okay to feel lonely sometimes. Have you considered joining student clubs or activities?",
        "Building relationships takes time. Start small - maybe greet a classmate or join a study group. What social situations feel most comfortable for you?"
    ],
    academic: [
        "Academic pressure is common in college. Let's break down your challenges. What specific academic areas are causing you the most stress?",
        "Remember that grades don't define your worth. Focus on learning and personal growth. Have you considered talking to your professors about your concerns?"
    ],
    default: [
        "Thank you for sharing. I'm here to listen and support you. Can you tell me more about how you're feeling?",
        "I appreciate your trust in reaching out. Mental health is just as important as physical health. What would be most helpful for you right now?",
        "Your feelings are valid, and seeking support shows strength. Would you like to explore some coping strategies or talk about what's troubling you?"
    ]
};

const detectIntent = (message) => {
    const lowerMessage = message.toLowerCase();

    // Crisis detection first
    if (detectCrisisKeywords(message)) {
        return 'crisis';
    }

    // Intent detection
    if (lowerMessage.includes('anxious') || lowerMessage.includes('anxiety') || lowerMessage.includes('worried') || lowerMessage.includes('panic')) {
        return 'anxiety';
    } else if (lowerMessage.includes('stress') || lowerMessage.includes('overwhelmed') || lowerMessage.includes('pressure')) {
        return 'stress';
    } else if (lowerMessage.includes('sad') || lowerMessage.includes('depressed') || lowerMessage.includes('hopeless') || lowerMessage.includes('down')) {
        return 'depression';
    } else if (lowerMessage.includes('sleep') || lowerMessage.includes('tired') || lowerMessage.includes('insomnia')) {
        return 'sleep';
    } else if (lowerMessage.includes('lonely') || lowerMessage.includes('friends') || lowerMessage.includes('social')) {
        return 'social';
    } else if (lowerMessage.includes('exam') || lowerMessage.includes('study') || lowerMessage.includes('grade') || lowerMessage.includes('academic')) {
        return 'academic';
    } else if (lowerMessage.includes('hello') || lowerMessage.includes('hi') || lowerMessage.includes('hey')) {
        return 'greeting';
    }

    return 'default';
};

const generateResponse = (message, context = {}) => {
    const intent = detectIntent(message);
    const responseList = responses[intent] || responses.default;
    const selectedResponse = responseList[Math.floor(Math.random() * responseList.length)];

    return {
        response: selectedResponse,
        intent: intent,
        riskLevel: intent === 'crisis' ? 'crisis' :
            intent === 'depression' ? 'moderate' : 'low',
        needsImmediateAttention: intent === 'crisis',
        suggestedActions: getSuggestedActions(intent)
    };
};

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

module.exports = {
    generateResponse,
    detectIntent,
    responses
};