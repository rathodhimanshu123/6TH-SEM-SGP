-- CreateTable
CREATE TABLE "users" (
    "user_id" TEXT NOT NULL,
    "full_name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone_number" TEXT NOT NULL,
    "password_hash" TEXT NOT NULL,
    "preferred_language" TEXT NOT NULL DEFAULT 'english',
    "timezone" TEXT NOT NULL DEFAULT 'Asia/Kolkata',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "email_verified" BOOLEAN NOT NULL DEFAULT false,
    "phone_verified" BOOLEAN NOT NULL DEFAULT false,
    "last_login" TIMESTAMP(3),

    CONSTRAINT "users_pkey" PRIMARY KEY ("user_id")
);

-- CreateTable
CREATE TABLE "learning_preferences" (
    "preference_id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "preferred_call_time" TEXT NOT NULL,
    "call_frequency" TEXT NOT NULL DEFAULT 'daily',
    "call_duration_minutes" INTEGER NOT NULL DEFAULT 15,
    "difficulty_level" TEXT NOT NULL DEFAULT 'beginner',
    "topics_of_interest" TEXT[],
    "learning_pace" TEXT NOT NULL DEFAULT 'normal',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "learning_preferences_pkey" PRIMARY KEY ("preference_id")
);

-- CreateTable
CREATE TABLE "consent_management" (
    "consent_id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "calls_enabled" BOOLEAN NOT NULL DEFAULT true,
    "sms_enabled" BOOLEAN NOT NULL DEFAULT true,
    "call_recording_consent" BOOLEAN NOT NULL DEFAULT false,
    "data_analytics_consent" BOOLEAN NOT NULL DEFAULT true,
    "opted_in_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "opted_out_at" TIMESTAMP(3),
    "last_modified" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "consent_management_pkey" PRIMARY KEY ("consent_id")
);

-- CreateTable
CREATE TABLE "dsa_topics" (
    "topic_id" TEXT NOT NULL,
    "topic_name" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "difficulty_level" TEXT NOT NULL,
    "estimated_duration" INTEGER NOT NULL DEFAULT 15,
    "prerequisites" TEXT[],
    "description" TEXT,
    "learning_objectives" TEXT[],
    "example_problems" TEXT[],
    "code_example" TEXT,
    "visualization_type" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "dsa_topics_pkey" PRIMARY KEY ("topic_id")
);

-- CreateTable
CREATE TABLE "learning_progress" (
    "progress_id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "topic_id" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'not_started',
    "completion_percentage" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "last_studied_at" TIMESTAMP(3),
    "mastery_score" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "total_time_spent" INTEGER NOT NULL DEFAULT 0,
    "attempts" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "learning_progress_pkey" PRIMARY KEY ("progress_id")
);

-- CreateTable
CREATE TABLE "call_logs" (
    "call_id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "call_sid" TEXT,
    "call_type" TEXT NOT NULL,
    "call_status" TEXT NOT NULL,
    "duration" INTEGER,
    "recording_url" TEXT,
    "transcription" TEXT,
    "call_initiated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "call_ended_at" TIMESTAMP(3),
    "topics_discussed" TEXT[],
    "user_sentiment" TEXT,
    "doubts_clarified" INTEGER NOT NULL DEFAULT 0,
    "next_call_scheduled" TIMESTAMP(3),

    CONSTRAINT "call_logs_pkey" PRIMARY KEY ("call_id")
);

-- CreateTable
CREATE TABLE "doubts" (
    "doubt_id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "topic_id" TEXT,
    "doubt_text" TEXT NOT NULL,
    "ai_response" TEXT,
    "status" TEXT NOT NULL DEFAULT 'pending',
    "priority" TEXT NOT NULL DEFAULT 'normal',
    "asked_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "resolved_at" TIMESTAMP(3),
    "satisfaction_rating" INTEGER,

    CONSTRAINT "doubts_pkey" PRIMARY KEY ("doubt_id")
);

-- CreateTable
CREATE TABLE "schedules" (
    "schedule_id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "scheduled_date" TIMESTAMP(3) NOT NULL,
    "scheduled_time" TEXT NOT NULL,
    "topic_id" TEXT,
    "status" TEXT NOT NULL DEFAULT 'pending',
    "notification_sent" BOOLEAN NOT NULL DEFAULT false,
    "completed_at" TIMESTAMP(3),
    "missed_reason" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "schedules_pkey" PRIMARY KEY ("schedule_id")
);

-- CreateTable
CREATE TABLE "quizzes" (
    "quiz_id" TEXT NOT NULL,
    "topic_id" TEXT NOT NULL,
    "question" TEXT NOT NULL,
    "options" TEXT[],
    "correct_answer" TEXT NOT NULL,
    "explanation" TEXT,
    "difficulty_level" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "quizzes_pkey" PRIMARY KEY ("quiz_id")
);

-- CreateTable
CREATE TABLE "quiz_attempts" (
    "attempt_id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "quiz_id" TEXT NOT NULL,
    "selected_answer" TEXT NOT NULL,
    "is_correct" BOOLEAN NOT NULL,
    "score" DOUBLE PRECISION NOT NULL,
    "time_taken" INTEGER NOT NULL,
    "attempted_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "quiz_attempts_pkey" PRIMARY KEY ("attempt_id")
);

-- CreateTable
CREATE TABLE "exams" (
    "exam_id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "difficulty" TEXT NOT NULL,
    "problem" TEXT NOT NULL,
    "starter_code" TEXT NOT NULL,
    "test_cases" TEXT NOT NULL,
    "solution" TEXT NOT NULL,
    "time_limit" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "exams_pkey" PRIMARY KEY ("exam_id")
);

