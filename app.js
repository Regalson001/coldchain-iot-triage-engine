// Fleet Telemetry State & Initial Configuration
const fleet = [
  { id: "RF-101", cargo: "mRNA Vaccines", minTemp: 2.0, maxTemp: 8.0, temp: 4.5, humidity: 62, history: [4.4, 4.5, 4.5, 4.6, 4.5], progress: 0.15, route: "north", faultMode: false, status: "NORMAL", zScore: 0.0 },
  { id: "RF-104", cargo: "Fresh Cut Roses", minTemp: 1.0, maxTemp: 4.0, temp: 2.4, humidity: 85, history: [2.3, 2.4, 2.4, 2.3, 2.4], progress: 0.42, route: "north", faultMode: false, status: "NORMAL", zScore: 0.0 },
  { id: "RF-209", cargo: "Insulin Biologics", minTemp: 2.0, maxTemp: 8.0, temp: 5.1, humidity: 58, history: [5.0, 5.1, 5.2, 5.1, 5.1], progress: 0.72, route: "north", faultMode: false, status: "NORMAL", zScore: 0.0 },
  { id: "RF-312", cargo: "Avocado Export", minTemp: 5.0, maxTemp: 9.0, temp: 6.8, humidity: 88, history: [6.7, 6.8, 6.8, 6.7, 6.8], progress: 0.28, route: "south", faultMode: false, status: "NORMAL", zScore: 0.0 },
  { id: "RF-405", cargo: "Dairy & Cheese", minTemp: 1.5, maxTemp: 5.0, temp: 3.2, humidity: 74, history: [3.1, 3.2, 3.2, 3.3, 3.2], progress: 0.65, route: "south", faultMode: false, status: "NORMAL", zScore: 0.0 },
  { id: "RF-518", cargo: "Chilled Seafood", minTemp: -1.0, maxTemp: 2.0, temp: 0.4, humidity: 91, history: [0.3, 0.4, 0.5, 0.4, 0.4], progress: 0.85, route: "north", faultMode: false, status: "NORMAL", zScore: 0.0 }
];

let alerts = [];
let selectedUnitId = "RF-101";
let isRunning = true;

// DOM References
const fleetTableBody = document.getElementById("fleet-table-body");
const triageList = document.getElementById("triage-list");
const fleetMarkers = document.getElementById("fleet-markers");
const kpiDrift = document.getElementById("kpi-drift");
const kpiCritical = document.getElementById("kpi-critical");
const inspectorUnitId = document.getElementById("inspector-unit-id");
const inspectorMeta = document.getElementById("inspector-meta");
const sparklineSvg = document.getElementById("sparkline-svg");
const inspectorActions = document.getElementById("inspector-actions");

// Statistical Z-Score Calculator (Rolling Window ML Drift Detection)
function calculateZScore(history, currentVal) {
  if (history.length < 4) return 0;
  const mean = history.reduce((sum, val) => sum + val, 0) / history.length;
  const variance = history.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / history.length;
  const stdDev = Math.sqrt(variance) || 0.15;
  return (currentVal - mean) / stdDev;
}

// Compute Geospatial Coordinates along Corridor
function getCoordinates(unit) {
  const t = unit.progress;
  if (unit.route === "north") {
    // Interpolate between (110,340) -> (470,190) -> (680,95)
    const x = 110 + t * (680 - 110);
    const y = 340 - t * (340 - 95);
    return { x, y };
  } else {
    // Interpolate between (290,250) -> (630,290)
    const x = 290 + t * (630 - 290);
    const y = 250 + t * (290 - 250);
    return { x, y };
  }
}

