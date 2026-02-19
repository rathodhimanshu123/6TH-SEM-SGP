import express, { Request, Response } from 'express';
import { pool } from '../config/database';

const router = express.Router();

/**
 * POST /api/doubts
 * Submit a new doubt
 */
router.post('/', async (req: Request, res: Response) => {
    try {
        const { userId, topicId, queryContent, queryType, priority } = req.body;

        if (!userId || !queryContent) {
            return res.status(400).json({
                success: false,
                error: { message: 'userId and queryContent are required' }
            });
        }

        const result = await pool.query(
            `INSERT INTO doubt_queries (user_id, topic_id, query_content, query_type, priority)
             VALUES ($1, $2, $3, $4, $5)
             RETURNING *`,
            [userId, topicId || null, queryContent, queryType || 'text', priority || 'normal']
        );

        res.status(201).json({
            success: true,
            message: 'Doubt submitted successfully',
            data: { doubt: result.rows[0] }
        });
    } catch (error: any) {
        console.error('Submit doubt error:', error);
        res.status(500).json({ success: false, error: { message: error.message } });
    }
});

/**
 * GET /api/doubts?userId=xxx
 * Get all doubts for a user
 */
router.get('/', async (req: Request, res: Response) => {
    try {
        const { userId, resolved } = req.query;

        if (!userId) {
            return res.status(400).json({ success: false, error: { message: 'userId is required' } });
        }

        let query = `
            SELECT 
                dq.query_id,
                dq.query_content,
                dq.query_type,
                dq.response_content,
                dq.resolved,
                dq.priority,
                dq.created_at,
                dq.resolved_at,
                dt.topic_name
            FROM doubt_queries dq
            LEFT JOIN dsa_topics dt ON dq.topic_id = dt.topic_id
            WHERE dq.user_id = $1
        `;
        const params: any[] = [userId];

        if (resolved !== undefined) {
            query += ` AND dq.resolved = $2`;
            params.push(resolved === 'true');
        }

        query += ` ORDER BY dq.created_at DESC LIMIT 50`;

        const result = await pool.query(query, params);

        res.json({
            success: true,
            data: { doubts: result.rows }
        });
    } catch (error: any) {
        console.error('Get doubts error:', error);
        res.status(500).json({ success: false, error: { message: error.message } });
    }
});

/**
 * GET /api/doubts/:id
 * Get a specific doubt
 */
router.get('/:id', async (req: Request, res: Response) => {
    try {
        const { id } = req.params;

        const result = await pool.query(
            `SELECT dq.*, dt.topic_name
             FROM doubt_queries dq
             LEFT JOIN dsa_topics dt ON dq.topic_id = dt.topic_id
             WHERE dq.query_id = $1`,
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ success: false, error: { message: 'Doubt not found' } });
        }

        res.json({ success: true, data: { doubt: result.rows[0] } });
    } catch (error: any) {
        res.status(500).json({ success: false, error: { message: error.message } });
    }
});

/**
 * PUT /api/doubts/:id/resolve
 * Mark a doubt as resolved
 */
router.put('/:id/resolve', async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const { responseContent } = req.body;

        await pool.query(
            `UPDATE doubt_queries 
             SET resolved = true, resolved_at = NOW(), response_content = $1
             WHERE query_id = $2`,
            [responseContent || null, id]
        );

        res.json({ success: true, message: 'Doubt marked as resolved' });
    } catch (error: any) {
        res.status(500).json({ success: false, error: { message: error.message } });
    }
});

export default router;
