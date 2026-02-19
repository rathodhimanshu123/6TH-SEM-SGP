# DSA Learning System - Backend

## 🎯 Overview

This is the backend server for the AI-powered DSA learning system that automatically calls students to teach them Data Structures and Algorithms.

## 🚀 Key Features

- **Automatic Phone Calls**: Server-side cron job initiates calls at scheduled times
- **AI Voice Interaction**: Real-time speech-to-text and text-to-speech
- **Multi-language Support**: English, Hindi, and Hinglish
- **Two-way Communication**: Students can speak and ask doubts during calls
- **SMS Doubt Resolution**: 24/7 text-based doubt handling

## 📦 Installation

```bash
# Install dependencies
npm install

# Copy environment file
cp .env.example .env

# Edit .env with your API keys

# Run database migrations
npm run migrate

# Start development server
npm run dev
```

## 🔧 Tech Stack

- **Runtime**: Node.js 18+
- **Framework**: Express.js with TypeScript
- **Databases**: PostgreSQL, Redis, MongoDB
- **Voice Services**: Twilio
- **AI Services**: OpenAI GPT-4, Deepgram, Google TTS

## 📁 Project Structure

```
src/
├── config/          # Database and service configurations
├── models/          # Database models
├── controllers/     # Request handlers
├── services/        # Business logic (Twilio, OpenAI, etc.)
├── routes/          # API routes
├── middleware/      # Auth, error handling
├── utils/           # Helper functions
└── server.ts        # Main application entry
```

## 🔑 Required API Keys

1. **Twilio** - For phone calls and SMS
2. **OpenAI** - For AI conversation logic
3. **Deepgram** - For speech-to-text
4. **Google Cloud** - For text-to-speech

## 📞 How Automatic Calling Works

1. Cron job runs every minute on the server
2. Checks `scheduled_calls` table for due calls
3. Fetches user preferences and next DSA topic
4. Initiates Twilio call to student's phone
5. When answered, AI agent starts teaching
6. Student can speak anytime - real-time interaction
7. Call ends, progress saved automatically

## 🗄️ Database Setup

### PostgreSQL
```bash
# Create database
createdb dsa_learning

# Run migrations
npm run migrate
```

### Redis
```bash
# Start Redis server
redis-server
```

### MongoDB
```bash
# Start MongoDB
mongod
```

## 🔐 Security

- Passwords hashed with bcrypt
- JWT authentication
- Phone numbers encrypted
- Rate limiting enabled
- Input validation with Zod

## 📊 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login
- `POST /api/auth/verify-phone` - Verify phone with OTP

### Users
- `GET /api/users/profile` - Get user profile
- `PUT /api/users/preferences` - Update learning preferences
- `PUT /api/users/consent` - Manage call consent

### Calls
- `GET /api/calls/history` - Get call history
- `GET /api/calls/upcoming` - Get scheduled calls
- `POST /api/calls/reschedule` - Change call time

### Doubts
- `POST /api/doubts` - Submit doubt
- `GET /api/doubts` - Get all doubts
- `GET /api/doubts/:id` - Get specific doubt

### Webhooks (Twilio)
- `POST /api/webhooks/twilio/voice` - Handle incoming call
- `POST /api/webhooks/twilio/gather` - Process user speech
- `POST /api/webhooks/twilio/status` - Call status updates
- `POST /api/webhooks/twilio/sms` - Handle incoming SMS

## 🧪 Testing

```bash
# Run tests
npm test

# Run with coverage
npm run test:coverage
```

## 🚀 Deployment

```bash
# Build for production
npm run build

# Start production server
npm start
```

## 📝 Environment Variables

See `.env.example` for all required variables.

## 🐛 Troubleshooting

### Calls not going through
- Verify Twilio credentials
- Check phone number format (+country code)
- Review Twilio console logs

### AI not responding
- Check OpenAI API key
- Verify API rate limits
- Review application logs

## 📞 Support

For issues, check the logs in `logs/app.log`

---

**Built with ❤️ for DSA learners**
