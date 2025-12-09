#!/bin/bash

echo "🚀 Starting Augment Feedback Tool..."
echo ""

# Check if node_modules exists
if [ ! -d "node_modules" ]; then
    echo "📦 Installing dependencies..."
    npm install
    echo ""
fi

echo "✅ Starting application..."
echo "   Frontend: http://localhost:3000"
echo "   Backend:  http://localhost:3001"
echo ""
echo "Opening browser in 3 seconds..."
echo "Press Ctrl+C in this terminal to stop both servers"
echo ""

# Start backend in background
node server/index.js &
BACKEND_PID=$!

# Wait a bit for backend to start
sleep 2

# Start frontend in background
npx vite &
FRONTEND_PID=$!

# Wait a bit for frontend to start
sleep 3

# Open browser
open http://localhost:3000

# Wait for user to press Ctrl+C
echo ""
echo "✅ Servers running! Press Ctrl+C to stop..."
echo ""

# Trap Ctrl+C and kill both processes
trap "echo ''; echo '🛑 Stopping servers...'; kill $BACKEND_PID $FRONTEND_PID 2>/dev/null; exit" INT

# Wait indefinitely
wait

