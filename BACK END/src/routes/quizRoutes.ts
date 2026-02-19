// Quiz Routes
import { Router, Request, Response } from 'express';
import prisma from '../lib/prisma';

const router = Router();

/**
 * GET /api/quiz/:topicId - Get quizzes for a topic
 */
router.get('/:topicId', async (req: Request, res: Response) => {
  try {
    const { topicId } = req.params;

    const quizzes = await prisma.quiz.findMany({
      where: { topicId: topicId as string },
      select: {
        id: true,
        question: true,
        options: true,
        explanation: true,
        difficultyLevel: true,
      },
    });

    res.json({
      success: true,
      data: quizzes,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

/**
 * POST /api/quiz/submit - Submit quiz answer
 */
router.post('/submit', async (req: Request, res: Response) => {
  try {
    const { userId, quizId, selectedAnswer } = req.body;

    if (!userId || !quizId || !selectedAnswer) {
      return res.status(400).json({
        success: false,
        error: 'userId, quizId, and selectedAnswer are required',
      });
    }

    // Get quiz
    const quiz = await prisma.quiz.findUnique({
      where: { id: quizId as string },
    });

    if (!quiz) {
      return res.status(404).json({
        success: false,
        error: 'Quiz not found',
      });
    }

    // Check answer
    const isCorrect = selectedAnswer === quiz.correctAnswer;
    const score = isCorrect ? 100 : 0;

    // Save attempt
    const attempt = await prisma.quizAttempt.create({
      data: {
        userId,
        quizId,
        selectedAnswer,
        isCorrect,
        score,
        timeTaken: 0, // You can track this on frontend
      },
    });

    // Note: Quiz score is tracked in quiz_attempts table
    // Update progress to mark topic as in_progress if not already
    await prisma.learningProgress.upsert({
      where: {
        userId_topicId: {
          userId,
          topicId: quiz.topicId,
        },
      },
      create: {
        userId,
        topicId: quiz.topicId,
        status: 'in_progress',
        lastStudiedAt: new Date(),
      },
      update: {
        lastStudiedAt: new Date(),
      },
    });

    res.json({
      success: true,
      data: {
        attempt,
        isCorrect,
        correctAnswer: quiz.correctAnswer,
        explanation: quiz.explanation,
      },
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

/**
 * GET /api/quiz/attempts/:userId - Get user quiz attempts
 */
router.get('/attempts/:userId', async (req: Request, res: Response) => {
  try {
    const { userId } = req.params;

    const attempts = await prisma.quizAttempt.findMany({
      where: { userId: userId as string },
      include: {
        quiz: {
          include: {
            topic: {
              select: {
                topicName: true,
              },
            },
          },
        },
      },
      orderBy: {
        attemptedAt: 'desc',
      },
      take: 50,
    });

    res.json({
      success: true,
      data: attempts,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

export default router;
