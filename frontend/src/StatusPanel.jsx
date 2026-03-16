import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import CountUp from 'react-countup';
import { getExperimentStatus } from './api';

const STATE_COLORS = {
    IDLE: '#7a7a9d',
    PLANNED: '#667eea',
    SAFETY_CHECK: '#fa8531',
    RUNNING: '#f2709c',
    OBSERVING: '#764ba2',
    SCORING: '#00b09b',
    COMPLETED: '#96c93d',
    STOPPED: '#fa8531',
    FAILED: '#ff4757'
};

const STATE_LABELS = {
    IDLE: 'Idle',
    PLANNED: 'Planned',
    SAFETY_CHECK: 'Safety Check',
    RUNNING: 'Running',
    OBSERVING: 'Observing',
    SCORING: 'Scoring',
    COMPLETED: 'Completed',
    STOPPED: 'Stopped',
    FAILED: 'Failed'
};

const CircularProgress = ({ percentage, color, size = 160 }) => {
    const radius = (size - 16) / 2;
    const circumference = radius * 2 * Math.PI;
    const offset = circumference - (percentage / 100) * circumference;

    return (
        <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
            {/* Background circle */}
            <circle
                cx={size / 2}
                cy={size / 2}
                r={radius}
                stroke="rgba(255, 255, 255, 0.1)"
                strokeWidth="12"
                fill="none"
            />
            {/* Progress circle */}
            <motion.circle
                cx={size / 2}
                cy={size / 2}
                r={radius}
                stroke={color}
                strokeWidth="12"
                fill="none"
                strokeLinecap="round"
                strokeDasharray={circumference}
                initial={{ strokeDashoffset: circumference }}
                animate={{ strokeDashoffset: offset }}
                transition={{ duration: 1, ease: "easeOut" }}
                style={{
                    filter: `drop-shadow(0 0 8px ${color})`
                }}
            />
        </svg>
    );
};

