# 🧘 CrazyMonk - AI-Driven Chaos Engineering Platform

**Version 0.1.0** | *Authorized Demo Testing Only*

> ⚠️ **SAFETY NOTICE**: This platform is designed for controlled, local chaos testing in authorized demo environments only. Never use on production systems without explicit authorization.

CrazyMonk is a policy-controlled chaos engineering platform that helps you understand and improve your system's resilience by safely injecting controlled failures, measuring the impact, and providing AI-driven recommendations.

---

## 🎯 Features

### Core Capabilities
- **🎛️ Policy-Controlled Chaos**: All experiments validated against safety policies before execution
- **🔬 Real-Time Observability**: Live telemetry collection with metrics, latency, and error tracking
- **🧠 AI-Driven Insights**: Automated resilience scoring (0-100) with component breakdown
- **💡 Actionable Recommendations**: Specific, prioritized suggestions for improvement
- **🛡️ Safety-First Design**: Emergency kill switch, max duration limits, auto-recovery

### Chaos Types Supported
1. **Latency Injection** - Adds configurable delay to requests (1-10s)
2. **CPU Stress** - Creates controlled CPU load via busy loops
3. **Kill Service** - Simulates service failures and restarts
4. **Invalid Input** - Injects malformed payloads to test error handling

### Resilience Scoring Algorithm
```
Total Score (0-100) = 
  40% Recovery Time (faster recovery = higher score)
+ 30% Error Rate (fewer errors = higher score)
+ 20% Availability (higher uptime = higher score)
+ 10% Stability (consistent performance = higher score)
```

**Classification**:
- **PASS**: ≥70 - Good resilience
- **DEGRADED**: 40-69 - Room for improvement
- **FAILED**: <40 - Critical weaknesses

---

## 🏗️ Architecture

```
┌─────────────────┐
│  React.js UI    │  (Port 5173)
│  Vite + Axios   │
└────────┬────────┘
         │
         ▼
┌─────────────────────────────────────┐
│     FastAPI Orchestrator            │  (Port 8000)
│  • Experiment Lifecycle Manager     │
│  • /experiment/start, /stop, /status│
└────────┬────────────────────────────┘
         │
    ┌────┴────┬────────┬────────┬──────────┐
    ▼         ▼        ▼        ▼          ▼
┌────────┐ ┌──────┐ ┌────┐ ┌────────┐ ┌────────┐
│Safety  │ │Chaos │ │Tele│ │Scoring │ │Recom-  │
│Control │ │Engine│ │metry│ │Engine  │ │mendations│
└────────┘ └──────┘ └────┘ └────────┘ └────────┘
              │
              ▼
    ┌─────────────────┐
    │ Demo Target App │  (Port 8001)
    │  • /health      │
    │  • /process     │
    └─────────────────┘
```

---

## 🚀 Quick Start

### Prerequisites
- **Python 3.10+** (backend)
- **Node.js 18+** (frontend)
- **pip** and **npm** installed

### Installation

#### 1️⃣ **Install Backend Dependencies**

```bash
cd backend
pip install -r requirements.txt
```

Required packages:
- fastapi
- uvicorn
- pydantic
- python-multipart
- httpx

#### 2️⃣ **Install Frontend Dependencies**

```bash
cd frontend
npm install
```

Required packages:
- react
- react-dom
- axios
- vite

### Running the Platform

#### **Step 1: Start Demo Target Application**

Open Terminal 1:
```bash
cd backend
python demo_target_app.py
```

🎯 **Target app running on**: `http://localhost:8001`

#### **Step 2: Start Main Orchestrator**

Open Terminal 2:
```bash
cd backend
python main.py
```

🧘 **Orchestrator running on**: `http://localhost:8000`
📖 **API Docs**: `http://localhost:8000/docs`

#### **Step 3: Start Frontend UI**

Open Terminal 3:
```bash
cd frontend
npm run dev
```

🎨 **Frontend running on**: `http://localhost:5173`

#### **Step 4: Open in Browser**

