"""
Chaos Orchestrator - Main service coordinating all chaos experiments

This is the central service that manages the complete chaos testing lifecycle:
IDLE → PLANNED → SAFETY_CHECK → RUNNING → OBSERVING → SCORING → COMPLETED
"""

import uuid
import asyncio
from typing import Dict, Any, Optional
from datetime import datetime
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from enum import Enum

# Import all components
from safety import safety_controller, SafetyDecision
from chaos_engine import chaos_engine, ChaosInjection
from telemetry import telemetry_collector
from scoring import scoring_engine
from recommendations import recommendation_engine


class ExperimentState(str, Enum):
    IDLE = "IDLE"
    PLANNED = "PLANNED"
    SAFETY_CHECK = "SAFETY_CHECK"
    RUNNING = "RUNNING"
    OBSERVING = "OBSERVING"
    SCORING = "SCORING"
    COMPLETED = "COMPLETED"
    STOPPED = "STOPPED"
    FAILED = "FAILED"


class ExperimentRequest(BaseModel):
    chaos_type: str
    duration: int
    intensity: float = 0.7
    target_url: str = "http://localhost:8001"


class ExperimentStatus(BaseModel):
    experiment_id: str
    state: ExperimentState
    chaos_type: Optional[str] = None
    duration: Optional[int] = None
    elapsed_time: float = 0
    remaining_time: float = 0
    
    # Real-time metrics (from telemetry)
    current_error_rate: float = 0
    current_latency_ms: float = 0
    current_availability: float = 100
    
    # Results (available after completion)
    resilience_score: Optional[float] = None
    classification: Optional[str] = None
    recommendations_count: Optional[int] = None
    
    message: str = ""


