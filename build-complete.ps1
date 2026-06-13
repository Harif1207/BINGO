# Comprehensive EAS Build Script for BinGo Android
param(
    [switch]$SkipChecks = $false
)

$ErrorActionPreference = "Continue"

Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "  BinGo Android Build Automation" -ForegroundColor Yellow
Write-Host "========================================`n" -ForegroundColor Cyan

# Function to check command result
function Test-CommandSuccess {
    param($ExitCode, $SuccessMessage, $FailMessage)
    if ($ExitCode -eq 0) {
        Write-Host "OK $SuccessMessage" -ForegroundColor Green
        return $true
    } else {
        Write-Host "ERROR $FailMessage" -ForegroundColor Red
        return $false
    }
}

# Step 1: Verify EAS CLI
Write-Host "[1/6] Verifying EAS CLI..." -ForegroundColor Yellow
$easVersion = & eas --version 2>&1
Test-CommandSuccess $LASTEXITCODE "EAS CLI installed: $easVersion" "EAS CLI not found"

# Step 2: Check login status
Write-Host "`n[2/6] Checking login status..." -ForegroundColor Yellow
$username = & eas whoami 2>&1
if ($LASTEXITCODE -eq 0) {
    Write-Host "OK Logged in as: $username" -ForegroundColor Green
} else {
    Write-Host "ERROR Not logged in" -ForegroundColor Red
    exit 1
}

# Step 3: Validate project configuration
Write-Host "`n[3/6] Validating project..." -ForegroundColor Yellow
if (Test-Path "app.json") {
    Write-Host "OK app.json found" -ForegroundColor Green
} else {
    Write-Host "ERROR app.json not found" -ForegroundColor Red
    exit 1
}

if (Test-Path "eas.json") {
    Write-Host "OK eas.json found" -ForegroundColor Green
} else {
    Write-Host "ERROR eas.json not found" -ForegroundColor Red
    exit 1
}

# Step 4: Check project ID
Write-Host "`n[4/6] Checking project configuration..." -ForegroundColor Yellow
$appJson = Get-Content "app.json" -Raw | ConvertFrom-Json
$projectId = $appJson.expo.extra.eas.projectId
if ($projectId) {
    Write-Host "OK Project ID: $projectId" -ForegroundColor Green
} else {
    Write-Host "ERROR Project ID not found" -ForegroundColor Red
    exit 1
}

# Step 5: Show build profile
Write-Host "`n[5/6] Build configuration:" -ForegroundColor Yellow
Write-Host "  Platform: Android" -ForegroundColor White
Write-Host "  Profile: preview (APK)" -ForegroundColor White
Write-Host "  Project: bingo-app" -ForegroundColor White

# Step 6: Start build
Write-Host "`n[6/6] Starting build..." -ForegroundColor Yellow
Write-Host "  This will take 10-20 minutes" -ForegroundColor Gray
Write-Host "  Building on EAS cloud..." -ForegroundColor Gray
Write-Host "`n========================================`n" -ForegroundColor Cyan

# Execute build with proper output capture
$buildOutput = ""
$buildProcess = Start-Process -FilePath "eas" -ArgumentList "build","--platform","android","--profile","preview","--non-interactive" -NoNewWindow -PassThru -Wait -RedirectStandardOutput "build-output.txt" -RedirectStandardError "build-error.txt"

if ($buildProcess.ExitCode -eq 0) {
    Write-Host "`n========================================" -ForegroundColor Green
    Write-Host "  OK Build Started Successfully!" -ForegroundColor Green
    Write-Host "========================================`n" -ForegroundColor Green
    
    if (Test-Path "build-output.txt") {
        Write-Host "Build output:" -ForegroundColor Cyan
        Get-Content "build-output.txt" | Write-Host
    }
    
    Write-Host "`nNext steps:" -ForegroundColor Yellow
    Write-Host "1. Check your email for build notification" -ForegroundColor White
    Write-Host "2. Or visit: https://expo.dev" -ForegroundColor White
    Write-Host "3. Download APK when build completes" -ForegroundColor White
    Write-Host "4. Install APK on your Android device`n" -ForegroundColor White
} else {
    Write-Host "`n========================================" -ForegroundColor Red
    Write-Host "  ERROR Build Failed!" -ForegroundColor Red
    Write-Host "========================================`n" -ForegroundColor Red
    
    if (Test-Path "build-error.txt") {
        Write-Host "Error output:" -ForegroundColor Red
        Get-Content "build-error.txt" | Write-Host
    }
    
    if (Test-Path "build-output.txt") {
        Write-Host "`nOutput:" -ForegroundColor Yellow
        Get-Content "build-output.txt" | Write-Host
    }
    
    Write-Host "`nTroubleshooting:" -ForegroundColor Yellow
    Write-Host "1. Try: eas login" -ForegroundColor White
    Write-Host "2. Try: eas build --platform android --profile preview" -ForegroundColor White
    Write-Host "3. Check: https://expo.dev/accounts/$username/projects/bingo-app/builds`n" -ForegroundColor White
    exit 1
}

# Cleanup temp files
Remove-Item "build-output.txt" -ErrorAction SilentlyContinue
Remove-Item "build-error.txt" -ErrorAction SilentlyContinue
