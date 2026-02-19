# AI-Powered DSA Learning Platform - Backend

## Overview
This is the backend for the AI-Powered DSA Learning Platform with automatic phone calls, voice teaching, algorithm visualization, and coding exams.

## Tech Stack
- **Framework**: Express.js + TypeScript
- **Database**: PostgreSQL with Prisma ORM
- **AI**: OpenAI GPT-4 for teaching
- **Voice**: ElevenLabs for text-to-speech
- **Calling**: Twilio for automated phone calls
- **Code Execution**: Judge0 API for coding exams

## Setup Instructions

### 1. Install Dependencies
```bash
npm install
```

### 2. Environment Variables
Create a `.env` file in the root directory:

```env
# Database
DATABASE_URL="postgresql://username:password@localhost:5432/dsa_learning?schema=public"

# Server
PORT=5000
API_BASE_URL=http://localhost:5000
FRONTEND_URL=http://localhost:3000

# OpenAI
OPENAI_API_KEY=your_openai_api_key

# ElevenLabs Voice
ELEVENLABS_API_KEY=your_elevenlabs_api_key

# Twilio
TWILIO_ACCOUNT_SID=your_twilio_account_sid
TWILIO_AUTH_TOKEN=your_twilio_auth_token
TWILIO_PHONE_NUMBER=+1234567890

# JWT
JWT_SECRET=your_jwt_secret_key_change_in_production

# Judge0 (Optional)
JUDGE0_API_KEY=your_judge0_api_key
JUDGE0_API_URL=https://judge0-ce.p.rapidapi.com
```

### 3. Setup PostgreSQL Database
Make sure PostgreSQL is installed and running.

Create database:
```bash
createdb dsa_learning
```

### 4. Run Prisma Migrations
```bash
# Generate Prisma Client
npm run prisma:generate

# Run migrations
npm run prisma:migrate

# Open Prisma Studio (optional)
npm run prisma:studio
```

### 5. Seed Database (Optional)
Create a seed script to populate initial DSA topics, quizzes, and exams.

### 6. Run Development Server
```bash
npm run dev
```

Server will start at `http://localhost:5000`

### 7. Run Production Server
```bash
npm run build
npm start
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `GET /api/auth/verify` - Verify JWT token

### Courses & Topics
- `GET /api/courses` - Get all DSA topics grouped by category
- `GET /api/courses/:topicId` - Get specific topic details

### AI Teaching
- `POST /api/ai/teach` - Get AI explanation for topic
- `POST /api/ai/voice` - Generate voice audio
- `POST /api/ai/quiz` - Generate quiz questions
- `POST /api/ai/doubt` - Answer student doubt
- `POST /api/ai/coding-problem` - Generate coding problem

### Visualization
- `POST /api/visualize/bubble-sort` - Bubble sort steps
- `POST /api/visualize/merge-sort` - Merge sort steps
- `POST /api/visualize/quick-sort` - Quick sort steps
- `POST /api/visualize/stack` - Stack operations
- `POST /api/visualize/queue` - Queue operations

### Progress
- `GET /api/progress/:userId` - Get user progress
- `POST /api/progress` - Update progress
- `GET /api/progress/:userId/dashboard` - Get dashboard data

### Quiz
- `GET /api/quiz/:topicId` - Get quizzes for topic
- `POST /api/quiz/submit` - Submit quiz answer
- `GET /api/quiz/attempts/:userId` - Get user attempts

### Exam
- `GET /api/exam` - Get all exams
- `GET /api/exam/:examId` - Get exam details
- `POST /api/exam/submit` - Submit exam code
- `POST /api/exam/run` - Run code without submitting
- `GET /api/exam/attempts/:userId` - Get user attempts
- `GET /api/exam/languages/list` - Get supported languages

### Calls
- `POST /api/call/initiate` - Initiate manual call
- `GET /api/call/logs/:userId` - Get call history

### Doubts
- `POST /api/doubts` - Submit doubt
- `GET /api/doubts/:userId` - Get user doubts

### Webhooks
- `POST /api/webhooks/twilio/voice` - Twilio voice webhook
- `POST /api/webhooks/twilio/status` - Twilio status callback

## Key Features

### 1. AI Teaching
- Uses OpenAI GPT-4 to generate explanations
- Supports English, Hindi, and Hinglish
- Provides code examples and complexity analysis

### 2. Voice Teaching
- Text-to-speech using ElevenLabs
- Multi-language support
- Real-time audio generation

### 3. Algorithm Visualization
- Step-by-step visualization for sorting algorithms
- Stack and queue operations
- Tree and graph traversal (coming soon)

### 4. Automated Phone Calls
- Twilio integration for automatic calls
- Calls students when they miss sessions
- Two-way voice interaction

### 5. Coding Exams
- Judge0 integration for code execution
- Multiple language support
- Automated test case evaluation

### 6. Progress Tracking
- Real-time progress monitoring
- Quiz and exam scores
- Time tracking

## Scheduler Services

The backend includes automated schedulers:

### Daily Session Checker
- Runs every hour
- Checks for missed learning sessions
- Automatically calls students

### Inactivity Monitor
- Runs daily at 10 AM
- Identifies inactive users (3+ days)
- Sends reminder calls

## Database Schema

### Main Tables
- `users` - User accounts
- `dsa_topics` - DSA curriculum
- `learning_progress` - User progress
- `quizzes` - Quiz questions
- `quiz_attempts` - Quiz submissions
- `exams` - Coding problems
- `exam_attempts` - Code submissions
- `call_logs` - Call history
- `doubts` - Student questions
- `schedules` - Learning schedules
- `visualizations` - Algorithm visualizations

## Development

### Project Structure
```
BACK END/
├── prisma/
│   └── schema.prisma          # Prisma schema
├── src/
│   ├── server.ts              # Main server file
│   ├── lib/
│   │   └── prisma.ts          # Prisma client
│   ├── config/
│   │   └── database.ts        # Database config
│   ├── routes/                # API routes
│   ├── services/              # Business logic
│   ├── middleware/            # Express middleware
│   └── utils/                 # Utilities
├── database/                  # SQL scripts
├── logs/                      # Application logs
└── package.json
```

### Scripts
- `npm run dev` - Start development server with nodemon
- `npm run build` - Compile TypeScript
- `npm start` - Start production server
- `npm run prisma:generate` - Generate Prisma Client
- `npm run prisma:migrate` - Run database migrations
- `npm run prisma:studio` - Open Prisma Studio

## Notes

1. **Prisma vs SQL**: While the original database uses SQL scripts, this backend uses Prisma ORM for better TypeScript integration and type safety.

2. **Migration from SQL**: Your existing `database/schema.sql` has been converted to Prisma schema. Run migrations to apply changes.

3. **Environment Variables**: All sensitive data should be in `.env` file, never commit this file.

4. **API Keys**: 
   - OpenAI: Get from https://platform.openai.com
   - ElevenLabs: Get from https://elevenlabs.io
   - Twilio: Get from https://twilio.com
   - Judge0: Get from https://rapidapi.com/judge0-official

## Support

For issues or questions, check the documentation or create an issue in the repository.
