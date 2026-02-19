import express, { Application, Request, Response, NextFunction } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { connectPostgres } from './config/database';

// Import routes
import authRoutes from './routes/authRoutes';
import courseRoutes from './routes/courseRoutes';
import aiRoutes from './routes/aiRoutes';
import visualizationRoutes from './routes/visualizationRoutes';
import progressRoutes from './routes/progressRoutes';
import quizRoutes from './routes/quizRoutes';
import examRoutes from './routes/examRoutes';
// import callRoutes from './routes/callRoutes';
import doubtRoutes from './routes/doubtRoutes';
import userRoutes from './routes/userRoutes';
import webhookRoutes from './routes/webhookRoutes';

// Load environment variables
dotenv.config();

const app: Application = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logging
app.use((req: Request, res: Response, next: NextFunction) => {
    console.log(`${req.method} ${req.path}`);
    next();
});

// Health check
app.get('/health', (req: Request, res: Response) => {
    res.json({
        status: 'OK',
        timestamp: new Date().toISOString(),
        service: 'DSA Learning System - AI Voice Mentor',
        features: {
            automaticCalls: true,
            multiLanguage: true,
            twoWayInteraction: true
        }
    });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/visualize', visualizationRoutes);
app.use('/api/progress', progressRoutes);
app.use('/api/quiz', quizRoutes);
app.use('/api/exam', examRoutes);
// app.use('/api/call', callRoutes);
app.use('/api/doubts', doubtRoutes);
app.use('/api/users', userRoutes);
app.use('/api/webhooks', webhookRoutes);

// Error handling
app.use((err: any, req: Request, res: Response, next: NextFunction) => {
    console.error('Error:', err);
    res.status(err.status || 500).json({
        success: false,
        error: {
            message: err.message || 'Internal server error',
            code: err.code || 'INTERNAL_ERROR'
        }
    });
});

// Initialize database and start server
async function startServer() {
    try {
        console.log('🔌 Connecting to PostgreSQL database...');
        await connectPostgres();
        console.log('✅ PostgreSQL connected successfully');
        console.log('📊 All data stored in PostgreSQL');

        console.log('🚀 About to start Express server...');
        
        // Start Express server
        app.listen(PORT, () => {
            console.log('═══════════════════════════════════════════════════');
            console.log(`🚀 Server running on port ${PORT}`);
            console.log(`📞 AI Voice Mentor System ACTIVE`);
            console.log(`🌍 Multi-language support: English, Hindi, Hinglish`);
            console.log(`💬 Two-way voice interaction: READY`);
            console.log('═══════════════════════════════════════════════════');
            console.log('');
            console.log(`✅ Backend ready at: http://localhost:${PORT}`);
            console.log(`✅ Health check: http://localhost:${PORT}/health`);
            console.log(`✅ Frontend should connect to: http://localhost:${PORT}/api`);
            console.log('');
        });

    } catch (error) {
        console.error('❌ Failed to start server:', error);
        process.exit(1);
    }
}

// Handle graceful shutdown
process.on('SIGTERM', () => {
    console.log('SIGTERM received, shutting down gracefully');
    process.exit(0);
});

process.on('SIGINT', () => {
    console.log('SIGINT received, shutting down gracefully');
    process.exit(0);
});

// Start the server
startServer();

export default app;
