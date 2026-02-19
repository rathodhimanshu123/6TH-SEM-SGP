import twilio from 'twilio';
import dotenv from 'dotenv';
import { logger } from '../utils/logger';
import prisma from '../lib/prisma';

dotenv.config();

const accountSid = process.env.TWILIO_ACCOUNT_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;
const twilioPhoneNumber = process.env.TWILIO_PHONE_NUMBER;

// Check if Twilio credentials are valid
const isTwilioConfigured = 
    accountSid && 
    authToken && 
    twilioPhoneNumber && 
    accountSid.startsWith('AC') && 
    authToken.length > 10 &&
    accountSid !== 'your_twilio_account_sid';

if (!isTwilioConfigured) {
    console.warn('⚠️  Twilio credentials not configured properly. Call features will be disabled.');
}

// Only instantiate Twilio client if properly configured
const client = isTwilioConfigured ? twilio(accountSid!, authToken!) : null;

export interface CallOptions {
    to: string;
    userId: string;
    topicId: string;
    language: string;
}

/**
 * CORE FEATURE: Initiate an automatic AI phone call to a student
 * 
 * This function is called by the scheduler service to make automatic calls
 * The call happens SERVER-SIDE - no app login required!
 * 
 * @param options - Call configuration
 * @returns Twilio call SID
 */
export async function initiateAICall(options: CallOptions): Promise<string> {
    try {
        // Check if Twilio is configured
        if (!client || !isTwilioConfigured) {
            throw new Error('Twilio is not configured. Please set TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, and TWILIO_PHONE_NUMBER in .env file');
        }

        const { to, userId, topicId, language } = options;

        logger.info(`📞 Initiating AI call to ${to}`);
        logger.info(`   User: ${userId}, Topic: ${topicId}, Language: ${language}`);

        // Create the call with Twilio
        const call = await client.calls.create({
            to: to,
            from: twilioPhoneNumber!,
            // Webhook URL that Twilio will call when the call is answered
            url: `${process.env.API_BASE_URL}/api/webhooks/twilio/voice?userId=${userId}&topicId=${topicId}&language=${language}`,
            // Status callback for call events
            statusCallback: `${process.env.API_BASE_URL}/api/webhooks/twilio/status`,
            statusCallbackEvent: ['initiated', 'ringing', 'answered', 'completed'],
            statusCallbackMethod: 'POST',
            // Call settings
            record: false, // Set based on user consent
            timeout: 30, // Ring for 30 seconds
            method: 'POST'
        });

        logger.info(`✅ Call initiated successfully - SID: ${call.sid}`);
        return call.sid;

    } catch (error: any) {
        logger.error('❌ Error initiating Twilio call:', error);
        throw new Error(`Failed to initiate call: ${error.message}`);
    }
}

/**
 * Send SMS for doubt resolution
 * 
 * @param to - Phone number to send SMS to
 * @param message - Message content
 */
export async function sendSMS(to: string, message: string): Promise<void> {
    try {
        // Check if Twilio is configured
        if (!client || !isTwilioConfigured) {
            throw new Error('Twilio is not configured. Please set TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, and TWILIO_PHONE_NUMBER in .env file');
        }

        logger.info(`📱 Sending SMS to ${to}`);

        await client.messages.create({
            to: to,
            from: twilioPhoneNumber!,
            body: message
        });

        logger.info(`✅ SMS sent successfully`);
    } catch (error: any) {
        logger.error('❌ Error sending SMS:', error);
        throw new Error(`Failed to send SMS: ${error.message}`);
    }
}

/**
 * Generate TwiML response for voice interaction
 * 
 * This creates the XML response that Twilio uses to control the call
 * 
 * @param text - Text to speak
 * @param gatherSpeech - Whether to listen for user speech
 * @param audioUrl - Optional pre-generated audio URL
 * @returns TwiML XML string
 */
export function generateVoiceResponse(
    text: string,
    gatherSpeech: boolean = true,
    audioUrl?: string
): string {
    const VoiceResponse = twilio.twiml.VoiceResponse;
    const response = new VoiceResponse();

    if (audioUrl) {
        // Play pre-generated audio
        response.play(audioUrl);
    } else {
        // Use Text-to-Speech
        response.say({
            voice: 'Polly.Aditi', // Indian English voice
            language: 'en-IN'
        }, text);
    }

    if (gatherSpeech) {
        // Gather user speech input
        const gather = response.gather({
            input: ['speech'],
            timeout: 3,
            speechTimeout: 'auto',
            action: '/api/webhooks/twilio/gather',
            method: 'POST',
            language: 'en-IN' // Can be changed based on user preference
        });
    }

    return response.toString();
}

/**
 * Generate TwiML for Hindi voice
 */
export function generateHindiVoiceResponse(text: string): string {
    const VoiceResponse = twilio.twiml.VoiceResponse;
    const response = new VoiceResponse();

    response.say({
        voice: 'Polly.Aditi',
        language: 'hi-IN'
    }, text);

    response.gather({
        input: ['speech'],
        timeout: 3,
        speechTimeout: 'auto',
        action: '/api/webhooks/twilio/gather',
        method: 'POST',
        language: 'hi-IN'
    });

    return response.toString();
}

/**
 * End the call
 */
export function generateHangupResponse(message: string): string {
    const VoiceResponse = twilio.twiml.VoiceResponse;
    const response = new VoiceResponse();

    response.say({
        voice: 'Polly.Aditi',
        language: 'en-IN'
    }, message);

    response.hangup();

    return response.toString();
}
