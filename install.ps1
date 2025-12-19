# BinGo! Installation Script
# Run this script to set up and start the BinGo! application

Write-Host "========================================" -ForegroundColor Green
Write-Host "   BinGo! Waste Management App Setup   " -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host ""

# Check Node.js installation
Write-Host "Checking Node.js installation..." -ForegroundColor Cyan
try {
    $nodeVersion = node --version
    Write-Host "✓ Node.js $nodeVersion found" -ForegroundColor Green
} catch {
    Write-Host "✗ Node.js not found. Please install Node.js 18+ from https://nodejs.org/" -ForegroundColor Red
    exit 1
}

# Check npm installation
Write-Host "Checking npm installation..." -ForegroundColor Cyan
try {
    $npmVersion = npm --version
    Write-Host "✓ npm $npmVersion found" -ForegroundColor Green
} catch {
    Write-Host "✗ npm not found. Please install npm." -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "Installing dependencies..." -ForegroundColor Cyan
Write-Host "This may take a few minutes..." -ForegroundColor Yellow
Write-Host ""

# Install dependencies
npm install

if ($LASTEXITCODE -eq 0) {
    Write-Host ""
    Write-Host "✓ Dependencies installed successfully!" -ForegroundColor Green
    Write-Host ""
    Write-Host "========================================" -ForegroundColor Green
    Write-Host "   Installation Complete!              " -ForegroundColor Green
    Write-Host "========================================" -ForegroundColor Green
    Write-Host ""
    Write-Host "Next Steps:" -ForegroundColor Cyan
    Write-Host "1. Run 'npm start' to start the development server" -ForegroundColor White
    Write-Host "2. Scan the QR code with Expo Go app" -ForegroundColor White
    Write-Host "3. Or run 'npm run android' / 'npm run ios'" -ForegroundColor White
    Write-Host ""
    Write-Host "Demo Credentials:" -ForegroundColor Cyan
    Write-Host "  Email: demo@bingo.com" -ForegroundColor White
    Write-Host "  Password: demo123" -ForegroundColor White
    Write-Host "  Role: User or Collector" -ForegroundColor White
    Write-Host ""
    Write-Host "Documentation:" -ForegroundColor Cyan
    Write-Host "  - README.md - Project overview" -ForegroundColor White
    Write-Host "  - SETUP.md - Detailed setup guide" -ForegroundColor White
    Write-Host "  - QUICK_REFERENCE.md - Quick commands" -ForegroundColor White
    Write-Host "  - APPLICATION_SUMMARY.md - Complete feature list" -ForegroundColor White
    Write-Host ""
    
    # Ask if user wants to start the app
    $response = Read-Host "Would you like to start the app now? (y/n)"
    if ($response -eq 'y' -or $response -eq 'Y') {
        Write-Host ""
        Write-Host "Starting BinGo! development server..." -ForegroundColor Green
        Write-Host ""
        npm start
    } else {
        Write-Host ""
        Write-Host "Run 'npm start' when you are ready!" -ForegroundColor Yellow
        Write-Host ""
    }
} else {
    Write-Host ""
    Write-Host "✗ Installation failed. Please check the errors above." -ForegroundColor Red
    Write-Host ""
    Write-Host "Try running:" -ForegroundColor Yellow
    Write-Host "  npm cache clean --force" -ForegroundColor White
    Write-Host "  npm install" -ForegroundColor White
    Write-Host ""
    exit 1
}
