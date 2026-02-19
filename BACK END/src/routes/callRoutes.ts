import express, { Request, Response } from 'express';
import { pool } from '../config/database';

const router = express.Router();

/**
 * GET /api/call/history?userId=xxx
 * Get call history for a user
 */
router.get('/history', async (req: Request, res: Response) => {
    try {
        const { userId } = req.query;
        if (!userId) {
            return res.status(400).json({ success: false, error: { message: 'userId is required' } });
        }

        const result = await pool.query(
            `SELECT 
                cl.call_id,
                cl.call_sid,
                cl.call_status,
                cl.call_duration,
                cl.answered,
                cl.started_at,
                cl.ended_at,
                cl.created_at,
                c.topic_covered,
                c.engagement_score,
                c.language
             FROM call_logs cl
             LEFT JOIN conversations c ON cl.call_id = c.call_id
             WHERE cl.user_id = $1
             ORDER BY cl.created_at DESC
             LIMIT 50`,
            [userId]
        );

        res.json({
            success: true,
            data: { calls: result.rows }
        });
    } catch (error: any) {
        console.error('Call history error:', error);
        res.status(500).json({ success: false, error: { message: error.message } });
    }
});

/**
 * GET /api/call/upcoming?userId=xxx
 * Get upcoming scheduled calls
 */
router.get('/upcoming', async (req: Request, res: Response) => {
    try {
        const { userId } = req.query;
        if (!userId) {
            return res.status(400).json({ success: false, error: { message: 'userId is required' } });
        }

        const result = await pool.query(
            `SELECT 
                sc.schedule_id,
                sc.scheduled_time,
                sc.status,
                dt.topic_name,
                dt.estimated_duration,
                dt.difficulty_level
             FROM scheduled_calls sc
             LEFT JOIN dsa_topics dt ON sc.topic_id = dt.topic_id
             WHERE sc.user_id = $1 AND sc.status = 'pending' AND sc.scheduled_time > NOW()
             ORDER BY sc.scheduled_time ASC
             LIMIT 10`,
            [userId]
        );

        res.json({
            success: true,
            data: { calls: result.rows }
        });
    } catch (error: any) {
        console.error('Upcoming calls error:', error);
        res.status(500).json({ success: false, error: { message: error.message } });
    }
});

/**
 * GET /api/call/stats?userId=xxx
 * Get call statistics for a user
 */
router.get('/stats', async (req: Request, res: Response) => {
    try {
        const { userId } = req.query;
        if (!userId) {
            return res.status(400).json({ success: false, error: { message: 'userId is required' } });
        }

        const analyticsResult = await pool.query(
            `SELECT 
                total_calls_received,
                total_calls_answered,
                total_learning_time,
                topics_completed,
                current_streak,
                longest_streak,
                average_engagement_score,
                last_call_date
             FROM user_analytics
             WHERE user_id = $1`,
            [userId]
        );

        const stats = analyticsResult.rows[0] || {
            total_calls_received: 0,
            total_calls_answered: 0,
            total_learning_time: 0,
            topics_completed: 0,
            current_streak: 0,
            longest_streak: 0,
            average_engagement_score: 0,
            last_call_date: null
        };

        res.json({
            success: true,
            data: { stats }
        });
    } catch (error: any) {
        console.error('Call stats error:', error);
        res.status(500).json({ success: false, error: { message: error.message } });
    }
});

/**
 * POST /api/call/reschedule
 */
router.post('/reschedule', async (req: Request, res: Response) => {
    try {
        const { scheduleId, newTime } = req.body;
        if (!scheduleId || !newTime) {
            return res.status(400).json({ success: false, error: { message: 'scheduleId and newTime are required' } });
        }

        await pool.query(
            `UPDATE scheduled_calls SET scheduled_time = $1 WHERE schedule_id = $2`,
            [newTime, scheduleId]
        );

        res.json({ success: true, message: 'Call rescheduled successfully' });
    } catch (error: any) {
        res.status(500).json({ success: false, error: { message: error.message } });
    }
});

/**
 * POST /api/call/cancel
 */
router.post('/cancel', async (req: Request, res: Response) => {
    try {
        const { scheduleId } = req.body;
        if (!scheduleId) {
            return res.status(400).json({ success: false, error: { message: 'scheduleId is required' } });
        }

        await pool.query(
            `UPDATE scheduled_calls SET status = 'cancelled' WHERE schedule_id = $1`,
            [scheduleId]
        );

        res.json({ success: true, message: 'Call cancelled successfully' });
    } catch (error: any) {
        res.status(500).json({ success: false, error: { message: error.message } });
    }
});

export default router;
