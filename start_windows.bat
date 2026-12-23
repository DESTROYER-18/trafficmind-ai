@echo off
echo Starting TRAFFICMIND AI Backend and Frontend...
start "TRAFFICMIND Backend" cmd /k "cd backend && pip install -r requirements.txt && uvicorn main:app --reload --port 8000"
start "TRAFFICMIND Frontend" cmd /k "cd frontend && npm install && npm run dev"
echo Both servers are launching. Open http://localhost:5173 in your browser.
