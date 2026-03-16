#!/bin/bash
# CrazyMonk - Start All Services Script for Linux/Mac
# This script starts all three required services

echo "================================================================================"
echo "🧘 CrazyMonk - Chaos Engineering Platform"
echo "================================================================================"
echo ""
echo "Starting all services..."
echo ""
echo "⚠️  WARNING: This will open 3 terminal tabs/windows"
echo "    1. Demo Target App (port 8001)"
echo "    2. Main Orchestrator (port 8000)"
echo "    3. Frontend UI (port 5173)"
echo ""
echo "Press Ctrl+C to cancel..."
sleep 3

echo ""
echo "Starting services..."
echo ""

# Get script directory
DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"

# Start Demo Target App
echo "[1/3] Starting Demo Target App..."
cd "$DIR/backend"
python3 demo_target_app.py &
PID1=$!
sleep 2

# Start Main Orchestrator
echo "[2/3] Starting Main Orchestrator..."
python3 main.py &
PID2=$!
sleep 2

# Start Frontend
echo "[3/3] Starting Frontend UI..."
cd "$DIR/frontend"
npm run dev &
PID3=$!

echo ""
echo "================================================================================"
echo "✅ All services started!"
echo "================================================================================"
echo ""
echo "🎯 Demo Target App:  http://localhost:8001 (PID: $PID1)"
echo "🧘 Main Orchestrator: http://localhost:8000 (PID: $PID2)"
echo "📖 API Documentation: http://localhost:8000/docs"
echo "🎨 Frontend UI:       http://localhost:5173 (PID: $PID3)"
echo ""
echo "⏳ Please wait ~10 seconds for all services to fully start..."
echo ""
echo "Once ready, open your browser to: http://localhost:5173"
echo ""
echo "To stop all services, press Ctrl+C or run:"
echo "  kill $PID1 $PID2 $PID3"
echo ""

# Wait for user interrupt
trap "kill $PID1 $PID2 $PID3 2>/dev/null; exit" INT TERM

wait
