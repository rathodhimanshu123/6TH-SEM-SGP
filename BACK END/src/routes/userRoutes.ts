import express, { Request, Response } from 'express';
import { pool } from '../config/database';

const router = express.Router();

/**
 * GET /api/users/profile?userId=xxx
 * Get user profile with learning preferences
 */
router.get('/profile', async (req: Request, res: Response) => {
    try {
        const { userId } = req.query;
        if (!userId) {
            return res.status(400).json({ success: false, error: { message: 'userId is required' } });
        }

        const result = await pool.query(
            `SELECT 
                u.user_id,
                u.full_name,
                u.email,
                u.phone_number,
                u.preferred_language,
                u.timezone,
                u.created_at,
                u.is_active,
                u.email_verified,
                u.phone_verified,
                lp.preferred_call_time,
                lp.call_frequency,
                lp.call_duration_minutes,
                lp.difficulty_level,
                lp.topics_of_interest,
                lp.learning_pace,
                cm.calls_enabled,
                cm.sms_enabled,
                cm.call_recording_consent,
                cm.data_analytics_consent
             FROM users u
             LEFT JOIN learning_preferences lp ON u.user_id = lp.user_id
             LEFT JOIN consent_management cm ON u.user_id = cm.user_id
             WHERE u.user_id = $1`,
            [userId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ success: false, error: { message: 'User not found' } });
        }

        res.json({ success: true, data: { profile: result.rows[0] } });
    } catch (error: any) {
        console.error('Get profile error:', error);
        res.status(500).json({ success: false, error: { message: error.message } });
    }
});

/**
 * PUT /api/users/preferences
 * Update user learning preferences
 */
router.put('/preferences', async (req: Request, res: Response) => {
    try {
        const {
            userId,
            preferredCallTime,
            callFrequency,
            callDurationMinutes,
            difficultyLevel,
            learningPace,
            preferredLanguage
        } = req.body;

        if (!userId) {
            return res.status(400).json({ success: false, error: { message: 'userId is required' } });
        }

        // Update learning preferences
        await pool.query(
            `UPDATE learning_preferences
             SET 
                preferred_call_time = COALESCE($1, preferred_call_time),
                call_frequency = COALESCE($2, call_frequency),
                call_duration_minutes = COALESCE($3, call_duration_minutes),
                difficulty_level = COALESCE($4, difficulty_level),
                learning_pace = COALESCE($5, learning_pace),
                updated_at = NOW()
             WHERE user_id = $6`,
            [preferredCallTime, callFrequency, callDurationMinutes, difficultyLevel, learningPace, userId]
        );

        // Update preferred language on users table if provided
        if (preferredLanguage) {
            await pool.query(
                `UPDATE users SET preferred_language = $1, updated_at = NOW() WHERE user_id = $2`,
                [preferredLanguage, userId]
            );
        }

        res.json({ success: true, message: 'Preferences updated successfully' });
    } catch (error: any) {
        console.error('Update preferences error:', error);
        res.status(500).json({ success: false, error: { message: error.message } });
    }
});

/**
 * PUT /api/users/consent
 * Update consent settings
 */
router.put('/consent', async (req: Request, res: Response) => {
    try {
        const { userId, callsEnabled, smsEnabled, callRecordingConsent, dataAnalyticsConsent } = req.body;

        if (!userId) {
            return res.status(400).json({ success: false, error: { message: 'userId is required' } });
        }

        await pool.query(
            `UPDATE consent_management
             SET
                calls_enabled = COALESCE($1, calls_enabled),
                sms_enabled = COALESCE($2, sms_enabled),
                call_recording_consent = COALESCE($3, call_recording_consent),
                data_analytics_consent = COALESCE($4, data_analytics_consent),
                last_modified = NOW()
             WHERE user_id = $5`,
            [callsEnabled, smsEnabled, callRecordingConsent, dataAnalyticsConsent, userId]
        );

        res.json({ success: true, message: 'Consent settings updated successfully' });
    } catch (error: any) {
        console.error('Update consent error:', error);
        res.status(500).json({ success: false, error: { message: error.message } });
    }
});

/**
 * GET /api/users/progress?userId=xxx
 * Get user learning progress summary
 */
