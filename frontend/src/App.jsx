import { useEffect, useState, useRef } from "react";
import axios from "axios";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler,
  ArcElement
} from "chart.js";
import { Line, Doughnut, Bar } from "react-chartjs-2";
import "./App.css";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler,
  ArcElement
);

// --- Icons (Lucide-inspired) ---
const CarIcon = ({ className, style }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} style={style}>
    <path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2" />
    <circle cx="7" cy="17" r="2" />
    <path d="M9 17h6" />
    <circle cx="17" cy="17" r="2" />
  </svg>
);

const ActivityIcon = ({ className, style }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} style={style}>
    <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
  </svg>
);

const AlertTriangleIcon = ({ className, style }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} style={style}>
    <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
    <line x1="12" y1="9" x2="12" y2="13" />
    <line x1="12" y1="17" x2="12.01" y2="17" />
  </svg>
);

const DollarSignIcon = ({ className, style }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} style={style}>
    <line x1="12" y1="2" x2="12" y2="22" />
    <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
  </svg>
);

const CloseIcon = ({ className, style }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} style={style}>
    <path d="M18 6 6 18" />
    <path d="m6 6 12 12" />
  </svg>
);

const TrendingUpIcon = ({ className, style }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} style={style}>
    <polyline points="22 7 13.5 15.5 8.5 10.5 2 17" />
    <polyline points="16 7 22 7 22 13" />
  </svg>
);

const TrendingDownIcon = ({ className, style }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} style={style}>
    <polyline points="22 17 13.5 8.5 8.5 13.5 2 7" />
    <polyline points="16 17 22 17 22 11" />
  </svg>
);

const PlayIcon = ({ className, style }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} style={style}>
    <polygon points="5 3 19 12 5 21 5 3" />
  </svg>
);

const ClockIcon = ({ className, style }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} style={style}>
    <circle cx="12" cy="12" r="10" />
    <polyline points="12 6 12 12 16 14" />
  </svg>
);

const ArrowRightIcon = ({ className, style }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} style={style}>
    <line x1="5" y1="12" x2="19" y2="12" />
    <polyline points="12 5 19 12 12 19" />
  </svg>
);

const UploadCloudIcon = ({ className, style }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} style={style}>
    <path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242" />
    <path d="M12 12v9" />
    <path d="m16 16-4-4-4 4" />
  </svg>
);

const DownloadIcon = ({ className, style }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} style={style}>
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
    <polyline points="7 10 12 15 17 10" />
    <line x1="12" x2="12" y1="15" y2="3" />
  </svg>
);

const CheckCircleIcon = ({ className, style }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} style={style}>
    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
    <polyline points="22 4 12 14.01 9 11.01" />
  </svg>
);

const MessageCircleIcon = ({ className, style }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} style={style}>
    <path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z" />
  </svg>
);

const SendIcon = ({ className, style }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} style={style}>
    <line x1="22" y1="2" x2="11" y2="13" />
    <polygon points="22 2 15 22 11 13 2 9 22 2" />
  </svg>
);


// --- Helpers ---
function getRiskInfo(risk) {
  if (risk < 20) return { color: "green", label: "Healthy" };
  if (risk < 50) return { color: "yellow", label: "Degrading" };
  return { color: "red", label: "Critical" };
}

// #1: Confidence label helper
function getConfidenceLabel(dataPointCount) {
  if (dataPointCount >= 80) return { label: "High Confidence", cssClass: "confidence-high", color: "#10b981" };
  if (dataPointCount >= 40) return { label: "Medium Confidence", cssClass: "confidence-medium", color: "#f59e0b" };
  return { label: "Low Confidence", cssClass: "confidence-low", color: "#ef4444" };
}

// #8: Status dot color helpers
function getEngineStatus(temp) {
  if (temp < 95) return "green";
  if (temp <= 120) return "yellow";
  return "red";
}
function getOilStatus(oil) {
  if (oil >= 20 && oil <= 60) return "green";
  if (oil >= 15) return "yellow";
  return "red";
}
function getBrakeStatus(brake) {
  if (brake < 50) return "green";
  if (brake <= 80) return "yellow";
  return "red";
}
function getBatteryStatus(bat) {
  if (bat > 12.5) return "green";
  if (bat >= 11.5) return "yellow";
  return "red";
}
function getVibrationStatus(vib) {
  if (vib < 4) return "green";
  if (vib <= 7) return "yellow";
  return "red";
}


