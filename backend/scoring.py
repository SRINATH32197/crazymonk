"""
Judge & Scoring Engine - Calculates resilience scores

This module analyzes telemetry data and produces a resilience score
with detailed breakdown and pass/fail classification.
"""

from typing import Dict, Optional
from pydantic import BaseModel
from enum import Enum
from telemetry import TelemetryReport


class ScoreClassification(str, Enum):
    PASS = "PASS"
    DEGRADED = "DEGRADED"
    FAILED = "FAILED"


class ComponentScore(BaseModel):
    component: str
    score: float
    weight: float
    weighted_score: float
    details: str


class ResilienceScore(BaseModel):
    total_score: float
    classification: ScoreClassification
    
    # Component scores
    recovery_score: ComponentScore
    error_rate_score: ComponentScore
    availability_score: ComponentScore
    stability_score: ComponentScore
    
    # Summary
    strengths: list[str]
    weaknesses: list[str]
    summary: str


class ScoringEngine:
    """
    Calculates resilience scores based on telemetry data
    
    Scoring algorithm:
    - 40% Recovery Time (faster recovery = higher score)
    - 30% Error Rate (fewer errors = higher score)
    - 20% Availability (higher uptime = higher score)
    - 10% Stability (consistent performance = higher score)
    """
    
    # Scoring weights
    WEIGHTS = {
        "recovery": 0.40,
        "error_rate": 0.30,
        "availability": 0.20,
        "stability": 0.10
    }
    
    # Thresholds
    PASS_THRESHOLD = 70
    DEGRADED_THRESHOLD = 40
    
    def calculate_score(self, telemetry: TelemetryReport) -> ResilienceScore:
        """
        Calculate comprehensive resilience score from telemetry data
        """
        
        # Calculate component scores
        recovery_score = self._score_recovery_time(telemetry)
        error_rate_score = self._score_error_rate(telemetry)
        availability_score = self._score_availability(telemetry)
        stability_score = self._score_stability(telemetry)
        
        # Calculate total weighted score
        total_score = (
            recovery_score.weighted_score +
            error_rate_score.weighted_score +
            availability_score.weighted_score +
            stability_score.weighted_score
        )
        
        # Classify score
        classification = self._classify_score(total_score)
        
        # Analyze strengths and weaknesses
        strengths, weaknesses = self._analyze_performance(
            recovery_score, error_rate_score, availability_score, stability_score
        )
        
        # Generate summary
        summary = self._generate_summary(total_score, classification, telemetry)
        
        return ResilienceScore(
            total_score=round(total_score, 2),
            classification=classification,
            recovery_score=recovery_score,
            error_rate_score=error_rate_score,
            availability_score=availability_score,
            stability_score=stability_score,
            strengths=strengths,
            weaknesses=weaknesses,
            summary=summary
        )
    
    def _score_recovery_time(self, telemetry: TelemetryReport) -> ComponentScore:
        """
        Score recovery time (40% weight)
        
        Faster recovery = higher score
        - < 5s: 100
        - 5-10s: 80
        - 10-20s: 60
        - 20-30s: 40
        - > 30s: 20
        """
        recovery_time = telemetry.recovery_time_seconds
        
        if recovery_time is None:
            # No recovery detected - very bad
            score = 10
            details = "System did not recover during observation period"
        elif recovery_time < 5:
            score = 100
            details = f"Excellent recovery time: {recovery_time:.1f}s"
        elif recovery_time < 10:
            score = 80
            details = f"Good recovery time: {recovery_time:.1f}s"
        elif recovery_time < 20:
            score = 60
            details = f"Moderate recovery time: {recovery_time:.1f}s"
        elif recovery_time < 30:
            score = 40
            details = f"Slow recovery time: {recovery_time:.1f}s"
        else:
            score = 20
            details = f"Very slow recovery time: {recovery_time:.1f}s"
        
        weighted = score * self.WEIGHTS["recovery"]
        
        return ComponentScore(
            component="Recovery Time",
            score=score,
            weight=self.WEIGHTS["recovery"],
            weighted_score=weighted,
            details=details
        )
    
    def _score_error_rate(self, telemetry: TelemetryReport) -> ComponentScore:
        """
        Score error rate (30% weight)
        
        Lower error rate = higher score
        - < 10%: 100
        - 10-25%: 80
        - 25-50%: 60
        - 50-75%: 40
        - > 75%: 20
        """
        error_rate = telemetry.error_rate * 100  # Convert to percentage
        
        if error_rate < 10:
            score = 100
            details = f"Excellent error rate: {error_rate:.1f}%"
        elif error_rate < 25:
            score = 80
            details = f"Good error rate: {error_rate:.1f}%"
        elif error_rate < 50:
            score = 60
            details = f"Moderate error rate: {error_rate:.1f}%"
        elif error_rate < 75:
            score = 40
            details = f"High error rate: {error_rate:.1f}%"
        else:
            score = 20
            details = f"Very high error rate: {error_rate:.1f}%"
        
        weighted = score * self.WEIGHTS["error_rate"]
        
        return ComponentScore(
            component="Error Rate",
            score=score,
            weight=self.WEIGHTS["error_rate"],
            weighted_score=weighted,
            details=details
        )
    
    def _score_availability(self, telemetry: TelemetryReport) -> ComponentScore:
        """
        Score availability (20% weight)
        
        Higher availability = higher score
        - > 95%: 100
        - 90-95%: 80
        - 75-90%: 60
        - 50-75%: 40
        - < 50%: 20
        """
        availability = telemetry.availability_percentage
        
        if availability > 95:
            score = 100
            details = f"Excellent availability: {availability:.1f}%"
        elif availability > 90:
            score = 80
            details = f"Good availability: {availability:.1f}%"
        elif availability > 75:
            score = 60
            details = f"Moderate availability: {availability:.1f}%"
        elif availability > 50:
            score = 40
            details = f"Low availability: {availability:.1f}%"
        else:
            score = 20
            details = f"Very low availability: {availability:.1f}%"
        
        weighted = score * self.WEIGHTS["availability"]
        
        return ComponentScore(
            component="Availability",
            score=score,
            weight=self.WEIGHTS["availability"],
            weighted_score=weighted,
            details=details
        )
    
    def _score_stability(self, telemetry: TelemetryReport) -> ComponentScore:
        """
        Score stability (10% weight)
        
        More consistent performance = higher score
        Uses P95/median ratio as stability indicator
        """
        p95 = telemetry.p95_latency_ms
        median = telemetry.median_latency_ms
        
        if median == 0:
            ratio = 1
        else:
            ratio = p95 / median
        
        # Lower ratio = more stable
        if ratio < 2:
            score = 100
            details = f"Very stable performance (P95/median: {ratio:.1f})"
        elif ratio < 4:
            score = 80
            details = f"Stable performance (P95/median: {ratio:.1f})"
        elif ratio < 8:
            score = 60
            details = f"Moderate stability (P95/median: {ratio:.1f})"
        elif ratio < 15:
            score = 40
            details = f"Unstable performance (P95/median: {ratio:.1f})"
        else:
            score = 20
            details = f"Very unstable performance (P95/median: {ratio:.1f})"
        
        weighted = score * self.WEIGHTS["stability"]
        
        return ComponentScore(
            component="Stability",
            score=score,
            weight=self.WEIGHTS["stability"],
            weighted_score=weighted,
            details=details
        )
    
    def _classify_score(self, total_score: float) -> ScoreClassification:
        """Classify score into PASS/DEGRADED/FAILED"""
        if total_score >= self.PASS_THRESHOLD:
            return ScoreClassification.PASS
        elif total_score >= self.DEGRADED_THRESHOLD:
            return ScoreClassification.DEGRADED
        else:
            return ScoreClassification.FAILED
    
    def _analyze_performance(
        self,
        recovery: ComponentScore,
        error_rate: ComponentScore,
        availability: ComponentScore,
        stability: ComponentScore
    ) -> tuple[list[str], list[str]]:
        """Identify strengths and weaknesses"""
        
        components = [recovery, error_rate, availability, stability]
        strengths = []
        weaknesses = []
        
        for comp in components:
            if comp.score >= 80:
                strengths.append(f"{comp.component}: {comp.details}")
            elif comp.score < 60:
                weaknesses.append(f"{comp.component}: {comp.details}")
        
        return strengths, weaknesses
    
    def _generate_summary(
        self,
        total_score: float,
        classification: ScoreClassification,
        telemetry: TelemetryReport
    ) -> str:
        """Generate human-readable summary"""
        
        if classification == ScoreClassification.PASS:
            return f"System demonstrated good resilience with a score of {total_score:.1f}/100. The system handled chaos well and recovered effectively."
        
        elif classification == ScoreClassification.DEGRADED:
            return f"System showed degraded resilience with a score of {total_score:.1f}/100. While the system survived, there are clear areas for improvement in handling failures."
        
        else:
            return f"System failed resilience testing with a score of {total_score:.1f}/100. Critical weaknesses were exposed that require immediate attention."


# Global scoring engine instance
scoring_engine = ScoringEngine()
