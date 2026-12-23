import os
import shutil
import sqlite3
import subprocess
import tempfile
import threading
import uuid
from datetime import datetime
from fastapi import FastAPI, File, Request, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel
import cv2
from ultralytics import YOLO

app = FastAPI(title="TRAFFICMIND AI - Smart Traffic Control & Violation Backend")

CORS_ORIGINS_RAW = os.environ.get("CORS_ORIGINS", "*").strip()
CORS_ORIGINS = [o.strip() for o in CORS_ORIGINS_RAW.split(",") if o.strip()] or ["*"]

app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_credentials="*" not in CORS_ORIGINS,
    allow_methods=["*"],
    allow_headers=["*"],
)

OUTPUT_DIR = os.environ.get("OUTPUT_DIR", "outputs")
os.makedirs(OUTPUT_DIR, exist_ok=True)
app.mount("/outputs", StaticFiles(directory=OUTPUT_DIR), name="outputs")

# Standard COCO vehicle class IDs
VEHICLE_CLASSES = {
    1: "bicycle",
    2: "car",
    3: "motorcycle",
    5: "bus",
    7: "truck",
}

MODEL_NAME = os.environ.get("YOLO_MODEL", "yolo11n.pt")
DB_PATH = os.environ.get("DB_PATH", "trafficmind.db")
PUBLIC_BASE_URL = os.environ.get("PUBLIC_BASE_URL", "").rstrip("/")


