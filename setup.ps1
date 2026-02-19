# AI-Powered DSA Learning Platform - Quick Start

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  DSA Learning Platform - Setup Script" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

$BackendPath = "d:\SGP 6TH SEM PROJECT\BACK END"
$FrontendPath = "d:\SGP 6TH SEM PROJECT\FRONT END"

# Function to check if command exists
function Test-Command {
    param($Command)
    try {
        if (Get-Command $Command -ErrorAction Stop) {
            return $true
        }
    }
    catch {
        return $false
    }
}

# Check prerequisites
Write-Host "Checking prerequisites..." -ForegroundColor Yellow

if (!(Test-Command "node")) {
    Write-Host "❌ Node.js is not installed. Please install Node.js 18+ first." -ForegroundColor Red
    exit 1
}

if (!(Test-Command "npm")) {
    Write-Host "❌ npm is not installed." -ForegroundColor Red
    exit 1
}

if (!(Test-Command "psql")) {
    Write-Host "⚠️  PostgreSQL CLI not found. Make sure PostgreSQL is installed." -ForegroundColor Yellow
}

Write-Host "✅ Node.js and npm found" -ForegroundColor Green

# Backend Setup
Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Setting up BACKEND" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan

if (Test-Path $BackendPath) {
    Set-Location $BackendPath
    
    Write-Host "📦 Installing backend dependencies..." -ForegroundColor Yellow
    npm install
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✅ Backend dependencies installed" -ForegroundColor Green
    } else {
        Write-Host "❌ Backend installation failed" -ForegroundColor Red
        exit 1
    }
    
    # Check if .env exists
    if (!(Test-Path ".env")) {
        Write-Host "⚠️  .env file not found. Creating template..." -ForegroundColor Yellow
        Copy-Item ".env.example" ".env" -ErrorAction SilentlyContinue
        Write-Host "📝 Please configure .env file with your API keys" -ForegroundColor Yellow
    }
    
    # Generate Prisma Client
    Write-Host "🔧 Generating Prisma Client..." -ForegroundColor Yellow
    npm run prisma:generate
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✅ Prisma Client generated" -ForegroundColor Green
    }
    
} else {
    Write-Host "❌ Backend path not found: $BackendPath" -ForegroundColor Red
    exit 1
}

# Frontend Setup
Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Setting up FRONTEND" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan

if (Test-Path $FrontendPath) {
    Set-Location $FrontendPath
    
    Write-Host "📦 Installing frontend dependencies..." -ForegroundColor Yellow
    npm install
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✅ Frontend dependencies installed" -ForegroundColor Green
    } else {
        Write-Host "❌ Frontend installation failed" -ForegroundColor Red
        exit 1
    }
    
} else {
    Write-Host "❌ Frontend path not found: $FrontendPath" -ForegroundColor Red
    exit 1
}

# Final Instructions
Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Setup Complete! 🎉" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Next Steps:" -ForegroundColor Yellow
Write-Host ""
Write-Host "1. Configure .env file in BACK END folder with your API keys:" -ForegroundColor White
Write-Host "   - DATABASE_URL" -ForegroundColor Gray
Write-Host "   - OPENAI_API_KEY" -ForegroundColor Gray
Write-Host "   - ELEVENLABS_API_KEY" -ForegroundColor Gray
Write-Host "   - TWILIO_ACCOUNT_SID" -ForegroundColor Gray
Write-Host "   - TWILIO_AUTH_TOKEN" -ForegroundColor Gray
Write-Host "   - TWILIO_PHONE_NUMBER" -ForegroundColor Gray
Write-Host ""
Write-Host "2. Create PostgreSQL database:" -ForegroundColor White
Write-Host "   createdb dsa_learning" -ForegroundColor Gray
Write-Host ""
Write-Host "3. Run Prisma migrations:" -ForegroundColor White
Write-Host "   cd '$BackendPath'" -ForegroundColor Gray
Write-Host "   npm run prisma:migrate" -ForegroundColor Gray
Write-Host ""
Write-Host "4. Start the backend server:" -ForegroundColor White
Write-Host "   cd '$BackendPath'" -ForegroundColor Gray
Write-Host "   npm run dev" -ForegroundColor Gray
Write-Host ""
Write-Host "5. In a new terminal, start the frontend:" -ForegroundColor White
Write-Host "   cd '$FrontendPath'" -ForegroundColor Gray
Write-Host "   npm start" -ForegroundColor Gray
Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Documentation:" -ForegroundColor Yellow
Write-Host "  - COMPLETE_SETUP_GUIDE.md" -ForegroundColor White
Write-Host "  - IMPLEMENTATION_SUMMARY.md" -ForegroundColor White
Write-Host "  - BACK END/README_NEW.md" -ForegroundColor White
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Happy Coding! 🚀" -ForegroundColor Green
Write-Host ""
