:root {
  --bg-dark: #0b1120;
  --bg-panel: #111827;
  --bg-card: #1e293b;
  --border: #334155;
  --text-main: #f8fafc;
  --text-muted: #94a3b8;
  --accent: #38bdf8;
  --success: #10b981;
  --warning: #f59e0b;
  --danger: #ef4444;
}

* {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
  font-family: 'Segoe UI', system-ui, -apple-system, sans-serif;
}

body {
  background-color: var(--bg-dark);
  color: var(--text-main);
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.topbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.9rem 1.5rem;
  background: var(--bg-panel);
  border-bottom: 1px solid var(--border);
  flex-wrap: wrap;
  gap: 1rem;
}

.brand {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.brand h1 {
  font-size: 1.15rem;
  font-weight: 700;
  letter-spacing: 0.3px;
}

.pulse-dot {
  width: 10px;
  height: 10px;
  background: var(--success);
  border-radius: 50%;
  box-shadow: 0 0 8px var(--success);
  animation: pulse 1.5s infinite;
}

@keyframes pulse {
  0%, 100% { opacity: 1; transform: scale(1); }
  50% { opacity: 0.4; transform: scale(1.3); }
}

.badge {
  background: rgba(56, 189, 248, 0.15);
  color: var(--accent);
  font-size: 0.7rem;
  padding: 0.2rem 0.5rem;
  border-radius: 4px;
  border: 1px solid rgba(56, 189, 248, 0.3);
  vertical-align: middle;
}

.controls {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  flex-wrap: wrap;
}

.kpi-pill {
  background: var(--bg-card);
  border: 1px solid var(--border);
  padding: 0.4rem 0.75rem;
  border-radius: 6px;
  font-size: 0.85rem;
  display: flex;
  gap: 0.4rem;
}

.kpi-pill.warning strong { color: var(--warning); }
.kpi-pill.critical strong { color: var(--danger); }

.btn {
  padding: 0.45rem 0.85rem;
  border-radius: 6px;
  border: none;
  font-size: 0.82rem;
  font-weight: 600;
  cursor: pointer;
  transition: opacity 0.2s;
}

.btn:hover { opacity: 0.88; }
.btn-primary { background: var(--accent); color: #0f172a; }
.btn-danger { background: var(--danger); color: #fff; }
.btn-warning { background: var(--warning); color: #0f172a; }
.btn-ghost { background: transparent; color: var(--text-muted); border: 1px solid var(--border); }

.dashboard-grid {
  display: grid;
  grid-template-columns: 1.45fr 1fr;
  gap: 1.25rem;
  padding: 1.25rem;
  flex: 1;
}

.panel {
  background: var(--bg-panel);
  border: 1px solid var(--border);
  border-radius: 10px;
  padding: 1.1rem;
  display: flex;
  flex-direction: column;
}

.panel-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.75rem;
}

.panel-header h2 {
  font-size: 0.98rem;
  font-weight: 600;
}

.subtext {
  font-size: 0.78rem;
  color: var(--text-muted);
}

.mt-1 { margin-top: 1.1rem; }

.map-canvas {
  background: radial-gradient(circle at center, #162238 0%, #0b1120 100%);
  border: 1px solid var(--border);
  border-radius: 8px;
  overflow: hidden;
}

.corridor-svg {
  width: 100%;
  height: 250px;
  display: block;
}

.route-line {
  fill: none;
  stroke: #334155;
  stroke-width: 3;
  stroke-dasharray: 6 4;
}

.hub circle {
  fill: var(--accent);
}

.hub text {
  fill: var(--text-muted);
  font-size: 11px;
}

.table-wrapper {
  overflow-x: auto;
}

table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.84rem;
}

th, td {
  text-align: left;
  padding: 0.6rem 0.5rem;
  border-bottom: 1px solid var(--border);
}

th {
  color: var(--text-muted);
  font-weight: 600;
  font-size: 0.76rem;
  text-transform: uppercase;
}

tbody tr {
  cursor: pointer;
  transition: background 0.15s;
}

tbody tr:hover {
  background: rgba(255, 255, 255, 0.04);
}

.status-tag {
  padding: 0.2rem 0.5rem;
  border-radius: 4px;
  font-size: 0.72rem;
  font-weight: 700;
}

.status-NORMAL { background: rgba(16, 185, 129, 0.15); color: var(--success); }
.status-DRIFT { background: rgba(245, 158, 11, 0.18); color: var(--warning); }
.status-CRITICAL { background: rgba(239, 68, 68, 0.2); color: var(--danger); }

.triage-list {
  display: flex;
  flex-direction: column;
  gap: 0.65rem;
  max-height: 290px;
  overflow-y: auto;
  margin-bottom: 1rem;
}

.alert-card {
  background: var(--bg-card);
  border-left: 4px solid var(--warning);
  padding: 0.75rem;
  border-radius: 6px;
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
}

.alert-card.CRITICAL { border-left-color: var(--danger); }
.alert-card.acknowledged { opacity: 0.6; }

.alert-top {
  display: flex;
  justify-content: space-between;
  font-size: 0.82rem;
  font-weight: 700;
}

.alert-desc {
  font-size: 0.8rem;
  color: #cbd5e1;
}

.alert-actions {
  display: flex;
  gap: 0.5rem;
  margin-top: 0.25rem;
}

.empty-state {
  text-align: center;
  padding: 2rem 1rem;
  color: var(--text-muted);
  font-size: 0.85rem;
  border: 1px dashed var(--border);
  border-radius: 6px;
}

.inspector-box {
  margin-top: auto;
  background: var(--bg-card);
  border: 1px solid var(--border);
  border-radius: 8px;
  padding: 0.9rem;
}

.sparkline-box {
  width: 100%;
  height: 110px;
  background: #0f172a;
  border-radius: 6px;
  margin: 0.65rem 0;
  border: 1px solid var(--border);
}

.inspector-actions {
  display: flex;
  gap: 0.6rem;
}

@media (max-width: 960px) {
  .dashboard-grid {
    grid-template-columns: 1fr;
  }
}