Navigate to: **http://localhost:5173**

---

## 🎬 Demo Flow

### Complete Chaos Experiment Walkthrough

1. **Launch All Services** (3 terminals as shown above)

2. **Open CrazyMonk UI** in browser

3. **Configure Experiment**:
   - Select chaos type (e.g., "Latency Injection")
   - Set duration (e.g., 30 seconds)
   - Target is pre-configured to demo app

4. **Run Experiment**:
   - Click "🚀 Run Chaos Experiment"
   - Watch status panel update in real-time
   - Observe system degradation:
     - Latency increases
     - Error rate may spike
     - Availability drops

5. **System Recovery**:
   - Chaos automatically stops after duration
   - System auto-recovers
   - Watch metrics return to baseline

6. **View Results**:
   - Resilience score calculated (PASS/DEGRADED/FAILED)
   - Component breakdown displayed
   - Strengths and weaknesses identified

7. **Review Recommendations**:
   - Actionable improvements listed
   - Prioritized by severity (Critical → Low)
   - Implementation hints provided

8. **Emergency Stop** (Optional):
   - Click "🛑 STOP CHAOS" anytime to immediately halt

---

## 🔒 Safety & Security

### Safety Policies Enforced

| Policy | Limit | Enforcement |
|--------|-------|-------------|
| Max Duration | 60 seconds | Hard limit, cannot be exceeded |
| Chaos Types | 4 allowed types | Whitelist validation |
| Concurrent Experiments | 1 maximum | Lock prevents overlaps |
| Auto-Stop Threshold | 90% error rate | Automatic emergency stop |
| Target Environment | Localhost only | No external IPs allowed |

### Security Features
✅ All experiments fully logged to audit trail  
✅ Emergency kill switch always available  
✅ Auto-recovery on completion/failure  
✅ Authorization banner on all UIs  
✅ CORS restricted to localhost origins  

### Audit Trail
Every action is logged with:
- Timestamp
- Action type (SAFETY_CHECK, REGISTER, etc.)
- Experiment ID
- Decision and rationale
- Violations (if any)

---

## 📡 API Reference

### Main Endpoints

#### **POST /experiment/start**
Start a new chaos experiment.

**Request Body**:
```json
{
  "chaos_type": "latency",
  "duration": 30,
  "intensity": 0.7,
  "target_url": "http://localhost:8001"
}
```

**Response**:
```json
{
  "status": "started",
  "experiment_id": "exp_a1b2c3d4",
  "chaos_type": "latency",
  "duration": 30,
  "message": "Experiment initiated - running safety checks"
}
```

#### **POST /experiment/stop**
Emergency stop current experiment.

**Response**:
```json
{
  "status": "stopped",
  "experiment_id": "exp_a1b2c3d4",
  "message": "Experiment stopped and system recovered"
}
```

#### **GET /experiment/status**
Get real-time experiment status.

**Response**:
```json
{
  "experiment_id": "exp_a1b2c3d4",
  "state": "RUNNING",
  "elapsed_time": 15.2,
  "remaining_time": 14.8,
  "current_error_rate": 0.15,
  "current_latency_ms": 450.3,
  "current_availability": 85.0,
  "message": "Chaos active - monitoring system"
}
```

#### **GET /experiment/results**
Get complete results (after completion).

**Response**: Includes telemetry, score, and recommendations.

---

## 🛠️ Troubleshooting

### Common Issues

**❌ Backend won't start**
```bash
# Check Python version
python --version  # Should be 3.10+

# Reinstall dependencies
pip install -r requirements.txt --force-reinstall
```

**❌ Frontend won't start**
```bash
# Check Node version
node --version  # Should be 18+

# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install
```

**❌ Connection errors**
- Ensure all 3 services are running (target app, orchestrator, frontend)
- Check ports 8000, 8001, 5173 are not in use
- Verify CORS settings in `main.py`

**❌ Experiment fails to start**
- Check target app is responding: `curl http://localhost:8001/health`
- Review safety policy violations in console logs
- Ensure no other experiment is running

