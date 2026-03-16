@echo off
REM CrazyMonk - Start All Services Script for Windows
REM This script starts all three required services

echo ================================================================================
echo 🧘 CrazyMonk - Chaos Engineering Platform
echo ================================================================================
echo.
echo Starting all services...
echo.
echo ⚠️  WARNING: This will open 3 terminal windows
echo     1. Demo Target App (port 8001)
echo     2. Main Orchestrator (port 8000)
echo     3. Frontend UI (port 5173)
echo.
echo Press Ctrl+C to cancel, or
pause

echo.
echo Starting services...
echo.

REM Start Demo Target App
echo [1/3] Starting Demo Target App...
start "CrazyMonk - Demo Target App" cmd /k "cd /d "%~dp0backend" && python demo_target_app.py"
timeout /t 3 /nobreak >nul

REM Start Main Orchestrator
echo [2/3] Starting Main Orchestrator...
start "CrazyMonk - Orchestrator" cmd /k "cd /d "%~dp0backend" && python main.py"
timeout /t 3 /nobreak >nul

REM Start Frontend
echo [3/3] Starting Frontend UI...
start "CrazyMonk - Frontend" cmd /k "cd /d "%~dp0frontend" && npm run dev"

echo.
echo ================================================================================
echo ✅ All services started!
echo ================================================================================
echo.
echo 🎯 Demo Target App:  http://localhost:8001
echo 🧘 Main Orchestrator: http://localhost:8000
echo 📖 API Documentation: http://localhost:8000/docs
echo 🎨 Frontend UI:       http://localhost:5173
echo.
echo ⏳ Please wait ~10 seconds for all services to fully start...
echo.
echo Once ready, open your browser to: http://localhost:5173
echo.
echo To stop all services: Close each terminal window
echo.
pause