def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    conn = get_db()
    conn.executescript(
        """
        CREATE TABLE IF NOT EXISTS video_analyses (
            id TEXT PRIMARY KEY,
            filename TEXT,
            created_at TEXT,
            total_vehicles INTEGER,
            cars INTEGER,
            motorcycles INTEGER,
            buses INTEGER,
            trucks INTEGER,
            bicycles INTEGER,
            density TEXT,
            annotated_video TEXT
        );

        CREATE TABLE IF NOT EXISTS violations (
            id TEXT PRIMARY KEY,
            incident_key TEXT UNIQUE,
            plate_number TEXT,
            violation_type TEXT,
            location TEXT,
            confidence REAL,
            timestamp TEXT,
            status TEXT DEFAULT 'Pending Verification',
            warning_count INTEGER DEFAULT 0,
            action_taken TEXT DEFAULT 'Awaiting Human Review'
        );

        CREATE TABLE IF NOT EXISTS warning_counters (
            plate_number TEXT,
            violation_type TEXT,
            count INTEGER DEFAULT 0,
            PRIMARY KEY (plate_number, violation_type)
        );
        """
    )
    # Seed fictional sample violations if table is empty
    count = conn.execute("SELECT COUNT(*) FROM violations").fetchone()[0]
    if count == 0:
        samples = [
            ("VIO-1001", "SEED-1001", "AP39TM4821", "Rider Without Helmet", "Junction A - Main Chowk", 0.94, "2026-12-23T08:15:10", "Pending Verification", 0, "Awaiting Human Review"),
            ("VIO-1002", "SEED-1002", "TS09EK1124", "Triple Riding", "NH-16 Flyover Entry", 0.91, "2026-12-23T08:22:45", "Pending Verification", 0, "Awaiting Human Review"),
            ("VIO-1003", "SEED-1003", "AP31BZ9042", "Pillion Without Helmet", "Beach Road Signal", 0.89, "2026-12-23T08:31:12", "Pending Verification", 0, "Awaiting Human Review"),
            ("VIO-1004", "SEED-1004", "MH12AB7731", "Red-Light Jumping", "City Centre Crossing", 0.96, "2026-12-23T08:40:05", "Pending Verification", 0, "Awaiting Human Review"),
            ("VIO-1005", "SEED-1005", "DL04CD9912", "Wrong-Direction Driving", "School Zone Link Rd", 0.87, "2026-12-23T08:47:30", "Pending Verification", 0, "Awaiting Human Review"),
            ("VIO-1006", "SEED-1006", "KA01MJ5540", "Overspeeding", "Outer Ring Expressway", 0.95, "2026-12-23T08:52:19", "Pending Verification", 0, "Awaiting Human Review"),
        ]
        conn.executemany(
            """
            INSERT OR IGNORE INTO violations
            (id, incident_key, plate_number, violation_type, location, confidence, timestamp, status, warning_count, action_taken)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            samples,
        )
    conn.commit()
    conn.close()


init_db()


def classify_density(total_vehicles: int, duration_sec: float) -> str:
    if duration_sec <= 0:
        return "Low"
    vehicles_per_min = (total_vehicles / duration_sec) * 60
    if vehicles_per_min >= 45:
        return "High"
    if vehicles_per_min >= 20:
        return "Medium"
    return "Low"


def create_video_writer(output_path: str, fps: float, width: int, height: int):
    # Try browser-friendly H.264 first, then fallback to mp4v
    for codec in ("avc1", "H264", "mp4v"):
        fourcc = cv2.VideoWriter_fourcc(*codec)
        writer = cv2.VideoWriter(output_path, fourcc, fps, (width, height))
        if writer.isOpened():
            return writer
    raise RuntimeError("Could not initialize OpenCV VideoWriter.")


@app.get("/")
def root():
    return {
        "service": "TRAFFICMIND AI Backend",
        "status": "online",
        "health": "/api/health",
        "docs": "/docs",
    }


@app.get("/api/health")
def health():
    return {"status": "online", "model": MODEL_NAME}


def transcode_to_h264(input_path: str, output_path: str) -> bool:
    ffmpeg = shutil.which("ffmpeg")
    if not ffmpeg:
        return False
    cmd = [
        ffmpeg,
        "-y",
        "-i",
        input_path,
        "-c:v",
        "libx264",
        "-preset",
        "ultrafast",
        "-crf",
        "28",
        "-threads",
        "1",
        "-pix_fmt",
        "yuv420p",
        "-movflags",
        "+faststart",
        output_path,
    ]
    res = subprocess.run(cmd, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    return res.returncode == 0 and os.path.exists(output_path)


def get_public_base_url(request: Request) -> str:
    if PUBLIC_BASE_URL:
        return PUBLIC_BASE_URL
    base = str(request.base_url).rstrip("/")
    forwarded_proto = request.headers.get("x-forwarded-proto", "").split(",")[0].strip().lower()
    if forwarded_proto == "https" and base.startswith("http://"):
        base = "https://" + base[len("http://"):]
    return base


# ==========================================
# 1. UPLOADED VIDEO VEHICLE COUNTER (REAL AI)
# ==========================================
@app.post("/api/analyze-video")
async def analyze_video(request: Request, file: UploadFile = File(...)):
    if not file.filename.lower().endswith((".mp4", ".avi", ".mov", ".mkv")):
        raise HTTPException(status_code=400, detail="Unsupported video format. Use MP4, AVI, MOV, or MKV.")

    suffix = os.path.splitext(file.filename)[1]
    temp_file = tempfile.NamedTemporaryFile(delete=False, suffix=suffix)
    cap = None
    writer = None
    raw_output_path = None
    try:
        # Stream upload in chunks to avoid loading the whole video into RAM
        shutil.copyfileobj(file.file, temp_file)
        temp_file.close()

        cap = cv2.VideoCapture(temp_file.name)
        if not cap.isOpened():
            raise HTTPException(status_code=400, detail="Could not read uploaded video file.")

        fps = cap.get(cv2.CAP_PROP_FPS) or 25.0
        width = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH))
        height = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))

        analysis_id = uuid.uuid4().hex[:10]
        output_filename = f"annotated_{analysis_id}.mp4"
        output_path = os.path.join(OUTPUT_DIR, output_filename)
        raw_output_path = os.path.join(OUTPUT_DIR, f"raw_{analysis_id}.mp4")

        writer = create_video_writer(raw_output_path, fps, width, height)

        # Deduplicate using ByteTrack persistent track IDs
        seen_ids_by_type = {name: set() for name in VEHICLE_CLASSES.values()}
        frames_processed = 0
        video_model = YOLO(MODEL_NAME)

        while True:
            ret, frame = cap.read()
            if not ret:
                break
            frames_processed += 1

            results = video_model.track(
                frame,
                persist=True,
                tracker="bytetrack.yaml",
                classes=list(VEHICLE_CLASSES.keys()),
                conf=0.35,
                verbose=False,
            )

            result = results[0]
            if result.boxes is not None and result.boxes.id is not None:
                for track_id, cls_id in zip(
                    result.boxes.id.int().cpu().tolist(),
                    result.boxes.cls.int().cpu().tolist(),
                ):
                    v_type = VEHICLE_CLASSES.get(cls_id)
                    if v_type:
                        seen_ids_by_type[v_type].add(track_id)

            writer.write(result.plot())

        cap.release()
        cap = None
        writer.release()
        writer = None

        # Convert to browser-playable H.264 MP4 when ffmpeg is available
        if transcode_to_h264(raw_output_path, output_path):
            os.remove(raw_output_path)
        else:
            os.replace(raw_output_path, output_path)
        raw_output_path = None

        counts_by_type = {k: len(v) for k, v in seen_ids_by_type.items()}
        total_vehicles = sum(counts_by_type.values())
        duration_sec = round(frames_processed / fps, 2) if fps else 0
        density = classify_density(total_vehicles, duration_sec)

        conn = get_db()
        conn.execute(
            """
            INSERT INTO video_analyses
            (id, filename, created_at, total_vehicles, cars, motorcycles, buses, trucks, bicycles, density, annotated_video)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                analysis_id,
                file.filename,
                datetime.now().isoformat(timespec="seconds"),
                total_vehicles,
                counts_by_type["car"],
                counts_by_type["motorcycle"],
                counts_by_type["bus"],
                counts_by_type["truck"],
                counts_by_type["bicycle"],
                density,
                f"/outputs/{output_filename}",
            ),
        )
        conn.commit()
        conn.close()

        base_url = get_public_base_url(request)

        return {
            "analysis_id": analysis_id,
            "filename": file.filename,
            "total_vehicles": total_vehicles,
            "counts_by_type": counts_by_type,
            "traffic_density": density,
            "frames_processed": frames_processed,
            "duration_seconds": duration_sec,
            "annotated_video_url": f"{base_url}/outputs/{output_filename}",
        }
    finally:
        if cap is not None:
            cap.release()
        if writer is not None:
            writer.release()
        if raw_output_path and os.path.exists(raw_output_path):
            os.remove(raw_output_path)
        if os.path.exists(temp_file.name):
            os.remove(temp_file.name)


