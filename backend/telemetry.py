"""
Observability & Telemetry Collector - Monitors system metrics during chaos

This module collects and analyzes telemetry data to measure system resilience.
Tracks latency, errors, availability, and recovery time.
"""

import time
import asyncio
import httpx
import json
from typing import List, Dict, Any, Optional
from datetime import datetime
from pydantic import BaseModel
from statistics import mean, median


class MetricSnapshot(BaseModel):
    timestamp: float
    latency_ms: float
    error: bool
    status_code: int
    availability: bool


class TelemetryReport(BaseModel):
    experiment_id: str
    start_time: float
    end_time: float
    duration: float
    
    # Latency metrics
    avg_latency_ms: float
    median_latency_ms: float
    p95_latency_ms: float
    p99_latency_ms: float
    
    # Error metrics
    total_requests: int
    error_count: int
    error_rate: float
    
    # Availability metrics
    availability_percentage: float
    downtime_seconds: float
    
    # Recovery metrics
    recovery_time_seconds: Optional[float] = None
    chaos_detected_at: Optional[float] = None
    recovered_at: Optional[float] = None


class TelemetryCollector:
    """
    Collects telemetry data during chaos experiments
    
    Continuously probes the target system and records metrics.
    """
    
    def __init__(self, target_url: str = "http://localhost:8001"):
        self.target_url = target_url
        self.metrics: List[MetricSnapshot] = []
        self.is_collecting = False
        self.collection_task: Optional[asyncio.Task] = None
        self.experiment_id: Optional[str] = None
        self.start_time: Optional[float] = None
        self.baseline_latency: float = 100.0  # Default baseline
    
    async def start_collection(self, experiment_id: str) -> None:
        """Start collecting telemetry data"""
        if self.is_collecting:
            raise ValueError("Collection already in progress")
        
        self.experiment_id = experiment_id
        self.start_time = time.time()
        self.metrics = []
        self.is_collecting = True
        
        # Establish baseline (pre-chaos metrics)
        await self._establish_baseline()
        
        # Start continuous collection
        self.collection_task = asyncio.create_task(self._collect_loop())
    
    async def stop_collection(self) -> TelemetryReport:
        """Stop collecting and generate report"""
        if not self.is_collecting:
            raise ValueError("No collection in progress")
        
        self.is_collecting = False
        
        # Cancel collection task
        if self.collection_task and not self.collection_task.done():
            self.collection_task.cancel()
            try:
                await self.collection_task
            except asyncio.CancelledError:
                pass
        
        end_time = time.time()
        
        # Generate report
        report = self._generate_report(end_time)
        
        # Save to file
        self._save_report(report)
        
        return report
    
    async def _establish_baseline(self) -> None:
        """Establish baseline metrics before chaos"""
        baseline_samples = []
        
        for _ in range(5):
            snapshot = await self._collect_single_metric()
            if snapshot and not snapshot.error:
                baseline_samples.append(snapshot.latency_ms)
            await asyncio.sleep(0.5)
        
        if baseline_samples:
            self.baseline_latency = mean(baseline_samples)
    
    async def _collect_loop(self) -> None:
        """Continuous collection loop"""
        try:
            while self.is_collecting:
                snapshot = await self._collect_single_metric()
                if snapshot:
                    self.metrics.append(snapshot)
                await asyncio.sleep(1)  # Collect every second
        except asyncio.CancelledError:
            pass
    
    async def _collect_single_metric(self) -> Optional[MetricSnapshot]:
        """Collect a single metric snapshot"""
        try:
            start = time.time()
            
            async with httpx.AsyncClient(timeout=10.0) as client:
                response = await client.get(f"{self.target_url}/health")
                
                latency = (time.time() - start) * 1000  # Convert to ms
                
                return MetricSnapshot(
                    timestamp=time.time(),
                    latency_ms=latency,
                    error=response.status_code != 200,
                    status_code=response.status_code,
                    availability=response.status_code == 200
                )
                
        except Exception as e:
            # Request failed - count as error and unavailable
            return MetricSnapshot(
                timestamp=time.time(),
                latency_ms=10000,  # Max latency for failed requests
                error=True,
                status_code=0,
                availability=False
            )
    
    def _generate_report(self, end_time: float) -> TelemetryReport:
        """Generate telemetry report from collected metrics"""
        
        if not self.metrics:
            return self._empty_report(end_time)
        
        # Extract data
        latencies = [m.latency_ms for m in self.metrics]
        errors = [m for m in self.metrics if m.error]
        available = [m for m in self.metrics if m.availability]
        
        # Calculate latency metrics
        latencies_sorted = sorted(latencies)
        avg_latency = mean(latencies)
        median_latency = median(latencies)
        p95_index = int(len(latencies_sorted) * 0.95)
        p99_index = int(len(latencies_sorted) * 0.99)
        p95_latency = latencies_sorted[p95_index] if p95_index < len(latencies_sorted) else latencies_sorted[-1]
        p99_latency = latencies_sorted[p99_index] if p99_index < len(latencies_sorted) else latencies_sorted[-1]
        
        # Calculate error metrics
        total_requests = len(self.metrics)
        error_count = len(errors)
        error_rate = error_count / total_requests if total_requests > 0 else 0
        
        # Calculate availability
        availability_pct = (len(available) / total_requests * 100) if total_requests > 0 else 0
        downtime_seconds = (end_time - self.start_time) * (1 - availability_pct / 100)
        
        # Calculate recovery time
        recovery_time, chaos_detected_at, recovered_at = self._calculate_recovery_time()
        
        return TelemetryReport(
            experiment_id=self.experiment_id,
            start_time=self.start_time,
            end_time=end_time,
            duration=end_time - self.start_time,
            avg_latency_ms=avg_latency,
            median_latency_ms=median_latency,
            p95_latency_ms=p95_latency,
            p99_latency_ms=p99_latency,
            total_requests=total_requests,
            error_count=error_count,
            error_rate=error_rate,
            availability_percentage=availability_pct,
            downtime_seconds=downtime_seconds,
            recovery_time_seconds=recovery_time,
            chaos_detected_at=chaos_detected_at,
            recovered_at=recovered_at
        )
    
    def _calculate_recovery_time(self) -> tuple:
        """
        Calculate system recovery time
        
        Recovery time = time from chaos detection to return to baseline
        """
        if len(self.metrics) < 10:
            return None, None, None
        
        # Find when chaos was detected (latency > 2x baseline)
        chaos_threshold = self.baseline_latency * 2
        chaos_detected_at = None
        
        for metric in self.metrics:
            if metric.latency_ms > chaos_threshold or metric.error:
                chaos_detected_at = metric.timestamp
                break
        
        if not chaos_detected_at:
            return None, None, None
        
        # Find when system recovered (latency back to < 1.5x baseline for 3 consecutive samples)
        recovery_threshold = self.baseline_latency * 1.5
        recovered_at = None
        consecutive_healthy = 0
        
        for metric in self.metrics:
            if metric.timestamp <= chaos_detected_at:
                continue
            
            if metric.latency_ms < recovery_threshold and not metric.error:
                consecutive_healthy += 1
                if consecutive_healthy >= 3:
                    recovered_at = metric.timestamp
                    break
            else:
                consecutive_healthy = 0
        
        if recovered_at:
            recovery_time = recovered_at - chaos_detected_at
            return recovery_time, chaos_detected_at, recovered_at
        
        return None, chaos_detected_at, None
    
    def _empty_report(self, end_time: float) -> TelemetryReport:
        """Generate empty report when no metrics collected"""
        return TelemetryReport(
            experiment_id=self.experiment_id,
            start_time=self.start_time,
            end_time=end_time,
            duration=end_time - self.start_time,
            avg_latency_ms=0,
            median_latency_ms=0,
            p95_latency_ms=0,
            p99_latency_ms=0,
            total_requests=0,
            error_count=0,
            error_rate=0,
            availability_percentage=0,
            downtime_seconds=end_time - self.start_time
        )
    
    def _save_report(self, report: TelemetryReport) -> None:
        """Save report to JSON file"""
        filename = f"telemetry_{report.experiment_id}_{int(report.start_time)}.json"
        
        try:
            with open(filename, 'w') as f:
                json.dump(report.dict(), f, indent=2)
        except Exception as e:
            print(f"Failed to save telemetry report: {e}")


# Global telemetry collector
telemetry_collector = TelemetryCollector()
