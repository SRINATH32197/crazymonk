"""
Demo Target Application - The service under chaos testing

This is a simple FastAPI application that serves as the target for chaos experiments.
It has normal behavior and degrades under chaos, then auto-recovers.
"""

import time
import random
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from typing import Dict, Any
import uvicorn

app = FastAPI(title="Demo Target App")

# Simulated state
class AppState:
    def __init__(self):
        self.is_healthy = True
        self.latency_multiplier = 1.0
        self.error_rate = 0.0
        self.cpu_load = 0.0
        
state = AppState()


class ProcessRequest(BaseModel):
    data: str
    operation: str = "process"


class HealthResponse(BaseModel):
    status: str
    latency_ms: float
    error_rate: float
    cpu_load: float


@app.get("/health", response_model=HealthResponse)
async def health_check() -> HealthResponse:
    """Health check endpoint - returns current system state"""
    base_latency = 50  # Base 50ms
    actual_latency = base_latency * state.latency_multiplier
    
    # Simulate processing time
    time.sleep(actual_latency / 1000.0)
    
    return HealthResponse(
        status="healthy" if state.is_healthy else "degraded",
        latency_ms=actual_latency,
        error_rate=state.error_rate,
        cpu_load=state.cpu_load
    )


@app.post("/process")
async def process_data(request: ProcessRequest) -> Dict[str, Any]:
    """Process endpoint - simulates workload processing"""
    
    # Simulate latency chaos
    base_processing_time = 0.1  # 100ms
    actual_time = base_processing_time * state.latency_multiplier
    time.sleep(actual_time)
    
    # Simulate CPU stress
    if state.cpu_load > 0.5:
        # Busy loop to simulate CPU load
        end_time = time.time() + (state.cpu_load * 0.5)
        count = 0
        while time.time() < end_time:
            count += 1
    
    # Simulate error injection
    if random.random() < state.error_rate:
        raise HTTPException(status_code=500, detail="Chaos-induced error")
    
    return {
        "status": "success",
        "processed": request.data,
        "operation": request.operation,
        "processing_time_ms": actual_time * 1000,
        "timestamp": time.time()
    }


@app.post("/chaos/inject")
async def inject_chaos(chaos_type: str, intensity: float = 0.5) -> Dict[str, str]:
    """Internal endpoint to inject chaos (called by chaos engine)"""
    
    if chaos_type == "latency":
        state.latency_multiplier = 1 + (intensity * 10)  # Up to 10x latency
        return {"status": "injected", "type": "latency", "multiplier": state.latency_multiplier}
    
    elif chaos_type == "cpu":
        state.cpu_load = intensity
        return {"status": "injected", "type": "cpu", "load": state.cpu_load}
    
    elif chaos_type == "error":
        state.error_rate = intensity
        return {"status": "injected", "type": "error", "rate": state.error_rate}
    
    elif chaos_type == "kill":
        state.is_healthy = False
        return {"status": "injected", "type": "kill", "healthy": False}
    
    return {"status": "unknown chaos type"}


@app.post("/chaos/recover")
async def recover_from_chaos() -> Dict[str, str]:
    """Internal endpoint to recover from chaos"""
    state.is_healthy = True
    state.latency_multiplier = 1.0
    state.error_rate = 0.0
    state.cpu_load = 0.0
    
    return {"status": "recovered", "healthy": True}


if __name__ == "__main__":
    print("[TARGET] Starting Demo Target Application on port 8001...")
    print("[WARNING] This service will be subjected to chaos testing")
    uvicorn.run(app, host="0.0.0.0", port=8001)