@app.get("/api/history")
def get_history():
    conn = get_db()
    rows = conn.execute("SELECT * FROM video_analyses ORDER BY created_at DESC LIMIT 20").fetchall()
    conn.close()
    return [dict(r) for r in rows]


# ==========================================
# 2. LIVE WEBCAM AI STREAM & STATS (REAL AI)
# ==========================================
webcam_lock = threading.Lock()
webcam_seen_ids = {name: set() for name in VEHICLE_CLASSES.values()}
webcam_active = False


def generate_webcam_frames():
    global webcam_active
    cap = cv2.VideoCapture(0)
    if not cap.isOpened():
        return

    webcam_active = True
    live_model = YOLO(MODEL_NAME)

    try:
        while webcam_active:
            ret, frame = cap.read()
            if not ret:
                break

            results = live_model.track(
                frame,
                persist=True,
                tracker="bytetrack.yaml",
                classes=list(VEHICLE_CLASSES.keys()),
                conf=0.4,
                verbose=False,
            )

            result = results[0]
            if result.boxes is not None and result.boxes.id is not None:
                with webcam_lock:
                    for track_id, cls_id in zip(
                        result.boxes.id.int().cpu().tolist(),
                        result.boxes.cls.int().cpu().tolist(),
                    ):
                        v_type = VEHICLE_CLASSES.get(cls_id)
                        if v_type:
                            webcam_seen_ids[v_type].add(track_id)

            annotated = result.plot()
            _, buffer = cv2.imencode(".jpg", annotated)
            yield (
                b"--frame\r\n"
                b"Content-Type: image/jpeg\r\n\r\n" + buffer.tobytes() + b"\r\n"
            )
    finally:
        webcam_active = False
        cap.release()


@app.get("/api/webcam-stream")
def webcam_stream():
    return StreamingResponse(
        generate_webcam_frames(),
        media_type="multipart/x-mixed-replace; boundary=frame",
    )


@app.get("/api/webcam-stats")
def webcam_stats():
    with webcam_lock:
        counts = {k: len(v) for k, v in webcam_seen_ids.items()}
    return {
        "active": webcam_active,
        "total_vehicles": sum(counts.values()),
        "counts_by_type": counts,
    }


@app.post("/api/webcam-reset")
def webcam_reset():
    with webcam_lock:
        for k in webcam_seen_ids:
            webcam_seen_ids[k].clear()
    return {"status": "reset"}


@app.post("/api/webcam-stop")
def webcam_stop():
    global webcam_active
    webcam_active = False
    return {"status": "stopped"}


