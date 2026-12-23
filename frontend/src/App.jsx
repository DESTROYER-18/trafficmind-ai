import React, { useState, useEffect } from "react";
import {
  LayoutDashboard,
  Video,
  Siren,
  ShieldAlert,
  AlertTriangle,
  CloudRain,
  Users,
  Bell,
  History,
  BarChart3,
  Upload,
  Car,
  Bike,
  Bus,
  Truck,
  Loader2,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Play,
  Square,
  RotateCcw,
  Search,
  Download,
  Menu,
  X,
  LogOut,
  Radio,
  Thermometer,
  Eye,
  Clock,
  MapPin,
  Activity,
  Navigation,
  Sliders,
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";

const isLocalHost =
  typeof window !== "undefined" &&
  (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1");

const API_URL = (
  import.meta.env.VITE_API_URL || (isLocalHost ? "http://localhost:8000" : "")
).replace(/\/+$/, "");

const VIOLATION_TYPES = [
  "Rider Without Helmet",
  "Pillion Without Helmet",
  "Triple Riding",
  "Overspeeding",
  "Wrong-Direction Driving",
  "Wrong-Lane Driving",
  "Red-Light Jumping",
  "Stop-Line Violation",
  "No Seat Belt",
  "Mobile Phone Usage",
  "Illegal Parking",
  "No-Entry Violation",
];

const INITIAL_VIOLATIONS = [
  {
    id: "VIO-1001",
    plate_number: "AP39TM4821",
    violation_type: "Rider Without Helmet",
    location: "Junction A - Main Chowk",
    confidence: 0.94,
    timestamp: "2026-12-23 08:15:10",
    status: "Pending Verification",
    warning_count: 0,
    action_taken: "Awaiting Human Review",
  },
  {
    id: "VIO-1002",
    plate_number: "TS09EK1124",
    violation_type: "Triple Riding",
    location: "NH-16 Flyover Entry",
    confidence: 0.91,
    timestamp: "2026-12-23 08:22:45",
    status: "Pending Verification",
    warning_count: 0,
    action_taken: "Awaiting Human Review",
  },
  {
    id: "VIO-1003",
    plate_number: "AP31BZ9042",
    violation_type: "Pillion Without Helmet",
    location: "Beach Road Signal",
    confidence: 0.89,
    timestamp: "2026-12-23 08:31:12",
    status: "Pending Verification",
    warning_count: 0,
    action_taken: "Awaiting Human Review",
  },
  {
    id: "VIO-1004",
    plate_number: "MH12AB7731",
    violation_type: "Red-Light Jumping",
    location: "City Centre Crossing",
    confidence: 0.96,
    timestamp: "2026-12-23 08:40:05",
    status: "Pending Verification",
    warning_count: 0,
    action_taken: "Awaiting Human Review",
  },
  {
    id: "VIO-1005",
    plate_number: "DL04CD9912",
    violation_type: "Wrong-Direction Driving",
    location: "School Zone Link Rd",
    confidence: 0.87,
    timestamp: "2026-12-23 08:47:30",
    status: "Pending Verification",
    warning_count: 0,
    action_taken: "Awaiting Human Review",
  },
  {
    id: "VIO-1006",
    plate_number: "KA01MJ5540",
    violation_type: "Overspeeding",
    location: "Outer Ring Expressway",
    confidence: 0.95,
    timestamp: "2026-12-23 08:52:19",
    status: "Pending Verification",
    warning_count: 0,
    action_taken: "Awaiting Human Review",
  },
  {
    id: "VIO-1007",
    plate_number: "AP39TM4821",
    violation_type: "Rider Without Helmet",
    location: "Siripuram Circle",
    confidence: 0.93,
    timestamp: "2026-12-23 09:04:11",
    status: "Pending Verification",
    warning_count: 0,
    action_taken: "Awaiting Human Review",
  },
  {
    id: "VIO-1008",
    plate_number: "TN07GH3310",
    violation_type: "No Seat Belt",
    location: "Tech Park Gate 2",
    confidence: 0.88,
    timestamp: "2026-12-23 09:12:40",
    status: "Pending Verification",
    warning_count: 0,
    action_taken: "Awaiting Human Review",
  },
  {
    id: "VIO-1009",
    plate_number: "AP39KL2098",
    violation_type: "Mobile Phone Usage",
    location: "RTC Complex Signal",
    confidence: 0.85,
    timestamp: "2026-12-23 09:18:02",
    status: "Pending Verification",
    warning_count: 0,
    action_taken: "Awaiting Human Review",
  },
  {
    id: "VIO-1010",
    plate_number: "TS07UV6612",
    violation_type: "Illegal Parking",
    location: "Hospital Main Gate",
    confidence: 0.92,
    timestamp: "2026-12-23 09:24:55",
    status: "Pending Verification",
    warning_count: 0,
    action_taken: "Awaiting Human Review",
  },
];

const HOURLY_TRAFFIC = [
  { time: "06:00", vehicles: 420, density: 28, violations: 4 },
  { time: "08:00", vehicles: 1380, density: 76, violations: 19 },
  { time: "10:00", vehicles: 1620, density: 88, violations: 24 },
  { time: "12:00", vehicles: 1140, density: 62, violations: 15 },
  { time: "14:00", vehicles: 980, density: 54, violations: 11 },
  { time: "16:00", vehicles: 1290, density: 71, violations: 17 },
  { time: "18:00", vehicles: 1840, density: 94, violations: 31 },
  { time: "20:00", vehicles: 1210, density: 66, violations: 18 },
];

const WEEKLY_DATA = [
  { day: "Mon", volume: 18400, violations: 142, efficiency: 86, accidents: 2 },
  { day: "Tue", volume: 19200, violations: 128, efficiency: 89, accidents: 1 },
  { day: "Wed", volume: 17950, violations: 135, efficiency: 91, accidents: 1 },
  { day: "Thu", volume: 20100, violations: 161, efficiency: 87, accidents: 3 },
  { day: "Fri", volume: 22400, violations: 189, efficiency: 84, accidents: 2 },
  { day: "Sat", volume: 16800, violations: 112, efficiency: 93, accidents: 1 },
  { day: "Sun", volume: 13500, violations: 84, efficiency: 95, accidents: 0 },
];

const WEATHER_PROFILES = {
  Normal: {
    visibility: 96,
    aiConfidence: 95,
    uncertain: false,
    waterlogging: "None",
    radarStatus: "Standby",
    note: "Clear daylight conditions. Optical cameras operating at optimal accuracy.",
  },
  Night: {
    visibility: 74,
    aiConfidence: 84,
    uncertain: false,
    waterlogging: "None",
    radarStatus: "Active Assist",
    note: "Low-light illumination. IR-assisted street lighting active; minor headlight glare possible.",
  },
  Fog: {
    visibility: 32,
    aiConfidence: 54,
    uncertain: true,
    waterlogging: "None",
    radarStatus: "Primary (Simulated)",
    note: "Ordinary optical cameras cannot see through dense fog. Detections marked UNCERTAIN and routed for human verification.",
  },
  Rain: {
    visibility: 61,
    aiConfidence: 76,
    uncertain: false,
    waterlogging: "Minor Puddles",
    radarStatus: "Active Assist",
    note: "Moderate rainfall. Wet road reflections slightly reduce license plate clarity.",
  },
  "Heavy Rain": {
    visibility: 26,
    aiConfidence: 48,
    uncertain: true,
    waterlogging: "High Risk (Subway Underpass)",
    radarStatus: "Primary (Simulated)",
    note: "Ordinary cameras cannot reliably detect through heavy rain sheets. All automated alerts flagged UNCERTAIN for operator review.",
  },
  Waterlogging: {
    visibility: 42,
    aiConfidence: 62,
    uncertain: true,
    waterlogging: "Critical - 1.4 ft at Underpass B",
    radarStatus: "Active Assist",
    note: "Standing water detected on Junction B approach. Rerouting advisory triggered; detections require manual verification.",
  },
};

const WEATHER_PERF_CHART = [
  { mode: "Normal", optical: 95, radarFusion: 97 },
  { mode: "Night", optical: 84, radarFusion: 92 },
  { mode: "Rain", optical: 76, radarFusion: 89 },
  { mode: "Fog", optical: 54, radarFusion: 86 },
  { mode: "Heavy Rain", optical: 48, radarFusion: 84 },
];

const NAV_ITEMS = [
  { id: "dashboard", label: "Main Dashboard", icon: LayoutDashboard },
  { id: "camera", label: "AI Camera Hub", icon: Video },
  { id: "signals", label: "Smart Signals", icon: Sliders },
  { id: "emergency", label: "Emergency Priority", icon: Siren },
  { id: "violations", label: "Violation Detection", icon: ShieldAlert },
  { id: "accidents", label: "Accident Detection", icon: AlertTriangle },
  { id: "weather", label: "All-Weather Monitor", icon: CloudRain },
  { id: "pedestrian", label: "Child & Pedestrian", icon: Users },
  { id: "notifications", label: "Notification Centre", icon: Bell },
  { id: "history", label: "Violation History", icon: History },
  { id: "reports", label: "Reports & Analytics", icon: BarChart3 },
];

export default function App() {
  const [loggedIn, setLoggedIn] = useState(false);
  const [operatorId, setOperatorId] = useState("CTRL-IND-04");
  const [password, setPassword] = useState("••••••••");
  const [activeTab, setActiveTab] = useState("dashboard");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Backend health
  const [backendOnline, setBackendOnline] = useState(false);

  // AI Camera Hub states
  const [selectedFile, setSelectedFile] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [videoError, setVideoError] = useState("");
  const [videoResult, setVideoResult] = useState(null);
  const [webcamOn, setWebcamOn] = useState(false);
  const [webcamStats, setWebcamStats] = useState({
    total_vehicles: 0,
    counts_by_type: { car: 0, motorcycle: 0, bus: 0, truck: 0, bicycle: 0 },
  });

  // Smart Signals state
  const [adaptiveMode, setAdaptiveMode] = useState(true);
  const [activeLane, setActiveLane] = useState("North-South");
  const [signalPhase, setSignalPhase] = useState("GREEN");
  const [countdown, setCountdown] = useState(28);
  const [laneDensity, setLaneDensity] = useState({
    "North-South": 78,
    "East-West": 44,
  });

  // Emergency Priority state
  const [ambulanceActive, setAmbulanceActive] = useState(false);
  const [vipConvoyActive, setVipConvoyActive] = useState(false);
  const [corridorStep, setCorridorStep] = useState(0);

  // Violations + Three-Warning System state
  const [violations, setViolations] = useState(INITIAL_VIOLATIONS);
  const [warningCounters, setWarningCounters] = useState({});
  const [selectedViolationFilter, setSelectedViolationFilter] = useState("All");
  const [historySearch, setHistorySearch] = useState("");

  // Accident state
  const [accidents, setAccidents] = useState([
    {
      id: "ACC-204",
      location: "NH-16 Madhurawada Junction",
      time: "2026-12-23 08:42:18",
      severity: "High",
      vehicles: "1 Car, 1 Two-Wheeler",
      confidence: 0.91,
      dispatched: false,
    },
  ]);

  // All-Weather state
  const [weatherMode, setWeatherMode] = useState("Normal");
  const [sensorFusion, setSensorFusion] = useState(true);

  // Child & Pedestrian Safety state
  const [schoolZoneMode, setSchoolZoneMode] = useState(true);
  const [pedestrianPhaseActive, setPedestrianPhaseActive] = useState(false);
  const [pedestrianCount, setPedestrianCount] = useState(6);

  // Notifications state
  const [notifications, setNotifications] = useState([
    {
      id: "NTF-1",
      type: "Ambulance Priority",
      target: "Corridor A (Junction 1 → Hospital)",
      message: "Simulated green wave cleared conflicting lanes for AMB-108.",
      time: "08:50:12",
      severity: "critical",
    },
    {
      id: "NTF-2",
      type: "Pillion Helmet Message",
      target: "AP31BZ9042 (Simulated Mobile Alert)",
      message: "Safety reminder sent for pillion helmet. No warning counter added; no challan generated.",
      time: "08:33:04",
      severity: "info",
    },
    {
      id: "NTF-3",
      type: "Overspeeding Alert",
      target: "KA01MJ5540 (Simulated Mobile Alert)",
      message: "Detected 94 km/h in 60 km/h zone at Outer Ring Expressway.",
      time: "08:52:25",
      severity: "warning",
    },
  ]);

  // Check backend health on mount
  useEffect(() => {
    if (!API_URL) {
      setBackendOnline(false);
      return;
    }
    const checkHealth = async () => {
      try {
        const res = await fetch(`${API_URL}/api/health`);
        if (res.ok) {
          setBackendOnline(true);
          const vRes = await fetch(`${API_URL}/api/violations`);
          if (vRes.ok) {
            const vData = await vRes.json();
            if (Array.isArray(vData) && vData.length > 0) {
              setViolations(vData);
            }
          }
        }
      } catch {
        setBackendOnline(false);
      }
    };
    checkHealth();
  }, []);

  // Poll webcam stats when webcam stream is active
  useEffect(() => {
    if (!webcamOn || !API_URL) return;
    const interval = setInterval(async () => {
      try {
        const res = await fetch(`${API_URL}/api/webcam-stats`);
        if (res.ok) {
          const data = await res.json();
          setWebcamStats(data);
        }
      } catch {
        // ignore poll error
      }
    }, 1500);
    return () => clearInterval(interval);
  }, [webcamOn]);

  // Smart signal timer simulation
  useEffect(() => {
    if (ambulanceActive || pedestrianPhaseActive) return;
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev > 1) return prev - 1;
        if (signalPhase === "GREEN") {
          setSignalPhase("YELLOW");
          return 4;
        }
        setSignalPhase("GREEN");
        const nextLane = activeLane === "North-South" ? "East-West" : "North-South";
        setActiveLane(nextLane);
        const density = laneDensity[nextLane];
        return adaptiveMode ? Math.max(15, Math.round((density / 100) * 45)) : 30;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [signalPhase, activeLane, adaptiveMode, laneDensity, ambulanceActive, pedestrianPhaseActive]);

  // Upload & analyze video with real FastAPI YOLO backend
  const handleVideoUpload = async () => {
    if (!selectedFile) return;
    if (!API_URL) {
      setVideoError(
        "No AI backend URL configured for this deployment. Set the VITE_API_URL environment variable to a hosted FastAPI + YOLO backend URL, then redeploy."
      );
      return;
    }
    setAnalyzing(true);
    setVideoError("");
    setVideoResult(null);

    const formData = new FormData();
    formData.append("file", selectedFile);

    try {
      const response = await fetch(`${API_URL}/api/analyze-video`, {
        method: "POST",
        body: formData,
      });
      if (!response.ok) {
        const err = await response.json().catch(() => ({}));
        throw new Error(err.detail || "Video analysis failed on backend.");
      }
      const data = await response.json();
      setVideoResult(data);
      setBackendOnline(true);
    } catch (err) {
      setVideoError(
        err.message === "Failed to fetch"
          ? `Cannot reach Python backend at ${API_URL}. Verify the backend server is running and CORS allows this origin.`
          : err.message
      );
    } finally {
      setAnalyzing(false);
    }
  };

  // Human Verification + Three-Warning System Logic
  const handleVerifyViolation = async (violationId, approved) => {
    // Try backend first if online
    if (backendOnline) {
      try {
        const res = await fetch(
          `${API_URL}/api/violations/${violationId}/verify?approved=${approved}`,
          { method: "POST" }
        );
        if (res.ok) {
          const data = await res.json();
          if (data.record) {
            setViolations((prev) =>
              prev.map((v) => (v.id === violationId ? data.record : v))
            );
            pushNotification(data.record, approved);
            return;
          }
        }
      } catch {
        // Fallback to local state logic below
      }
    }

    // Local state execution matching exact Three-Warning & Pillion rules
    setViolations((prev) =>
      prev.map((v) => {
        if (v.id !== violationId || v.status !== "Pending Verification") return v;
        if (!approved) {
          return {
            ...v,
            status: "Dismissed",
            action_taken: "Rejected by Operator",
          };
        }

        let newWarningCount = v.warning_count;
        let actionTaken = "Confirmed - Challan Review Record Prepared";

        if (v.violation_type === "Pillion Without Helmet") {
          newWarningCount = 0;
          actionTaken = "Simulated Notification Only (No Warning / No Challan)";
        } else if (
          v.violation_type === "Rider Without Helmet" ||
          v.violation_type === "Triple Riding"
        ) {
          const key = `${v.plate_number}::${v.violation_type}`;
          const nextCount = (warningCounters[key] || 0) + 1;
          setWarningCounters((wc) => ({ ...wc, [key]: nextCount }));
          newWarningCount = nextCount;
          if (nextCount === 1) actionTaken = "Warning 1 Issued (Simulated)";
          else if (nextCount === 2) actionTaken = "Warning 2 Issued (Simulated)";
          else if (nextCount === 3) actionTaken = "Warning 3 Issued - Final Warning (Simulated)";
          else actionTaken = "Challan Review Record Prepared";
        }

        const updated = {
          ...v,
          status: "Confirmed",
          warning_count: newWarningCount,
          action_taken: actionTaken,
        };
        pushNotification(updated, true);
        return updated;
      })
    );
  };

  const pushNotification = (record, approved) => {
    if (!approved) return;
    const now = new Date().toTimeString().slice(0, 8);
    setNotifications((prev) => [
      {
        id: `NTF-${Date.now()}`,
        type: record.violation_type,
        target: `${record.plate_number} (Simulated Mobile Alert)`,
        message: `${record.action_taken} at ${record.location}.`,
        time: now,
        severity: record.violation_type === "Pillion Without Helmet" ? "info" : "warning",
      },
      ...prev,
    ]);
  };

  const addSimulatedViolation = (vType) => {
    const plates = ["AP39TM4821", "TS09EK1124", "AP31BZ9042", "MH12AB7731", "KA01MJ5540"];
    const plate = plates[Math.floor(Math.random() * plates.length)];
    const newItem = {
      id: `VIO-${Math.floor(1100 + Math.random() * 8900)}`,
      plate_number: plate,
      violation_type: vType,
      location: "Junction A - Main Chowk",
      confidence: Number((0.84 + Math.random() * 0.13).toFixed(2)),
      timestamp: new Date().toISOString().replace("T", " ").slice(0, 19),
      status: "Pending Verification",
      warning_count: 0,
      action_taken: "Awaiting Human Review",
    };
    setViolations((prev) => [newItem, ...prev]);
  };

  const triggerEmergencyAmbulance = () => {
    const next = !ambulanceActive;
    setAmbulanceActive(next);
    if (next) {
      setCorridorStep(1);
      setTimeout(() => setCorridorStep(2), 1200);
      setNotifications((prev) => [
        {
          id: `NTF-${Date.now()}`,
          type: "Ambulance Priority",
          target: "Corridor A (Simulated)",
          message: "Conflicting traffic halted safely. Green corridor opened for AMB-108.",
          time: new Date().toTimeString().slice(0, 8),
          severity: "critical",
        },
        ...prev,
      ]);
    } else {
      setCorridorStep(0);
    }
  };

  const dispatchEmergency = (accId) => {
    setAccidents((prev) =>
      prev.map((a) => (a.id === accId ? { ...a, dispatched: true } : a))
    );
    setNotifications((prev) => [
      {
        id: `NTF-${Date.now()}`,
        type: "Accident Alert (Simulated)",
        target: "Traffic Police & 108 Ambulance Desk",
        message: `Simulated dispatch sent for incident ${accId}. No real emergency calls placed.`,
        time: new Date().toTimeString().slice(0, 8),
        severity: "critical",
      },
      ...prev,
    ]);
  };

  const weatherInfo = WEATHER_PROFILES[weatherMode];
  const pendingCount = violations.filter((v) => v.status === "Pending Verification").length;

  // ==========================================
  // DEMO LOGIN SCREEN (NO LOGOS / WATERMARKS)
  // ==========================================
  if (!loggedIn) {
    return (
      <div className="min-h-screen bg-[#050a14] flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-[#0b1325]/90 border border-cyan-500/25 rounded-2xl p-8 backdrop-blur-xl shadow-2xl space-y-6">
          <div className="space-y-1 border-b border-slate-800 pb-5">
            <p className="text-xs font-semibold tracking-[0.22em] text-cyan-400 uppercase">
              Smart City Traffic Control Centre
            </p>
            <h1 className="text-3xl font-bold tracking-tight text-white">
              TRAFFICMIND AI
            </h1>
            <p className="text-sm text-slate-400">
              Smarter Signals. Safer Roads. Faster Response.
            </p>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              setLoggedIn(true);
            }}
            className="space-y-4"
          >
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">
                Control Operator ID
              </label>
              <input
                type="text"
                value={operatorId}
                onChange={(e) => setOperatorId(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-900/90 border border-slate-700 text-white text-sm focus:outline-none focus:border-cyan-400"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">
                Access Key (Demo)
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-900/90 border border-slate-700 text-white text-sm focus:outline-none focus:border-cyan-400"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold text-sm transition cursor-pointer"
            >
              Enter Traffic Control Dashboard
            </button>
          </form>

          <p className="text-[11px] text-slate-500 text-center">
            Hackathon Demo Build — Emergency alerts, mobile notifications, and VIP convoys are simulated.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#050a14] text-slate-100 flex">
      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 bg-[#080f1e]/95 border-r border-slate-800/80 backdrop-blur-xl transform transition-transform lg:translate-x-0 lg:static ${
          mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="h-full flex flex-col">
          <div className="p-5 border-b border-slate-800/80 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold tracking-wide text-white">
                TRAFFICMIND AI
              </h2>
              <p className="text-[11px] text-cyan-400">
                Smarter Signals. Safer Roads.
              </p>
            </div>
            <button
              onClick={() => setMobileMenuOpen(false)}
              className="lg:hidden text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <nav className="flex-1 overflow-y-auto p-3 space-y-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveTab(item.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition cursor-pointer ${
                    active
                      ? "bg-cyan-500/15 text-cyan-300 border border-cyan-500/30"
                      : "text-slate-400 hover:text-slate-100 hover:bg-slate-800/50 border border-transparent"
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Icon className="w-4 h-4 shrink-0" />
                    {item.label}
                  </span>
                  {item.id === "violations" && pendingCount > 0 && (
                    <span className="px-2 py-0.5 text-[10px] rounded-full bg-amber-500/20 text-amber-300">
                      {pendingCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          <div className="p-4 border-t border-slate-800/80 space-y-2">
            <div className="flex items-center justify-between text-xs px-2">
              <span className="text-slate-400">AI Backend</span>
              <span
                className={`flex items-center gap-1.5 font-medium ${
                  backendOnline ? "text-emerald-400" : "text-amber-400"
                }`}
              >
                <span
                  className={`w-2 h-2 rounded-full ${
                    backendOnline ? "bg-emerald-400" : "bg-amber-400"
                  }`}
                />
                {backendOnline ? "Connected" : "Local Standby"}
              </span>
            </div>
            <button
              onClick={() => setLoggedIn(false)}
              className="w-full flex items-center justify-center gap-2 py-2 rounded-xl bg-slate-800/70 hover:bg-slate-800 text-xs text-slate-300 transition cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign Out ({operatorId})
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header */}
        <header className="sticky top-0 z-30 bg-[#070d1b]/90 backdrop-blur-md border-b border-slate-800/80 px-4 sm:px-6 py-3.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-lg bg-slate-800 text-slate-300"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-base sm:text-lg font-bold text-white">
                {NAV_ITEMS.find((n) => n.id === activeTab)?.label}
              </h1>
              <p className="text-xs text-slate-400 hidden sm:block">
                Smarter Signals. Safer Roads. Faster Response.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span
              className={`px-3 py-1 rounded-full text-xs font-medium border ${
                weatherInfo.uncertain
                  ? "bg-amber-500/15 border-amber-500/30 text-amber-300"
                  : "bg-cyan-500/10 border-cyan-500/25 text-cyan-300"
              }`}
            >
              Weather: {weatherMode} ({weatherInfo.visibility}% Vis)
            </span>
            {ambulanceActive && (
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-red-500/20 border border-red-500/40 text-red-300 animate-pulse">
                GREEN CORRIDOR ACTIVE
              </span>
            )}
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 space-y-6 overflow-y-auto">
          {/* ==================== 1. MAIN DASHBOARD ==================== */}
          {activeTab === "dashboard" && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  {
                    label: "Total Vehicles Detected",
                    value: videoResult ? 12480 + videoResult.total_vehicles : 12480,
                    sub: "+8.4% vs yesterday",
                    color: "text-cyan-400",
                  },
                  {
                    label: "Current Traffic Density",
                    value: `${Math.round((laneDensity["North-South"] + laneDensity["East-West"]) / 2)}%`,
                    sub: "Moderate-High (Peak)",
                    color: "text-blue-400",
                  },
                  {
                    label: "Active Traffic Signals",
                    value: "24 / 24",
                    sub: adaptiveMode ? "Adaptive AI Mode" : "Fixed Timer Mode",
                    color: "text-emerald-400",
                  },
                  {
                    label: "Ambulances Detected",
                    value: ambulanceActive ? "1 Active" : "3 Today",
                    sub: ambulanceActive ? "Priority Corridor ON" : "Avg clearance: 42s",
                    color: "text-red-400",
                  },
                  {
                    label: "Suspected Violations",
                    value: violations.length,
                    sub: `${pendingCount} awaiting verification`,
                    color: "text-amber-400",
                  },
                  {
                    label: "Accidents Detected",
                    value: accidents.length,
                    sub: "Simulated monitoring",
                    color: "text-rose-400",
                  },
                  {
                    label: "Weather & Visibility",
                    value: weatherMode,
                    sub: `${weatherInfo.visibility}% optical visibility`,
                    color: "text-sky-400",
                  },
                  {
                    label: "Pedestrian Safety",
                    value: schoolZoneMode ? "School Zone ON" : "Standard",
                    sub: `${pedestrianCount} near crossings`,
                    color: "text-teal-400",
                  },
                ].map((kpi) => (
                  <div
                    key={kpi.label}
                    className="p-4 rounded-2xl bg-[#0b1325]/80 border border-slate-800/90 backdrop-blur-md"
                  >
                    <p className="text-xs text-slate-400">{kpi.label}</p>
                    <p className={`text-2xl font-bold mt-1 ${kpi.color}`}>{kpi.value}</p>
                    <p className="text-[11px] text-slate-500 mt-1">{kpi.sub}</p>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Traffic Volume Graph */}
                <div className="lg:col-span-2 p-5 rounded-2xl bg-[#0b1325]/80 border border-slate-800/90">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="text-sm font-semibold text-white">
                        Live Traffic Flow & Density
                      </h3>
                      <p className="text-xs text-slate-400">
                        Hourly vehicle volume across monitored city corridors
                      </p>
                    </div>
                  </div>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={HOURLY_TRAFFIC}>
                        <defs>
                          <linearGradient id="cyanFill" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.35} />
                            <stop offset="95%" stopColor="#06b6d4" stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                        <XAxis dataKey="time" stroke="#64748b" fontSize={12} />
                        <YAxis stroke="#64748b" fontSize={12} />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: "#0f172a",
                            border: "1px solid #1e293b",
                            borderRadius: "12px",
                          }}
                        />
                        <Area
                          type="monotone"
                          dataKey="vehicles"
                          stroke="#22d3ee"
                          strokeWidth={2}
                          fill="url(#cyanFill)"
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Live City Junction Map Visualization */}
                <div className="p-5 rounded-2xl bg-[#0b1325]/80 border border-slate-800/90 flex flex-col justify-between">
                  <div>
                    <h3 className="text-sm font-semibold text-white">
                      Live Traffic Monitoring Map (Simulated Grid)
                    </h3>
                    <p className="text-xs text-slate-400 mb-4">
                      Real-time corridor congestion & sensor nodes
                    </p>
                  </div>
                  <div className="relative h-56 rounded-xl bg-[#060d1c] border border-cyan-500/20 overflow-hidden p-4">
                    {/* Stylized Corridor Grid */}
                    <div className="absolute inset-x-0 top-1/2 h-1 bg-cyan-500/30" />
                    <div className="absolute inset-y-0 left-1/3 w-1 bg-blue-500/30" />
                    <div className="absolute inset-y-0 left-2/3 w-1 bg-amber-500/30" />

                    {[
                      { name: "Junction A", top: "44%", left: "28%", status: "High", dot: "bg-red-500" },
                      { name: "NH-16 Flyover", top: "44%", left: "62%", status: "Moderate", dot: "bg-amber-400" },
                      { name: "Hospital Corridor", top: "18%", left: "62%", status: ambulanceActive ? "Priority" : "Clear", dot: ambulanceActive ? "bg-cyan-400 animate-ping" : "bg-emerald-400" },
                      { name: "School Zone", top: "74%", left: "28%", status: "Protected", dot: "bg-emerald-400" },
                    ].map((node) => (
                      <div
                        key={node.name}
                        style={{ top: node.top, left: node.left }}
                        className="absolute -translate-x-1/2 -translate-y-1/2 flex items-center gap-1.5 bg-slate-900/90 border border-slate-700 px-2 py-1 rounded-lg text-[10px]"
                      >
                        <span className={`w-2 h-2 rounded-full ${node.dot}`} />
                        <span className="text-slate-200 font-medium">{node.name}</span>
                      </div>
                    ))}
                  </div>
                  <div className="flex justify-between text-[11px] text-slate-400 mt-3">
                    <span>4 Active Corridors</span>
                    <span>24 Edge Cameras Online</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ==================== 2. AI CAMERA HUB (REAL AI) ==================== */}
          {activeTab === "camera" && (
            <div className="space-y-6">
              <div className="p-4 rounded-xl bg-cyan-500/10 border border-cyan-500/25 flex flex-wrap items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-2 text-cyan-200">
                  <Activity className="w-4 h-4 text-cyan-400" />
                  <span>
                    <strong>Real AI Engine:</strong> Connects to FastAPI + OpenCV + YOLO + ByteTrack at{" "}
                    <code className="px-1.5 py-0.5 rounded bg-slate-900 text-cyan-300">
                      {API_URL ? `${API_URL}/api/analyze-video` : "VITE_API_URL not set"}
                    </code>{" "}
                    for unique vehicle tracking without duplicate frame counts.
                  </span>
                </div>
                <span
                  className={`px-2.5 py-1 rounded-full font-semibold ${
                    backendOnline
                      ? "bg-emerald-500/20 text-emerald-300"
                      : "bg-amber-500/20 text-amber-300"
                  }`}
                >
                  {backendOnline
                    ? "Backend Online"
                    : API_URL
                      ? "Backend Offline"
                      : "Demo Mode (Set VITE_API_URL)"}
                </span>
              </div>

              {/* Upload Video Section */}
              <div className="p-6 rounded-2xl bg-[#0b1325]/85 border border-slate-800 space-y-5">
                <div>
                  <h2 className="text-base font-bold text-white">
                    Upload Traffic Video — Vehicle Type & Unique Count
                  </h2>
                  <p className="text-xs text-slate-400">
                    Counts unique Cars, Motorcycles, Buses, Trucks, and Bicycles using multi-object tracking.
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row gap-4">
                  <label className="flex-1 flex items-center justify-center gap-3 px-4 py-4 border-2 border-dashed border-cyan-500/35 rounded-xl cursor-pointer hover:bg-slate-800/50 transition">
                    <Upload className="w-5 h-5 text-cyan-400" />
                    <span className="text-sm text-slate-300 truncate">
                      {selectedFile ? selectedFile.name : "Select traffic video (.mp4, .avi, .mov)..."}
                    </span>
                    <input
                      type="file"
                      accept="video/mp4,video/x-msvideo,video/quicktime,video/x-matroska"
                      className="hidden"
                      onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                    />
                  </label>

                  <button
                    onClick={handleVideoUpload}
                    disabled={!selectedFile || analyzing}
                    className="px-6 py-4 rounded-xl bg-cyan-500 hover:bg-cyan-400 disabled:bg-slate-700 disabled:text-slate-400 text-slate-950 font-semibold text-sm flex items-center justify-center gap-2 transition cursor-pointer"
                  >
                    {analyzing ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Running YOLO + ByteTrack...
                      </>
                    ) : (
                      "Analyze Video"
                    )}
                  </button>
                </div>

                {videoError && (
                  <div className="flex items-start gap-2.5 p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{videoError}</span>
                  </div>
                )}

                {videoResult && (
                  <div className="space-y-5 pt-2">
                    <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30">
                      <div className="flex items-center gap-3">
                        <CheckCircle2 className="w-6 h-6 text-emerald-400" />
                        <div>
                          <p className="text-[11px] uppercase tracking-wider text-slate-400">
                            Total Unique Vehicles Detected
                          </p>
                          <p className="text-3xl font-bold text-white">
                            {videoResult.total_vehicles}
                          </p>
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-6 text-xs">
                        <div>
                          <p className="text-slate-400">Traffic Density</p>
                          <p className="font-semibold text-cyan-400 text-sm">
                            {videoResult.traffic_density}
                          </p>
                        </div>
                        <div>
                          <p className="text-slate-400">Frames Processed</p>
                          <p className="font-semibold text-white text-sm">
                            {videoResult.frames_processed}
                          </p>
                        </div>
                        <div>
                          <p className="text-slate-400">Duration</p>
                          <p className="font-semibold text-white text-sm">
                            {videoResult.duration_seconds}s
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                      {[
                        { label: "Cars", count: videoResult.counts_by_type.car, icon: Car, color: "text-cyan-400" },
                        { label: "Motorcycles", count: videoResult.counts_by_type.motorcycle, icon: Bike, color: "text-blue-400" },
                        { label: "Buses", count: videoResult.counts_by_type.bus, icon: Bus, color: "text-amber-400" },
                        { label: "Trucks", count: videoResult.counts_by_type.truck, icon: Truck, color: "text-purple-400" },
                        { label: "Bicycles", count: videoResult.counts_by_type.bicycle, icon: Bike, color: "text-emerald-400" },
                      ].map(({ label, count, icon: Icon, color }) => (
                        <div
                          key={label}
                          className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 flex flex-col items-center"
                        >
                          <Icon className={`w-5 h-5 mb-2 ${color}`} />
                          <span className="text-2xl font-bold text-white">{count}</span>
                          <span className="text-xs text-slate-400 mt-0.5">{label}</span>
                        </div>
                      ))}
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <p className="text-xs font-semibold text-slate-300">
                          Annotated Video Output (Bounding Boxes & Track IDs)
                        </p>
                        <a
                          href={videoResult.annotated_video_url}
                          download
                          className="inline-flex items-center gap-1.5 text-xs text-cyan-400 hover:underline"
                        >
                          <Download className="w-3.5 h-3.5" />
                          Download Annotated MP4
                        </a>
                      </div>
                      <video
                        controls
                        className="w-full max-h-[420px] rounded-xl border border-slate-700 bg-black"
                        src={videoResult.annotated_video_url}
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Live Webcam Feed */}
              <div className="p-6 rounded-2xl bg-[#0b1325]/85 border border-slate-800 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-base font-bold text-white">
                      Live Webcam AI Detection
                    </h2>
                    <p className="text-xs text-slate-400">
                      Streams live camera frames through FastAPI YOLO + ByteTrack.
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={async () => {
                        if (webcamOn) {
                          setWebcamOn(false);
                          if (API_URL) {
                            await fetch(`${API_URL}/api/webcam-stop`, { method: "POST" }).catch(() => {});
                          }
                        } else {
                          setWebcamOn(true);
                        }
                      }}
                      className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 cursor-pointer ${
                        webcamOn
                          ? "bg-red-500/20 text-red-300 border border-red-500/40"
                          : "bg-cyan-500 text-slate-950"
                      }`}
                    >
                      {webcamOn ? <Square className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                      {webcamOn ? "Stop Webcam" : "Start Live Webcam"}
                    </button>
                    <button
                      onClick={() => {
                        if (API_URL) {
                          fetch(`${API_URL}/api/webcam-reset`, { method: "POST" }).catch(() => {});
                        }
                      }}
                      className="px-3 py-2 rounded-xl text-xs bg-slate-800 text-slate-300 hover:bg-slate-700 flex items-center gap-1.5 cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      Reset Count
                    </button>
                  </div>
                </div>

                {webcamOn ? (
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                    <div className="lg:col-span-2">
                      {API_URL ? (
                        <img
                          src={`${API_URL}/api/webcam-stream`}
                          alt="Live AI Traffic Stream"
                          className="w-full rounded-xl border border-cyan-500/30 bg-black min-h-[260px] object-contain"
                        />
                      ) : (
                        <div className="w-full rounded-xl border border-amber-500/30 bg-slate-900/80 min-h-[260px] flex items-center justify-center p-6 text-center text-xs text-amber-200">
                          Live webcam streaming requires a locally running or separately hosted FastAPI + OpenCV backend. Set VITE_API_URL to connect one.
                        </div>
                      )}
                    </div>
                    <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 space-y-3">
                      <p className="text-xs text-slate-400">Live Unique Vehicles</p>
                      <p className="text-3xl font-bold text-cyan-400">
                        {webcamStats.total_vehicles}
                      </p>
                      <div className="space-y-2 text-xs pt-2 border-t border-slate-800">
                        {Object.entries(webcamStats.counts_by_type || {}).map(([k, v]) => (
                          <div key={k} className="flex justify-between capitalize">
                            <span className="text-slate-400">{k}</span>
                            <span className="font-semibold text-white">{v}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="p-8 rounded-xl border border-dashed border-slate-700 text-center text-xs text-slate-500">
                    Click "Start Live Webcam" while the Python backend is running to view real-time YOLO detections.
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ==================== 3. SMART TRAFFIC SIGNAL CONTROL ==================== */}
          {activeTab === "signals" && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Visual 4-Way Intersection */}
              <div className="lg:col-span-2 p-6 rounded-2xl bg-[#0b1325]/85 border border-slate-800 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-base font-bold text-white">
                      Junction A — Adaptive Signal Controller (Simulation)
                    </h2>
                    <p className="text-xs text-slate-400">
                      Green phase duration adjusts automatically based on real-time lane density.
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setAdaptiveMode(!adaptiveMode)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                        adaptiveMode
                          ? "bg-cyan-500/20 text-cyan-300 border border-cyan-500/35"
                          : "bg-slate-800 text-slate-300"
                      }`}
                    >
                      {adaptiveMode ? "Adaptive AI: ON" : "Fixed Timer Mode"}
                    </button>
                  </div>
                </div>

                <div className="relative h-80 rounded-2xl bg-[#060d1c] border border-slate-800 flex items-center justify-center overflow-hidden">
                  {/* Vertical Road */}
                  <div className="absolute inset-y-0 w-28 bg-slate-900 border-x border-dashed border-slate-700" />
                  {/* Horizontal Road */}
                  <div className="absolute inset-x-0 h-28 bg-slate-900 border-y border-dashed border-slate-700" />

                  {/* North-South Signal */}
                  <div className="absolute top-4 left-1/2 -translate-x-1/2 flex items-center gap-2 bg-slate-950/95 px-3 py-2 rounded-xl border border-slate-700">
                    <span className="text-[11px] font-semibold text-slate-300">N-S</span>
                    <span
                      className={`w-3.5 h-3.5 rounded-full ${
                        ambulanceActive || (activeLane === "North-South" && !pedestrianPhaseActive)
                          ? "bg-slate-700"
                          : "bg-red-500 shadow-[0_0_10px_#ef4444]"
                      }`}
                    />
                    <span
                      className={`w-3.5 h-3.5 rounded-full ${
                        !ambulanceActive && activeLane === "North-South" && signalPhase === "YELLOW"
                          ? "bg-amber-400 shadow-[0_0_10px_#fbbf24]"
                          : "bg-slate-700"
                      }`}
                    />
                    <span
                      className={`w-3.5 h-3.5 rounded-full ${
                        ambulanceActive || (activeLane === "North-South" && signalPhase === "GREEN" && !pedestrianPhaseActive)
                          ? "bg-emerald-400 shadow-[0_0_10px_#34d399]"
                          : "bg-slate-700"
                      }`}
                    />
                  </div>

                  {/* East-West Signal */}
                  <div className="absolute right-4 top-1/2 -translate-y-1/2 flex flex-col items-center gap-1.5 bg-slate-950/95 px-2.5 py-3 rounded-xl border border-slate-700">
                    <span className="text-[10px] font-semibold text-slate-300">E-W</span>
                    <span
                      className={`w-3.5 h-3.5 rounded-full ${
                        ambulanceActive || pedestrianPhaseActive || activeLane === "North-South"
                          ? "bg-red-500 shadow-[0_0_10px_#ef4444]"
                          : "bg-slate-700"
                      }`}
                    />
                    <span
                      className={`w-3.5 h-3.5 rounded-full ${
                        !ambulanceActive && activeLane === "East-West" && signalPhase === "YELLOW"
                          ? "bg-amber-400 shadow-[0_0_10px_#fbbf24]"
                          : "bg-slate-700"
                      }`}
                    />
                    <span
                      className={`w-3.5 h-3.5 rounded-full ${
                        !ambulanceActive && !pedestrianPhaseActive && activeLane === "East-West" && signalPhase === "GREEN"
                          ? "bg-emerald-400 shadow-[0_0_10px_#34d399]"
                          : "bg-slate-700"
                      }`}
                    />
                  </div>

                  {/* Center Timer */}
                  <div className="z-10 w-24 h-24 rounded-full bg-[#0b1325] border-2 border-cyan-500/40 flex flex-col items-center justify-center shadow-lg">
                    <span className="text-[10px] text-slate-400 uppercase">
                      {ambulanceActive ? "PRIORITY" : pedestrianPhaseActive ? "WALK" : activeLane}
                    </span>
                    <span className="text-2xl font-bold text-cyan-400">
                      {ambulanceActive ? "HOLD" : `${countdown}s`}
                    </span>
                  </div>
                </div>
              </div>

              {/* Manual Override & Density Sliders */}
              <div className="p-6 rounded-2xl bg-[#0b1325]/85 border border-slate-800 space-y-5">
                <h3 className="text-sm font-bold text-white">
                  Admin Manual Override & Density
                </h3>

                <div className="space-y-4">
                  {["North-South", "East-West"].map((lane) => (
                    <div key={lane} className="space-y-1.5">
                      <div className="flex justify-between text-xs">
                        <span className="text-slate-300">{lane} Density</span>
                        <span className="text-cyan-400 font-semibold">{laneDensity[lane]}%</span>
                      </div>
                      <input
                        type="range"
                        min="10"
                        max="100"
                        value={laneDensity[lane]}
                        onChange={(e) =>
                          setLaneDensity((prev) => ({
                            ...prev,
                            [lane]: Number(e.target.value),
                          }))
                        }
                        className="w-full accent-cyan-400"
                      />
                    </div>
                  ))}
                </div>

                <div className="pt-3 border-t border-slate-800 space-y-2">
                  <p className="text-xs text-slate-400">Authorised Demo Override</p>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => {
                        setActiveLane("North-South");
                        setSignalPhase("GREEN");
                        setCountdown(35);
                      }}
                      className="py-2 rounded-xl bg-slate-800 hover:bg-cyan-500/20 hover:text-cyan-300 text-xs font-medium cursor-pointer"
                    >
                      Force N-S Green
                    </button>
                    <button
                      onClick={() => {
                        setActiveLane("East-West");
                        setSignalPhase("GREEN");
                        setCountdown(35);
                      }}
                      className="py-2 rounded-xl bg-slate-800 hover:bg-cyan-500/20 hover:text-cyan-300 text-xs font-medium cursor-pointer"
                    >
                      Force E-W Green
                    </button>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 text-xs space-y-1">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Est. Waiting Time</span>
                    <span className="text-emerald-400 font-semibold">
                      {adaptiveMode ? "24 sec (-31%)" : "35 sec"}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Synced Intersections</span>
                    <span className="text-white font-semibold">Junction A, B, C</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ==================== 4. EMERGENCY VEHICLE PRIORITY ==================== */}
          {activeTab === "emergency" && (
            <div className="space-y-6">
              <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/25 text-xs text-amber-200">
                <strong>Hackathon Simulation Notice:</strong> All emergency green-corridor signal overrides and VIP convoy routes below are simulated and do not control physical traffic hardware.
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="p-6 rounded-2xl bg-[#0b1325]/85 border border-slate-800 space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-base font-bold text-white flex items-center gap-2">
                      <Siren className="w-5 h-5 text-red-400" />
                      Ambulance Green Corridor
                    </h2>
                    <span
                      className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                        ambulanceActive
                          ? "bg-red-500/20 text-red-300"
                          : "bg-slate-800 text-slate-400"
                      }`}
                    >
                      {ambulanceActive ? "PRIORITY ACTIVE" : "Standby"}
                    </span>
                  </div>

                  <p className="text-xs text-slate-400">
                    Detects approaching ambulance (AMB-108), safely stops all conflicting cross-traffic first, then opens a continuous green wave to City General Hospital.
                  </p>

                  <div className="space-y-2 text-xs p-4 rounded-xl bg-slate-900/80 border border-slate-800">
                    <div className="flex justify-between">
                      <span className="text-slate-400">Step 1: Halt Conflicting Lanes</span>
                      <span className={corridorStep >= 1 ? "text-emerald-400 font-semibold" : "text-slate-500"}>
                        {corridorStep >= 1 ? "Completed (All Cross-Red)" : "Waiting"}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Step 2: Open Ambulance Route</span>
                      <span className={corridorStep >= 2 ? "text-cyan-400 font-semibold" : "text-slate-500"}>
                        {corridorStep >= 2 ? "Green Wave Active (J1 → J3)" : "Waiting"}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Ambulance Location</span>
                      <span className="text-white">
                        {ambulanceActive ? "400m before Junction A" : "No active emergency"}
                      </span>
                    </div>
                  </div>

                  <button
                    onClick={triggerEmergencyAmbulance}
                    className={`w-full py-3 rounded-xl font-semibold text-sm transition cursor-pointer ${
                      ambulanceActive
                        ? "bg-slate-800 hover:bg-slate-700 text-white"
                        : "bg-red-500 hover:bg-red-400 text-white"
                    }`}
                  >
                    {ambulanceActive ? "End Ambulance Priority" : "Simulate Approaching Ambulance"}
                  </button>
                </div>

                <div className="p-6 rounded-2xl bg-[#0b1325]/85 border border-slate-800 space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-base font-bold text-white flex items-center gap-2">
                      <Navigation className="w-5 h-5 text-cyan-400" />
                      Authorised VIP / VVIP Convoy
                    </h2>
                    <span
                      className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                        vipConvoyActive
                          ? "bg-cyan-500/20 text-cyan-300"
                          : "bg-slate-800 text-slate-400"
                      }`}
                    >
                      {vipConvoyActive ? "CONVOY ACTIVE" : "Standby"}
                    </span>
                  </div>

                  <p className="text-xs text-slate-400">
                    Pre-scheduled, time-bounded corridor clearance with minimal disruption to adjacent arterial roads.
                  </p>

                  <div className="space-y-2 text-xs p-4 rounded-xl bg-slate-900/80 border border-slate-800">
                    <div className="flex justify-between">
                      <span className="text-slate-400">Route</span>
                      <span className="text-white">Airport → Secretariat Corridor</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Authorisation Code</span>
                      <span className="text-cyan-400">DEMO-VIP-2026</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Buffer Clearance</span>
                      <span className="text-emerald-400">90 seconds ahead</span>
                    </div>
                  </div>

                  <button
                    onClick={() => setVipConvoyActive(!vipConvoyActive)}
                    className="w-full py-3 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/35 text-cyan-300 font-semibold text-sm transition cursor-pointer"
                  >
                    {vipConvoyActive ? "Deactivate VIP Convoy Mode" : "Simulate Authorised VIP Convoy"}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ==================== 5. VIOLATION DETECTION & 3-WARNING SYSTEM ==================== */}
          {activeTab === "violations" && (
            <div className="space-y-6">
              {/* Policy Summary Banner */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-4 rounded-xl bg-cyan-500/10 border border-cyan-500/25 text-xs space-y-1">
                  <p className="font-semibold text-cyan-300">Three-Warning System</p>
                  <p className="text-slate-300">
                    Applies separately to <strong>Rider Without Helmet</strong> &{" "}
                    <strong>Triple Riding</strong>: Warning 1 → Warning 2 → Warning 3 → Challan Review Record.
                  </p>
                </div>
                <div className="p-4 rounded-xl bg-blue-500/10 border border-blue-500/25 text-xs space-y-1">
                  <p className="font-semibold text-blue-300">Pillion Without Helmet Rule</p>
                  <p className="text-slate-300">
                    Sends a <strong>simulated notification only</strong>. Never increments warning counter and never generates a challan.
                  </p>
                </div>
                <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-xs space-y-1">
                  <p className="font-semibold text-emerald-300">Human Verification & Deduplication</p>
                  <p className="text-slate-300">
                    Every suspected incident requires operator approval. Repeated video frames are deduplicated by track ID.
                  </p>
                </div>
              </div>

              {/* 12 Violation Modules Filter & Quick Simulate */}
              <div className="p-5 rounded-2xl bg-[#0b1325]/85 border border-slate-800 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="text-sm font-bold text-white">
                    12 Violation Detection Modules
                  </h2>
                  <button
                    onClick={() =>
                      addSimulatedViolation(
                        selectedViolationFilter === "All"
                          ? "Rider Without Helmet"
                          : selectedViolationFilter
                      )
                    }
                    className="px-3.5 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-semibold cursor-pointer"
                  >
                    + Simulate Suspected Incident
                  </button>
                </div>

                <div className="flex flex-wrap gap-2">
                  {["All", ...VIOLATION_TYPES].map((type) => (
                    <button
                      key={type}
                      onClick={() => setSelectedViolationFilter(type)}
                      className={`px-3 py-1.5 rounded-lg text-xs transition cursor-pointer ${
                        selectedViolationFilter === type
                          ? "bg-cyan-500 text-slate-950 font-semibold"
                          : "bg-slate-900 text-slate-400 hover:text-white border border-slate-800"
                      }`}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>

              {/* Verification Queue Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {violations
                  .filter(
                    (v) =>
                      selectedViolationFilter === "All" ||
                      v.violation_type === selectedViolationFilter
                  )
                  .map((v) => (
                    <div
                      key={v.id}
                      className="p-5 rounded-2xl bg-[#0b1325]/85 border border-slate-800 space-y-3"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="text-[11px] font-mono text-cyan-400">{v.id}</span>
                          <h3 className="text-sm font-bold text-white">{v.violation_type}</h3>
                          <p className="text-xs text-slate-400">
                            Plate: <strong className="text-slate-200">{v.plate_number}</strong> •{" "}
                            {v.location}
                          </p>
                        </div>
                        <span
                          className={`px-2.5 py-1 rounded-full text-[11px] font-semibold ${
                            v.status === "Confirmed"
                              ? "bg-emerald-500/15 text-emerald-300"
                              : v.status === "Dismissed"
                              ? "bg-slate-700 text-slate-400"
                              : "bg-amber-500/15 text-amber-300"
                          }`}
                        >
                          {v.status}
                        </span>
                      </div>

                      <div className="flex flex-wrap gap-4 text-xs text-slate-400 bg-slate-900/70 p-3 rounded-xl">
                        <span>Confidence: {Math.round(v.confidence * 100)}%</span>
                        <span>Time: {v.timestamp}</span>
                        <span>Warnings: {v.warning_count}</span>
                      </div>

                      <p className="text-xs text-cyan-300">
                        Action: <span className="text-slate-200">{v.action_taken}</span>
                      </p>

                      {v.status === "Pending Verification" && (
                        <div className="flex gap-2 pt-1">
                          <button
                            onClick={() => handleVerifyViolation(v.id, true)}
                            className="flex-1 py-2 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/35 text-emerald-300 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                          >
                            <CheckCircle2 className="w-4 h-4" />
                            Verify & Apply Rule
                          </button>
                          <button
                            onClick={() => handleVerifyViolation(v.id, false)}
                            className="flex-1 py-2 rounded-xl bg-red-500/15 hover:bg-red-500/25 border border-red-500/30 text-red-300 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                          >
                            <XCircle className="w-4 h-4" />
                            Dismiss
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
              </div>
            </div>
          )}

          {/* ==================== 6. ACCIDENT DETECTION ==================== */}
          {activeTab === "accidents" && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-xl bg-rose-500/10 border border-rose-500/25 text-xs text-rose-200">
                <span>
                  <strong>Simulation Only:</strong> Police and 108 ambulance alerts are simulated in this dashboard. No real emergency calls or SMS are ever sent.
                </span>
                <button
                  onClick={() =>
                    setAccidents((prev) => [
                      {
                        id: `ACC-${Math.floor(210 + Math.random() * 780)}`,
                        location: "Outer Ring Road Km 14",
                        time: new Date().toISOString().replace("T", " ").slice(0, 19),
                        severity: "Medium",
                        vehicles: "2 Cars (Rear-end Collision)",
                        confidence: 0.88,
                        dispatched: false,
                      },
                      ...prev,
                    ])
                  }
                  className="px-3.5 py-2 rounded-lg bg-rose-500 hover:bg-rose-400 text-white font-semibold cursor-pointer"
                >
                  + Simulate Accident Event
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {accidents.map((acc) => (
                  <div
                    key={acc.id}
                    className="p-6 rounded-2xl bg-[#0b1325]/85 border border-rose-500/30 space-y-4"
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <span className="text-xs font-mono text-rose-400">{acc.id}</span>
                        <h3 className="text-base font-bold text-white flex items-center gap-2 mt-0.5">
                          <MapPin className="w-4 h-4 text-rose-400" />
                          {acc.location}
                        </h3>
                      </div>
                      <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-500/20 text-rose-300">
                        {acc.severity} Severity
                      </span>
                    </div>

                    <div className="text-xs text-slate-400 space-y-1 bg-slate-900/80 p-3.5 rounded-xl">
                      <p>Detected Time: <span className="text-white">{acc.time}</span></p>
                      <p>Involved: <span className="text-white">{acc.vehicles}</span></p>
                      <p>AI Confidence: <span className="text-cyan-400">{Math.round(acc.confidence * 100)}%</span></p>
                    </div>

                    <button
                      onClick={() => dispatchEmergency(acc.id)}
                      disabled={acc.dispatched}
                      className={`w-full py-2.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
                        acc.dispatched
                          ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/35"
                          : "bg-rose-500 hover:bg-rose-400 text-white"
                      }`}
                    >
                      {acc.dispatched
                        ? "Simulated Police & 108 Ambulance Alert Sent"
                        : "Simulate Police & Ambulance Notification"}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ==================== 7. ALL-WEATHER MONITORING ==================== */}
          {activeTab === "weather" && (
            <div className="space-y-6">
              <div className="flex flex-wrap gap-2">
                {Object.keys(WEATHER_PROFILES).map((mode) => (
                  <button
                    key={mode}
                    onClick={() => setWeatherMode(mode)}
                    className={`px-4 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
                      weatherMode === mode
                        ? "bg-cyan-500 text-slate-950"
                        : "bg-[#0b1325] text-slate-300 border border-slate-800 hover:border-cyan-500/40"
                    }`}
                  >
                    {mode} Mode
                  </button>
                ))}
              </div>

              {weatherInfo.uncertain && (
                <div className="p-4 rounded-xl bg-amber-500/15 border border-amber-500/35 text-xs text-amber-200 flex items-start gap-3">
                  <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0" />
                  <div>
                    <p className="font-bold">LOW VISIBILITY — DETECTIONS MARKED UNCERTAIN</p>
                    <p className="mt-0.5">{weatherInfo.note}</p>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="p-5 rounded-2xl bg-[#0b1325]/85 border border-slate-800">
                  <Eye className="w-5 h-5 text-cyan-400 mb-2" />
                  <p className="text-xs text-slate-400">Optical Visibility</p>
                  <p className="text-2xl font-bold text-white">{weatherInfo.visibility}%</p>
                </div>
                <div className="p-5 rounded-2xl bg-[#0b1325]/85 border border-slate-800">
                  <Activity className="w-5 h-5 text-blue-400 mb-2" />
                  <p className="text-xs text-slate-400">Optical AI Confidence</p>
                  <p className="text-2xl font-bold text-white">{weatherInfo.aiConfidence}%</p>
                </div>
                <div className="p-5 rounded-2xl bg-[#0b1325]/85 border border-slate-800">
                  <CloudRain className="w-5 h-5 text-sky-400 mb-2" />
                  <p className="text-xs text-slate-400">Waterlogging Status</p>
                  <p className="text-sm font-bold text-white mt-1">{weatherInfo.waterlogging}</p>
                </div>
                <div className="p-5 rounded-2xl bg-[#0b1325]/85 border border-slate-800">
                  <Radio className="w-5 h-5 text-emerald-400 mb-2" />
                  <p className="text-xs text-slate-400">Simulated Radar / Thermal</p>
                  <p className="text-sm font-bold text-emerald-400 mt-1">
                    {sensorFusion ? weatherInfo.radarStatus : "Disabled"}
                  </p>
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-[#0b1325]/85 border border-slate-800 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <Thermometer className="w-5 h-5 text-cyan-400" />
                  <div>
                    <h3 className="text-sm font-bold text-white">
                      Optional Simulated Radar & Thermal Sensor Fusion
                    </h3>
                    <p className="text-xs text-slate-400">
                      Ordinary optical cameras cannot penetrate dense fog or heavy rain; radar & thermal fusion assists vehicle presence detection.
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setSensorFusion(!sensorFusion)}
                  className={`px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer ${
                    sensorFusion ? "bg-emerald-500/20 text-emerald-300" : "bg-slate-800 text-slate-400"
                  }`}
                >
                  {sensorFusion ? "Simulated Sensors: ON" : "Simulated Sensors: OFF"}
                </button>
              </div>
            </div>
          )}

          {/* ==================== 8. CHILD & PEDESTRIAN SAFETY ==================== */}
          {activeTab === "pedestrian" && (
            <div className="space-y-6">
              <div className="p-4 rounded-xl bg-teal-500/10 border border-teal-500/25 text-xs text-teal-200">
                <strong>Privacy & Safety Policy:</strong> Child and pedestrian alerts are shown on the traffic control dashboard and trigger protected crossing signals only. No SMS is ever sent to registered mobile numbers for child detection.
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="p-6 rounded-2xl bg-[#0b1325]/85 border border-slate-800 space-y-4">
                  <h2 className="text-base font-bold text-white">
                    Protected Pedestrian Crossing Phase
                  </h2>
                  <p className="text-xs text-slate-400">
                    Detects children and pedestrians waiting at crosswalks and halts all vehicular lanes for a safe 20-second crossing window.
                  </p>
                  <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 flex items-center justify-between">
                    <div>
                      <p className="text-xs text-slate-400">Detected Near Crossing</p>
                      <p className="text-2xl font-bold text-teal-400">{pedestrianCount} Pedestrians</p>
                    </div>
                    <button
                      onClick={() => setPedestrianCount((c) => (c >= 12 ? 3 : c + 3))}
                      className="px-3 py-1.5 rounded-lg bg-slate-800 text-xs text-slate-300 hover:bg-slate-700 cursor-pointer"
                    >
                      Simulate Group
                    </button>
                  </div>
                  <button
                    onClick={() => setPedestrianPhaseActive(!pedestrianPhaseActive)}
                    className={`w-full py-3 rounded-xl font-semibold text-sm cursor-pointer ${
                      pedestrianPhaseActive
                        ? "bg-teal-500 text-slate-950"
                        : "bg-teal-500/20 text-teal-300 border border-teal-500/35"
                    }`}
                  >
                    {pedestrianPhaseActive
                      ? "Protected Crossing Active (All Vehicles Stopped)"
                      : "Activate Protected Pedestrian Phase"}
                  </button>
                </div>

                <div className="p-6 rounded-2xl bg-[#0b1325]/85 border border-slate-800 space-y-4">
                  <h2 className="text-base font-bold text-white">School-Zone Safety Mode</h2>
                  <p className="text-xs text-slate-400">
                    Enforces 25 km/h speed limit advisories and extends pedestrian crossing timers during school arrival/dismissal hours.
                  </p>
                  <div className="space-y-2 text-xs p-4 rounded-xl bg-slate-900/80 border border-slate-800">
                    <div className="flex justify-between">
                      <span className="text-slate-400">Active Zone</span>
                      <span className="text-white">St. Xavier's & Govt High School Rd</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Speed Cap</span>
                      <span className="text-amber-400 font-semibold">25 km/h</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">SMS to Owners</span>
                      <span className="text-emerald-400 font-semibold">Disabled by Policy</span>
                    </div>
                  </div>
                  <button
                    onClick={() => setSchoolZoneMode(!schoolZoneMode)}
                    className="w-full py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-sm font-semibold cursor-pointer"
                  >
                    {schoolZoneMode ? "School-Zone Mode: ACTIVE" : "Enable School-Zone Mode"}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ==================== 9. NOTIFICATION CENTRE ==================== */}
          {activeTab === "notifications" && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 text-xs text-slate-400">
                All vehicle registrations are fictional sample records. Mobile notifications are simulated — no private owner contact data is accessed.
              </div>
              <div className="space-y-3">
                {notifications.map((n) => (
                  <div
                    key={n.id}
                    className="p-4 rounded-2xl bg-[#0b1325]/85 border border-slate-800 flex flex-wrap items-start justify-between gap-3"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-semibold uppercase ${
                            n.severity === "critical"
                              ? "bg-red-500/20 text-red-300"
                              : n.severity === "warning"
                              ? "bg-amber-500/20 text-amber-300"
                              : "bg-cyan-500/20 text-cyan-300"
                          }`}
                        >
                          {n.type}
                        </span>
                        <span className="text-xs font-medium text-slate-300">{n.target}</span>
                      </div>
                      <p className="text-sm text-white">{n.message}</p>
                    </div>
                    <span className="text-xs text-slate-500 flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      {n.time}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ==================== 10. VIOLATION HISTORY ==================== */}
          {activeTab === "history" && (
            <div className="space-y-4">
              <div className="relative max-w-md">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search plate number, violation type, or status..."
                  value={historySearch}
                  onChange={(e) => setHistorySearch(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#0b1325] border border-slate-800 text-sm text-white focus:outline-none focus:border-cyan-400"
                />
              </div>

              <div className="rounded-2xl bg-[#0b1325]/85 border border-slate-800 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-900/90 text-slate-400 uppercase text-[11px]">
                    <tr>
                      <th className="p-3.5">Vehicle Reg No</th>
                      <th className="p-3.5">Violation Type</th>
                      <th className="p-3.5">Date & Time</th>
                      <th className="p-3.5">Confidence</th>
                      <th className="p-3.5">Status</th>
                      <th className="p-3.5">Warnings</th>
                      <th className="p-3.5">Action Required</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/80">
                    {violations
                      .filter(
                        (v) =>
                          v.plate_number.toLowerCase().includes(historySearch.toLowerCase()) ||
                          v.violation_type.toLowerCase().includes(historySearch.toLowerCase()) ||
                          v.status.toLowerCase().includes(historySearch.toLowerCase())
                      )
                      .map((v) => (
                        <tr key={v.id} className="hover:bg-slate-800/40">
                          <td className="p-3.5 font-mono font-semibold text-cyan-300">
                            {v.plate_number}
                          </td>
                          <td className="p-3.5 text-white">{v.violation_type}</td>
                          <td className="p-3.5 text-slate-400">{v.timestamp}</td>
                          <td className="p-3.5 text-slate-200">{Math.round(v.confidence * 100)}%</td>
                          <td className="p-3.5">
                            <span
                              className={`px-2 py-0.5 rounded-full text-[11px] ${
                                v.status === "Confirmed"
                                  ? "bg-emerald-500/15 text-emerald-300"
                                  : v.status === "Dismissed"
                                  ? "bg-slate-700 text-slate-400"
                                  : "bg-amber-500/15 text-amber-300"
                              }`}
                            >
                              {v.status}
                            </span>
                          </td>
                          <td className="p-3.5 text-white font-semibold">{v.warning_count}</td>
                          <td className="p-3.5 text-slate-300">{v.action_taken}</td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ==================== 11. REPORTS & ANALYTICS ==================== */}
          {activeTab === "reports" && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="p-5 rounded-2xl bg-[#0b1325]/85 border border-slate-800">
                <h3 className="text-sm font-bold text-white mb-1">
                  Weekly Traffic Volume & Violations
                </h3>
                <p className="text-xs text-slate-400 mb-4">
                  7-day corridor flow comparison
                </p>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={WEEKLY_DATA}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                      <XAxis dataKey="day" stroke="#64748b" fontSize={12} />
                      <YAxis stroke="#64748b" fontSize={12} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "#0f172a",
                          border: "1px solid #1e293b",
                          borderRadius: "12px",
                        }}
                      />
                      <Legend />
                      <Bar dataKey="volume" name="Vehicles" fill="#06b6d4" radius={[6, 6, 0, 0]} />
                      <Bar dataKey="violations" name="Violations" fill="#f59e0b" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-[#0b1325]/85 border border-slate-800">
                <h3 className="text-sm font-bold text-white mb-1">
                  Signal Efficiency & Weather-Wise Detection
                </h3>
                <p className="text-xs text-slate-400 mb-4">
                  Optical Camera vs. Simulated Radar/Thermal Fusion Accuracy (%)
                </p>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={WEATHER_PERF_CHART}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                      <XAxis dataKey="mode" stroke="#64748b" fontSize={12} />
                      <YAxis domain={[30, 100]} stroke="#64748b" fontSize={12} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "#0f172a",
                          border: "1px solid #1e293b",
                          borderRadius: "12px",
                        }}
                      />
                      <Legend />
                      <Line type="monotone" dataKey="optical" name="Optical Only (%)" stroke="#f43f5e" strokeWidth={2} />
                      <Line type="monotone" dataKey="radarFusion" name="With Sensor Fusion (%)" stroke="#22d3ee" strokeWidth={2} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