---

## 📊 Project Structure

```
Crazy_Monk/
├── backend/
│   ├── main.py                    # Main FastAPI server
│   ├── orchestrator.py            # Experiment lifecycle manager
│   ├── safety.py                  # Policy & safety controller
│   ├── chaos_engine.py            # Chaos injection logic
│   ├── telemetry.py               # Metrics collection
│   ├── scoring.py                 # Resilience scoring
│   ├── recommendations.py         # AI recommendations
│   ├── demo_target_app.py         # Target application
│   └── requirements.txt           # Python dependencies
│
├── frontend/
│   ├── src/
│   │   ├── App.jsx                # Main React app
│   │   ├── Dashboard.jsx          # Header & warnings
│   │   ├── ExperimentForm.jsx     # Experiment config
│   │   ├── StatusPanel.jsx        # Real-time status
│   │   ├── Results.jsx            # Score & analysis
│   │   ├── Recommendations.jsx    # Improvement suggestions
│   │   ├── api.js                 # API client
│   │   ├── index.css              # Design system
│   │   └── main.jsx               # React entry point
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
│
└── README.md
```

---

## 🎨 UI Design Highlights

- **Glassmorphism Effects**: Modern frosted glass aesthetic
- **Gradient Backgrounds**: Dynamic, animated color gradients
- **Real-Time Updates**: 1-second polling for live metrics
- **Micro-Animations**: Smooth transitions and hover effects
- **Responsive Design**: Works on desktop and tablet
- **Dark Theme**: Easy on the eyes for long testing sessions

---

## 🧪 Testing Scenarios

### Scenario 1: Latency Resilience
- **Chaos**: Latency injection (5s delay)
- **Expected**: Requests slow but don't fail
- **Score**: Tests stability and timeout handling

### Scenario 2: Error Handling
- **Chaos**: Invalid input (error injection)
- **Expected**: System handles errors gracefully
- **Score**: Tests retry logic and circuit breakers

### Scenario 3: Service Failure
- **Chaos**: Kill service
- **Expected**: Auto-recovery kicks in
- **Score**: Tests health checks and auto-healing

### Scenario 4: CPU Stress
- **Chaos**: CPU stress
- **Expected**: System degrades but recovers
- **Score**: Tests resource management

---

## 🚧 Known Limitations (v0.1)

- ⚠️ Demo environment only - not production-ready
- ⚠️ Single-node testing only (no distributed systems)
- ⚠️ Simple telemetry (no distributed tracing)
- ⚠️ Rule-based recommendations (no ML yet)
- ⚠️ Local storage only (no database persistence)

---

## 🔮 Future Enhancements (v0.2+)

- [ ] Docker Compose setup for one-command deployment
- [ ] Advanced chaos types (network partition, disk I/O)
- [ ] Multi-service chaos experiments
- [ ] ML-powered recommendation engine
- [ ] Database persistence for experiment history
- [ ] Advanced analytics and trend visualization
- [ ] Slack/email notifications
- [ ] Load testing integration

---

## 📄 License

This is a demo prototype for educational and testing purposes.

**⚠️ Use Responsibly**:
- Only on authorized systems
- Never on production without approval
- Always with proper safety controls
- Full transparency with stakeholders

---

## 🤝 Contributing

This is a proof-of-concept demo. For production chaos engineering, consider:
- [Chaos Mesh](https://chaos-mesh.org/)
- [Litmus Chaos](https://litmuschaos.io/)
- [Gremlin](https://www.gremlin.com/)
- [AWS Fault Injection Simulator](https://aws.amazon.com/fis/)

---

## 📞 Support

For questions or issues with this demo:
1. Check the troubleshooting section above
2. Review console logs in browser and terminal
3. Verify all services are running on correct ports
4. Check API docs at `http://localhost:8000/docs`

---

**Built with 💜 for Chaos Engineering Education**

*Remember: The goal of chaos engineering is to build confidence in your system's ability to withstand turbulent conditions in production.*