-- CreateTable
CREATE TABLE "exam_attempts" (
    "attempt_id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "exam_id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "language" TEXT NOT NULL,
    "result" TEXT NOT NULL,
    "score" DOUBLE PRECISION NOT NULL,
    "execution_time" DOUBLE PRECISION,
    "tests_passed" INTEGER NOT NULL,
    "total_tests" INTEGER NOT NULL,
    "submitted_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "exam_attempts_pkey" PRIMARY KEY ("attempt_id")
);

-- CreateTable
CREATE TABLE "visualizations" (
    "visualization_id" TEXT NOT NULL,
    "topic_id" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "input_data" TEXT NOT NULL,
    "steps" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "visualizations_pkey" PRIMARY KEY ("visualization_id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE UNIQUE INDEX "users_phone_number_key" ON "users"("phone_number");

-- CreateIndex
CREATE INDEX "users_email_idx" ON "users"("email");

-- CreateIndex
CREATE INDEX "users_phone_number_idx" ON "users"("phone_number");

-- CreateIndex
CREATE INDEX "users_is_active_idx" ON "users"("is_active");

-- CreateIndex
CREATE UNIQUE INDEX "learning_preferences_user_id_key" ON "learning_preferences"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "consent_management_user_id_key" ON "consent_management"("user_id");

-- CreateIndex
CREATE INDEX "dsa_topics_category_idx" ON "dsa_topics"("category");

-- CreateIndex
CREATE INDEX "dsa_topics_difficulty_level_idx" ON "dsa_topics"("difficulty_level");

-- CreateIndex
CREATE INDEX "learning_progress_user_id_idx" ON "learning_progress"("user_id");

-- CreateIndex
CREATE INDEX "learning_progress_topic_id_idx" ON "learning_progress"("topic_id");

-- CreateIndex
CREATE INDEX "learning_progress_status_idx" ON "learning_progress"("status");

-- CreateIndex
CREATE UNIQUE INDEX "learning_progress_user_id_topic_id_key" ON "learning_progress"("user_id", "topic_id");

-- CreateIndex
CREATE UNIQUE INDEX "call_logs_call_sid_key" ON "call_logs"("call_sid");

-- CreateIndex
CREATE INDEX "call_logs_user_id_idx" ON "call_logs"("user_id");

-- CreateIndex
CREATE INDEX "call_logs_call_type_idx" ON "call_logs"("call_type");

-- CreateIndex
CREATE INDEX "call_logs_call_status_idx" ON "call_logs"("call_status");

-- CreateIndex
CREATE INDEX "doubts_user_id_idx" ON "doubts"("user_id");

-- CreateIndex
CREATE INDEX "doubts_status_idx" ON "doubts"("status");

-- CreateIndex
CREATE INDEX "doubts_priority_idx" ON "doubts"("priority");

-- CreateIndex
CREATE INDEX "schedules_user_id_idx" ON "schedules"("user_id");

-- CreateIndex
CREATE INDEX "schedules_scheduled_date_idx" ON "schedules"("scheduled_date");

-- CreateIndex
CREATE INDEX "schedules_status_idx" ON "schedules"("status");

-- CreateIndex
CREATE INDEX "quizzes_topic_id_idx" ON "quizzes"("topic_id");

-- CreateIndex
CREATE INDEX "quizzes_difficulty_level_idx" ON "quizzes"("difficulty_level");

-- CreateIndex
CREATE INDEX "quiz_attempts_user_id_idx" ON "quiz_attempts"("user_id");

-- CreateIndex
CREATE INDEX "quiz_attempts_quiz_id_idx" ON "quiz_attempts"("quiz_id");

-- CreateIndex
CREATE INDEX "exams_difficulty_idx" ON "exams"("difficulty");

-- CreateIndex
CREATE INDEX "exam_attempts_user_id_idx" ON "exam_attempts"("user_id");

-- CreateIndex
CREATE INDEX "exam_attempts_exam_id_idx" ON "exam_attempts"("exam_id");

-- CreateIndex
CREATE INDEX "visualizations_topic_id_idx" ON "visualizations"("topic_id");

-- CreateIndex
CREATE INDEX "visualizations_type_idx" ON "visualizations"("type");

-- AddForeignKey
ALTER TABLE "learning_preferences" ADD CONSTRAINT "learning_preferences_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("user_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "consent_management" ADD CONSTRAINT "consent_management_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("user_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "learning_progress" ADD CONSTRAINT "learning_progress_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("user_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "learning_progress" ADD CONSTRAINT "learning_progress_topic_id_fkey" FOREIGN KEY ("topic_id") REFERENCES "dsa_topics"("topic_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "call_logs" ADD CONSTRAINT "call_logs_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("user_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "doubts" ADD CONSTRAINT "doubts_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("user_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "schedules" ADD CONSTRAINT "schedules_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("user_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "quizzes" ADD CONSTRAINT "quizzes_topic_id_fkey" FOREIGN KEY ("topic_id") REFERENCES "dsa_topics"("topic_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "quiz_attempts" ADD CONSTRAINT "quiz_attempts_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("user_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "quiz_attempts" ADD CONSTRAINT "quiz_attempts_quiz_id_fkey" FOREIGN KEY ("quiz_id") REFERENCES "quizzes"("quiz_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "exam_attempts" ADD CONSTRAINT "exam_attempts_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("user_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "exam_attempts" ADD CONSTRAINT "exam_attempts_exam_id_fkey" FOREIGN KEY ("exam_id") REFERENCES "exams"("exam_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "visualizations" ADD CONSTRAINT "visualizations_topic_id_fkey" FOREIGN KEY ("topic_id") REFERENCES "dsa_topics"("topic_id") ON DELETE CASCADE ON UPDATE CASCADE;