# ==========================================
# 3. VIOLATIONS + THREE-WARNING SYSTEM
# ==========================================
class SuspectedViolation(BaseModel):
    plate_number: str
    violation_type: str
    location: str = "Junction A - Main Chowk"
    confidence: float = 0.90
    track_id: int = 1


@app.post("/api/violations/report")
def report_suspected_violation(item: SuspectedViolation):
    # Prevent duplicate frames from counting as separate violations
    minute_bucket = datetime.now().strftime("%Y%m%d%H%M")
    incident_key = f"{item.plate_number.upper()}_{item.violation_type}_{item.track_id}_{minute_bucket}"

    conn = get_db()
    existing = conn.execute(
        "SELECT id FROM violations WHERE incident_key = ?", (incident_key,)
    ).fetchone()

    if existing:
        conn.close()
        return {"status": "duplicate_ignored", "violation_id": existing["id"]}

    v_id = f"VIO-{uuid.uuid4().hex[:6].upper()}"
    conn.execute(
        """
        INSERT INTO violations (id, incident_key, plate_number, violation_type, location, confidence, timestamp)
        VALUES (?, ?, ?, ?, ?, ?, ?)
        """,
        (
            v_id,
            incident_key,
            item.plate_number.upper(),
            item.violation_type,
            item.location,
            round(item.confidence, 2),
            datetime.now().isoformat(timespec="seconds"),
        ),
    )
    conn.commit()
    conn.close()
    return {"status": "queued_for_verification", "violation_id": v_id}


@app.post("/api/violations/{violation_id}/verify")
def verify_violation(violation_id: str, approved: bool = True):
    conn = get_db()
    row = conn.execute("SELECT * FROM violations WHERE id = ?", (violation_id,)).fetchone()
    if not row:
        conn.close()
        raise HTTPException(status_code=404, detail="Violation not found.")

    if row["status"] != "Pending Verification":
        conn.close()
        return {"status": "already_processed", "record": dict(row)}

    if not approved:
        conn.execute(
            "UPDATE violations SET status = 'Dismissed', action_taken = 'Rejected by Operator' WHERE id = ?",
            (violation_id,),
        )
        conn.commit()
        updated = dict(conn.execute("SELECT * FROM violations WHERE id = ?", (violation_id,)).fetchone())
        conn.close()
        return {"status": "dismissed", "record": updated}

    plate = row["plate_number"]
    v_type = row["violation_type"]

    # Pillion without helmet -> Simulated notification ONLY (no warning counter, no challan)
    if v_type == "Pillion Without Helmet":
        action = "Simulated Notification Only (No Warning / No Challan)"
        warning_count = 0

    # Rider without helmet & Triple riding -> Separate Three-Warning Counters
    elif v_type in ("Rider Without Helmet", "Triple Riding"):
        counter = conn.execute(
            "SELECT count FROM warning_counters WHERE plate_number = ? AND violation_type = ?",
            (plate, v_type),
        ).fetchone()

        new_count = (counter["count"] if counter else 0) + 1
        conn.execute(
            """
            INSERT INTO warning_counters (plate_number, violation_type, count)
            VALUES (?, ?, ?)
            ON CONFLICT(plate_number, violation_type) DO UPDATE SET count = excluded.count
            """,
            (plate, v_type, new_count),
        )

        warning_count = new_count
        if new_count == 1:
            action = "Warning 1 Issued (Simulated)"
        elif new_count == 2:
            action = "Warning 2 Issued (Simulated)"
        elif new_count == 3:
            action = "Warning 3 Issued - Final Warning (Simulated)"
        else:
            action = "Challan Review Record Prepared"
    else:
        warning_count = 0
        action = "Confirmed - Challan Review Record Prepared"

    conn.execute(
        """
        UPDATE violations
        SET status = 'Confirmed', warning_count = ?, action_taken = ?
        WHERE id = ?
        """,
        (warning_count, action, violation_id),
    )
    conn.commit()
    updated = dict(conn.execute("SELECT * FROM violations WHERE id = ?", (violation_id,)).fetchone())
    conn.close()
    return {"status": "confirmed", "record": updated}


@app.get("/api/violations")
def list_violations():
    conn = get_db()
    rows = conn.execute("SELECT * FROM violations ORDER BY timestamp DESC LIMIT 100").fetchall()
    conn.close()
    return [dict(r) for r in rows]
