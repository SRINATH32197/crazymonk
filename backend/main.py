"""
CrazyMonk Main Application - FastAPI server with all endpoints

This is the main entry point for the CrazyMonk backend.
Exposes all APIs for the frontend to consume.
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from orchestrator import orchestrator, ExperimentRequest

# Create FastAPI app
app = FastAPI(
    title="CrazyMonk - Chaos Engineering Platform",
    description="AI-driven, policy-controlled chaos testing with safety guardrails",
    version="0.1.0"
)

# Configure CORS for frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000", "*"],  # Frontend URLs
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
async def root():
    """API root endpoint"""
    return {
        "service": "CrazyMonk Chaos Orchestrator",
        "version": "0.1.0",
        "status": "operational",
        "warning": "[WARNING] Authorized demo testing only - No production systems"
    }


@app.post("/experiment/start")
async def start_experiment(request: ExperimentRequest):
    """
    Start a new chaos experiment
    
    Request body:
    - chaos_type: "latency", "cpu", "kill", or "invalid_input"
    - duration: seconds (5-60)
    - intensity: 0.0-1.0 (default 0.7)
    - target_url: target system URL (default localhost:8001)
    """
    result = await orchestrator.start_experiment(request)
    return result


@app.post("/experiment/stop")
async def stop_experiment():
    """
    Emergency stop - immediately halt current experiment
    
    This is the kill switch that stops chaos and triggers recovery.
    """
    result = await orchestrator.stop_experiment()
    return result


@app.get("/experiment/status")
async def get_experiment_status():
    """
    Get current experiment status with real-time metrics
    
    Returns:
    - experiment_id
    - state (IDLE, RUNNING, COMPLETED, etc.)
    - elapsed/remaining time
    - real-time metrics (latency, error rate, availability)
    - results if completed
    """
    status = orchestrator.get_status()
    return status


@app.get("/experiment/results")
async def get_experiment_results():
    """
    Get complete experiment results
    
    Returns:
    - Telemetry report (all metrics)
    - Resilience score (0-100)
    - Recommendations (actionable improvements)
    
    Only available after experiment completes.
    """
    results = orchestrator.get_results()
    return results


@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {
        "status": "healthy",
        "service": "orchestrator",
        "components": {
            "safety_controller": "operational",
            "chaos_engine": "operational",
            "telemetry_collector": "operational",
            "scoring_engine": "operational",
            "recommendation_engine": "operational"
        }
    }


if __name__ == "__main__":
    import uvicorn
    
    print("=" * 60)
    print("[CRAZYMONK] Chaos Engineering Platform")
    print("=" * 60)
    print("[WARNING] Authorized demo testing only")
    print("[INFO] This service orchestrates controlled chaos experiments")
    print("-" * 60)
    print("[MAIN] Main Orchestrator: http://localhost:8000")
    print("[DOCS] API Docs: http://localhost:8000/docs")
    print("[TARGET] Target App: http://localhost:8001 (start separately)")
    print("=" * 60)
    print()
    
    uvicorn.run(app, host="0.0.0.0", port=8000)
