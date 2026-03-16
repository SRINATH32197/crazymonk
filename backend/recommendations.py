"""
Recommendation Engine - Generates actionable recommendations

This module analyzes scoring and telemetry data to produce
specific, actionable recommendations for improving system resilience.
"""

from typing import List
from pydantic import BaseModel
from enum import Enum
from telemetry import TelemetryReport
from scoring import ResilienceScore, ComponentScore


class RecommendationSeverity(str, Enum):
    CRITICAL = "CRITICAL"
    HIGH = "HIGH"
    MEDIUM = "MEDIUM"
    LOW = "LOW"


class RecommendationCategory(str, Enum):
    RESILIENCE = "Resilience"
    PERFORMANCE = "Performance"
    RECOVERY = "Recovery"
    MONITORING = "Monitoring"
    ARCHITECTURE = "Architecture"


class Recommendation(BaseModel):
    title: str
    description: str
    severity: RecommendationSeverity
    category: RecommendationCategory
    rationale: str
    implementation_hints: List[str]


class RecommendationReport(BaseModel):
    experiment_id: str
    total_recommendations: int
    critical_count: int
    high_count: int
    medium_count: int
    low_count: int
    recommendations: List[Recommendation]


class RecommendationEngine:
    """
    Generates actionable recommendations based on system performance
    
    Uses rule-based analysis to identify weaknesses and suggest improvements.
    """
    
    def generate_recommendations(
        self,
        telemetry: TelemetryReport,
        score: ResilienceScore
    ) -> RecommendationReport:
        """
        Generate comprehensive recommendation report
        """
        
        recommendations = []
        
        # Analyze each component and generate relevant recommendations
        recommendations.extend(self._analyze_recovery_time(score.recovery_score, telemetry))
        recommendations.extend(self._analyze_error_rate(score.error_rate_score, telemetry))
        recommendations.extend(self._analyze_availability(score.availability_score, telemetry))
        recommendations.extend(self._analyze_stability(score.stability_score, telemetry))
        
        # Add general recommendations based on overall score
        if score.total_score < 50:
            recommendations.extend(self._critical_system_recommendations())
        
        # Count by severity
        critical = len([r for r in recommendations if r.severity == RecommendationSeverity.CRITICAL])
        high = len([r for r in recommendations if r.severity == RecommendationSeverity.HIGH])
        medium = len([r for r in recommendations if r.severity == RecommendationSeverity.MEDIUM])
        low = len([r for r in recommendations if r.severity == RecommendationSeverity.LOW])
        
        return RecommendationReport(
            experiment_id=telemetry.experiment_id,
            total_recommendations=len(recommendations),
            critical_count=critical,
            high_count=high,
            medium_count=medium,
            low_count=low,
            recommendations=recommendations
        )
    
    def _analyze_recovery_time(
        self,
        component: ComponentScore,
        telemetry: TelemetryReport
    ) -> List[Recommendation]:
        """Generate recommendations for recovery time"""
        
        recommendations = []
        
        if component.score < 60:
            if telemetry.recovery_time_seconds is None:
                recommendations.append(Recommendation(
                    title="Implement Auto-Healing Mechanisms",
                    description="System failed to recover automatically during the observation period",
                    severity=RecommendationSeverity.CRITICAL,
                    category=RecommendationCategory.RECOVERY,
                    rationale="Lack of auto-recovery means the system requires manual intervention during failures, leading to extended downtime",
                    implementation_hints=[
                        "Add health check endpoints with automatic restart triggers",
                        "Implement process supervisors (systemd, supervisord)",
                        "Add self-healing logic with exponential backoff",
                        "Configure Kubernetes liveness/readiness probes"
                    ]
                ))
            elif telemetry.recovery_time_seconds > 20:
                recommendations.append(Recommendation(
                    title="Improve Recovery Speed",
                    description=f"Recovery time of {telemetry.recovery_time_seconds:.1f}s is too slow",
                    severity=RecommendationSeverity.HIGH,
                    category=RecommendationCategory.RECOVERY,
                    rationale="Slow recovery extends downtime and impacts user experience",
                    implementation_hints=[
                        "Optimize health check frequency and sensitivity",
                        "Reduce application startup time",
                        "Implement faster failure detection mechanisms",
                        "Pre-warm backup instances or use connection pools"
                    ]
                ))
        
        return recommendations
    
    def _analyze_error_rate(
        self,
        component: ComponentScore,
        telemetry: TelemetryReport
    ) -> List[Recommendation]:
        """Generate recommendations for error handling"""
        
        recommendations = []
        
        if component.score < 70:
            error_pct = telemetry.error_rate * 100
            
            if error_pct > 50:
                recommendations.append(Recommendation(
                    title="Implement Circuit Breaker Pattern",
                    description=f"High error rate of {error_pct:.1f}% detected during chaos",
                    severity=RecommendationSeverity.CRITICAL,
                    category=RecommendationCategory.RESILIENCE,
                    rationale="Cascading failures can overwhelm the system; circuit breakers prevent this",
                    implementation_hints=[
                        "Use libraries like Resilience4j or Polly",
                        "Set failure thresholds (e.g., 50% errors triggers open circuit)",
                        "Implement half-open state for recovery testing",
                        "Add fallback responses for failed requests"
                    ]
                ))
            
            if error_pct > 25:
                recommendations.append(Recommendation(
                    title="Add Retry Logic with Exponential Backoff",
                    description="Improve fault tolerance with intelligent retry mechanisms",
                    severity=RecommendationSeverity.HIGH,
                    category=RecommendationCategory.RESILIENCE,
                    rationale=f"Error rate of {error_pct:.1f}% suggests transient failures that could be recovered with retries",
                    implementation_hints=[
                        "Implement exponential backoff (e.g., 1s, 2s, 4s, 8s)",
                        "Add jitter to prevent thundering herd",
                        "Set maximum retry attempts (3-5 recommended)",
                        "Only retry idempotent operations",
                        "Use dead letter queues for permanent failures"
                    ]
                ))
        
        return recommendations
    
    def _analyze_availability(
        self,
        component: ComponentScore,
        telemetry: TelemetryReport
    ) -> List[Recommendation]:
        """Generate recommendations for availability"""
        
        recommendations = []
        
        if component.score < 70:
            availability = telemetry.availability_percentage
            
            if availability < 75:
                recommendations.append(Recommendation(
                    title="Implement High Availability Architecture",
                    description=f"Availability of {availability:.1f}% is below acceptable threshold",
                    severity=RecommendationSeverity.CRITICAL,
                    category=RecommendationCategory.ARCHITECTURE,
                    rationale="Low availability directly impacts user experience and SLA compliance",
                    implementation_hints=[
                        "Deploy multiple redundant instances",
                        "Use load balancers with health checks",
                        "Implement active-active or active-passive failover",
                        "Consider multi-region deployment for critical services",
                        "Add database replication and failover"
                    ]
                ))
            
            if availability < 90:
                recommendations.append(Recommendation(
                    title="Enhance Health Check Mechanisms",
                    description="Improve monitoring and health detection systems",
                    severity=RecommendationSeverity.HIGH,
                    category=RecommendationCategory.MONITORING,
                    rationale="Better health checks enable faster detection and recovery",
                    implementation_hints=[
                        "Implement deep health checks (database, dependencies)",
                        "Set appropriate health check intervals (5-10s)",
                        "Add graceful degradation for partial failures",
                        "Monitor health check response times"
                    ]
                ))
        
        return recommendations
    
    def _analyze_stability(
        self,
        component: ComponentScore,
        telemetry: TelemetryReport
    ) -> List[Recommendation]:
        """Generate recommendations for performance stability"""
        
        recommendations = []
        
        if component.score < 70:
            recommendations.append(Recommendation(
                title="Add Request Timeout Configuration",
                description="Implement timeouts to prevent resource exhaustion",
                severity=RecommendationSeverity.HIGH,
                category=RecommendationCategory.PERFORMANCE,
                rationale="Unstable latency suggests requests may hang indefinitely without timeouts",
                implementation_hints=[
                    "Set connection timeouts (e.g., 5s)",
                    "Set read/write timeouts (e.g., 30s)",
                    "Implement request deadline propagation",
                    "Add timeout monitoring and alerting"
                ]
            ))
            
            if telemetry.p95_latency_ms > 1000:
                recommendations.append(Recommendation(
                    title="Implement Caching Strategy",
                    description=f"High P95 latency of {telemetry.p95_latency_ms:.0f}ms suggests performance problems",
                    severity=RecommendationSeverity.MEDIUM,
                    category=RecommendationCategory.PERFORMANCE,
                    rationale="Caching can significantly reduce latency for repeated requests",
                    implementation_hints=[
                        "Add Redis or Memcached for distributed caching",
                        "Implement cache-aside pattern",
                        "Set appropriate TTL values",
                        "Cache frequently accessed data",
                        "Use CDN for static content"
                    ]
                ))
        
        return recommendations
    
    def _critical_system_recommendations(self) -> List[Recommendation]:
        """Recommendations for critically failing systems"""
        
        return [
            Recommendation(
                title="Conduct Comprehensive System Audit",
                description="Overall resilience score indicates systemic issues",
                severity=RecommendationSeverity.CRITICAL,
                category=RecommendationCategory.ARCHITECTURE,
                rationale="Multiple failures suggest fundamental architectural problems",
                implementation_hints=[
                    "Review entire system architecture",
                    "Identify single points of failure",
                    "Assess all external dependencies",
                    "Evaluate resource allocation and scaling",
                    "Consider microservices decomposition if monolithic"
                ]
            ),
            Recommendation(
                title="Establish Observability Foundation",
                description="Implement comprehensive monitoring and logging",
                severity=RecommendationSeverity.CRITICAL,
                category=RecommendationCategory.MONITORING,
                rationale="Cannot improve what you cannot measure",
                implementation_hints=[
                    "Add structured logging (JSON format recommended)",
                    "Implement distributed tracing (OpenTelemetry)",
                    "Set up metrics collection (Prometheus/Datadog)",
                    "Create dashboards for key metrics",
                    "Configure alerting for SLO violations"
                ]
            )
        ]


# Global recommendation engine instance
recommendation_engine = RecommendationEngine()
