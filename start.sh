#!/bin/bash
echo "🏥 MediCare Connect - Starting..."
echo ""

# Install backend deps
echo "📦 Installing backend dependencies..."
cd backend && npm install --silent
echo "✅ Backend ready"

# Install frontend deps
echo "📦 Installing frontend dependencies..."
cd ../frontend && npm install --silent
echo "✅ Frontend ready"

echo ""
echo "🚀 Starting servers..."
echo "   Backend  → http://localhost:5000"
echo "   Frontend → http://localhost:3000"
echo ""
echo "👤 Demo: patient@demo.com / patient123"
echo "👨‍⚕️ Demo: doctor@demo.com  / doctor123"
echo ""

# Start backend in background
cd ../backend && npm start &
BACKEND_PID=$!

# Start frontend
cd ../frontend && npm start

# Cleanup on exit
trap "kill $BACKEND_PID 2>/dev/null" EXIT