class ChaosOrchestrator:
    """
    Main orchestrator managing the complete experiment lifecycle
    """
    
    def __init__(self):
        self.current_experiment_id: Optional[str] = None
        self.current_state = ExperimentState.IDLE
        self.current_request: Optional[ExperimentRequest] = None
        self.start_time: Optional[float] = None
        
        # Stored results
        self.telemetry_report = None
        self.resilience_score = None
        self.recommendations = None
        
        # Background task
        self.experiment_task: Optional[asyncio.Task] = None
    
    async def start_experiment(self, request: ExperimentRequest) -> Dict[str, Any]:
        """
        Start a new chaos experiment
        
        Returns experiment ID and initial status
        """
        
        # Check if already running
        if self.current_state not in [ExperimentState.IDLE, ExperimentState.COMPLETED, ExperimentState.STOPPED, ExperimentState.FAILED]:
            raise HTTPException(
                status_code=409,
                detail=f"Experiment already in progress (state: {self.current_state})"
            )
        
        # Generate experiment ID
        experiment_id = f"exp_{uuid.uuid4().hex[:8]}"
        
        # Transition to PLANNED
        self.current_experiment_id = experiment_id
        self.current_state = ExperimentState.PLANNED
        self.current_request = request
        self.start_time = None
        
        # Clear previous results
        self.telemetry_report = None
        self.resilience_score = None
        self.recommendations = None
        
        # Start experiment lifecycle in background
        self.experiment_task = asyncio.create_task(
            self._run_experiment_lifecycle(experiment_id, request)
        )
        
        return {
            "status": "started",
            "experiment_id": experiment_id,
            "chaos_type": request.chaos_type,
            "duration": request.duration,
            "message": "Experiment initiated - running safety checks"
        }
    
    async def stop_experiment(self) -> Dict[str, Any]:
        """
        Emergency stop - immediately halt experiment
        """
        
        if self.current_state == ExperimentState.IDLE:
            raise HTTPException(
                status_code=400,
                detail="No active experiment to stop"
            )
        
        # Cancel experiment task
        if self.experiment_task and not self.experiment_task.done():
            self.experiment_task.cancel()
            try:
                await self.experiment_task
            except asyncio.CancelledError:
                pass
        
        # Stop chaos
        await chaos_engine.stop_chaos()
        
        # Stop telemetry if running
        if telemetry_collector.is_collecting:
            await telemetry_collector.stop_collection()
        
        # Unregister from safety controller
        if self.current_experiment_id:
            safety_controller.unregister_experiment(self.current_experiment_id)
        
        self.current_state = ExperimentState.STOPPED
        
        return {
            "status": "stopped",
            "experiment_id": self.current_experiment_id,
            "message": "Experiment stopped and system recovered"
        }
    
    def get_status(self) -> ExperimentStatus:
        """
        Get current experiment status with real-time metrics
        """
        
        status = ExperimentStatus(
            experiment_id=self.current_experiment_id or "none",
            state=self.current_state,
            chaos_type=self.current_request.chaos_type if self.current_request else None,
            duration=self.current_request.duration if self.current_request else None
        )
        
        # Calculate timing
        if self.start_time:
            import time
            elapsed = time.time() - self.start_time
            status.elapsed_time = elapsed
            
            if self.current_request:
                remaining = max(0, self.current_request.duration - elapsed)
                status.remaining_time = remaining
        
        # Add real-time metrics from latest telemetry
        if telemetry_collector.metrics:
            latest = telemetry_collector.metrics[-1]
            status.current_latency_ms = latest.latency_ms
            status.current_error_rate = 1.0 if latest.error else 0.0
            status.current_availability = 100.0 if latest.availability else 0.0
        
        # Add results if available
        if self.resilience_score:
            status.resilience_score = self.resilience_score.total_score
            status.classification = self.resilience_score.classification
        
        if self.recommendations:
            status.recommendations_count = self.recommendations.total_recommendations
        
        # Set message based on state
        status.message = self._get_state_message()
        
        return status
    
    async def _run_experiment_lifecycle(
        self,
        experiment_id: str,
        request: ExperimentRequest
    ) -> None:
        """
        Run the complete experiment lifecycle
        """
        
        try:
            # Phase 1: Safety Check
            self.current_state = ExperimentState.SAFETY_CHECK
            
            safety_result = safety_controller.check_experiment_safety(
                chaos_type=request.chaos_type,
                duration=request.duration,
                experiment_id=experiment_id
            )
            
            if safety_result.decision == SafetyDecision.BLOCK:
                self.current_state = ExperimentState.FAILED
                raise Exception(f"Safety check failed: {safety_result.reason}")
            
            # Register experiment
            safety_controller.register_experiment(experiment_id)
            
            # Phase 2: Start Telemetry Collection
            self.current_state = ExperimentState.OBSERVING
            await telemetry_collector.start_collection(experiment_id)
            
            # Small delay to establish baseline
            await asyncio.sleep(3)
            
            # Phase 3: Inject Chaos
            self.current_state = ExperimentState.RUNNING
            self.start_time = asyncio.get_event_loop().time()
            
            injection = ChaosInjection(
                chaos_type=request.chaos_type,
                duration=request.duration,
                intensity=request.intensity,
                target_url=request.target_url
            )
            
            await chaos_engine.inject_chaos(injection)
            
            # Wait for chaos to complete (with monitoring)
            await self._monitor_experiment(request.duration)
            
            # Phase 4: Stop Telemetry
            self.telemetry_report = await telemetry_collector.stop_collection()
            
            # Phase 5: Calculate Score
            self.current_state = ExperimentState.SCORING
            self.resilience_score = scoring_engine.calculate_score(self.telemetry_report)
            
            # Phase 6: Generate Recommendations
            self.recommendations = recommendation_engine.generate_recommendations(
                self.telemetry_report,
                self.resilience_score
            )
            
            # Phase 7: Complete
            self.current_state = ExperimentState.COMPLETED
            safety_controller.unregister_experiment(experiment_id)
            
        except asyncio.CancelledError:
            self.current_state = ExperimentState.STOPPED
            raise
            
        except Exception as e:
            self.current_state = ExperimentState.FAILED
            print(f"Experiment failed: {str(e)}")
            
            # Cleanup
            if telemetry_collector.is_collecting:
                await telemetry_collector.stop_collection()
            
            safety_controller.unregister_experiment(experiment_id)
    
    async def _monitor_experiment(self, duration: int) -> None:
        """
        Monitor experiment and check for auto-stop conditions
        """
        
        check_interval = 2  # Check every 2 seconds
        elapsed = 0
        
        while elapsed < duration:
            await asyncio.sleep(check_interval)
            elapsed += check_interval
            
            # Check for auto-stop conditions
            if telemetry_collector.metrics:
                recent_errors = [m for m in telemetry_collector.metrics[-10:] if m.error]
                error_rate = len(recent_errors) / min(len(telemetry_collector.metrics), 10)
                
                should_stop, reason = safety_controller.should_auto_stop(error_rate)
                
                if should_stop:
                    print(f"Auto-stop triggered: {reason}")
                    await chaos_engine.stop_chaos()
                    break
    
    def _get_state_message(self) -> str:
        """Get human-readable message for current state"""
        
        messages = {
            ExperimentState.IDLE: "No experiment running",
            ExperimentState.PLANNED: "Experiment planned - validating",
            ExperimentState.SAFETY_CHECK: "Running safety checks",
            ExperimentState.OBSERVING: "Establishing baseline metrics",
            ExperimentState.RUNNING: "Chaos active - monitoring system",
            ExperimentState.SCORING: "Analyzing results and calculating score",
            ExperimentState.COMPLETED: "Experiment completed successfully",
            ExperimentState.STOPPED: "Experiment stopped by user",
            ExperimentState.FAILED: "Experiment failed - check logs"
        }
        
        return messages.get(self.current_state, "Unknown state")
    
    def get_results(self) -> Dict[str, Any]:
        """Get complete experiment results"""
        
        if self.current_state not in [ExperimentState.COMPLETED, ExperimentState.STOPPED]:
            raise HTTPException(
                status_code=400,
                detail=f"Results not available - experiment is {self.current_state}"
            )
        
        if not self.resilience_score:
            raise HTTPException(
                status_code=404,
                detail="Results not found"
            )
        
        return {
            "experiment_id": self.current_experiment_id,
            "telemetry": self.telemetry_report.dict() if self.telemetry_report else None,
            "score": self.resilience_score.dict(),
            "recommendations": self.recommendations.dict() if self.recommendations else None
        }


# Global orchestrator instance
orchestrator = ChaosOrchestrator()
