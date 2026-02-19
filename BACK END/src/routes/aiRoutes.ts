// AI Teaching Routes
import { Router, Request, Response } from 'express';
import aiTeachingService from '../services/aiTeachingService';
import voiceService from '../services/voiceService';
import prisma from '../lib/prisma';

const router = Router();

/**
 * GET /api/ai/topics - Get all available topics
 */
router.get('/topics', async (req: Request, res: Response) => {
  try {
    const topics = await prisma.dsaTopic.findMany({
      orderBy: [
        { category: 'asc' },
        { topicName: 'asc' },
      ],
      select: {
        id: true,
        topicName: true,
        category: true,
        difficultyLevel: true,
        description: true,
        estimatedDuration: true,
      },
    });

    res.json({
      success: true,
      data: topics,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

/**
 * GET /api/ai/recommendations - Get AI-recommended next topics
 */
router.get('/recommendations', async (req: Request, res: Response) => {
  try {
    const { userId } = req.query;

    if (!userId) {
      // Return general recommendations without user context (beginner topics)
      const recommendedTopics = await prisma.dsaTopic.findMany({
        where: {
          difficultyLevel: 'beginner',
        },
        take: 5,
        orderBy: {
          topicName: 'asc',
        },
        select: {
          id: true,
          topicName: true,
          category: true,
          difficultyLevel: true,
          description: true,
        },
      });

      return res.json({
        success: true,
        data: recommendedTopics,
      });
    }

    // Get user's completed topics and current difficulty level
    const userProgress = await prisma.learningProgress.findMany({
      where: {
        userId: userId as string,
        status: 'completed',
      },
      select: {
        topicId: true,
      },
    });

    const completedTopicIds = userProgress.map((p) => p.topicId);

    // Determine difficulty level based on progress
    let targetDifficulty = 'beginner';
    if (completedTopicIds.length > 10) {
      targetDifficulty = 'advanced';
    } else if (completedTopicIds.length > 5) {
      targetDifficulty = 'intermediate';
    }

    // Find next suitable topics based on user's progress
    const recommendedTopics = await prisma.dsaTopic.findMany({
      where: {
        id: {
          notIn: completedTopicIds.length > 0 ? completedTopicIds : undefined,
        },
        difficultyLevel: {
          in: completedTopicIds.length > 10 
            ? ['intermediate', 'advanced'] 
            : completedTopicIds.length > 5 
            ? ['beginner', 'intermediate'] 
            : ['beginner'],
        },
      },
      take: 5,
      orderBy: [
        { difficultyLevel: 'asc' },
        { topicName: 'asc' },
      ],
      select: {
        id: true,
        topicName: true,
        category: true,
        difficultyLevel: true,
        description: true,
      },
    });

    res.json({
      success: true,
      data: recommendedTopics,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

/**
 * POST /api/ai/teach - Get AI teaching explanation
 */
router.post('/teach', async (req: Request, res: Response) => {
  try {
    const { topicName, language, difficulty } = req.body;

    if (!topicName) {
      return res.status(400).json({
        success: false,
        error: 'Topic name is required',
      });
    }

    const teaching = await aiTeachingService.teachTopic({
      topicName,
      language: language || 'english',
      difficulty: difficulty || 'beginner',
    });

    res.json({
      success: true,
      data: teaching,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

/**
 * POST /api/ai/voice - Generate voice audio
 */
router.post('/voice', async (req: Request, res: Response) => {
  try {
    const { text, language } = req.body;

    if (!text) {
      return res.status(400).json({
        success: false,
        error: 'Text is required',
      });
    }

    console.log(`🔊 Voice request: ${language || 'english'}, text length: ${text.length}`);

    const audioBuffer = await voiceService.textToSpeech({
      text,
      language: language || 'english',
    });

    if (!audioBuffer) {
      return res.status(500).json({
        success: false,
        error: 'Failed to generate audio - no buffer returned',
      });
    }

    console.log(`✅ Audio generated successfully: ${audioBuffer.length} bytes`);

    res.setHeader('Content-Type', 'audio/mpeg');
    res.setHeader('Content-Length', audioBuffer.length);
    res.send(audioBuffer);
  } catch (error: any) {
    console.error('❌ Voice generation error:', error.message);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to generate audio',
    });
  }
});

/**
 * POST /api/ai/quiz - Generate quiz for topic
 */
router.post('/quiz', async (req: Request, res: Response) => {
  try {
    const { topicName, difficulty, count } = req.body;

    if (!topicName) {
      return res.status(400).json({
        success: false,
        error: 'Topic name is required',
      });
    }

    const questions = await aiTeachingService.generateQuiz(
      topicName,
      difficulty || 'beginner',
      count || 5
    );

    res.json({
      success: true,
      data: questions,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

/**
 * POST /api/ai/doubt - Answer student doubt
 */
router.post('/doubt', async (req: Request, res: Response) => {
  try {
    const { doubtText, topicName, userId } = req.body;

    if (!doubtText) {
      return res.status(400).json({
        success: false,
        error: 'Doubt text is required',
      });
    }

    const answer = await aiTeachingService.answerDoubt(
      doubtText,
      topicName,
      userId
    );

    res.json({
      success: true,
      data: { answer },
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

/**
 * POST /api/ai/coding-problem - Generate coding problem
 */
router.post('/coding-problem', async (req: Request, res: Response) => {
  try {
    const { topicName, difficulty } = req.body;

    if (!topicName) {
      return res.status(400).json({
        success: false,
        error: 'Topic name is required',
      });
    }

    const problem = await aiTeachingService.generateCodingProblem(
      topicName,
      difficulty || 'beginner'
    );

    res.json({
      success: true,
      data: problem,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

export default router;
