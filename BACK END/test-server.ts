// Test full server startup
process.on('unhandledRejection', (reason, promise) => {
    console.error('❌ Unhandled Rejection at:', promise, 'reason:', reason);
    process.exit(1);
});

process.on('uncaughtException', (error) => {
    console.error('❌ Uncaught Exception:', error);
    process.exit(1);
});

console.log('Starting server import test...\n');

try {
    require('./src/server');
    console.log('✅ Server imported successfully');
} catch (error: any) {
    console.error('❌ Server import failed:', error.message);
    console.error('Stack:', error.stack);
    process.exit(1);
}