// Evaluate Hybrid Rule + ML Anomaly Detection
function evaluateTelemetry(unit) {
  const z = calculateZScore(unit.history, unit.temp);
  unit.zScore = Number(z.toFixed(2));

  const prevStatus = unit.status;

  // Rule-Based Hard Breach Check
  if (unit.temp > unit.maxTemp || unit.temp < unit.minTemp) {
    unit.status = "CRITICAL";
    if (prevStatus !== "CRITICAL") {
      pushAlert(unit, "CRITICAL", `Threshold Breach: ${unit.temp.toFixed(1)}°C (Allowed: ${unit.minTemp}°C to ${unit.maxTemp}°C)`);
    }
  }
  // ML Rolling Z-Score Early Drift Warning
  else if (Math.abs(unit.zScore) >= 2.2) {
    unit.status = "DRIFT";
    if (prevStatus === "NORMAL") {
      pushAlert(unit, "DRIFT", `ML Thermal Drift Detected: Z-Score +${unit.zScore} (${unit.temp.toFixed(1)}°C trending upward)`);
    }
  } else {
    unit.status = "NORMAL";
  }
}

function pushAlert(unit, severity, message) {
  const alertObj = {
    id: `ALT-${Date.now()}-${Math.floor(Math.random() * 100)}`,
    unitId: unit.id,
    cargo: unit.cargo,
    severity,
    message,
    timestamp: new Date().toLocaleTimeString(),
    acknowledged: false
  };
  alerts.unshift(alertObj);
  if (alerts.length > 25) alerts.pop();
}

// Simulate Live Sensor Tick
function tickTelemetry() {
  if (!isRunning) return;

  fleet.forEach((unit) => {
    // Advance truck along route
    unit.progress += 0.012;
    if (unit.progress > 1) unit.progress = 0.05;

    // Simulate temperature changes
    const targetMid = (unit.minTemp + unit.maxTemp) / 2;
    if (unit.faultMode) {
      // Gradual thermal runaway due to compressor degradation
      unit.temp += 0.35 + Math.random() * 0.25;
      unit.humidity = Math.min(99, unit.humidity + 1);
    } else {
      // Normal minor fluctuation around optimal midpoint
      const pull = (targetMid - unit.temp) * 0.25;
      const noise = (Math.random() - 0.48) * 0.25;
      unit.temp += pull + noise;
    }

    evaluateTelemetry(unit);

    unit.history.push(Number(unit.temp.toFixed(2)));
    if (unit.history.length > 18) unit.history.shift();
  });

  renderDashboard();
}

// Render All UI Components
function renderDashboard() {
  renderTable();
  renderMap();
  renderTriageQueue();
  renderInspector();
  updateKPIs();
}

function updateKPIs() {
  const driftCount = fleet.filter((u) => u.status === "DRIFT").length;
  const critCount = fleet.filter((u) => u.status === "CRITICAL").length;
  kpiDrift.textContent = driftCount;
  kpiCritical.textContent = critCount;
}

function renderTable() {
  fleetTableBody.innerHTML = fleet
    .map(
      (u) => `
      <tr onclick="selectUnit('${u.id}')">
        <td><strong>${u.id}</strong></td>
        <td>${u.cargo} <span class="subtext">(${u.minTemp}..${u.maxTemp}°C)</span></td>
        <td><strong>${u.temp.toFixed(1)}°C</strong></td>
        <td>${u.humidity}%</td>
        <td>${u.zScore > 0 ? "+" + u.zScore : u.zScore}</td>
        <td><span class="status-tag status-${u.status}">${u.status}</span></td>
        <td><button class="btn btn-ghost" onclick="event.stopPropagation(); triggerFault('${u.id}')">Simulate Fault</button></td>
      </tr>
    `
    )
    .join("");
}

function renderMap() {
  fleetMarkers.innerHTML = fleet
    .map((u) => {
      const { x, y } = getCoordinates(u);
      const color = u.status === "CRITICAL" ? "#ef4444" : u.status === "DRIFT" ? "#f59e0b" : "#10b981";
      return `
        <g transform="translate(${x}, ${y})" style="cursor:pointer" onclick="selectUnit('${u.id}')">
          <circle r="9" fill="${color}" stroke="#0f172a" stroke-width="2" />
          <text y="-13" text-anchor="middle" fill="#f8fafc" font-size="11" font-weight="bold">${u.id} (${u.temp.toFixed(1)}°)</text>
        </g>
      `;
    })
    .join("");
}

