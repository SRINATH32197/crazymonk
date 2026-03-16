"""
Chaos Injection Engine - Implements various chaos types

This module contains the core chaos injection logic for different chaos types.
All chaos operations are reversible, time-bound, and fully logged.
"""

import time
import asyncio
import httpx
from typing import Dict, Any, Optional
from datetime import datetime
from pydantic import BaseModel
from enum import Enum


class ChaosStatus(str, Enum):
    IDLE = "idle"
    INJECTING = "injecting"
    ACTIVE = "active"
    RECOVERING = "recovering"
    COMPLETED = "completed"
    STOPPED = "stopped"


class ChaosInjection(BaseModel):
    chaos_type: str
    duration: int
    intensity: float = 0.7
    target_url: str = "http://localhost:8001"


class ChaosResult(BaseModel):
    status: str
    chaos_type: str
    started_at: str
    ended_at: Optional[str] = None
    duration: float
    injected: bool
    recovered: bool
    error: Optional[str] = None


class ChaosEngine:
    """
    Main chaos injection engine
    
    Supports 4 chaos types:
    - Latency: Adds delay to requests
    - CPU: Creates CPU stress
    - Kill: Simulates service failure
    - Invalid Input: Sends malformed requests
    """
    
    def __init__(self):
        self.current_chaos: Optional[ChaosInjection] = None
        self.status = ChaosStatus.IDLE
        self.chaos_task: Optional[asyncio.Task] = None
        self.log: List[Dict[str, Any]] = []
    
    async def inject_chaos(self, injection: ChaosInjection) -> Dict[str, Any]:
        """
        Inject chaos into the target system
        
        This is the main entry point for chaos injection.
        Returns immediately after starting the chaos process.
        """
        
        if self.status not in [ChaosStatus.IDLE, ChaosStatus.COMPLETED, ChaosStatus.STOPPED]:
            return {
                "status": "error",
                "message": f"Cannot inject chaos: engine is {self.status}"
            }
        
        self.current_chaos = injection
        self.status = ChaosStatus.INJECTING
        
        # Start chaos in background
        self.chaos_task = asyncio.create_task(self._run_chaos_lifecycle(injection))
        
        return {
            "status": "started",
            "chaos_type": injection.chaos_type,
            "duration": injection.duration,
            "message": "Chaos injection initiated"
        }
    
    async def stop_chaos(self) -> Dict[str, Any]:
        """
        Emergency stop - immediately halt chaos and trigger recovery
        """
        if self.status == ChaosStatus.IDLE:
            return {"status": "error", "message": "No active chaos to stop"}
        
        self._log("Emergency stop triggered")
        
        # Cancel the chaos task if running
        if self.chaos_task and not self.chaos_task.done():
            self.chaos_task.cancel()
            try:
                await self.chaos_task
            except asyncio.CancelledError:
                pass
        
        # Force recovery
        await self._recover_target()
        
        self.status = ChaosStatus.STOPPED
        
        return {
            "status": "stopped",
            "message": "Chaos stopped and system recovered"
        }
    
    def get_status(self) -> Dict[str, Any]:
        """Get current chaos engine status"""
        return {
            "status": self.status,
            "current_chaos": self.current_chaos.dict() if self.current_chaos else None,
            "log_entries": len(self.log)
        }
    
    async def _run_chaos_lifecycle(self, injection: ChaosInjection) -> ChaosResult:
        """
        Run the complete chaos lifecycle:
        1. Inject chaos
        2. Wait for duration
        3. Recover
        """
        started_at = datetime.now().isoformat()
        injected = False
        recovered = False
        error = None
        
        try:
            # Phase 1: Inject chaos
            self._log(f"Injecting {injection.chaos_type} chaos for {injection.duration}s")
            inject_success = await self._inject_chaos_by_type(injection)
            injected = inject_success
            
            if not inject_success:
                raise Exception(f"Failed to inject {injection.chaos_type} chaos")
            
            self.status = ChaosStatus.ACTIVE
            self._log(f"Chaos active: {injection.chaos_type}")
            
            # Phase 2: Wait for duration (or until cancelled)
            await asyncio.sleep(injection.duration)
            
            # Phase 3: Recover
            self.status = ChaosStatus.RECOVERING
            self._log("Initiating recovery")
            recovery_success = await self._recover_target()
            recovered = recovery_success
            
            self.status = ChaosStatus.COMPLETED
            self._log("Chaos lifecycle completed")
            
        except asyncio.CancelledError:
            self._log("Chaos cancelled - forcing recovery")
            await self._recover_target()
            self.status = ChaosStatus.STOPPED
            raise
            
        except Exception as e:
            error = str(e)
            self._log(f"Error in chaos lifecycle: {error}")
            await self._recover_target()
            self.status = ChaosStatus.COMPLETED
        
        ended_at = datetime.now().isoformat()
        
        return ChaosResult(
            status="completed",
            chaos_type=injection.chaos_type,
            started_at=started_at,
            ended_at=ended_at,
            duration=injection.duration,
            injected=injected,
            recovered=recovered,
            error=error
        )
    
    async def _inject_chaos_by_type(self, injection: ChaosInjection) -> bool:
        """
        Inject specific type of chaos
        
        Returns True if successful, False otherwise
        """
        try:
            async with httpx.AsyncClient() as client:
                if injection.chaos_type == "latency":
                    response = await client.post(
                        f"{injection.target_url}/chaos/inject",
                        params={"chaos_type": "latency", "intensity": injection.intensity}
                    )
                    
                elif injection.chaos_type == "cpu":
                    response = await client.post(
                        f"{injection.target_url}/chaos/inject",
                        params={"chaos_type": "cpu", "intensity": injection.intensity}
                    )
                    
                elif injection.chaos_type == "kill":
                    response = await client.post(
                        f"{injection.target_url}/chaos/inject",
                        params={"chaos_type": "kill", "intensity": 1.0}
                    )
                    
                elif injection.chaos_type == "invalid_input":
                    # For invalid input, we inject error chaos
                    response = await client.post(
                        f"{injection.target_url}/chaos/inject",
                        params={"chaos_type": "error", "intensity": injection.intensity}
                    )
                
                else:
                    self._log(f"Unknown chaos type: {injection.chaos_type}")
                    return False
                
                return response.status_code == 200
                
        except Exception as e:
            self._log(f"Failed to inject chaos: {str(e)}")
            return False
    
    async def _recover_target(self) -> bool:
        """
        Trigger recovery on target system
        
        Returns True if successful, False otherwise
        """
        try:
            async with httpx.AsyncClient() as client:
                target_url = self.current_chaos.target_url if self.current_chaos else "http://localhost:8001"
                response = await client.post(f"{target_url}/chaos/recover")
                return response.status_code == 200
        except Exception as e:
            self._log(f"Recovery failed: {str(e)}")
            return False
    
    def _log(self, message: str) -> None:
        """Add entry to chaos engine log"""
        self.log.append({
            "timestamp": datetime.now().isoformat(),
            "message": message,
            "status": self.status
        })


# Global chaos engine instance
chaos_engine = ChaosEngine()