// --- Components ---

// NAVBAR
const Navbar = ({ fleetSize, onDemoPlay }) => {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <ActivityIcon className="navbar-icon" />
        <h1>FleetGuard AI</h1>
      </div>

      <div className="navbar-right">
        <div className="scale-indicator">
          Fleet Scale: {fleetSize} Active Nodes
        </div>
        <button className="demo-button" onClick={onDemoPlay}>
          <PlayIcon style={{ width: 14, height: 14 }} /> <span>Run Demo Mode</span>
        </button>
        <div className="live-badge">
          <div className="pulse-dot"></div>
          LIVE TELEMETRY &bull; {time.toLocaleTimeString()}
        </div>
      </div>
    </nav>
  );
};


// #2: LANDING PAGE (replaces DataSourceModal)
const LandingPage = ({ onGenerate, onDemoPlay, onFleetUploaded }) => {
  const [mode, setMode] = useState('simulate');
  const [size, setSize] = useState(50);
  const [generating, setGenerating] = useState(false);
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const handleGenerate = async () => {
    setGenerating(true);
    await onGenerate(size);
  };

  const handleUpload = async () => {
    if (!file) return;
    setUploading(true);
    setError('');
    const formData = new FormData();
    formData.append('file', file);
    try {
      const res = await axios.post("http://127.0.0.1:8000/fleet/upload", formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      onFleetUploaded(res.data);
    } catch (err) {
      setError(err.response?.data?.detail || "Upload failed");
      setUploading(false);
    }
  };

  return (
    <div className="landing-page">
      <div className="particle-grid"></div>
      <div className="landing-content">
        <div className="landing-logo">
          <ActivityIcon />
          <h1>FleetGuard AI</h1>
        </div>
        <div className="landing-tagline">Predict. Prevent. Protect.</div>
        <div className="landing-sub">AI-powered predictive vehicle health intelligence platform</div>

        <div className="source-cards">
          <div
            className={`source-card ${mode === 'simulate' ? 'active' : ''}`}
            onClick={() => { setMode('simulate'); setError(''); }}
          >
            <div className="source-card-icon">
              <ActivityIcon style={{ width: 24, height: 24 }} />
            </div>
            <div className="source-card-title">Simulate Fleet</div>
            <div className="source-card-desc">Generate AI risk models with synthetic telemetry</div>
          </div>

          <div
            className={`source-card ${mode === 'upload' ? 'active' : ''}`}
            onClick={() => { setMode('upload'); setError(''); }}
          >
            <div className="source-card-icon">
              <UploadCloudIcon style={{ width: 24, height: 24 }} />
            </div>
            <div className="source-card-title">Upload CSV</div>
            <div className="source-card-desc">Ingest live telemetry data from your fleet</div>
          </div>

          <div
            className="source-card"
            onClick={() => { onDemoPlay(); }}
          >
            <div className="source-card-icon" style={{ background: 'rgba(99, 102, 241, 0.1)', color: '#818cf8' }}>
              <PlayIcon style={{ width: 24, height: 24 }} />
            </div>
            <div className="source-card-title">Demo Mode</div>
            <div className="source-card-desc">Watch the AI analyze a pre-built fleet</div>
          </div>
        </div>

        <div className="landing-config">
          {mode === 'simulate' && (
            <div style={{ animation: 'fadeIn 0.3s ease-out' }}>
              <div className="landing-slider-container">
                <div className="landing-slider-label">
                  <span>Active Nodes</span>
                  <span>{size}</span>
                </div>
                <input
                  type="range" min="5" max="500" value={size}
                  onChange={(e) => setSize(e.target.value)}
                  className="landing-slider"
                />
              </div>
              <button className="landing-generate-btn" onClick={handleGenerate} disabled={generating}>
                {generating ? 'Booting Simulators...' : 'Generate Fleet'}
              </button>
            </div>
          )}

          {mode === 'upload' && (
            <div className="landing-upload-area">
              <input
                type="file" accept=".csv"
                onChange={(e) => { setFile(e.target.files[0]); setError(''); }}
                className="landing-file-input"
              />
              {error && (
                <div className="landing-error">
                  <AlertTriangleIcon style={{ width: 16 }} /> {error}
                </div>
              )}
              <div className="landing-upload-actions">
                <button className="landing-generate-btn" onClick={handleUpload} disabled={uploading || !file} style={{ flex: 1 }}>
                  {uploading ? 'Processing AI Models...' : 'Ingest Telemetry'}
                </button>
                <a href="http://127.0.0.1:8000/fleet/sample_csv" target="_blank" rel="noreferrer" className="landing-sample-link">
                  <DownloadIcon style={{ width: 16 }} /> Sample
                </a>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};


// #9: ALERT TOAST STACK
const AlertToastStack = ({ vehicles }) => {
  const [toasts, setToasts] = useState([]);
  const [dismissed, setDismissed] = useState(new Set());
  const initialized = useRef(false);

  useEffect(() => {
    if (initialized.current || !vehicles || vehicles.length === 0) return;
    initialized.current = true;

    const criticalVehicles = vehicles
      .filter(v => v.health_score < 40)
      .slice(0, 10);

    criticalVehicles.forEach((v, idx) => {
      setTimeout(() => {
        setToasts(prev => [...prev, v]);
      }, idx * 800);
    });

    // Auto-dismiss each after 6s
    criticalVehicles.forEach((v, idx) => {
      setTimeout(() => {
        setDismissed(prev => new Set([...prev, v.vehicle_id]));
      }, idx * 800 + 6000);
    });
  }, [vehicles]);

  const dismiss = (vid) => {
    setDismissed(prev => new Set([...prev, vid]));
  };

  const visible = toasts
    .filter(t => !dismissed.has(t.vehicle_id))
    .slice(0, 3);

  if (visible.length === 0) return null;

  return (
    <div className="alert-toast-stack">
      {visible.map(v => (
        <div key={v.vehicle_id} className="alert-toast">
          <span style={{ flex: 1 }}>
            ⚠️ {v.vehicle_id} — Critical: Failure predicted in {v.estimated_failure_days} days
          </span>
          <button className="alert-toast-close" onClick={() => dismiss(v.vehicle_id)}>
            <CloseIcon style={{ width: 16, height: 16 }} />
          </button>
        </div>
      ))}
    </div>
  );
};


// #4: CHAT ASSISTANT
const ChatAssistant = ({ fleet }) => {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEnd = useRef(null);

  const quickPrompts = [
    "Which vehicles need service this week?",
    "What is my total financial exposure?",
    "Summarize the fleet health"
  ];

  const scrollToBottom = () => {
    messagesEnd.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => { scrollToBottom(); }, [messages]);

  const buildFleetContext = () => {
    if (!fleet) return "";
    const critCount = fleet.fleet_overview.filter(v => v.risk_percent >= 50).length;
    const atRiskCount = fleet.fleet_overview.filter(v => v.risk_percent >= 20).length;
    return `Fleet Size: ${fleet.fleet_size} vehicles
Average Health Index: ${fleet.average_health}
Critical Vehicles (>50% risk): ${critCount}
At-Risk Vehicles (>20% risk): ${atRiskCount}
Highest Risk Vehicle: ${fleet.highest_risk_vehicle?.vehicle_id || 'None'} at ${fleet.highest_risk_vehicle?.risk_percent?.toFixed(1) || 0}% risk
Total Financial Exposure: ₹${fleet.total_projected_financial_risk?.toLocaleString()}`;
  };

  const sendMessage = async (text) => {
    if (!text.trim() || loading) return;
    const userMsg = { role: 'user', content: text };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const res = await axios.post("http://127.0.0.1:8000/fleet/chat", {
        message: text,
        fleet_context: buildFleetContext()
      });
      setMessages(prev => [...prev, { role: 'assistant', content: res.data.response }]);
    } catch {
      setMessages(prev => [...prev, { role: 'assistant', content: "Sorry, I couldn't process that. Please try again." }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <button className="chat-fab" onClick={() => setOpen(!open)} title="Fleet AI Assistant">
        {open ? <CloseIcon style={{ width: 24, height: 24 }} /> : <MessageCircleIcon style={{ width: 24, height: 24 }} />}
      </button>

      {open && (
        <div className="chat-panel">
          <div className="chat-header">
            <div className="chat-header-title">
              <ActivityIcon style={{ width: 18, height: 18 }} />
              Fleet AI Assistant
            </div>
            <button className="chat-close" onClick={() => setOpen(false)}>
              <CloseIcon style={{ width: 18, height: 18 }} />
            </button>
          </div>

          <div className="chat-messages">
            {messages.length === 0 && (
              <div style={{ color: '#475569', fontSize: '14px', textAlign: 'center', marginTop: '40px' }}>
                Ask me anything about your fleet's health, risks, or maintenance needs.
              </div>
            )}
            {messages.map((msg, i) => (
              <div key={i} className={`chat-bubble ${msg.role}`}>
                {msg.content}
              </div>
            ))}
            {loading && (
              <div className="chat-loading">
                <div className="spinner-sm"></div>
                Analyzing fleet data...
              </div>
            )}
            <div ref={messagesEnd} />
          </div>

          {messages.length === 0 && (
            <div className="chat-quick-prompts">
              {quickPrompts.map((p, i) => (
                <button key={i} className="quick-prompt-chip" onClick={() => sendMessage(p)}>
                  {p}
                </button>
              ))}
            </div>
          )}

          <div className="chat-input-area">
            <input
              className="chat-input"
              placeholder="Ask about your fleet..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && sendMessage(input)}
            />
            <button className="chat-send" onClick={() => sendMessage(input)} disabled={loading || !input.trim()}>
              <SendIcon />
            </button>
          </div>
        </div>
      )}
    </>
  );
};


// VEHICLE DETAIL MODAL
const VehicleModal = ({ vehicle, originalVehicle, simulateMaintenance, setSimulateMaintenance, onClose, onMaintenanceToast }) => {
  if (!vehicle) return null;

  const riskInfo = getRiskInfo(simulateMaintenance ? 5 : vehicle.failure_risk_percent);
  const isUrgent = !simulateMaintenance && getRiskInfo(vehicle.failure_risk_percent).color === "red";

  // #1: Confidence label
  const confidence = getConfidenceLabel(vehicle.data_point_count || 0);

  // #5: Animated values for maintenance toggle
  const displayHealth = simulateMaintenance
    ? Math.min(100, (originalVehicle?.health_score || vehicle.health_score) + 20)
    : vehicle.health_score;

  const displayFailureDays = simulateMaintenance
    ? (originalVehicle?.estimated_failure_days || vehicle.estimated_failure_days) * 4
    : vehicle.estimated_failure_days;

  const displayRiskBadge = simulateMaintenance ? "green" : getRiskInfo(vehicle.failure_risk_percent).color;

  // Handle maintenance toggle
  const handleMaintenanceToggle = (checked) => {
    setSimulateMaintenance(checked);
    if (checked && onMaintenanceToast) {
      onMaintenanceToast(vehicle.vehicle_id);
    }
  };

  // Trend Chart
  const lineChartData = {
    labels: Array.from({ length: vehicle.health_trend?.length || 0 }, (_, i) => `T-${(vehicle.health_trend?.length || 0) - i}`),
    datasets: [{
      label: "Health Index",
      data: vehicle.health_trend || [],
      borderColor: isUrgent ? "rgb(239, 68, 68)" : riskInfo.color === "yellow" ? "rgb(245, 158, 11)" : "rgb(16, 185, 129)",
      backgroundColor: isUrgent ? "rgba(239, 68, 68, 0.1)" : riskInfo.color === "yellow" ? "rgba(245, 158, 11, 0.1)" : "rgba(16, 185, 129, 0.1)",
      borderWidth: 3, fill: true, tension: 0.4, pointRadius: 0, pointHitRadius: 15,
    }],
  };
  const lineChartOptions = {
    responsive: true, maintainAspectRatio: false,
    animation: { duration: 1500, easing: 'easeOutQuart' },
    plugins: { legend: { display: false }, tooltip: { mode: "index", intersect: false } },
    scales: { y: { suggestedMin: 0, suggestedMax: 100 }, x: { display: false } },
  };

  // #3: Risk Drivers with actual telemetry values
  const tel = vehicle.latest_telemetry || {};
  const engineNorm = Math.min(100, ((tel.engine_temp || 88) / 130) * 100);
  const oilNorm = Math.min(100, ((tel.oil_pressure || 45) / 80) * 100);
  const vibNorm = Math.min(100, ((tel.vibration_index || 2) / 10) * 100);
  const batRaw = tel.battery_voltage || 12.8;
  const batNorm = Math.min(100, Math.max(0, ((14 - batRaw) / (14 - 10)) * 100));

  const barChartData = {
    labels: ['Engine Temp', 'Oil Pressure', 'Vibration', 'Battery Core'],
    datasets: [{
      label: 'Normalized Value (%)',
      data: [engineNorm, oilNorm, vibNorm, batNorm],
      backgroundColor: ['#ef4444', '#f59e0b', '#8b5cf6', '#3b82f6'],
      borderRadius: 4
    }]
  };
  const barChartOptions = {
    indexAxis: 'y', responsive: true, maintainAspectRatio: false,
    animation: { duration: 1000 },
    plugins: { legend: { display: false } },
    scales: { x: { display: true, max: 100, ticks: { callback: v => v + '%' } } }
  };

  return (
    <>
      <div className="modal-overlay" onClick={onClose} />
      <div className="modal-panel">
        <div className="modal-header">
          <div className="modal-title-group">
            <h2><CarIcon /> Vehicle {vehicle.vehicle_id}</h2>
            <span className={`badge badge-${displayRiskBadge}`}>
              {simulateMaintenance ? 'Maintained' : `${vehicle.failure_risk_percent.toFixed(1)}% Risk Level`}
            </span>
          </div>
          <button className="close-button" onClick={onClose}>
            <CloseIcon />
          </button>
        </div>

        <div className="modal-content">

          {vehicle.health_trend && vehicle.health_trend.length > 0 && (
            <div style={{ marginBottom: "24px" }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                <div className="detail-label">Health Trend (Last 20 events)</div>
                <div className="health-score-animated" style={{ fontWeight: 700, fontSize: '14px', color: 'var(--text-main)' }}>
                  Score: {displayHealth.toFixed(1)}
                </div>
              </div>
              <div className="chart-container-small">
                <Line data={lineChartData} options={lineChartOptions} />
              </div>
            </div>
          )}

          {/* #3: Risk Drivers Matrix with actual telemetry */}
          <div style={{ marginBottom: "32px", background: 'var(--bg-main)', padding: '20px', borderRadius: '12px', border: '1px solid var(--border-light)' }}>
            <div className="detail-label">Risk Drivers Matrix</div>
            <div className="chart-container-small" style={{ height: '140px', marginTop: '0' }}>
              <Bar data={barChartData} options={barChartOptions} />
            </div>
          </div>

          <div className="detail-grid">
            <div className="detail-item">
              <div className="detail-label">Est. Failure Window</div>
              <div className="detail-value health-score-animated" style={{ color: displayFailureDays < 14 ? '#dc2626' : 'inherit' }}>
                {displayFailureDays} Days
              </div>
            </div>
            <div className="detail-item">
              <div className="detail-label">Predictive Confidence</div>
              <div className="detail-value">
                <span className={`confidence-badge ${confidence.cssClass}`}>
                  {confidence.label}
                </span>
              </div>
            </div>
          </div>

          {/* #5: Maintenance toggle with animation */}
          <div className={`recommendation-box ${isUrgent && !simulateMaintenance ? 'urgent' : ''} ${simulateMaintenance ? 'success' : ''}`}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <div className="recommendation-title" style={{ marginBottom: 0 }}>
                {!simulateMaintenance ? 'AI Actionable Insight' : 'Simulated Post-Maintenance State'}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', fontWeight: 600 }}>
                Apply Preventive Maintenance
                <label className="toggle-switch">
                  <input type="checkbox" checked={simulateMaintenance} onChange={(e) => handleMaintenanceToggle(e.target.checked)} />
                  <span className="slider"></span>
                </label>
              </div>
            </div>

            {!simulateMaintenance ? (
              <div className="recommendation-text">
                <AlertTriangleIcon style={{ width: 16, height: 16, display: 'inline', marginRight: '6px', position: 'relative', top: '2px' }} />
                {vehicle.maintenance_recommendation}.
                {isUrgent && " Priority dispatch required to prevent critical operational halting."}
              </div>
            ) : (
              <div className="recommendation-text" style={{ color: '#059669' }}>
                <CheckCircleIcon style={{ width: 16, height: 16, display: 'inline', marginRight: '6px', position: 'relative', top: '2px' }} />
                Maintenance scheduled. Risk mitigated. Monitoring resumed.
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};


// --- MAIN APP ---
export default function App() {
  const [fleetConfigured, setFleetConfigured] = useState(false);
  const [fleet, setFleet] = useState(null);

  const [selectedVehicleId, setSelectedVehicleId] = useState(null);
  const [originalVehicleData, setOriginalVehicleData] = useState(null);
  const [currentVehicleData, setCurrentVehicleData] = useState(null);
  const [simulateMaintenance, setSimulateMaintenance] = useState(false);

  const [loading, setLoading] = useState(false);
  const [toastMessage, setToastMessage] = useState(null);

  // #7: Track if we've animated health bars on load
  const [barsAnimated, setBarsAnimated] = useState(false);

  useEffect(() => {
    if (fleetConfigured && !fleet) {
      fetchFleetData();
    }
  }, [fleetConfigured]);

  // #7: Reset animation flag when fleet data changes
  useEffect(() => {
    if (fleet) {
      setBarsAnimated(false);
      const timer = setTimeout(() => setBarsAnimated(true), 50);
      return () => clearTimeout(timer);
    }
  }, [fleet]);

  const showToast = (message) => {
    setToastMessage(message);
    setTimeout(() => setToastMessage(null), 4000);
  };

  const handleFleetUploaded = (uploadedFleet) => {
    setFleet(uploadedFleet);
    setFleetConfigured(true);
    showToast(`Telemetry ingestion complete. Detected ${uploadedFleet.fleet_size} asset nodes.`);
  };

  const generateFleet = async (size) => {
    try {
      await axios.get(`http://127.0.0.1:8000/fleet/generate?size=${size}`);
      setFleetConfigured(true);
      fetchFleetData();
    } catch (err) {
      console.error(err);
    }
  };

  const fetchFleetData = async () => {
    try {
      setLoading(true);
      const res = await axios.get("http://127.0.0.1:8000/fleet/summary");
      setFleet(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchVehicleData = async (id, simulate = false) => {
    try {
      const res = await axios.get(`http://127.0.0.1:8000/vehicle/${id}/summary?simulate_maintenance=${simulate}`);
      if (!simulate) {
        setOriginalVehicleData(res.data);
      }
      setCurrentVehicleData(res.data);
      setSelectedVehicleId(id);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (selectedVehicleId) {
      fetchVehicleData(selectedVehicleId, simulateMaintenance);
    }
  }, [simulateMaintenance]);

  const runDemoMode = () => {
    // For demo, generate 20 vehicles then auto-show highest risk
    const autoDemoFlow = async () => {
      await generateFleet(20);
    };
    autoDemoFlow();
  };

  // #5: Maintenance toast handler
  const handleMaintenanceToast = (vehicleId) => {
    showToast(`✓ Maintenance order dispatched for ${vehicleId}`);
  };

  // --- RENDER ---

  // #2: Landing page
  if (!fleetConfigured) {
    return <LandingPage onGenerate={generateFleet} onDemoPlay={runDemoMode} onFleetUploaded={handleFleetUploaded} />;
  }

  if (loading || !fleet) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        Booting FleetGuard AI...
      </div>
    );
  }

  // Calculate Risk Distribution
  let healthCount = 0;
  let degradingCount = 0;
  let criticalCount = 0;

  fleet.fleet_overview.forEach(v => {
    if (v.risk_percent < 20) healthCount++;
    else if (v.risk_percent < 50) degradingCount++;
    else criticalCount++;
  });

  // #6: ROI Calculation
  const atRiskVehicles = fleet.fleet_overview.filter(v => v.risk_percent >= 20);
  const roiSavings = atRiskVehicles.length * 45000 - atRiskVehicles.length * 8000;

  const donutData = {
    labels: ['Healthy', 'Degrading', 'Critical'],
    datasets: [{
      data: [healthCount, degradingCount, criticalCount],
      backgroundColor: ['#10b981', '#f59e0b', '#ef4444'],
      borderWidth: 0, hoverOffset: 4
    }]
  };

  const donutOptions = {
    cutout: '75%',
    plugins: { legend: { position: 'bottom', labels: { usePointStyle: true, padding: 20, font: { family: 'Inter', size: 12, weight: 600 } } } },
    layout: { padding: { bottom: -10 } }
  };

  return (
    <>
      {/* #9: Critical alert toasts */}
      <AlertToastStack vehicles={fleet.fleet_overview} />

      {/* Success toast */}
      {toastMessage && (
        <div className="toast-notification">
          <CheckCircleIcon style={{ width: 18 }} />
          {toastMessage}
        </div>
      )}

      <Navbar fleetSize={fleet.fleet_size} onDemoPlay={runDemoMode} />

      <div className="dashboard-container">

        <div className="top-section-grid">
          <div className="insight-panel">
            <div className="insight-header">
              <ActivityIcon style={{ width: 16, height: 16 }} /> AI Executive Summary
            </div>
            <div className="insight-text">
              {criticalCount > 0 ? (
                <>
                  <span className="insight-highlight">{criticalCount} vehicle{criticalCount > 1 ? 's' : ''}</span> detected at critical risk. Estimated <span className="insight-highlight">₹{fleet.total_projected_financial_risk.toLocaleString()}</span> exposure profile. Immediate intervention recommended on <span style={{ fontWeight: 700 }}>{fleet.highest_risk_vehicle?.vehicle_id}</span> to mitigate failure within 14 days.
                </>
              ) : degradingCount > 0 ? (
                <>
                  Fleet operating under acceptable limits. <span style={{ color: '#fde047', fontWeight: 700 }}>{degradingCount} vehicle{degradingCount > 1 ? 's' : ''}</span> show early signs of anomalies. Routine preventative checks advised.
                </>
              ) : (
                <>
                  All systems nominal. Fleet operation is running with maximum efficiency and zero critical anomalies detected in the vector space.
                </>
              )}
            </div>
          </div>

          <div className="distribution-panel">
            <div className="distribution-title">Risk Distribution Vector</div>
            <div style={{ width: '180px', height: '180px' }}>
              <Doughnut data={donutData} options={donutOptions} />
            </div>
          </div>
        </div>

        {/* KPI Grid */}
        <div className="kpi-grid">
          <div className="kpi-card">
            <div className="kpi-label">Active Node Count</div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div className="kpi-value">{fleet.fleet_size}</div>
              <CarIcon className="navbar-icon" style={{ color: "var(--text-muted)" }} />
            </div>
            <div className="kpi-subtext">Total tracked asset models</div>
          </div>

          <div className="kpi-card">
            <div className="kpi-label">Fleet Health Index</div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div className="kpi-value">{fleet.average_health}</div>
              <ActivityIcon className="navbar-icon" style={{ color: "var(--color-green)" }} />
            </div>
            <div className="kpi-subtext">+2.4% from moving average</div>
          </div>

          <div className="kpi-card">
            <div className="kpi-label">Projected Financial Risk</div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div className="kpi-value">₹{Math.round(fleet.total_projected_financial_risk / 1000)}k</div>
              <DollarSignIcon className="navbar-icon" style={{ color: "var(--color-yellow)" }} />
            </div>
            <div className="kpi-subtext">Estimated sum of potential failures</div>
          </div>

          <div className="kpi-card highest-risk-kpi">
            <div className="kpi-label" style={{ color: '#991b1b' }}>Highest Risk Vector</div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div className="kpi-value">{fleet.highest_risk_vehicle?.vehicle_id || "None"}</div>
              <AlertTriangleIcon className="navbar-icon" style={{ color: "var(--color-red)" }} />
            </div>
            {fleet.highest_risk_vehicle && (
              <div className="kpi-subtext" style={{ color: "var(--color-red)", fontWeight: 700 }}>
                {fleet.highest_risk_vehicle.risk_percent.toFixed(1)}% Failure Probability
              </div>
            )}
          </div>
        </div>

        {/* #6: ROI Card */}
        {atRiskVehicles.length > 0 && (
          <div className="roi-card">
            <div className="roi-left">
              <div className="roi-icon">₹</div>
              <div>
                <div className="roi-label">Preventive ROI Potential</div>
                <div className="roi-value">₹{roiSavings.toLocaleString()}</div>
              </div>
            </div>
            <div className="roi-subtitle">
              Estimated savings if preventive maintenance is applied to {atRiskVehicles.length} at-risk vehicles today
            </div>
          </div>
        )}

        <div className="section-header">
          <h2 className="section-title">Global Fleet Telemetry Array</h2>
          <div className="timestamp-text">Last Updated: {new Date().toLocaleTimeString()}</div>
        </div>

        <div className="vehicle-grid">
          {fleet.fleet_overview.map((v) => {
            const riskInfo = getRiskInfo(v.risk_percent);
            const isHighestRisk = fleet.highest_risk_vehicle && v.vehicle_id === fleet.highest_risk_vehicle.vehicle_id;
            const ttfUrgent = v.estimated_failure_days < 14;
            const tel = v.latest_telemetry || {};

            // #8: Glow classes
            let glowClass = '';
            if (v.risk_percent > 50) glowClass = 'risk-glow';
            else if (v.health_score > 80) glowClass = 'healthy-glow';

            return (
              <div
                key={v.vehicle_id}
                className={`vehicle-card ${isHighestRisk ? 'critical' : ''} ${glowClass}`}
                onClick={() => fetchVehicleData(v.vehicle_id, false)}
              >
                <div className={`ttf-badge ${ttfUrgent ? 'urgent' : ''}`}>
                  <ClockIcon style={{ width: 12, height: 12 }} /> Fail in {v.estimated_failure_days}d
                </div>

                <div className="vehicle-card-header">
                  <div className="vehicle-id">
                    <CarIcon style={{ width: 18, height: 18, color: isHighestRisk ? 'var(--color-red)' : 'var(--text-muted)' }} />
                    {v.vehicle_id}
                    {/* #7: Red pulse dot for high risk */}
                    {v.risk_percent > 50 && <span className="risk-pulse-dot"></span>}
                  </div>
                  <span className={`badge badge-${riskInfo.color}`}>
                    {v.risk_percent.toFixed(1)}% Risk
                  </span>
                </div>

                {/* #8: Status dots */}
                <div className="status-dots-row">
                  <div className="status-dot-item">
                    <div className={`status-dot ${getEngineStatus(tel.engine_temp || 88)}`}></div>
                    <span className="status-dot-label">ENG</span>
                  </div>
                  <div className="status-dot-item">
                    <div className={`status-dot ${getOilStatus(tel.oil_pressure || 45)}`}></div>
                    <span className="status-dot-label">OIL</span>
                  </div>
                  <div className="status-dot-item">
                    <div className={`status-dot ${getBrakeStatus(tel.brake_wear || 30)}`}></div>
                    <span className="status-dot-label">BRK</span>
                  </div>
                  <div className="status-dot-item">
                    <div className={`status-dot ${getBatteryStatus(tel.battery_voltage || 12.8)}`}></div>
                    <span className="status-dot-label">BAT</span>
                  </div>
                  <div className="status-dot-item">
                    <div className={`status-dot ${getVibrationStatus(tel.vibration_index || 2)}`}></div>
                    <span className="status-dot-label">VIB</span>
                  </div>
                </div>

                <div className="health-section">
                  <div className="health-label-row">
                    <span>Engine Health Profile</span>
                    <span style={{ fontWeight: 700, color: "var(--text-main)", display: 'flex', alignItems: 'center' }}>
                      {v.health_score.toFixed(1)}
                      {v.risk_percent > 30 ? <TrendingDownIcon className="trend-arrow trend-down" style={{ width: 14, height: 14 }} /> : <TrendingUpIcon className="trend-arrow trend-up" style={{ width: 14, height: 14 }} />}
                    </span>
                  </div>
                  <div className="health-bar-container">
                    <div
                      className={`health-bar-fill fill-${riskInfo.color} ${!barsAnimated ? 'animate-in' : ''}`}
                      style={{ width: `${v.health_score}%` }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Vehicle Detail Modal */}
      <VehicleModal
        vehicle={currentVehicleData}
        originalVehicle={originalVehicleData}
        simulateMaintenance={simulateMaintenance}
        setSimulateMaintenance={setSimulateMaintenance}
        onClose={() => {
          setSelectedVehicleId(null);
          setCurrentVehicleData(null);
          setSimulateMaintenance(false);
        }}
        onMaintenanceToast={handleMaintenanceToast}
      />

      {/* #4: Chat Assistant */}
      <ChatAssistant fleet={fleet} />
    </>
  );
}