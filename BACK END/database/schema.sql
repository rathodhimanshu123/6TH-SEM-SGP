-- AI-Powered DSA Learning System - PostgreSQL Database Schema
-- This file contains all table definitions for the system

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================================
-- USERS AND AUTHENTICATION
-- ============================================================================

-- Users table
CREATE TABLE IF NOT EXISTS users (
    user_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    full_name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    phone_number VARCHAR(20) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    preferred_language VARCHAR(20) DEFAULT 'english' CHECK (preferred_language IN ('english', 'hindi', 'hinglish')),
    timezone VARCHAR(50) DEFAULT 'Asia/Kolkata',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    is_active BOOLEAN DEFAULT true,
    email_verified BOOLEAN DEFAULT false,
    phone_verified BOOLEAN DEFAULT false
);

-- Create indexes for users
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_phone ON users(phone_number);
CREATE INDEX idx_users_active ON users(is_active);

-- ============================================================================
-- LEARNING PREFERENCES AND CONSENT
-- ============================================================================

-- Learning preferences table
CREATE TABLE IF NOT EXISTS learning_preferences (
    preference_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(user_id) ON DELETE CASCADE,
    preferred_call_time TIME NOT NULL,
    call_frequency VARCHAR(20) DEFAULT 'daily' CHECK (call_frequency IN ('daily', 'weekdays', 'weekends', 'custom')),
    call_duration_minutes INTEGER DEFAULT 15 CHECK (call_duration_minutes BETWEEN 5 AND 60),
    difficulty_level VARCHAR(20) DEFAULT 'beginner' CHECK (difficulty_level IN ('beginner', 'intermediate', 'advanced')),
    topics_of_interest TEXT[],
    learning_pace VARCHAR(20) DEFAULT 'normal' CHECK (learning_pace IN ('slow', 'normal', 'fast')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id)
);

-- Consent management table
CREATE TABLE IF NOT EXISTS consent_management (
    consent_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(user_id) ON DELETE CASCADE,
    calls_enabled BOOLEAN DEFAULT true,
    sms_enabled BOOLEAN DEFAULT true,
    call_recording_consent BOOLEAN DEFAULT false,
    data_analytics_consent BOOLEAN DEFAULT true,
    opted_in_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    opted_out_at TIMESTAMP,
    last_modified TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id)
);

-- ============================================================================
-- DSA TOPICS AND CURRICULUM
-- ============================================================================

-- DSA topics table
CREATE TABLE IF NOT EXISTS dsa_topics (
    topic_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    topic_name VARCHAR(255) NOT NULL,
    category VARCHAR(100) NOT NULL,
    difficulty_level VARCHAR(20) NOT NULL CHECK (difficulty_level IN ('beginner', 'intermediate', 'advanced')),
    estimated_duration INTEGER DEFAULT 15, -- in minutes
    prerequisites TEXT[],
    description TEXT,
    learning_objectives TEXT[],
    example_problems TEXT[],
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create index for topics
CREATE INDEX idx_topics_category ON dsa_topics(category);
CREATE INDEX idx_topics_difficulty ON dsa_topics(difficulty_level);

-- ============================================================================
-- LEARNING PROGRESS
-- ============================================================================

-- Learning progress table
CREATE TABLE IF NOT EXISTS learning_progress (
    progress_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(user_id) ON DELETE CASCADE,
    topic_id UUID REFERENCES dsa_topics(topic_id) ON DELETE CASCADE,
    status VARCHAR(50) DEFAULT 'not_started' CHECK (status IN ('not_started', 'in_progress', 'completed', 'mastered')),
    completion_percentage DECIMAL(5,2) DEFAULT 0.00 CHECK (completion_percentage BETWEEN 0 AND 100),
    last_studied_at TIMESTAMP,
    mastery_score DECIMAL(5,2) DEFAULT 0.00 CHECK (mastery_score BETWEEN 0 AND 100),
    total_time_spent INTEGER DEFAULT 0, -- in minutes
    attempts_count INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, topic_id)
);

-- Create indexes for learning progress
CREATE INDEX idx_progress_user ON learning_progress(user_id);
CREATE INDEX idx_progress_topic ON learning_progress(topic_id);
CREATE INDEX idx_progress_status ON learning_progress(status);

-- ============================================================================
-- CALL SCHEDULING AND LOGS
-- ============================================================================

-- Scheduled calls table
CREATE TABLE IF NOT EXISTS scheduled_calls (
    schedule_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(user_id) ON DELETE CASCADE,
    scheduled_time TIMESTAMP NOT NULL,
    status VARCHAR(50) DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'completed', 'failed', 'cancelled')),
    topic_id UUID REFERENCES dsa_topics(topic_id),
    retry_count INTEGER DEFAULT 0,
    max_retries INTEGER DEFAULT 3,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    executed_at TIMESTAMP,
    completed_at TIMESTAMP
);

