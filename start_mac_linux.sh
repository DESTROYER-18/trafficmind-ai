#!/bin/bash
echo "Starting TRAFFICMIND AI Backend..."
(cd backend && pip install -r requirements.txt && uvicorn main:app --reload --port 8000) &
BACKEND_PID=$!

echo "Starting TRAFFICMIND AI Frontend..."
(cd frontend && npm install && npm run dev) &
FRONTEND_PID=$!

echo "Open http://localhost:5173 in your browser."
trap "kill $BACKEND_PID $FRONTEND_PID" EXIT
wait
