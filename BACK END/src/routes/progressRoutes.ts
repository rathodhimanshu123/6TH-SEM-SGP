// Progress Routes
import { Router, Request, Response } from 'express';
import prisma from '../lib/prisma';

const router = Router();

/**
 * GET /api/progress/:userId - Get user progress
 */
router.get('/:userId', async (req: Request, res: Response) => {
  try {
    const { userId } = req.params;

    const progress = await prisma.learningProgress.findMany({
      where: { userId: userId as string },
      include: {
        topic: {
          select: {
            topicName: true,
            category: true,
            difficultyLevel: true,
          },
        },
      },
      orderBy: {
        lastStudiedAt: 'desc',
      },
    });

    // Calculate overall statistics
    const totalTopics = await prisma.dsaTopic.count();
    const completedCount = progress.filter((p: any) => p.status === 'completed').length;
    const overallProgress = (completedCount / totalTopics) * 100;

    res.json({
      success: true,
      data: {
        progress,
        stats: {
          totalTopics,
          completedTopics: completedCount,
          progressPercentage: overallProgress,
          totalTimeSpent: progress.reduce((sum: number, p: any) => sum + p.totalTimeSpent, 0),
        },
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
 * POST /api/progress - Update progress
 */
router.post('/', async (req: Request, res: Response) => {
  try {
    const { userId, topicId, status, timeSpent } = req.body;

    if (!userId || !topicId) {
      return res.status(400).json({
        success: false,
        error: 'userId and topicId are required',
      });
    }

    const progress = await prisma.learningProgress.upsert({
      where: {
        userId_topicId: {
          userId,
          topicId,
        },
      },
      create: {
        userId,
        topicId,
        status: status || 'in_progress',
        totalTimeSpent: timeSpent || 0,
        lastStudiedAt: new Date(),
      },
      update: {
        status: status || undefined,
        totalTimeSpent: timeSpent ? { increment: timeSpent } : undefined,
        lastStudiedAt: new Date(),
      },
    });

    res.json({
      success: true,
      data: progress,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

/**
 * GET /api/progress/:userId/dashboard - Get dashboard data
 */
router.get('/:userId/dashboard', async (req: Request, res: Response) => {
  try {
    const { userId } = req.params;

    // Get user info
    const user = await prisma.user.findUnique({
      where: { id: userId as string },
      select: {
        fullName: true,
        email: true,
        createdAt: true,
      },
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        error: { message: 'User not found' },
      });
    }

    // Get progress
    const progress = await prisma.learningProgress.findMany({
      where: { userId: userId as string },
      include: {
        topic: true,
      },
    });

    // Get quiz attempts
    const quizAttempts = await prisma.quizAttempt.findMany({
      where: { userId: userId as string },
      orderBy: { attemptedAt: 'desc' },
    });

    // Get exam attempts
    const examAttempts = await prisma.examAttempt.findMany({
      where: { userId: userId as string },
      orderBy: { submittedAt: 'desc' },
    });

    // Get call logs
    const callLogs = await prisma.callLog.findMany({
      where: { userId: userId as string },
      orderBy: { callInitiatedAt: 'desc' },
      take: 10,
    });

    // Calculate stats
    const totalTopics = await prisma.dsaTopic.count();
    const completedTopics = progress.filter((p: any) => p.status === 'completed').length;
    const totalTimeSpent = progress.reduce((sum: number, p: any) => sum + p.totalTimeSpent, 0);
    
    // Calculate current streak
    const today = new Date();
    let currentStreak = 0;
    const progressByDate = progress
      .filter((p: any) => p.lastStudiedAt)
      .sort((a: any, b: any) => new Date(b.lastStudiedAt!).getTime() - new Date(a.lastStudiedAt!).getTime());
    
    for (let i = 0; i < progressByDate.length; i++) {
      const studyDate = new Date(progressByDate[i].lastStudiedAt!);
      const daysDiff = Math.floor((today.getTime() - studyDate.getTime()) / (1000 * 60 * 60 * 24));
      
      if (daysDiff === i) {
        currentStreak++;
      } else {
        break;
      }
    }

    // Calculate quiz performance
    const avgQuizScore = quizAttempts.length > 0
      ? Math.round(quizAttempts.reduce((sum: number, a: any) => sum + a.score, 0) / quizAttempts.length)
      : 0;

    // Calculate exam performance
    const avgExamScore = examAttempts.length > 0
      ? Math.round(examAttempts.reduce((sum: number, a: any) => sum + a.score, 0) / examAttempts.length)
      : 0;

    // Find strong and weak topics based on mastery score
    const strongTopics = progress
      .filter((p: any) => p.masteryScore >= 80 && p.topic)
      .map((p: any) => p.topic.topicName)
      .slice(0, 5);

    const weakTopics = progress
      .filter((p: any) => p.masteryScore < 60 && p.masteryScore > 0 && p.topic)
      .map((p: any) => p.topic.topicName)
      .slice(0, 5);

    // Get next topic
    const completedTopicIds = progress
      .filter((p: any) => p.status === 'completed')
      .map((p: any) => p.topicId);

    const nextTopic = await prisma.dsaTopic.findFirst({
      where: {
        id: {
          notIn: completedTopicIds,
        },
      },
      orderBy: [
        { difficultyLevel: 'asc' },
        { createdAt: 'asc' },
      ],
    });

    // Format call history
    const formattedCallHistory = callLogs.map((call: any) => ({
      date: call.callInitiatedAt.toISOString(),
      reason: call.callPurpose || 'Learning reminder',
      duration: call.callDuration ? `${Math.round(call.callDuration / 60)} min` : 'N/A',
    }));

    // Format recent activity
    const recentActivity = progress
      .filter((p: any) => p.lastStudiedAt)
      .sort((a: any, b: any) => new Date(b.lastStudiedAt).getTime() - new Date(a.lastStudiedAt).getTime())
      .slice(0, 5)
      .map((p: any) => ({
        topicName: p.topic?.topicName || 'Unknown Topic',
        status: p.status,
        masteryScore: p.masteryScore,
        lastStudiedAt: p.lastStudiedAt.toISOString(),
      }));

    // Return data in the format expected by frontend
    res.json({
      success: true,
      data: {
        progress: {
          topicsCompleted: completedTopics,
          totalTopics: totalTopics,
          completionPercentage: totalTopics > 0 ? Math.round((completedTopics / totalTopics) * 100) : 0,
          learningTimeMinutes: totalTimeSpent,
          currentStreak: currentStreak,
        },
        performance: {
          averageQuizScore: avgQuizScore,
          totalQuizzesTaken: quizAttempts.length,
          averageExamScore: avgExamScore,
          totalExamsTaken: examAttempts.length,
          weakTopics: weakTopics,
          strongTopics: strongTopics,
        },
        schedule: {
          nextTopic: nextTopic?.topicName || null,
          nextScheduledDate: nextTopic ? new Date().toISOString() : null,
        },
        recentActivity: recentActivity,
        callHistory: formattedCallHistory,
      }
    });
  } catch (error: any) {
    console.error('Dashboard error:', error);
    res.status(500).json({
      success: false,
      error: { message: error.message },
    });
  }
});

export default router;
