// Test route imports
import express from 'express';
import dotenv from 'dotenv';
dotenv.config();

console.log('Testing route imports...\n');

try {
    console.log('1. Importing authRoutes...');
    const authRoutes = require('./src/routes/authRoutes');
    console.log('✅ authRoutes loaded');
} catch (e: any) {
    console.log('❌ authRoutes failed:', e.message);
}

try {
    console.log('2. Importing courseRoutes...');
    const courseRoutes = require('./src/routes/courseRoutes');
    console.log('✅ courseRoutes loaded');
} catch (e: any) {
    console.log('❌ courseRoutes failed:', e.message);
}

try {
    console.log('3. Importing aiRoutes...');
    const aiRoutes = require('./src/routes/aiRoutes');
    console.log('✅ aiRoutes loaded');
} catch (e: any) {
    console.log('❌ aiRoutes failed:', e.message);
}

try {
    console.log('4. Importing visualizationRoutes...');
    const visualizationRoutes = require('./src/routes/visualizationRoutes');
    console.log('✅ visualizationRoutes loaded');
} catch (e: any) {
    console.log('❌ visualizationRoutes failed:', e.message);
}

try {
    console.log('5. Importing progressRoutes...');
    const progressRoutes = require('./src/routes/progressRoutes');
    console.log('✅ progressRoutes loaded');
} catch (e: any) {
    console.log('❌ progressRoutes failed:', e.message);
}

try {
    console.log('6. Importing quizRoutes...');
    const quizRoutes = require('./src/routes/quizRoutes');
    console.log('✅ quizRoutes loaded');
} catch (e: any) {
    console.log('❌ quizRoutes failed:', e.message);
}

try {
    console.log('7. Importing examRoutes...');
    const examRoutes = require('./src/routes/examRoutes');
    console.log('✅ examRoutes loaded');
} catch (e: any) {
    console.log('❌ examRoutes failed:', e.message);
}

console.log('\n✅ All route tests complete!');