router.get('/progress', async (req: Request, res: Response) => {
    try {
        const { userId } = req.query;
        if (!userId) {
            return res.status(400).json({ success: false, error: { message: 'userId is required' } });
        }

        // Get progress with topic details
        const progressResult = await pool.query(
            `SELECT 
                lp.progress_id,
                lp.status,
                lp.completion_percentage,
                lp.mastery_score,
                lp.total_time_spent,
                lp.attempts_count,
                lp.last_studied_at,
                dt.topic_id,
                dt.topic_name,
                dt.category,
                dt.difficulty_level,
                dt.estimated_duration
             FROM learning_progress lp
             JOIN dsa_topics dt ON lp.topic_id = dt.topic_id
             WHERE lp.user_id = $1
             ORDER BY lp.last_studied_at DESC NULLS LAST`,
            [userId]
        );

        // Get total topics count
        const totalResult = await pool.query(`SELECT COUNT(*) as total FROM dsa_topics`);
        const totalTopics = parseInt(totalResult.rows[0].total);

        // Get analytics
        const analyticsResult = await pool.query(
            `SELECT * FROM user_analytics WHERE user_id = $1`,
            [userId]
        );

        const analytics = analyticsResult.rows[0] || {};
        const completedTopics = progressResult.rows.filter((p: any) => p.status === 'completed').length;

        res.json({
            success: true,
            data: {
                progress: progressResult.rows,
                stats: {
                    totalTopics,
                    completedTopics,
                    inProgressTopics: progressResult.rows.filter((p: any) => p.status === 'in_progress').length,
                    completionPercentage: totalTopics > 0 ? Math.round((completedTopics / totalTopics) * 100 * 10) / 10 : 0,
                    totalLearningTime: progressResult.rows.reduce((sum: number, p: any) => sum + (p.total_time_spent || 0), 0),
                    currentStreak: analytics.current_streak || 0,
                    longestStreak: analytics.longest_streak || 0,
                    averageEngagementScore: analytics.average_engagement_score || 0,
                    totalCallsAnswered: analytics.total_calls_answered || 0,
                }
            }
        });
    } catch (error: any) {
        console.error('Get progress error:', error);
        res.status(500).json({ success: false, error: { message: error.message } });
    }
});

/**
 * GET /api/users/dashboard?userId=xxx
 * Get dashboard summary data
 */
router.get('/dashboard', async (req: Request, res: Response) => {
    try {
        const { userId } = req.query;
        if (!userId) {
            return res.status(400).json({ success: false, error: { message: 'userId is required' } });
        }

        // Analytics
        const analyticsResult = await pool.query(
            `SELECT * FROM user_analytics WHERE user_id = $1`,
            [userId]
        );

        // Total topics
        const totalResult = await pool.query(`SELECT COUNT(*) as total FROM dsa_topics`);
        const totalTopics = parseInt(totalResult.rows[0].total);

        // Completed topics
        const completedResult = await pool.query(
            `SELECT COUNT(*) as completed FROM learning_progress WHERE user_id = $1 AND status = 'completed'`,
            [userId]
        );
        const completedTopics = parseInt(completedResult.rows[0].completed);

        // Recent completed topics
        const recentResult = await pool.query(
            `SELECT dt.topic_name, lp.mastery_score, lp.last_studied_at
             FROM learning_progress lp
             JOIN dsa_topics dt ON lp.topic_id = dt.topic_id
             WHERE lp.user_id = $1 AND lp.status = 'completed'
             ORDER BY lp.last_studied_at DESC NULLS LAST
             LIMIT 5`,
            [userId]
        );

        // Next upcoming call
        const nextCallResult = await pool.query(
            `SELECT sc.scheduled_time, dt.topic_name, dt.estimated_duration
             FROM scheduled_calls sc
             LEFT JOIN dsa_topics dt ON sc.topic_id = dt.topic_id
             WHERE sc.user_id = $1 AND sc.status = 'pending' AND sc.scheduled_time > NOW()
             ORDER BY sc.scheduled_time ASC
             LIMIT 1`,
            [userId]
        );

        const analytics = analyticsResult.rows[0] || {};

        res.json({
            success: true,
            data: {
                stats: {
                    totalCalls: analytics.total_calls_received || 0,
                    totalCallsAnswered: analytics.total_calls_answered || 0,
                    currentStreak: analytics.current_streak || 0,
                    longestStreak: analytics.longest_streak || 0,
                    topicsCompleted: completedTopics,
                    totalTopics,
                    learningTime: analytics.total_learning_time || 0,
                    completionRate: totalTopics > 0 ? Math.round((completedTopics / totalTopics) * 100 * 10) / 10 : 0,
                    averageEngagementScore: analytics.average_engagement_score || 0,
                },
                recentTopics: recentResult.rows,
                nextCall: nextCallResult.rows[0] || null,
            }
        });
    } catch (error: any) {
        console.error('Dashboard error:', error);
        res.status(500).json({ success: false, error: { message: error.message } });
    }
});

export default router;