function renderTriageQueue() {
  if (alerts.length === 0) {
    triageList.innerHTML = `<div class="empty-state">Monitoring telemetry streams. No active anomalies.</div>`;
    return;
  }

  triageList.innerHTML = alerts
    .map(
      (a) => `
      <div class="alert-card ${a.severity} ${a.acknowledged ? "acknowledged" : ""}">
        <div class="alert-top">
          <span>[${a.severity}] ${a.unitId} — ${a.cargo}</span>
          <span class="subtext">${a.timestamp}</span>
        </div>
        <div class="alert-desc">${a.message}</div>
        <div class="alert-actions">
          <button class="btn btn-ghost" onclick="selectUnit('${a.unitId}')">Inspect Trend</button>
          ${!a.acknowledged ? `<button class="btn btn-primary" onclick="acknowledgeAlert('${a.id}')">Acknowledge</button>` : `<span class="subtext">✓ Triaged</span>`}
        </div>
      </div>
    `
    )
    .join("");
}

function renderInspector() {
  const unit = fleet.find((u) => u.id === selectedUnitId);
  if (!unit) return;

  inspectorUnitId.textContent = `${unit.id} (${unit.status})`;
  inspectorMeta.textContent = `${unit.cargo} | Safe Range: ${unit.minTemp}°C to ${unit.maxTemp}°C | Current Z-Score: ${unit.zScore}`;
  inspectorActions.style.display = "flex";

  // Draw Sparkline SVG
  const w = 360;
  const h = 110;
  const pad = 12;
  const vals = unit.history;
  const minVal = Math.min(...vals, unit.minTemp - 1);
  const maxVal = Math.max(...vals, unit.maxTemp + 1);
  const range = maxVal - minVal || 1;

  const points = vals
    .map((v, idx) => {
      const px = pad + (idx / Math.max(vals.length - 1, 1)) * (w - pad * 2);
      const py = h - pad - ((v - minVal) / range) * (h - pad * 2);
      return `${px},${py}`;
    })
    .join(" ");

  const strokeColor = unit.status === "CRITICAL" ? "#ef4444" : unit.status === "DRIFT" ? "#f59e0b" : "#38bdf8";

  sparklineSvg.innerHTML = `
    <polyline fill="none" stroke="${strokeColor}" stroke-width="2.5" points="${points}" />
  `;
}

// Interactive Triage & Remediation Controls
window.selectUnit = (id) => {
  selectedUnitId = id;
  renderInspector();
};

window.triggerFault = (id) => {
  const unit = fleet.find((u) => u.id === id);
  if (unit) {
    unit.faultMode = true;
  }
};

window.acknowledgeAlert = (alertId) => {
  const target = alerts.find((a) => a.id === alertId);
  if (target) target.acknowledged = true;
  renderTriageQueue();
};

document.getElementById("btn-toggle-stream").addEventListener("click", (e) => {
  isRunning = !isRunning;
  e.target.textContent = isRunning ? "Pause Stream" : "Resume Stream";
});

document.getElementById("btn-inject-fault").addEventListener("click", () => {
  const healthyUnits = fleet.filter((u) => !u.faultMode);
  const target = healthyUnits[Math.floor(Math.random() * healthyUnits.length)] || fleet[0];
  target.faultMode = true;
  selectUnit(target.id);
});

document.getElementById("btn-clear-resolved").addEventListener("click", () => {
  alerts = alerts.filter((a) => !a.acknowledged);
  renderTriageQueue();
});

document.getElementById("btn-boost-cooling").addEventListener("click", () => {
  const unit = fleet.find((u) => u.id === selectedUnitId);
  if (unit) {
    unit.faultMode = false;
    unit.temp = (unit.minTemp + unit.maxTemp) / 2;
    pushAlert(unit, "DRIFT", `Operator Action: Remote Compressor Boost activated for ${unit.id}. Stabilizing temperature.`);
    renderDashboard();
  }
});

document.getElementById("btn-reroute-depot").addEventListener("click", () => {
  const unit = fleet.find((u) => u.id === selectedUnitId);
  if (unit) {
    unit.faultMode = false;
    unit.progress = 0.5;
    pushAlert(unit, "DRIFT", `Dispatch Action: ${unit.id} rerouted to Nairobi ICD Cold Storage Hub.`);
    renderDashboard();
  }
});

// Boot Application
renderDashboard();
setInterval(tickTelemetry, 1400);
