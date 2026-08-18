# 🚨 EMERGENCY CENTRE
### Smart Ambulance Dispatch & AI Route Optimization System

> **A mission-critical Emergency Medical Services (EMS) command web application powered by fundamental Data Structures & Algorithms (Priority Queue, Dijkstra's Algorithm, LIFO Stack, Separate Chaining Hash Table, and Circular Ring Buffers).**

---

## 🌟 Key Features

1. **🚨 Priority Queue Dispatch Command Station**
   - Live Emergency Triage Queue implemented via **Binary Min-Heap** ($O(\log N)$ enqueue/dequeue).
   - Dynamic Severity Ranking: `CRITICAL (Code Red)` > `HIGH (Code Yellow)` > `MEDIUM (Code Green)` > `STABLE (Non-Emergency)`.
   - **Quick Auto-Dispatch**: Automatically extracts the highest priority incident and finds the optimal available unit using Dijkstra's Algorithm.

2. **🗺️ AI & Dijkstra Route Optimization Engine**
   - Calculates the absolute shortest time path across a metropolitan street graph network ($O((V+E)\log V)$).
   - Real-Time Multi-Corridor Comparison:
     - **Alpha Route:** AI & Dijkstra Optimal Time Path (Factoring live congestion multipliers).
     - **Beta Route:** River Road / Arterial Bypass Path.
     - **Gamma Route:** High-Speed I-95 Highway Corridor.
   - **Step-by-Step Dijkstra Tracer:** Interactive visualization stepping through edge relaxations ($dist[u] + w < dist[v]$) and node visitation logs.

3. **📡 Real-Time GPS Tracking Map & Patient Telemetry**
   - High-contrast tactical dark Leaflet.js mapping interface.
   - Smooth vehicle coordinate interpolation and heading rotation along Dijkstra waypoints.
   - **Live Patient Vital ECG Telemetry Popover:** Dynamic Lead-II ECG waveform visualizer, real-time Heart Rate (BPM), SpO₂, Blood Pressure, Speedometer, and Fuel gauges.
   - Real-time simulation clock controls (`1x`, `2x`, `5x`, `10x`, Step, Pause/Resume, Mass Casualty Event generator).

4. **🚑 Comprehensive 30-Unit Fleet Command**
   - Real-time vehicle telemetry and crew assignments (`ALS Paramedic Lead`, `BLS EMT`, `Specialist`).
   - Dynamic filters (`AVAILABLE`, `EN ROUTE`, `ON SCENE`, `MAINTENANCE`).
   - Unit Recall, Task Reassignment, and Fuel Monitoring.

5. **🔒 Admin-Only User & Service Database (RBAC)**
   - Role-Based Access Control securing credentials and service entitlements.
   - Multi-service authorization checklist for each operator.
   - 403 Forbidden Security Guard protecting unauthorized access.
   - Full JSON Database Backup & Restore capability.
   - Immutable security audit activity trail.

6. **🧪 Interactive DSA Laboratory View**
   - Visual inspection of:
     - **Priority Queue (Min-Heap):** Binary tree and heap memory array.
     - **Graph & Adjacency List:** Vertex connectivity and edge weights.
     - **LIFO Stack:** Dispatch undo and rollback stack frames.
     - **Hash Table:** Separate chaining bucket distribution.
     - **Circular Buffer:** Real-time sliding window GPS telemetry stream.

---

## 🧠 Data Structures & Algorithms (DSA) Architecture

```mermaid
graph TD
    A["Emergency 911 Calls"] -->|Insert O(log N)| B["PriorityQueue (Min-Heap Triage)"]
    B -->|Poll Highest Urgency O(log N)| C["Dispatch Command Engine"]
    C -->|Run O((V+E) log V)| D["Graph & Dijkstra's Algorithm"]
    D -->|Compute Optimal Path| E["Ambulance Fleet HashTable O(1)"]
    C -->|Push O(1)| F["LIFO Stack (Undo & Audit Trail)"]
    E -->|Stream GPS Coordinates| G["Circular Ring Buffer O(1)"]
    G -->|Rolling Averages| H["Live Telemetry Map & HUD"]
```

---

## 🚀 Getting Started

### Method 1: Local HTTP Server (Python)
```bash
# In the project root directory:
python -m http.server 8080
```
Open **`http://localhost:8080`** in your browser.

### Method 2: Node.js Backend REST API
```bash
# Start standalone REST API & persistent DB server:
node server/server.js
```

---

## 🔑 Default Credentials

| User ID | Password | Role | Access Level |
|---|---|---|---|
| **`ADMIN-001`** | **`SAKEC`** | System Administrator | Full Access (Database, Passwords, Services) |
| **`DISP-1042`** | `ems-command-2026` | Emergency Dispatcher | Operational Dispatch & Routes |
| **`MED-402`** | `ems-command-2026` | ALS Field Paramedic | Telemetry & Field Responders |

---

## 🛠️ Technology Stack

- **Frontend:** Vanilla JavaScript (ES6+ Modules), HTML5 Semantic Structure
- **Styling:** Vanilla CSS3, Tailwind CSS (Design Tokens based on Stitch *Response Critical* System)
- **Mapping:** Leaflet.js with Dark Matter CartoDB Vector Tiles
- **Audio:** Web Audio API Real-Time Tactical Synthesizer
- **Backend:** Node.js Lightweight HTTP REST API (Zero external dependencies)
- **Database:** IndexedDB, Browser LocalStorage, and JSON Disk File persistence
