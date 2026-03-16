"""
Policy & Safety Controller - Enforces safety policies for chaos experiments

This module implements mandatory safety checks to prevent dangerous chaos operations.
All experiments must pass these checks before execution.
"""

from typing import Dict, List, Tuple
from datetime import datetime
from pydantic import BaseModel
from enum import Enum


class SafetyDecision(str, Enum):
    ALLOW = "ALLOW"
    BLOCK = "BLOCK"


class ChaosType(str, Enum):
    LATENCY = "latency"
    CPU = "cpu"
    KILL = "kill"
    INVALID_INPUT = "invalid_input"


class SafetyPolicy(BaseModel):
    max_duration_seconds: int = 60
    allowed_chaos_types: List[str] = ["latency", "cpu", "kill", "invalid_input"]
    max_concurrent_experiments: int = 1
    require_authorization: bool = True
    auto_stop_on_critical_threshold: bool = True
    critical_error_rate_threshold: float = 0.9  # 90% errors trigger auto-stop


class SafetyCheckResult(BaseModel):
    decision: SafetyDecision
    reason: str
    violations: List[str] = []
    timestamp: str


class SafetyController:
    """Enforces safety policies for all chaos experiments"""
    
    def __init__(self, policy: SafetyPolicy = SafetyPolicy()):
        self.policy = policy
        self.active_experiments: List[str] = []
        self.audit_log: List[Dict] = []
    
    def check_experiment_safety(
        self, 
        chaos_type: str, 
        duration: int,
        experiment_id: str
    ) -> SafetyCheckResult:
        """
        Perform comprehensive safety check on proposed experiment
        
        Returns ALLOW or BLOCK decision with detailed reason
        """
        violations = []
        
        # Check 1: Duration limit
        if duration > self.policy.max_duration_seconds:
            violations.append(
                f"Duration {duration}s exceeds maximum allowed {self.policy.max_duration_seconds}s"
            )
        
        # Check 2: Duration minimum (must be at least 5 seconds)
        if duration < 5:
            violations.append(
                f"Duration {duration}s is below minimum 5s"
            )
        
        # Check 3: Chaos type whitelist
        if chaos_type not in self.policy.allowed_chaos_types:
            violations.append(
                f"Chaos type '{chaos_type}' not in allowed list: {self.policy.allowed_chaos_types}"
            )
        
        # Check 4: Concurrent experiments limit
        if len(self.active_experiments) >= self.policy.max_concurrent_experiments:
            violations.append(
                f"Max concurrent experiments ({self.policy.max_concurrent_experiments}) reached. "
                f"Active: {self.active_experiments}"
            )
        
        # Check 5: Duplicate experiment ID
        if experiment_id in self.active_experiments:
            violations.append(
                f"Experiment {experiment_id} is already running"
            )
        
        # Determine decision
        if violations:
            decision = SafetyDecision.BLOCK
            reason = f"Safety policy violations detected: {len(violations)} issue(s)"
        else:
            decision = SafetyDecision.ALLOW
            reason = "All safety checks passed"
        
        result = SafetyCheckResult(
            decision=decision,
            reason=reason,
            violations=violations,
            timestamp=datetime.now().isoformat()
        )
        
        # Audit log
        self._log_safety_check(experiment_id, chaos_type, duration, result)
        
        return result
    
    def register_experiment(self, experiment_id: str) -> None:
        """Register an experiment as active after safety approval"""
        if experiment_id not in self.active_experiments:
            self.active_experiments.append(experiment_id)
            self._log_action("REGISTER", experiment_id)
    
    def unregister_experiment(self, experiment_id: str) -> None:
        """Unregister an experiment when it completes or stops"""
        if experiment_id in self.active_experiments:
            self.active_experiments.remove(experiment_id)
            self._log_action("UNREGISTER", experiment_id)
    
    def should_auto_stop(self, error_rate: float) -> Tuple[bool, str]:
        """
        Check if experiment should be auto-stopped due to critical thresholds
        
        Returns (should_stop, reason)
        """
        if not self.policy.auto_stop_on_critical_threshold:
            return False, ""
        
        if error_rate >= self.policy.critical_error_rate_threshold:
            reason = f"Critical error rate {error_rate:.1%} exceeded threshold {self.policy.critical_error_rate_threshold:.1%}"
            return True, reason
        
        return False, ""
    
    def get_active_experiments(self) -> List[str]:
        """Return list of currently active experiment IDs"""
        return self.active_experiments.copy()
    
    def get_audit_log(self) -> List[Dict]:
        """Return full audit log"""
        return self.audit_log.copy()
    
    def _log_safety_check(
        self, 
        experiment_id: str, 
        chaos_type: str, 
        duration: int,
        result: SafetyCheckResult
    ) -> None:
        """Log safety check to audit trail"""
        self.audit_log.append({
            "timestamp": datetime.now().isoformat(),
            "action": "SAFETY_CHECK",
            "experiment_id": experiment_id,
            "chaos_type": chaos_type,
            "duration": duration,
            "decision": result.decision,
            "reason": result.reason,
            "violations": result.violations
        })
    
    def _log_action(self, action: str, experiment_id: str) -> None:
        """Log general action to audit trail"""
        self.audit_log.append({
            "timestamp": datetime.now().isoformat(),
            "action": action,
            "experiment_id": experiment_id
        })


# Global safety controller instance
safety_controller = SafetyController()
