import express, { Request, Response } from 'express';
import { generateVoiceResponse, generateHangupResponse } from '../services/twilioService';
import { generateAIResponse, generateGreeting, generateClosing, ConversationContext } from '../services/openaiService';
import { query } from '../config/database';
import { logger } from '../utils/logger';

const router = express.Router();

/**
 * Twilio Webhook Routes
 * 
 * These routes are called by Twilio during phone calls
 * They handle the voice interaction flow
 */

// Handle incoming call (when student answers)
router.post('/twilio/voice', async (req: Request, res: Response) => {
    try {
        const { userId, topicId, language } = req.query;

        logger.info(`📞 Call answered by user ${userId}`);

        // Get user and topic information
        const userResult = await query(
            `SELECT full_name FROM users WHERE user_id = $1`,
            [userId]
        );

        const topicResult = await query(
            `SELECT topic_name, description, difficulty_level 
       FROM dsa_topics WHERE topic_id = $1`,
            [topicId]
        );

        const studentName = userResult.rows[0]?.full_name || 'Student';
        const topicName = topicResult.rows[0]?.topic_name || 'Data Structures';
        const topicDescription = topicResult.rows[0]?.description || '';
        const difficultyLevel = topicResult.rows[0]?.difficulty_level || 'beginner';

        // Create conversation context
        const context: ConversationContext = {
            userId: userId as string,
            studentName,
            topicName,
            topicDescription,
            difficultyLevel,
            language: language as string || 'english',
            conversationHistory: [],
            learningProgress: 0
        };

        // Generate greeting
        const greeting = await generateGreeting(context);

        // Generate TwiML response
        const twiml = generateVoiceResponse(greeting, true);

        res.type('text/xml');
        res.send(twiml);

    } catch (error) {
        logger.error('Error handling voice webhook:', error);
        const errorTwiml = generateHangupResponse('Sorry, there was an error. Please try again later.');
        res.type('text/xml');
        res.send(errorTwiml);
    }
});

// Handle user speech input
router.post('/twilio/gather', async (req: Request, res: Response) => {
    try {
        const { SpeechResult, CallSid } = req.body;
        const userSpeech = SpeechResult || '';

        logger.info(`🎤 User said: "${userSpeech}"`);

        // TODO: Get conversation context from database/cache
        // For now, using a simple response
        const context: ConversationContext = {
            userId: 'temp',
            studentName: 'Student',
            topicName: 'Arrays',
            topicDescription: 'Introduction to Arrays',
            difficultyLevel: 'beginner',
            language: 'english',
            conversationHistory: [],
            learningProgress: 0
        };

        // Generate AI response
        const aiResponse = await generateAIResponse(userSpeech, context);

        // Generate TwiML
        const twiml = generateVoiceResponse(aiResponse, true);

        res.type('text/xml');
        res.send(twiml);

    } catch (error) {
        logger.error('Error handling gather webhook:', error);
        const errorTwiml = generateVoiceResponse('Sorry, I did not catch that. Could you please repeat?', true);
        res.type('text/xml');
        res.send(errorTwiml);
    }
});

// Handle call status updates
router.post('/twilio/status', async (req: Request, res: Response) => {
    try {
        const { CallSid, CallStatus, CallDuration } = req.body;

        logger.info(`📊 Call ${CallSid} status: ${CallStatus}`);

        // Update call log in database
        await query(
            `UPDATE call_logs 
       SET call_status = $1, 
           call_duration = $2,
           ended_at = CASE WHEN $1 = 'completed' THEN NOW() ELSE ended_at END
       WHERE call_sid = $3`,
            [CallStatus, CallDuration || 0, CallSid]
        );

        res.sendStatus(200);

    } catch (error) {
        logger.error('Error handling status webhook:', error);
        res.sendStatus(500);
    }
});

// Handle incoming SMS
router.post('/twilio/sms', async (req: Request, res: Response) => {
    try {
        const { From, Body } = req.body;

        logger.info(`📱 SMS received from ${From}: "${Body}"`);

        // TODO: Process SMS doubt query
        // For now, just acknowledge
        res.type('text/xml');
        res.send(`<?xml version="1.0" encoding="UTF-8"?>
      <Response>
        <Message>Thank you for your question! Our AI mentor will respond shortly.</Message>
      </Response>
    `);

    } catch (error) {
        logger.error('Error handling SMS webhook:', error);
        res.sendStatus(500);
    }
});

export default router;
