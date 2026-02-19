// Course and Topic Routes
import { Router, Request, Response } from 'express';
import prisma from '../lib/prisma';

const router = Router();

/**
 * GET /api/courses - Get all courses
 */
router.get('/', async (req: Request, res: Response) => {
  try {
    const courses = await prisma.dsaTopic.findMany({
      orderBy: [
        { category: 'asc' },
        { createdAt: 'asc' },
      ],
      select: {
        id: true,
        topicName: true,
        category: true,
        difficultyLevel: true,
        estimatedDuration: true,
        description: true,
      },
    });

    // Group by category
    const grouped = courses.reduce((acc: any, topic) => {
      if (!acc[topic.category]) {
        acc[topic.category] = [];
      }
      acc[topic.category].push(topic);
      return acc;
    }, {});

    res.json({
      success: true,
      data: grouped,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

/**
 * GET /api/courses/:topicId - Get topic details
 */
router.get('/:topicId', async (req: Request, res: Response) => {
  try {
    const { topicId } = req.params;

    const topic = await prisma.dsaTopic.findUnique({
      where: { id: topicId as string },
    });

    if (!topic) {
      return res.status(404).json({
        success: false,
        error: 'Topic not found',
      });
    }

    res.json({
      success: true,
      data: topic,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

export default router;
