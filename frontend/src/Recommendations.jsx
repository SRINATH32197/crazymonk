import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { getExperimentResults } from './api';

const SEVERITY_CONFIG = {
    CRITICAL: { color: '#ff4757', icon: '🔴', label: 'Critical', gradient: 'linear-gradient(135deg, #ff4757, #ff6348)' },
    HIGH: { color: '#fa8531', icon: '🟠', label: 'High', gradient: 'linear-gradient(135deg, #fa8531, #ffd194)' },
    MEDIUM: { color: '#ffd194', icon: '🟡', label: 'Medium', gradient: 'linear-gradient(135deg, #ffd194, #ffe66d)' },
    LOW: { color: '#96c93d', icon: '🟢', label: 'Low', gradient: 'linear-gradient(135deg, #96c93d, #a8e063)' }
};

const CATEGORY_ICONS = {
    Resilience: '🛡️',
    Performance: '⚡',
    Recovery: '🔄',
    Monitoring: '📊',
    Architecture: '🏗️'
};

const Recommendations = ({ experimentCompleted }) => {
    const [recommendations, setRecommendations] = useState(null);
    const [loading, setLoading] = useState(false);
    const [expandedIndex, setExpandedIndex] = useState(null);

    useEffect(() => {
        if (experimentCompleted) {
            fetchRecommendations();
        }
    }, [experimentCompleted]);

    const fetchRecommendations = async () => {
        setLoading(true);

        try {
            const data = await getExperimentResults();
            if (data.recommendations) {
                setRecommendations(data.recommendations);
            }
        } catch (err) {
            console.error('Failed to fetch recommendations:', err);
        } finally {
            setLoading(false);
        }
    };

    if (!experimentCompleted) {
        return (
            <motion.div
                className="glass-card"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
            >
                <div style={{ textAlign: 'center', padding: '60px 20px' }}>
                    <motion.div
                        style={{ fontSize: '72px', marginBottom: '20px', opacity: 0.3 }}
                        animate={{
                            scale: [1, 1.1, 1],
                            rotate: [0, 5, -5, 0]
                        }}
                        transition={{ duration: 3, repeat: Infinity }}
                    >
                        💡
                    </motion.div>
                    <h3 style={{ fontSize: '22px', marginBottom: '12px', color: 'var(--text-secondary)' }}>
                        No Recommendations Yet
                    </h3>
                    <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>
                        Complete an experiment to receive AI-driven improvement suggestions
                    </p>
                </div>
            </motion.div>
        );
    }

    if (loading) {
        return (
            <motion.div
                className="glass-card"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
            >
                <div style={{ textAlign: 'center', padding: '50px' }}>
                    <motion.div
                        style={{
                            width: '60px',
                            height: '60px',
                            border: '6px solid rgba(102, 126, 234, 0.3)',
                            borderTopColor: 'var(--accent-purple)',
                            borderRadius: '50%',
                            margin: '0 auto'
                        }}
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                    />
                    <motion.p
                        style={{ marginTop: '20px', color: 'var(--text-muted)' }}
                        animate={{ opacity: [0.5, 1, 0.5] }}
                        transition={{ duration: 1.5, repeat: Infinity }}
                    >
                        Generating recommendations...
                    </motion.p>
                </div>
            </motion.div>
        );
    }

    if (!recommendations || !recommendations.recommendations || recommendations.recommendations.length === 0) {
        return (
            <motion.div
                className="glass-card"
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: "spring", stiffness: 200 }}
            >
                <div style={{ textAlign: 'center', padding: '50px' }}>
                    <motion.div
                        style={{ fontSize: '64px', marginBottom: '20px' }}
                        animate={{ scale: [1, 1.2, 1] }}
                        transition={{ duration: 2, repeat: Infinity }}
                    >
                        🎉
                    </motion.div>
                    <h3 style={{ fontSize: '22px', color: 'var(--accent-green)', marginBottom: '12px' }}>
                        Excellent Resilience!
                    </h3>
                    <p style={{ color: 'var(--text-secondary)' }}>
                        No critical improvements needed at this time.
                    </p>
                </div>
            </motion.div>
        );
    }

    const recs = recommendations.recommendations;

    return (
        <motion.div
            className="glass-card"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
        >
            <motion.h2
                style={{
                    fontSize: '24px',
                    fontWeight: '700',
                    marginBottom: '20px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px'
                }}
                initial={{ x: -20, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: 0.2 }}
            >
                <motion.span
                    style={{ fontSize: '28px' }}
                    animate={{ rotate: [0, -15, 15, 0] }}
                    transition={{ duration: 2, repeat: Infinity, repeatDelay: 2 }}
                >
                    💡
                </motion.span>
                Actionable Recommendations
            </motion.h2>

            {/* Summary Stats */}
            <motion.div
                style={{
                    display: 'flex',
                    gap: '16px',
                    marginBottom: '32px',
                    padding: '20px',
                    background: 'rgba(255, 255, 255, 0.04)',
                    borderRadius: '16px',
                    flexWrap: 'wrap',
                    border: '1px solid rgba(255, 255, 255, 0.08)'
                }}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.3 }}
            >
                {[
                    { label: 'Total', value: recommendations.total_recommendations, color: '#667eea' },
                    ...(recommendations.critical_count > 0 ? [{ label: 'Critical', value: recommendations.critical_count, color: '#ff4757' }] : []),
                    ...(recommendations.high_count > 0 ? [{ label: 'High', value: recommendations.high_count, color: '#fa8531' }] : []),
                    ...(recommendations.medium_count > 0 ? [{ label: 'Medium', value: recommendations.medium_count, color: '#ffd194' }] : [])
                ].map((stat, idx) => (
                    <motion.div
                        key={stat.label}
                        style={{ flex: 1, minWidth: '100px', textAlign: 'center' }}
                        initial={{ y: 20, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ delay: 0.4 + idx * 0.1 }}
                        whileHover={{ scale: 1.1 }}
                    >
                        <motion.div
                            style={{
                                fontSize: '28px',
                                fontWeight: '800',
                                color: stat.color
                            }}
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            transition={{ type: "spring", stiffness: 300, delay: 0.5 + idx * 0.1 }}
                        >
                            {stat.value}
                        </motion.div>
                        <div style={{ fontSize: '12px', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                            {stat.label}
                        </div>
                    </motion.div>
                ))}
            </motion.div>

            {/* Recommendation List */}
            <motion.div
                style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}
                initial="hidden"
                animate="visible"
                variants={{
                    hidden: { opacity: 0 },
                    visible: {
                        opacity: 1,
                        transition: {
                            staggerChildren: 0.12,
                            delayChildren: 0.6
                        }
                    }
                }}
            >
                {recs.map((rec, idx) => {
                    const severityConfig = SEVERITY_CONFIG[rec.severity];
                    const isExpanded = expandedIndex === idx;

                    return (
                        <motion.div
                            key={idx}
                            style={{
                                background: 'rgba(255, 255, 255, 0.04)',
                                border: `2px solid ${severityConfig.color}44`,
                                borderRadius: '18px',
                                overflow: 'hidden',
                                position: 'relative'
                            }}
                            variants={{
                                hidden: { x: -50, opacity: 0 },
                                visible: { x: 0, opacity: 1 }
                            }}
                            whileHover={{
                                scale: 1.02,
                                borderColor: `${severityConfig.color}88`,
                                boxShadow: `0 0 30px ${severityConfig.color}44`
                            }}
                            layout
                        >
                            {/* Header */}
                            <motion.div
                                style={{
                                    padding: '24px',
                                    cursor: 'pointer',
                                    display: 'flex',
                                    alignItems: 'flex-start',
                                    gap: '16px'
                                }}
                                onClick={() => setExpandedIndex(isExpanded ? null : idx)}
                            >
                                <motion.div
                                    style={{
                                        fontSize: '32px',
                                        flexShrink: 0
                                    }}
                                    animate={{ rotate: isExpanded ? 360 : 0 }}
                                    transition={{ type: "spring", stiffness: 200 }}
                                >
                                    {CATEGORY_ICONS[rec.category] || '📌'}
                                </motion.div>

                                <div style={{ flex: 1 }}>
                                    <div style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '12px',
                                        marginBottom: '10px',
                                        flexWrap: 'wrap'
                                    }}>
                                        <h4 style={{
                                            fontSize: '17px',
                                            fontWeight: '600',
                                            color: 'var(--text-primary)',
                                            margin: 0
                                        }}>
                                            {rec.title}
                                        </h4>

                                        <motion.span
                                            style={{
                                                display: 'inline-flex',
                                                alignItems: 'center',
                                                gap: '6px',
                                                padding: '6px 14px',
                                                background: severityConfig.gradient,
                                                borderRadius: '14px',
                                                fontSize: '11px',
                                                fontWeight: '700',
                                                color: 'white',
                                                textTransform: 'uppercase',
                                                letterSpacing: '0.5px',
                                                boxShadow: `0 4px 12px ${severityConfig.color}44`
                                            }}
                                            whileHover={{ scale: 1.1 }}
                                        >
                                            {severityConfig.icon} {severityConfig.label}
                                        </motion.span>

                                        <span style={{
                                            padding: '6px 14px',
                                            background: 'rgba(102, 126, 234, 0.2)',
                                            borderRadius: '14px',
                                            fontSize: '11px',
                                            fontWeight: '600',
                                            color: 'var(--accent-purple)',
                                            textTransform: 'uppercase'
                                        }}>
                                            {rec.category}
                                        </span>
                                    </div>

                                    <p style={{
                                        fontSize: '14px',
                                        color: 'var(--text-secondary)',
                                        margin: 0,
                                        lineHeight: '1.6'
                                    }}>
                                        {rec.description}
                                    </p>
                                </div>

                                <motion.div
                                    style={{
                                        fontSize: '24px',
                                        color: 'var(--text-muted)'
                                    }}
                                    animate={{ rotate: isExpanded ? 180 : 0 }}
                                    transition={{ type: "spring", stiffness: 300 }}
                                >
                                    ▼
                                </motion.div>
                            </motion.div>

                            {/* Expanded Content */}
                            <AnimatePresence>
                                {isExpanded && (
                                    <motion.div
                                        style={{
                                            padding: '0 24px 24px 72px',
                                            borderTop: '1px solid rgba(255, 255, 255, 0.08)'
                                        }}
                                        initial={{ opacity: 0, height: 0 }}
                                        animate={{ opacity: 1, height: 'auto' }}
                                        exit={{ opacity: 0, height: 0 }}
                                        transition={{ duration: 0.3 }}
                                    >
                                        {/* Rationale */}
                                        <motion.div
                                            style={{ marginTop: '20px', marginBottom: '20px' }}
                                            initial={{ y: -10, opacity: 0 }}
                                            animate={{ y: 0, opacity: 1 }}
                                            transition={{ delay: 0.1 }}
                                        >
                                            <h5 style={{
                                                fontSize: '13px',
                                                fontWeight: '600',
                                                color: 'var(--accent-purple)',
                                                marginBottom: '10px',
                                                textTransform: 'uppercase',
                                                letterSpacing: '1px'
                                            }}>
                                                Why This Matters
                                            </h5>
                                            <p style={{
                                                fontSize: '13px',
                                                color: 'var(--text-secondary)',
                                                lineHeight: '1.7',
                                                fontStyle: 'italic'
                                            }}>
                                                {rec.rationale}
                                            </p>
                                        </motion.div>

                                        {/* Implementation Hints */}
                                        <motion.div
                                            initial={{ y: -10, opacity: 0 }}
                                            animate={{ y: 0, opacity: 1 }}
                                            transition={{ delay: 0.2 }}
                                        >
                                            <h5 style={{
                                                fontSize: '13px',
                                                fontWeight: '600',
                                                color: 'var(--accent-green)',
                                                marginBottom: '14px',
                                                textTransform: 'uppercase',
                                                letterSpacing: '1px'
                                            }}>
                                                Implementation Guide
                                            </h5>
                                            <ul style={{
                                                listStyle: 'none',
                                                padding: 0,
                                                margin: 0,
                                                display: 'flex',
                                                flexDirection: 'column',
                                                gap: '10px'
                                            }}>
                                                {rec.implementation_hints.map((hint, hintIdx) => (
                                                    <motion.li
                                                        key={hintIdx}
                                                        style={{
                                                            fontSize: '13px',
                                                            color: 'var(--text-secondary)',
                                                            padding: '10px 14px',
                                                            background: 'rgba(0, 176, 155, 0.1)',
                                                            border: '1px solid rgba(0, 176, 155, 0.2)',
                                                            borderRadius: '10px',
                                                            display: 'flex',
                                                            alignItems: 'flex-start',
                                                            gap: '10px',
                                                            lineHeight: '1.6'
                                                        }}
                                                        initial={{ x: -20, opacity: 0 }}
                                                        animate={{ x: 0, opacity: 1 }}
                                                        transition={{ delay: 0.3 + hintIdx * 0.05 }}
                                                        whileHover={{
                                                            x: 5,
                                                            background: 'rgba(0, 176, 155, 0.15)'
                                                        }}
                                                    >
                                                        <span style={{ color: 'var(--accent-green)', flexShrink: 0, fontSize: '16px' }}>✓</span>
                                                        <span>{hint}</span>
                                                    </motion.li>
                                                ))}
                                            </ul>
                                        </motion.div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </motion.div>
                    );
                })}
            </motion.div>
        </motion.div>
    );
};

export default Recommendations;
