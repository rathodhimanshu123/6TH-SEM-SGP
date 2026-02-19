// User Types
export interface User {
    userId: string;
    fullName: string;
    email: string;
    phoneNumber: string;
    preferredLanguage: string;
    timezone: string;
    emailVerified: boolean;
    phoneVerified: boolean;
    createdAt: string;
}

// Authentication Types
export interface LoginCredentials {
    email: string;
    password: string;
}

export interface RegisterData {
    fullName: string;
    email: string;
    phoneNumber: string;
    password: string;
    preferredLanguage: string;
    preferredCallTime: string;
}

export interface AuthResponse {
    success: boolean;
    token: string;
    refreshToken: string;
    user: User;
}

// Learning Preferences
export interface LearningPreferences {
    preferenceId?: string;
    userId?: string;
    preferredCallTime: string;
    callFrequency: string;
    callDurationMinutes: number;
    difficultyLevel: string;
    topicsOfInterest: string[];
    learningPace: string;
}

// Call Types
export interface Call {
    callId: string;
    scheduledTime: string;
    startedAt?: string;
    endedAt?: string;
    duration?: number;
    status: string;
    answered: boolean;
    topicCovered?: string;
    engagementScore?: number;
}

export interface ScheduledCall {
    scheduleId: string;
    scheduledTime: string;
    topic?: string;
    status: string;
    estimatedDuration: number;
}

// Topic Types
export interface Topic {
    topicId: string;
    topicName: string;
    category: string;
    difficultyLevel: string;
    estimatedDuration: number;
    description: string;
    learningObjectives: string[];
}

// Progress Types
export interface TopicProgress {
    topicId: string;
    topicName: string;
    status: string;
    completionPercentage: number;
    masteryScore: number;
    timeSpent: number;
    lastStudied?: string;
}

export interface OverallProgress {
    topicsCompleted: number;
    totalTopics: number;
    completionPercentage: number;
    averageMasteryScore: number;
    totalLearningTime: number;
}

// Doubt Types
export interface Doubt {
    queryId: string;
    topicName?: string;
    queryContent: string;
    queryType: string;
    responseContent?: string;
    resolved: boolean;
    priority: string;
    createdAt: string;
    resolvedAt?: string;
}

// Analytics Types
export interface UserAnalytics {
    totalCallsReceived: number;
    totalCallsAnswered: number;
    answerRate: number;
    totalLearningTime: number;
    topicsCompleted: number;
    currentStreak: number;
    longestStreak: number;
    averageEngagementScore: number;
    lastCallDate?: string;
}

// Consent Types
export interface ConsentSettings {
    callsEnabled: boolean;
    smsEnabled: boolean;
    callRecordingConsent: boolean;
    dataAnalyticsConsent: boolean;
}

// API Response Types
export interface ApiResponse<T = any> {
    success: boolean;
    message?: string;
    data?: T;
    error?: {
        message: string;
        code?: string;
    };
}
