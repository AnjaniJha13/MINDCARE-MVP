// middleware/validation.js - Input Validation Middleware
const { body, query, param } = require('express-validator');

const validateAssessment = [
    body('responses').isObject().notEmpty(),
    body('responses.anxiety1').isIn(['0', '1', '2', '3']),
    body('responses.anxiety2').isIn(['0', '1', '2', '3']),
    body('responses.depression1').isIn(['0', '1', '2', '3']),
    body('responses.depression2').isIn(['0', '1', '2', '3']),
    body('responses.academic_stress').isIn(['1', '2', '3', '4', '5']),
    body('anonymousId').optional().isLength({ min: 3, max: 50 })
];

const validateChatMessage = [
    body('message').isLength({ min: 1, max: 1000 }).escape(),
    body('sessionId').optional().isLength({ min: 1, max: 50 })
];

const validateAppointment = [
    body('counselorId').isLength({ min: 1, max: 50 }),
    body('date').isISO8601().toDate(),
    body('time').matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/),
    body('concerns').optional().isLength({ max: 500 }).escape(),
    body('anonymousId').optional().isLength({ min: 3, max: 50 })
];

const validateForumPost = [
    body('content').isLength({ min: 1, max: 1000 }).escape(),
    body('category').optional().isIn(['general', 'academic', 'social', 'anxiety', 'depression', 'success-story']),
    body('anonymousId').optional().isLength({ min: 3, max: 50 })
];

module.exports = {
    validateAssessment,
    validateChatMessage,
    validateAppointment,
    validateForumPost
};