import api from './api';
import { LoginCredentials, RegisterData, AuthResponse, User } from '../types';
import { STORAGE_KEYS } from '../utils/constants';

export const authService = {
    // Register new user
    register: async (data: RegisterData): Promise<AuthResponse> => {
        const response = await api.post<any>('/auth/register', data);
        
        // Backend returns nested data structure
        if (response.data.success && response.data.data) {
            return {
                success: true,
                user: response.data.data.user,
                token: '',
                refreshToken: ''
            };
        }
        
        return response.data;
    },

    // Login
    login: async (credentials: LoginCredentials): Promise<AuthResponse> => {
        const response = await api.post<any>('/auth/login', credentials);

        // Store tokens and user data - backend returns nested data structure
        if (response.data.success && response.data.data) {
            const { token, refreshToken, user } = response.data.data;
            localStorage.setItem(STORAGE_KEYS.TOKEN, token);
            localStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, refreshToken);
            localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
            
            // Return the expected format
            return {
                success: true,
                token,
                refreshToken,
                user
            };
        }

        return response.data;
    },

    // Logout
    logout: () => {
        localStorage.removeItem(STORAGE_KEYS.TOKEN);
        localStorage.removeItem(STORAGE_KEYS.REFRESH_TOKEN);
        localStorage.removeItem(STORAGE_KEYS.USER);
    },

    // Get current user from localStorage
    getCurrentUser: (): User | null => {
        // Guard against environments where localStorage is not available
        if (typeof window === 'undefined' || !window.localStorage) {
            return null;
        }

        const userStr = localStorage.getItem(STORAGE_KEYS.USER);

        // Handle missing, "undefined", or "null" string values safely
        if (!userStr || userStr === 'undefined' || userStr === 'null') {
            return null;
        }

        try {
            return JSON.parse(userStr);
        } catch (error) {
            console.error('Failed to parse user from localStorage', error);
            // Clean up corrupted value so it doesn't keep breaking
            localStorage.removeItem(STORAGE_KEYS.USER);
            return null;
        }
    },

    // Check if user is authenticated
    isAuthenticated: (): boolean => {
        return !!localStorage.getItem(STORAGE_KEYS.TOKEN);
    },

    // Verify phone number
    verifyPhone: async (userId: string, otp: string): Promise<any> => {
        const response = await api.post('/auth/verify-phone', { userId, otp });
        return response.data;
    }
};
