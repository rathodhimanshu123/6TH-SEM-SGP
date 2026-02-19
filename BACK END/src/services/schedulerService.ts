import cron from 'node-cron';
import { query } from '../config/database';
import { initiateAICall } from './twilioService';
import { logger } from '../utils/logger';

/**
 * CORE FEATURE: Automatic Call Scheduler
 * 
 * This service runs on the server and automatically initiates phone calls
 * to students at their scheduled times - NO app login required!
 * 
 * Runs every minute to check for due calls
 */

export function startScheduler(): void {
    // Run every minute
    cron.schedule('* * * * *', async () => {
        try {
            await checkAndInitiateCalls();
        } catch (error) {
            logger.error('Scheduler error:', error);
        }
    });

    logger.info('✅ Call scheduler initialized - checking every minute');
}

/**
 * Check for scheduled calls and initiate them
 */
async function checkAndInitiateCalls(): Promise<void> {
    try {
        // Get all pending calls that are due in the next 5 minutes
        const result = await query(`
      SELECT 
        sc.schedule_id,
        sc.user_id,
        sc.scheduled_time,
        sc.topic_id,
        sc.retry_count,
        u.phone_number,
        u.full_name,
        u.preferred_language,
        cm.calls_enabled
      FROM scheduled_calls sc
      JOIN users u ON sc.user_id = u.user_id
      JOIN consent_management cm ON u.user_id = cm.user_id
      WHERE sc.status = 'pending'
        AND sc.scheduled_time <= NOW() + INTERVAL '5 minutes'
        AND sc.scheduled_time >= NOW()
        AND cm.calls_enabled = true
        AND u.is_active = true
      ORDER BY sc.scheduled_time ASC
      LIMIT 10
    `);

        if (result.rows.length === 0) {
            return; // No calls to make
        }

        logger.info(`📞 Found ${result.rows.length} calls to initiate`);

        // Process each call
        for (const call of result.rows) {
            try {
                await processScheduledCall(call);
            } catch (error) {
                logger.error(`Failed to process call for user ${call.user_id}:`, error);
            }
        }

    } catch (error) {
        logger.error('Error checking scheduled calls:', error);
    }
}

/**
 * Process a single scheduled call
 */
async function processScheduledCall(callData: any): Promise<void> {
    const { schedule_id, user_id, phone_number, full_name, preferred_language, topic_id } = callData;

    try {
        logger.info(`🎯 Initiating call to ${full_name} (${phone_number})`);

        // Update status to 'in_progress'
        await query(
            `UPDATE scheduled_calls 
       SET status = 'in_progress', executed_at = NOW() 
       WHERE schedule_id = $1`,
            [schedule_id]
        );

        // Initiate the Twilio call
        const callSid = await initiateAICall({
            to: phone_number,
            userId: user_id,
            topicId: topic_id || '',
            language: preferred_language || 'english'
        });

        // Log the call
        await query(
            `INSERT INTO call_logs (user_id, schedule_id, call_sid, call_status, started_at)
       VALUES ($1, $2, $3, $4, NOW())`,
            [user_id, schedule_id, callSid, 'initiated']
        );

        logger.info(`✅ Call initiated successfully - SID: ${callSid}`);

    } catch (error) {
        logger.error(`❌ Failed to initiate call for schedule ${schedule_id}:`, error);

        // Update retry count
        await query(
            `UPDATE scheduled_calls 
       SET retry_count = retry_count + 1,
           status = CASE 
             WHEN retry_count + 1 >= max_retries THEN 'failed'
             ELSE 'pending'
           END
       WHERE schedule_id = $1`,
            [schedule_id]
        );
    }
}

/**
 * Schedule a new call for a user
 */
export async function scheduleCall(
    userId: string,
    scheduledTime: Date,
    topicId?: string
): Promise<void> {
    try {
        await query(
            `INSERT INTO scheduled_calls (user_id, scheduled_time, topic_id, status)
       VALUES ($1, $2, $3, 'pending')`,
            [userId, scheduledTime, topicId || null]
        );

        logger.info(`📅 Call scheduled for user ${userId} at ${scheduledTime}`);
    } catch (error) {
        logger.error('Error scheduling call:', error);
        throw error;
    }
}

/**
 * Schedule daily recurring calls for a user
 */
export async function scheduleDailyCall(userId: string, callTime: string): Promise<void> {
    try {
        // Get user's timezone
        const userResult = await query(
            `SELECT timezone FROM users WHERE user_id = $1`,
            [userId]
        );

        if (userResult.rows.length === 0) {
            throw new Error('User not found');
        }

        // Schedule for the next 30 days
        const schedules = [];
        for (let i = 0; i < 30; i++) {
            const scheduledDate = new Date();
            scheduledDate.setDate(scheduledDate.getDate() + i);

            // Set the time
            const [hours, minutes] = callTime.split(':');
            scheduledDate.setHours(parseInt(hours), parseInt(minutes), 0, 0);

            schedules.push(scheduledDate);
        }

        // Insert all schedules
        for (const scheduleTime of schedules) {
            await scheduleCall(userId, scheduleTime);
        }

        logger.info(`📅 Scheduled 30 daily calls for user ${userId} at ${callTime}`);
    } catch (error) {
        logger.error('Error scheduling daily calls:', error);
        throw error;
    }
}
