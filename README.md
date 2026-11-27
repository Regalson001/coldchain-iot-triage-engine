![Build Status](https://img.shields.io/badge/Build-Passing-10b981?style=for-the-badge)
![Architecture](https://img.shields.io/badge/Architecture-Event--Driven%20Telemetry-38bdf8?style=for-the-badge)
![Frontend](https://img.shields.io/badge/Frontend-HTML5%20%7C%20CSS3%20%7C%20ES6%2B-f59e0b?style=for-the-badge)
![Edge Runtime](https://img.shields.io/badge/Edge%20Runtime-Java%2017%2B-ef4444?style=for-the-badge)
![License](https://img.shields.io/badge/License-MIT-64748b?style=for-the-badge)

**An Enterprise Real-Time Supply Chain & Cold-Chain IoT Anomaly Triage Platform** engineered to prevent perishable cargo spoilage during long-haul transit through high-frequency streaming telemetry, hybrid rule-based + statistical machine learning anomaly detection, and geospatial operational alerting.

---

## 📑 Table of Contents

1. [Executive Summary & Business Problem](#-executive-summary--business-problem)
2. [Core Platform Capabilities](#-core-platform-capabilities)
3. [System Architecture & Data Pipeline](#-system-architecture--data-pipeline)
4. [Hybrid Anomaly Detection Methodology](#-hybrid-anomaly-detection-methodology)
5. [Telemetry Data Schema & Cargo Profiles](#-telemetry-data-schema--cargo-profiles)
6. [Repository Structure](#-repository-structure)
7. [Installation & Execution Guide](#-installation--execution-guide)
8. [Operational Triage Standard Operating Procedure (SOP)](#-operational-triage-standard-operating-procedure-sop)
9. [Performance Benchmarks & Design Decisions](#-performance-benchmarks--design-decisions)
10. [Enterprise Roadmap](#-enterprise-roadmap)
11. [Author & Contact](#-author--contact)

---

## 🎯 Executive Summary & Business Problem

Global and regional cold-chain logistics—transporting temperature-sensitive pharmaceuticals (mRNA vaccines, insulin biologics), floriculture exports, dairy, and chilled seafood—experience billions of dollars in annual shrinkage due to mid-transit refrigeration degradation, door-seal breaches, and ambient heat spikes.

### The Limitation of Legacy Systems
Traditional cold-chain tracking relies on **passive USB data loggers** read only after a shipment arrives at its destination warehouse. By the time a thermal excursion is identified, the cargo is already compromised, resulting in total batch write-offs, regulatory non-compliance, and disputed insurance claims.

### The ColdChain IoT Triage Solution
**ColdChain IoT Triage Engine** transitions logistics operators from reactive post-delivery audits to **proactive, sub-minute operational triage**. By combining deterministic regulatory boundary checks with an online rolling-window Z-score anomaly detector, the platform identifies subtle compressor efficiency losses **minutes before** cargo temperatures cross critical spoilage thresholds, giving dispatchers time to execute remote cooling overrides or reroute vehicles to intermediate cold-storage hubs.

---

## ✨ Core Platform Capabilities

* **Real-Time Fleet Telemetry Ingestion:** Continuously processes asynchronous sensor packets (internal chamber temperature, relative humidity, and route progression vectors) across active refrigerated freight ("reefer") units.
* **Two-Tier Hybrid Anomaly Detection:**
  * **Tier 1 — Online Statistical ML Drift Detection:** Calculates rolling mean ($\mu$) and standard deviation ($\sigma$) over a sliding window of recent telemetry frames to detect abnormal thermal velocity (`|Z-Score| >= 2.2`) while temperatures are still technically within safe limits.
  * **Tier 2 — Deterministic Regulatory Threshold Engine:** Enforces strict, cargo-specific lower and upper thermal boundaries (e.g., World Health Organization $2.0^\circ\text{C}\text{–}8.0^\circ\text{C}$ cold-chain standards) for immediate `CRITICAL` escalation.
* **Geospatial Transit Corridor Overlay:** Dynamic SVG corridor map plotting real-time fleet coordinates across major East African freight arteries (**Mombasa Port Hub → Voi Cold Depot → Nairobi ICD → Eldoret Agro-Hub** and the southern **Arusha Logistics** spur).
* **Interactive Operational Triage Console:**
  * Live alert queue sorted chronologically with severity badges (`DRIFT` vs. `CRITICAL`) and one-click acknowledgment states.
  * **Unit Thermal Trend Inspector:** Dynamic SVG sparkline visualizing rolling temperature trajectories for root-cause verification.
  * **Active Remediation Controls:** Dispatchers can trigger simulated remote compressor boost commands or reroute compromised units to the nearest cold-storage facility.
* **Dual-Runtime Architecture (Web Command Center + Java Edge Processor):** Includes both a zero-dependency browser command center (`HTML5/CSS3/ES6+`) and a standalone Java edge stream processor (`TelemetryStreamSimulator.java`) for CLI validation and backend microservice integration.

---

## 🏗️ System Architecture & Data Pipeline

The platform follows an **Event-Driven Stream Processing** pattern decoupled into four distinct logical layers:

```text
====================================================================================================
  1. EDGE TELEMETRY LAYER             2. ANOMALY TRIAGE ENGINE             3. COMMAND & CONTROL UI
====================================================================================================

  +-----------------------+           +----------------------------+       +-----------------------+
  | Reefer IoT Sensors    |           | Sliding Window Buffer      |       | Geospatial Corridor   |
  | • Temp Probe (°C)     |---------->| (N = 18 Web / N = 6 Edge)  |------>| • Live SVG Fleet Pins |
  | • Hygrometer (% RH)   |  1.4s     +-------------+--------------+       | • Hub Proximity View  |
  | • GPS Waypoint Vector |  Tick                   |                      +-----------------------+
  +-----------------------+                         v
                                      +----------------------------+       +-----------------------+
  +-----------------------+           | Hybrid Scoring Pipeline    |       | Triage & Remediation  |
  | Java Edge Simulator   |           | • Step A: Z-Score Drift    |------>| • Severity Alert Feed |
  | (CLI Stream Worker)   |           | • Step B: Hard Rule Breach |       | • Sparkline Inspector |
  +-----------------------+           +----------------------------+       | • Remote Boost/Reroute|
                                                                           +-----------------------+
====================================================================================================
