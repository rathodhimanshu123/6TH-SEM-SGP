// Automated Call Scheduler Service
import cron from 'node-cron';
import prisma from '../lib/prisma';
import { initiateAICall } from './twilioService';
import { logger } from '../utils/logger';

export class SchedulerService {
  private jobs: Map<string, cron.ScheduledTask> = new Map();

  /**
   * Start daily learning session scheduler
   * Runs every hour to check for scheduled sessions
   */
  startDailyScheduler() {
    const job = cron.schedule('0 * * * *', async () => {
      logger.info('⏰ Running scheduled learning session check...');
      await this.checkMissedSessions();
    });

    this.jobs.set('daily-scheduler', job);
    logger.info('✅ Daily scheduler started');
  }

  /**
   * Check for missed learning sessions and trigger calls
   */
  async checkMissedSessions() {
    try {
      const now = new Date();
      const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000);

      // Find pending schedules that are overdue
      const missedSchedules = await prisma.schedule.findMany({
        where: {
          status: 'pending',
          scheduledDate: {
            lte: oneHourAgo,
          },
        },
        include: {
          user: {
            include: {
              learningPreference: true,
              consent: true,
            },
          },
        },
      });

      logger.info(`Found ${missedSchedules.length} missed sessions`);

      for (const schedule of missedSchedules) {
        const user = schedule.user;

        // Check if user has calls enabled
        if (!user.consent?.callsEnabled) {
          logger.info(`Skipping call for ${user.fullName} - calls disabled`);
          await prisma.schedule.update({
            where: { id: schedule.id },
            data: {
              status: 'missed',
              missedReason: 'calls_disabled',
            },
          });
          continue;
        }

        // Initiate call
        try {
          const callSid = await initiateAICall({
            to: user.phoneNumber,
            userId: user.id,
            topicId: schedule.topicId || '',
            language: user.preferredLanguage,
          });

          // Log the call
          await prisma.callLog.create({
            data: {
              userId: user.id,
              callSid,
              callType: 'missed_session',
              callStatus: 'initiated',
            },
          });

          // Update schedule
          await prisma.schedule.update({
            where: { id: schedule.id },
            data: {
              status: 'missed',
              notificationSent: true,
              missedReason: 'call_initiated',
            },
          });

          logger.info(`✅ Call initiated for ${user.fullName}`);
          
        } catch (error) {
          logger.error(`Failed to call ${user.fullName}:`, error);
          
          await prisma.schedule.update({
            where: { id: schedule.id },
            data: {
              status: 'missed',
              missedReason: 'call_failed',
            },
          });
        }
      }
      
    } catch (error) {
      logger.error('Error checking missed sessions:', error);
    }
  }

  /**
   * Check for inactive users and trigger reminder calls
   */
  async checkInactiveUsers() {
    try {
      const threeDaysAgo = new Date();
      threeDaysAgo.setDate(threeDaysAgo.getDate() - 3);

      const inactiveUsers = await prisma.user.findMany({
        where: {
          lastLogin: {
            lte: threeDaysAgo,
          },
          isActive: true,
        },
        include: {
          consent: true,
        },
      });

      logger.info(`Found ${inactiveUsers.length} inactive users`);

      for (const user of inactiveUsers) {
        if (!user.consent?.callsEnabled) continue;

        try {
          const callSid = await initiateAICall({
            to: user.phoneNumber,
            userId: user.id,
            topicId: '',
            language: user.preferredLanguage,
          });

          await prisma.callLog.create({
            data: {
              userId: user.id,
              callSid,
              callType: 'inactive',
              callStatus: 'initiated',
            },
          });

          logger.info(`✅ Inactivity call initiated for ${user.fullName}`);
          
        } catch (error) {
          logger.error(`Failed to call inactive user ${user.fullName}:`, error);
        }
      }
      
    } catch (error) {
      logger.error('Error checking inactive users:', error);
    }
  }

  /**
   * Schedule daily learning session for a user
   */
  async scheduleDailySession(userId: string, time: string, topicId?: string) {
    try {
      const today = new Date();
      const [hours, minutes] = time.split(':').map(Number);
      
      const scheduledDate = new Date(today);
      scheduledDate.setHours(hours, minutes, 0, 0);

      // If time has passed today, schedule for tomorrow
      if (scheduledDate < today) {
        scheduledDate.setDate(scheduledDate.getDate() + 1);
      }

      const schedule = await prisma.schedule.create({
        data: {
          userId,
          scheduledDate,
          scheduledTime: time,
          topicId,
          status: 'pending',
        },
      });

      logger.info(`✅ Scheduled session for user ${userId} at ${time}`);
      return schedule;
      
    } catch (error) {
      logger.error('Error scheduling session:', error);
      throw error;
    }
  }

  /**
   * Start inactivity checker (runs daily)
   */
  startInactivityChecker() {
    const job = cron.schedule('0 10 * * *', async () => {
      logger.info('⏰ Running inactivity check...');
      await this.checkInactiveUsers();
    });

    this.jobs.set('inactivity-checker', job);
    logger.info('✅ Inactivity checker started');
  }

  /**
   * Stop all schedulers
   */
  stopAll() {
    this.jobs.forEach((job, name) => {
      job.stop();
      logger.info(`Stopped scheduler: ${name}`);
    });
    this.jobs.clear();
  }

  /**
   * Get next topic for user
   */
  async getNextTopicForUser(userId: string) {
    try {
      // Get user's completed topics
      const completedTopics = await prisma.learningProgress.findMany({
        where: {
          userId,
          status: 'completed',
        },
        select: {
          topicId: true,
        },
      });

      const completedTopicIds = completedTopics.map(p => p.topicId);

      // Find next topic based on difficulty and prerequisites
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

      return nextTopic;
      
    } catch (error) {
      logger.error('Error getting next topic:', error);
      return null;
    }
  }
}

export default new SchedulerService();
