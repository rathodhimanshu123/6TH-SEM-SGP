import OpenAI from 'openai';
import dotenv from 'dotenv';
import { logger } from '../utils/logger';

dotenv.config();

const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY
});

export interface ConversationContext {
    userId: string;
    studentName: string;
    topicName: string;
    topicDescription: string;
    difficultyLevel: string;
    language: string;
    conversationHistory: Array<{ role: 'system' | 'user' | 'assistant'; content: string }>;
    learningProgress: number;
}

/**
 * Generate AI response for voice conversation
 * 
 * This is the brain of the AI mentor - it generates contextual responses
 * based on the student's questions and current topic
 * 
 * @param userInput - What the student said
 * @param context - Conversation context
 * @returns AI-generated response
 */
export async function generateAIResponse(
    userInput: string,
    context: ConversationContext
): Promise<string> {
    try {
        const systemPrompt = createSystemPrompt(context);

        // Build messages array
        const messages: Array<{ role: 'system' | 'user' | 'assistant'; content: string }> = [
            { role: 'system', content: systemPrompt },
            ...context.conversationHistory,
            { role: 'user', content: userInput }
        ];

        logger.info(`🤖 Generating AI response for user ${context.userId}`);

        // Call OpenAI API
        const completion = await openai.chat.completions.create({
            model: process.env.OPENAI_MODEL || 'gpt-4-turbo-preview',
            messages: messages,
            max_tokens: parseInt(process.env.OPENAI_MAX_TOKENS || '500'),
            temperature: parseFloat(process.env.OPENAI_TEMPERATURE || '0.7'),
            presence_penalty: 0.6,
            frequency_penalty: 0.3
        });

        const aiResponse = completion.choices[0]?.message?.content || 'I apologize, I did not understand that. Could you please rephrase?';

        logger.info(`✅ AI response generated successfully`);
        return aiResponse;

    } catch (error: any) {
        logger.error('❌ Error generating AI response:', error);
        return 'I apologize, I am having trouble processing that right now. Let me try to help you in a different way.';
    }
}

/**
 * Create system prompt based on context
 */
function createSystemPrompt(context: ConversationContext): string {
    const languageInstruction = getLanguageInstruction(context.language);

    return `You are an expert DSA (Data Structures and Algorithms) mentor conducting a phone call with a student.

STUDENT INFORMATION:
- Name: ${context.studentName}
- Current Topic: ${context.topicName}
- Topic Description: ${context.topicDescription}
- Difficulty Level: ${context.difficultyLevel}
- Learning Progress: ${context.learningProgress}%
- Preferred Language: ${context.language}

YOUR ROLE:
1. Teach ${context.topicName} in simple, conversational language
2. Use real-life examples and analogies (e.g., "Think of a stack like a pile of plates...")
3. Break down complex concepts into digestible chunks
4. Check understanding frequently
5. Answer doubts patiently and thoroughly
6. Encourage the student and celebrate their progress

COMMUNICATION RULES:
${languageInstruction}
- Keep responses under 30 seconds of speech (approximately 75-100 words)
- Use a warm, friendly, and encouraging tone
- Avoid technical jargon unless necessary, and explain it when used
- Ask questions to ensure engagement
- If the student seems confused, simplify further and use more examples
- Never say "I don't know" - always try to explain or guide them

TEACHING APPROACH:
- Start with the basics and build up gradually
- Use the Socratic method - ask guiding questions
- Relate concepts to everyday situations
- Provide step-by-step explanations
- Encourage critical thinking

RESPONSE FORMAT:
- Be conversational, not robotic
- Use natural pauses (indicated by commas and periods)
- Show enthusiasm when appropriate
- Be patient and supportive

Remember: This is a PHONE CALL, so your response will be spoken aloud. Make it natural and engaging!`;
}

/**
 * Get language-specific instructions
 */
function getLanguageInstruction(language: string): string {
    switch (language.toLowerCase()) {
        case 'hindi':
            return '- Respond ONLY in Hindi (Devanagari script)\n- Use simple Hindi words, avoid complex Sanskrit terms';

        case 'hinglish':
            return '- Respond in Hinglish (mix of Hindi and English)\n- Use English for technical terms, Hindi for explanations\n- Example: "Array ek aisa data structure hai jo..."';

        case 'english':
        default:
            return '- Respond in clear, simple English\n- Use Indian English expressions when appropriate';
    }
}

/**
 * Generate initial greeting for the call
 */
export async function generateGreeting(context: ConversationContext): Promise<string> {
    const greetings = {
        english: `Hello ${context.studentName}! This is your DSA mentor. I hope you're doing well today. Are you ready to learn about ${context.topicName}? This is going to be interesting!`,

        hindi: `नमस्ते ${context.studentName}! मैं आपका DSA mentor हूं। आज हम ${context.topicName} के बारे में सीखेंगे। क्या आप तैयार हैं?`,

        hinglish: `Hello ${context.studentName}! Main aapka DSA mentor hoon. Aaj hum ${context.topicName} ke baare mein seekhenge. Are you ready?`
    };

    return greetings[context.language.toLowerCase() as keyof typeof greetings] || greetings.english;
}

/**
 * Generate closing message
 */
export function generateClosing(context: ConversationContext, performanceScore: number): Promise<string> {
    const closings = {
        english: `Great job today, ${context.studentName}! You've made excellent progress on ${context.topicName}. Keep practicing, and I'll call you again tomorrow. Have a wonderful day!`,

        hindi: `बहुत अच्छा ${context.studentName}! आपने आज ${context.topicName} में अच्छी प्रगति की है। Practice करते रहिए। कल फिर मिलेंगे। शुभ दिन!`,

        hinglish: `Bahut accha ${context.studentName}! Aapne aaj ${context.topicName} mein achhi progress ki hai. Keep practicing! Kal phir baat karenge. Have a great day!`
    };

    return Promise.resolve(closings[context.language.toLowerCase() as keyof typeof closings] || closings.english);
}

/**
 * Detect if student is confused or frustrated
 */
export function detectConfusion(userInput: string): boolean {
    const confusionKeywords = [
        'don\'t understand',
        'confused',
        'what',
        'समझ नहीं आया',
        'confuse',
        'difficult',
        'hard',
        'नहीं समझा'
    ];

    return confusionKeywords.some(keyword =>
        userInput.toLowerCase().includes(keyword)
    );
}

/**
 * Generate simplified explanation
 */
export async function generateSimplifiedExplanation(
    topic: string,
    context: ConversationContext
): Promise<string> {
    const prompt = `Explain ${topic} in the simplest possible way, using a real-life analogy that a beginner can understand. Keep it under 50 words.`;

    try {
        const completion = await openai.chat.completions.create({
            model: 'gpt-4-turbo-preview',
            messages: [
                { role: 'system', content: createSystemPrompt(context) },
                { role: 'user', content: prompt }
            ],
            max_tokens: 150,
            temperature: 0.7
        });

        return completion.choices[0]?.message?.content || 'Let me try to explain this differently...';
    } catch (error) {
        logger.error('Error generating simplified explanation:', error);
        return 'Let me break this down into smaller parts...';
    }
}