-- Create indexes for scheduled calls
CREATE INDEX idx_scheduled_calls_user ON scheduled_calls(user_id);
CREATE INDEX idx_scheduled_calls_time ON scheduled_calls(scheduled_time);
CREATE INDEX idx_scheduled_calls_status ON scheduled_calls(status);

-- Call logs table
CREATE TABLE IF NOT EXISTS call_logs (
    call_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(user_id) ON DELETE CASCADE,
    schedule_id UUID REFERENCES scheduled_calls(schedule_id),
    call_sid VARCHAR(255) UNIQUE,
    call_status VARCHAR(50),
    call_duration INTEGER, -- in seconds
    answered BOOLEAN DEFAULT false,
    started_at TIMESTAMP,
    ended_at TIMESTAMP,
    recording_url TEXT,
    transcript_text TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for call logs
CREATE INDEX idx_call_logs_user ON call_logs(user_id);
CREATE INDEX idx_call_logs_sid ON call_logs(call_sid);
CREATE INDEX idx_call_logs_status ON call_logs(call_status);

-- ============================================================================
-- CONVERSATION HISTORY (Stored in PostgreSQL instead of MongoDB)
-- ============================================================================

-- Conversations table
CREATE TABLE IF NOT EXISTS conversations (
    conversation_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(user_id) ON DELETE CASCADE,
    call_id UUID REFERENCES call_logs(call_id),
    session_start TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    session_end TIMESTAMP,
    language VARCHAR(20),
    topic_covered VARCHAR(255),
    key_concepts TEXT[],
    doubts_raised TEXT[],
    engagement_score DECIMAL(5,2),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Conversation messages table
CREATE TABLE IF NOT EXISTS conversation_messages (
    message_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    conversation_id UUID REFERENCES conversations(conversation_id) ON DELETE CASCADE,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    speaker VARCHAR(20) CHECK (speaker IN ('student', 'ai')),
    content TEXT NOT NULL,
    audio_url TEXT,
    sentiment VARCHAR(20),
    intent VARCHAR(100)
);

-- Create indexes for conversations
CREATE INDEX idx_conversations_user ON conversations(user_id);
CREATE INDEX idx_conversations_call ON conversations(call_id);
CREATE INDEX idx_messages_conversation ON conversation_messages(conversation_id);

-- ============================================================================
-- DOUBT QUERIES
-- ============================================================================

-- Doubt queries table
CREATE TABLE IF NOT EXISTS doubt_queries (
    query_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(user_id) ON DELETE CASCADE,
    topic_id UUID REFERENCES dsa_topics(topic_id),
    query_type VARCHAR(20) DEFAULT 'text' CHECK (query_type IN ('text', 'voice', 'sms')),
    query_content TEXT NOT NULL,
    audio_url TEXT,
    response_content TEXT,
    response_audio_url TEXT,
    resolved BOOLEAN DEFAULT false,
    priority VARCHAR(20) DEFAULT 'normal' CHECK (priority IN ('low', 'normal', 'high', 'urgent')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    resolved_at TIMESTAMP
);

-- Create indexes for doubts
CREATE INDEX idx_doubts_user ON doubt_queries(user_id);
CREATE INDEX idx_doubts_resolved ON doubt_queries(resolved);
CREATE INDEX idx_doubts_priority ON doubt_queries(priority);

-- ============================================================================
-- ANALYTICS AND METRICS
-- ============================================================================

-- User analytics table
CREATE TABLE IF NOT EXISTS user_analytics (
    analytics_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(user_id) ON DELETE CASCADE,
    total_calls_received INTEGER DEFAULT 0,
    total_calls_answered INTEGER DEFAULT 0,
    total_learning_time INTEGER DEFAULT 0, -- in minutes
    topics_completed INTEGER DEFAULT 0,
    current_streak INTEGER DEFAULT 0, -- consecutive days
    longest_streak INTEGER DEFAULT 0,
    average_engagement_score DECIMAL(5,2),
    last_call_date DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id)
);

-- ============================================================================
-- SESSION MANAGEMENT (Replacing Redis)
-- ============================================================================

-- Active sessions table
CREATE TABLE IF NOT EXISTS active_sessions (
    session_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(user_id) ON DELETE CASCADE,
    call_sid VARCHAR(255),
    session_data JSONB,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    expires_at TIMESTAMP NOT NULL
);

-- Create index for session cleanup
CREATE INDEX idx_sessions_expires ON active_sessions(expires_at);

-- ============================================================================
-- TRIGGERS FOR AUTOMATIC UPDATES
-- ============================================================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply trigger to relevant tables
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_learning_preferences_updated_at BEFORE UPDATE ON learning_preferences
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_learning_progress_updated_at BEFORE UPDATE ON learning_progress
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_user_analytics_updated_at BEFORE UPDATE ON user_analytics
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================================================
-- SEED DATA - Sample DSA Topics
-- ============================================================================

INSERT INTO dsa_topics (topic_name, category, difficulty_level, estimated_duration, description, learning_objectives) VALUES
('Introduction to Arrays', 'Arrays', 'beginner', 15, 'Learn the basics of arrays, the most fundamental data structure', ARRAY['Understand what arrays are', 'Learn array indexing', 'Perform basic array operations']),
('Array Traversal and Search', 'Arrays', 'beginner', 20, 'Learn how to traverse arrays and search for elements', ARRAY['Master array traversal', 'Implement linear search', 'Understand time complexity']),
('Introduction to Linked Lists', 'Linked Lists', 'beginner', 20, 'Understand linked lists and their advantages over arrays', ARRAY['Understand node structure', 'Learn about pointers', 'Compare with arrays']),
('Stack Data Structure', 'Stacks', 'beginner', 15, 'Learn about stacks and their LIFO principle', ARRAY['Understand LIFO concept', 'Implement push and pop', 'Learn stack applications']),
('Queue Data Structure', 'Queues', 'beginner', 15, 'Learn about queues and their FIFO principle', ARRAY['Understand FIFO concept', 'Implement enqueue and dequeue', 'Learn queue applications']),
('Binary Search', 'Searching', 'intermediate', 20, 'Master the binary search algorithm', ARRAY['Understand divide and conquer', 'Implement binary search', 'Analyze time complexity']),
('Bubble Sort', 'Sorting', 'beginner', 15, 'Learn the bubble sort algorithm', ARRAY['Understand sorting concept', 'Implement bubble sort', 'Analyze efficiency']),
('Introduction to Recursion', 'Recursion', 'intermediate', 25, 'Understand recursive problem solving', ARRAY['Understand base case', 'Learn recursive calls', 'Solve simple problems']),
('Binary Trees', 'Trees', 'intermediate', 25, 'Learn about binary tree structure', ARRAY['Understand tree terminology', 'Learn tree traversals', 'Implement basic operations']),
('Hash Tables', 'Hashing', 'intermediate', 20, 'Master hash tables and hashing', ARRAY['Understand hashing concept', 'Learn collision handling', 'Implement hash table'])
ON CONFLICT DO NOTHING;

-- ============================================================================
-- CLEANUP FUNCTION FOR EXPIRED SESSIONS
-- ============================================================================

CREATE OR REPLACE FUNCTION cleanup_expired_sessions()
RETURNS void AS $$
BEGIN
    DELETE FROM active_sessions WHERE expires_at < CURRENT_TIMESTAMP;
END;
$$ LANGUAGE plpgsql;

-- ============================================================================
-- VIEWS FOR COMMON QUERIES
-- ============================================================================

-- View for user dashboard
CREATE OR REPLACE VIEW user_dashboard AS
SELECT 
    u.user_id,
    u.full_name,
    u.email,
    u.phone_number,
    u.preferred_language,
    lp.preferred_call_time,
    lp.difficulty_level,
    ua.total_calls_answered,
    ua.topics_completed,
    ua.current_streak,
    ua.average_engagement_score
FROM users u
LEFT JOIN learning_preferences lp ON u.user_id = lp.user_id
LEFT JOIN user_analytics ua ON u.user_id = ua.user_id;

-- View for upcoming calls
CREATE OR REPLACE VIEW upcoming_calls_view AS
SELECT 
    sc.schedule_id,
    sc.scheduled_time,
    u.full_name,
    u.phone_number,
    dt.topic_name,
    sc.status
FROM scheduled_calls sc
JOIN users u ON sc.user_id = u.user_id
LEFT JOIN dsa_topics dt ON sc.topic_id = dt.topic_id
WHERE sc.status = 'pending'
ORDER BY sc.scheduled_time ASC;

-- ============================================================================
-- GRANT PERMISSIONS (adjust as needed)
-- ============================================================================

-- GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO your_app_user;
-- GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO your_app_user;

-- ============================================================================
-- END OF SCHEMA
-- ============================================================================

-- Print success message
DO $$
BEGIN
    RAISE NOTICE '✅ Database schema created successfully!';
    RAISE NOTICE '📊 All tables, indexes, and triggers are ready';
    RAISE NOTICE '🎓 Sample DSA topics have been inserted';
    RAISE NOTICE '🚀 System is ready for use!';
END $$;