const StatusPanel = ({ isRunning, onStatusUpdate }) => {
    const [status, setStatus] = useState(null);
    const [prevMetrics, setPrevMetrics] = useState({
        error_rate: 0,
        latency: 0,
        availability: 0
    });

    useEffect(() => {
        fetchStatus();
        const interval = setInterval(() => {
            fetchStatus();
        }, 1000);

        return () => clearInterval(interval);
    }, []);

    const fetchStatus = async () => {
        try {
            const data = await getExperimentStatus();
            if (status) {
                setPrevMetrics({
                    error_rate: status.current_error_rate * 100,
                    latency: status.current_latency_ms,
                    availability: status.current_availability
                });
            }
            setStatus(data);
            if (onStatusUpdate) {
                onStatusUpdate(data);
            }
        } catch (error) {
            console.error('Failed to fetch status:', error);
        }
    };

    if (!status) {
        return (
            <motion.div
                className="glass-card"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
            >
                <div style={{ textAlign: 'center', padding: '40px' }}>
                    <motion.div
                        style={{
                            width: '50px',
                            height: '50px',
                            border: '5px solid rgba(102, 126, 234, 0.3)',
                            borderTopColor: 'var(--accent-purple)',
                            borderRadius: '50%',
                            margin: '0 auto'
                        }}
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                    />
                    <p style={{ marginTop: '16px', color: 'var(--text-muted)' }}>Loading status...</p>
                </div>
            </motion.div>
        );
    }

    const progressPercentage = status.duration
        ? Math.min((status.elapsed_time / status.duration) * 100, 100)
        : 0;

    const isActive = ['RUNNING', 'OBSERVING', 'SAFETY_CHECK', 'PLANNED'].includes(status.state);

    return (
        <motion.div
            className="glass-card"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
        >
            <motion.h2
                style={{
                    fontSize: '24px',
                    fontWeight: '700',
                    marginBottom: '24px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px'
                }}
                initial={{ x: -20, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: 0.4 }}
            >
                <motion.span
                    style={{ fontSize: '28px' }}
                    animate={{ scale: [1, 1.2, 1] }}
                    transition={{ duration: 2, repeat: Infinity }}
                >
                    📊
                </motion.span>
                Live Experiment Status
            </motion.h2>

            {/* State Badge */}
            <motion.div
                style={{ marginBottom: '28px' }}
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.5 }}
            >
                <motion.div
                    style={{
                        display: 'inline-block',
                        padding: '12px 28px',
                        borderRadius: '24px',
                        fontSize: '16px',
                        fontWeight: '700',
                        background: `linear-gradient(135deg, ${STATE_COLORS[status.state]}44, ${STATE_COLORS[status.state]}22)`,
                        color: STATE_COLORS[status.state],
                        border: `2px solid ${STATE_COLORS[status.state]}`,
                        letterSpacing: '1.5px',
                        textTransform: 'uppercase',
                        boxShadow: `0 0 20px ${STATE_COLORS[status.state]}66`
                    }}
                    animate={isActive ? {
                        scale: [1, 1.05, 1],
                        boxShadow: [
                            `0 0 20px ${STATE_COLORS[status.state]}66`,
                            `0 0 30px ${STATE_COLORS[status.state]}99`,
                            `0 0 20px ${STATE_COLORS[status.state]}66`
                        ]
                    } : {}}
                    transition={{ duration: 2, repeat: Infinity }}
                >
                    {STATE_LABELS[status.state] || status.state}
                </motion.div>
            </motion.div>

            {/* Message */}
            <motion.p
                style={{
                    fontSize: '15px',
                    color: 'var(--text-secondary)',
                    marginBottom: '28px',
                    fontStyle: 'italic'
                }}
                key={status.message}
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
            >
                {status.message}
            </motion.p>

            {/* Timer with Circular Progress */}
            {isActive && status.duration && (
                <motion.div
                    style={{ marginBottom: '32px' }}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.6 }}
                >
                    <div style={{
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center',
                        marginBottom: '20px',
                        position: 'relative'
                    }}>
                        <CircularProgress
                            percentage={progressPercentage}
                            color={STATE_COLORS[status.state]}
                        />
                        <div style={{
                            position: 'absolute',
                            textAlign: 'center'
                        }}>
                            <div style={{
                                fontSize: '32px',
                                fontWeight: '800',
                                color: STATE_COLORS[status.state]
                            }}>
                                {Math.floor(status.remaining_time)}s
                            </div>
                            <div style={{
                                fontSize: '12px',
                                color: 'var(--text-muted)',
                                textTransform: 'uppercase',
                                letterSpacing: '1px'
                            }}>
                                Remaining
                            </div>
                        </div>
                    </div>

                    <div style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        marginBottom: '12px'
                    }}>
                        <span style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>
                            Elapsed: {Math.floor(status.elapsed_time)}s
                        </span>
                        <span style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>
                            Total: {status.duration}s
                        </span>
                    </div>

                    <p style={{
                        textAlign: 'center',
                        fontSize: '13px',
                        color: 'var(--text-muted)',
                        textTransform: 'uppercase',
                        letterSpacing: '1px'
                    }}>
                        {status.chaos_type && `${status.chaos_type} chaos`}
                    </p>
                </motion.div>
            )}

            {/* Real-time Metrics with CountUp */}
            <motion.div
                className="grid grid-3"
                style={{ gap: '16px' }}
                initial="hidden"
                animate="visible"
                variants={{
                    hidden: { opacity: 0 },
                    visible: {
                        opacity: 1,
                        transition: {
                            staggerChildren: 0.1,
                            delayChildren: 0.7
                        }
                    }
                }}
            >
                {/* Error Rate */}
                <motion.div
                    style={{
                        background: 'rgba(242, 112, 156, 0.12)',
                        padding: '24px',
                        borderRadius: '16px',
                        border: '1px solid rgba(242, 112, 156, 0.3)',
                        textAlign: 'center',
                        position: 'relative',
                        overflow: 'hidden'
                    }}
                    variants={{
                        hidden: { y: 20, opacity: 0 },
                        visible: { y: 0, opacity: 1 }
                    }}
                    whileHover={{
                        scale: 1.05,
                        boxShadow: '0 0 25px rgba(242, 112, 156, 0.4)'
                    }}
                >
                    <motion.div
                        style={{
                            fontSize: '36px',
                            fontWeight: '900',
                            color: 'var(--accent-pink)',
                            marginBottom: '8px'
                        }}
                        key={status.current_error_rate}
                    >
                        <CountUp
                            start={prevMetrics.error_rate}
                            end={status.current_error_rate * 100}
                            duration={0.5}
                            decimals={1}
                            suffix="%"
                        />
                    </motion.div>
                    <div style={{
                        fontSize: '12px',
                        color: 'var(--text-muted)',
                        fontWeight: '600',
                        letterSpacing: '1px',
                        textTransform: 'uppercase'
                    }}>
                        Error Rate
                    </div>
                </motion.div>

                {/* Latency */}
                <motion.div
                    style={{
                        background: 'rgba(102, 126, 234, 0.12)',
                        padding: '24px',
                        borderRadius: '16px',
                        border: '1px solid rgba(102, 126, 234, 0.3)',
                        textAlign: 'center',
                        position: 'relative',
                        overflow: 'hidden'
                    }}
                    variants={{
                        hidden: { y: 20, opacity: 0 },
                        visible: { y: 0, opacity: 1 }
                    }}
                    whileHover={{
                        scale: 1.05,
                        boxShadow: '0 0 25px rgba(102, 126, 234, 0.4)'
                    }}
                >
                    <motion.div
                        style={{
                            fontSize: '36px',
                            fontWeight: '900',
                            color: 'var(--accent-purple)',
                            marginBottom: '8px'
                        }}
                        key={status.current_latency_ms}
                    >
                        <CountUp
                            start={prevMetrics.latency}
                            end={Math.round(status.current_latency_ms)}
                            duration={0.5}
                            suffix="ms"
                        />
                    </motion.div>
                    <div style={{
                        fontSize: '12px',
                        color: 'var(--text-muted)',
                        fontWeight: '600',
                        letterSpacing: '1px',
                        textTransform: 'uppercase'
                    }}>
                        Latency
                    </div>
                </motion.div>

                {/* Availability */}
                <motion.div
                    style={{
                        background: 'rgba(0, 176, 155, 0.12)',
                        padding: '24px',
                        borderRadius: '16px',
                        border: '1px solid rgba(0, 176, 155, 0.3)',
                        textAlign: 'center',
                        position: 'relative',
                        overflow: 'hidden'
                    }}
                    variants={{
                        hidden: { y: 20, opacity: 0 },
                        visible: { y: 0, opacity: 1 }
                    }}
                    whileHover={{
                        scale: 1.05,
                        boxShadow: '0 0 25px rgba(0, 176, 155, 0.4)'
                    }}
                >
                    <motion.div
                        style={{
                            fontSize: '36px',
                            fontWeight: '900',
                            color: 'var(--accent-green)',
                            marginBottom: '8px'
                        }}
                        key={status.current_availability}
                    >
                        <CountUp
                            start={prevMetrics.availability}
                            end={status.current_availability}
                            duration={0.5}
                            decimals={1}
                            suffix="%"
                        />
                    </motion.div>
                    <div style={{
                        fontSize: '12px',
                        color: 'var(--text-muted)',
                        fontWeight: '600',
                        letterSpacing: '1px',
                        textTransform: 'uppercase'
                    }}>
                        Availability
                    </div>
                </motion.div>
            </motion.div>
        </motion.div>
    );
};

export default StatusPanel;
