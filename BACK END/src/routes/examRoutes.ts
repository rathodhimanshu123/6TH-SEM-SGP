// Exam Routes
import { Router, Request, Response } from 'express';
import prisma from '../lib/prisma';
import codeExecutionService from '../services/codeExecutionService';

const router = Router();

/**
 * GET /api/exam - Get all exams
 */
router.get('/', async (req: Request, res: Response) => {
  try {
    const exams = await prisma.exam.findMany({
      select: {
        id: true,
        title: true,
        description: true,
        difficulty: true,
        timeLimit: true,
        createdAt: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    res.json({
      success: true,
      data: exams,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

/**
 * GET /api/exam/:examId - Get exam details
 */
router.get('/:examId', async (req: Request, res: Response) => {
  try {
    const { examId } = req.params;

    const exam = await prisma.exam.findUnique({
      where: { id: examId as string },
      select: {
        id: true,
        title: true,
        description: true,
        difficulty: true,
        problem: true,
        starterCode: true,
        timeLimit: true,
        // Don't send solution and test cases to frontend
      },
    });

    if (!exam) {
      return res.status(404).json({
        success: false,
        error: 'Exam not found',
      });
    }

    res.json({
      success: true,
      data: exam,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

/**
 * POST /api/exam/submit - Submit exam code
 */
router.post('/submit', async (req: Request, res: Response) => {
  try {
    const { userId, examId, code, language } = req.body;

    if (!userId || !examId || !code || !language) {
      return res.status(400).json({
        success: false,
        error: 'userId, examId, code, and language are required',
      });
    }

    // Submit exam using code execution service
    const result = await codeExecutionService.submitExam(
      userId,
      examId,
      code,
      language
    );

    res.json({
      success: true,
      data: result,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

/**
 * POST /api/exam/run - Run code without submitting
 */
router.post('/run', async (req: Request, res: Response) => {
  try {
    const { code, language, stdin } = req.body;

    if (!code || !language) {
      return res.status(400).json({
        success: false,
        error: 'code and language are required',
      });
    }

    const result = await codeExecutionService.executeCode(
      code,
      language,
      stdin || ''
    );

    res.json({
      success: true,
      data: result,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

/**
 * GET /api/exam/attempts/:userId - Get user exam attempts
 */
router.get('/attempts/:userId', async (req: Request, res: Response) => {
  try {
    const { userId } = req.params;

    const attempts = await prisma.examAttempt.findMany({
      where: { userId: userId as string },
      include: {
        exam: {
          select: {
            title: true,
            difficulty: true,
          },
        },
      },
      orderBy: {
        submittedAt: 'desc',
      },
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

/**
 * GET /api/exam/languages - Get supported languages
 */
router.get('/languages/list', async (req: Request, res: Response) => {
  try {
    const languages = codeExecutionService.getSupportedLanguages();

    res.json({
      success: true,
      data: languages,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

export default router;
