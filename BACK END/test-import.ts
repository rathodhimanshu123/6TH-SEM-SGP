// Test imports
import express from 'express';
import { PrismaClient } from '@prisma/client';
import dotenv from 'dotenv';

console.log('✅ Express loaded');
console.log('✅ Prisma loaded');
console.log('✅ Dotenv loaded');

dotenv.config();
console.log('✅ Environment loaded');

const prisma = new PrismaClient();
console.log('✅ Prisma Client instantiated');

console.log('DATABASE_URL:', process.env.DATABASE_URL ? 'SET' : 'NOT SET');
console.log('OPENAI_API_KEY:', process.env.OPENAI_API_KEY ? 'SET' : 'NOT SET');

console.log('\n🎉 All imports successful!');
