// API Configuration
export const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// App Configuration
export const APP_NAME = 'DSA Learning System';
export const APP_VERSION = '1.0.0';

// Language Options
export const LANGUAGES = [
    { value: 'english', label: 'English' },
    { value: 'hindi', label: 'हिंदी (Hindi)' },
    { value: 'hinglish', label: 'Hinglish' }
];

// Difficulty Levels
export const DIFFICULTY_LEVELS = [
    { value: 'beginner', label: 'Beginner', color: '#4caf50' },
    { value: 'intermediate', label: 'Intermediate', color: '#ff9800' },
    { value: 'advanced', label: 'Advanced', color: '#f44336' }
];

// Call Frequency Options
export const CALL_FREQUENCIES = [
    { value: 'daily', label: 'Daily' },
    { value: 'weekdays', label: 'Weekdays Only' },
    { value: 'weekends', label: 'Weekends Only' },
    { value: 'custom', label: 'Custom' }
];

// Learning Pace Options
export const LEARNING_PACES = [
    { value: 'slow', label: 'Slow & Steady' },
    { value: 'normal', label: 'Normal' },
    { value: 'fast', label: 'Fast Track' }
];

// Time Slots for Calls
export const TIME_SLOTS = [
    '06:00', '07:00', '08:00', '09:00', '10:00', '11:00',
    '12:00', '13:00', '14:00', '15:00', '16:00', '17:00',
    '18:00', '19:00', '20:00', '21:00', '22:00'
];

// Local Storage Keys
export const STORAGE_KEYS = {
    TOKEN: 'dsa_auth_token',
    REFRESH_TOKEN: 'dsa_refresh_token',
    USER: 'dsa_user_data'
};

// Routes
export const ROUTES = {
    HOME: '/',
    LOGIN: '/login',
    REGISTER: '/register',
    DASHBOARD: '/dashboard',
    PROFILE: '/profile',
    SETTINGS: '/settings',
    CALL_HISTORY: '/call-history',
    DOUBTS: '/doubts',
    PROGRESS: '/progress'
};
