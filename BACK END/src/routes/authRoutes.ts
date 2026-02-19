import { Request, Response, NextFunction } from 'express';
import { Router } from 'express';
import bcrypt from 'bcryptjs';
import * as jwt from 'jsonwebtoken';
import { prisma } from '../lib/prisma';

const router = Router();

// Register endpoint
router.post('/register', async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { fullName, email, phoneNumber, password, preferredLanguage, preferredCallTime } = req.body;

        console.log(`Registration attempt for email: ${email}`);

        // Validate required fields
        if (!fullName || !email || !phoneNumber || !password) {
            return res.status(400).json({
                success: false,
                error: {
                    message: 'All fields are required',
                    code: 'MISSING_FIELDS'
                }
            });
        }

        // Check if user already exists
        const existingUser = await prisma.user.findFirst({
            where: {
                OR: [
                    { email: email },
                    { phoneNumber: phoneNumber }
                ]
            }
        });

        if (existingUser) {
            return res.status(409).json({
                success: false,
                error: {
                    message: 'User with this email or phone number already exists',
                    code: 'USER_EXISTS'
                }
            });
        }

        // Hash password
        const passwordHash = await bcrypt.hash(password, parseInt(process.env.BCRYPT_ROUNDS || '12'));

        // Create user with Prisma
        const newUser = await prisma.user.create({
            data: {
                fullName,
                email,
                phoneNumber,
                passwordHash,
                preferredLanguage: preferredLanguage || 'english',
                phoneVerified: false
            },
            select: {
                id: true,
                fullName: true,
                email: true,
                phoneNumber: true,
                preferredLanguage: true,
                createdAt: true
            }
        });

        // Create consent management record
        await prisma.consentManagement.create({
            data: {
                userId: newUser.id,
                callsEnabled: true,
                smsEnabled: true,
                dataAnalyticsConsent: true
            }
        });

        console.log(`User registered successfully: ${email}`);

        res.status(201).json({
            success: true,
            message: 'Registration successful! Please verify your phone number.',
            data: {
                user: {
                    userId: newUser.id,
                    fullName: newUser.fullName,
                    email: newUser.email,
                    phoneNumber: newUser.phoneNumber,
                    preferredLanguage: newUser.preferredLanguage,
                    createdAt: newUser.createdAt
                }
            }
        });

    } catch (error: any) {
        console.error('Registration error:', error);
        next(error);
    }
});

// Login endpoint
router.post('/login', async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { email, password } = req.body;

        console.log(`Login attempt for email: ${email}`);

        // Validate input
        if (!email || !password) {
            return res.status(400).json({
                success: false,
                error: {
                    message: 'Email and password are required',
                    code: 'MISSING_CREDENTIALS'
                }
            });
        }

        // Find user with Prisma
        const user = await prisma.user.findUnique({
            where: { email },
            include: {
                learningPreference: true
            }
        });

        if (!user) {
            return res.status(401).json({
                success: false,
                error: {
                    message: 'Invalid email or password',
                    code: 'INVALID_CREDENTIALS'
                }
            });
        }

        // Verify password
        const isValidPassword = await bcrypt.compare(password, user.passwordHash);

        if (!isValidPassword) {
            return res.status(401).json({
                success: false,
                error: {
                    message: 'Invalid email or password',
                    code: 'INVALID_CREDENTIALS'
                }
            });
        }

        // Generate JWT token
        const jwtSecret = process.env.JWT_SECRET || 'default_secret';
        const jwtExpire = process.env.JWT_EXPIRE || '7d';
        // @ts-ignore - JWT types are overly strict
        const token = jwt.sign(
            { userId: user.id, email: user.email },
            jwtSecret,
            { expiresIn: jwtExpire }
        );

        // Generate refresh token
        const refreshSecret = process.env.JWT_REFRESH_SECRET || 'default_refresh_secret';
        const refreshExpire = process.env.JWT_REFRESH_EXPIRE || '30d';
        // @ts-ignore - JWT types are overly strict
        const refreshToken = jwt.sign(
            { userId: user.id },
            refreshSecret,
            { expiresIn: refreshExpire }
        );

        // Update last login
        await prisma.user.update({
            where: { id: user.id },
            data: { lastLogin: new Date() }
        });

        console.log(`User logged in successfully: ${email}`);

        res.json({
            success: true,
            message: 'Login successful',
            data: {
                token,
                refreshToken,
                user: {
                    userId: user.id,
                    fullName: user.fullName,
                    email: user.email,
                    phoneNumber: user.phoneNumber,
                    preferredLanguage: user.preferredLanguage,
                    phoneVerified: user.phoneVerified,
                    preferences: user.learningPreference ? {
                        preferredCallTime: user.learningPreference.preferredCallTime,
                        callFrequency: user.learningPreference.callFrequency,
                        difficultyLevel: user.learningPreference.difficultyLevel
                    } : null
                }
            }
        });

    } catch (error: any) {
        console.error('Login error:', error);
        next(error);
    }
});

// Verify phone endpoint (placeholder)
router.post('/verify-phone', async (req: Request, res: Response) => {
    res.json({
        success: true,
        message: 'Phone verification endpoint - To be implemented with Twilio'
    });
});

// Logout endpoint
router.post('/logout', async (req: Request, res: Response) => {
    res.json({
        success: true,
        message: 'Logged out successfully'
    });
});

export default router;
