# TRAFFICMIND AI
**Smarter Signals. Safer Roads. Faster Response.**

A full-stack AI-powered Smart Traffic Control, Road Safety & Violation Detection web application built for smart-city traffic control centres.

---

## Features
- **Real AI Video & Webcam Vehicle Counter**: Python FastAPI + OpenCV + YOLO + ByteTrack tracks unique vehicles (`car`, `motorcycle`, `bus`, `truck`, `bicycle`) without counting duplicate frames, and outputs an annotated MP4 video.
- **Smart Traffic Signal Control**: Adaptive 4-way intersection simulation with density sliders and manual admin override.
- **Emergency Vehicle Priority**: Simulated ambulance green-corridor clearance and VIP/VVIP convoy mode.
- **Traffic Violation Detection (12 Modules)**: Human-in-the-loop verification with SQLite persistence.
- **Three-Warning System**: Separate warning counters for *Rider Without Helmet* and *Triple Riding* (Warning 1 → 2 → 3 → Challan Review). *Pillion Without Helmet* sends a simulated notification only (no warning increment, no challan).
- **Accident Detection**: Simulated incident response dashboard (no real emergency calls/SMS).
- **All-Weather Monitoring**: Normal, Night, Fog, Rain, Heavy Rain, and Waterlogging modes with honest optical limitations and simulated radar/thermal fusion.
- **Child & Pedestrian Safety**: Protected crossing phase & School-Zone mode (no SMS to owners).
- **Notification Centre, Searchable Violation History & Recharts Analytics**.

---

## Project Structure
```text
trafficmind-ai/
├── backend/
│   ├── main.py              # FastAPI + OpenCV + YOLO + ByteTrack + SQLite API
│   └── requirements.txt     # Python dependencies
├── frontend/
│   ├── package.json         # React + Tailwind CSS + Recharts + Lucide
│   ├── vite.config.js
│   ├── index.html
│   └── src/
│       ├── main.jsx
│       ├── index.css
│       └── App.jsx          # Complete 11-module dashboard
├── start_windows.bat        # Quick start script for Windows
├── start_mac_linux.sh       # Quick start script for macOS / Linux
└── README.md
```

---

## How to Run Locally

### 1. Start the Python AI Backend
```bash
cd backend
python -m venv venv

# Windows:
venv\Scripts\activate
# macOS / Linux:
source venv/bin/activate

pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```
Verify the backend is running at `http://localhost:8000/docs`.

### 2. Start the React Frontend
Open a second terminal:
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173` in your browser, click **Enter Traffic Control Dashboard**, go to **AI Camera Hub**, and upload any `.mp4` traffic video!
