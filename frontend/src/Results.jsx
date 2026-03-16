import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import CountUp from 'react-countup';
import { getExperimentResults } from './api';

const Results = ({ experimentCompleted }) => {
    const [results, setResults] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [showConfetti, setShowConfetti] = useState(false);

    useEffect(() => {
        if (experimentCompleted) {
            fetchResults();
        }
    }, [experimentCompleted]);

    const fetchResults = async () => {
        setLoading(true);
        setError(null);

        try {
            const data = await getExperimentResults();
            setResults(data);

            // Show confetti for PASS classification
            if (data.score && data.score.classification === 'PASS') {
                setShowConfetti(true);
                setTimeout(() => setShowConfetti(false), 3000);
            }
        } catch (err) {
            console.error('Failed to fetch results:', err);
            setError(err.response?.data?.detail || err.message);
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
                transition={{ delay: 0.4 }}
            >
                <div style={{ textAlign: 'center', padding: '60px 20px' }}>
                    <motion.div
                        style={{ fontSize: '72px', marginBottom: '20px', opacity: 0.3 }}
                        animate={{ rotateY: [0, 360] }}
                        transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
                    >
                        📊
                    </motion.div>
                    <h3 style={{ fontSize: '22px', marginBottom: '12px', color: 'var(--text-secondary)' }}>
                        No Results Yet
                    </h3>
                    <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>
                        Run a chaos experiment to see resilience scoring and analysis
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
                        Calculating resilience score...
                    </motion.p>
                </div>
            </motion.div>
        );
    }

    if (error) {
        return (
            <motion.div
                className="glass-card"
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
            >
                <div style={{ textAlign: 'center', padding: '40px' }}>
                    <motion.div
                        style={{ fontSize: '56px', marginBottom: '16px' }}
                        animate={{ rotate: [0, -10, 10, 0] }}
                        transition={{ duration: 0.5 }}
                    >
                        ⚠️
                    </motion.div>
                    <p style={{ color: 'var(--accent-orange)', marginBottom: '16px' }}>{error}</p>
                    <motion.button
                        className="btn btn-primary"
                        onClick={fetchResults}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                    >
                        Retry
                    </motion.button>
                </div>
            </motion.div>
        );
    }

    if (!results || !results.score) {
        return null;
    }

    const score = results.score;
    const scoreColor = score.classification === 'PASS' ? '#96c93d' :
        score.classification === 'DEGRADED' ? '#fa8531' : '#ff4757';

    return (
        <motion.div
            className="glass-card"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
        >
            <motion.h2
                style={{
                    fontSize: '24px',
                    fontWeight: '700',
                    marginBottom: '32px',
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
                    animate={{ rotate: [0, 360] }}
                    transition={{ duration: 2, delay: 0.5 }}
                >
                    🎯
                </motion.span>
                Resilience Score & Analysis
            </motion.h2>

            {/* 3D Score Display */}
            <motion.div
                style={{
                    textAlign: 'center',
                    padding: '50px',
                    background: `linear-gradient(135deg, ${scoreColor}22, ${scoreColor}11)`,
                    borderRadius: '24px',
                    border: `2px solid ${scoreColor}66`,
                    marginBottom: '36px',
                    position: 'relative',
                    overflow: 'hidden'
                }}
                initial={{ scale: 0.8, rotateY: -180 }}
                animate={{ scale: 1, rotateY: 0 }}
                transition={{
                    type: "spring",
                    stiffness: 100,
                    damping: 15,
                    delay: 0.3
                }}
                whileHover={{
                    scale: 1.02,
                    boxShadow: `0 0 50px ${scoreColor}66`
                }}
            >
                {/* Confetti particles */}
                {showConfetti && (
                    <>
                        {[...Array(20)].map((_, i) => (
                            <motion.div
                                key={i}
                                style={{
                                    position: 'absolute',
                                    top: '50%',
                                    left: '50%',
                                    width: '10px',
                                    height: '10px',
                                    background: ['#667eea', '#f2709c', '#00b09b', '#fa8531'][i % 4],
                                    borderRadius: '50%'
                                }}
                                initial={{ scale: 0, x: 0, y: 0 }}
                                animate={{
                                    scale: [0, 1, 0],
                                    x: (Math.random() - 0.5) * 400,
                                    y: (Math.random() - 0.5) * 400,
                                    opacity: [1, 1, 0]
                                }}
                                transition={{
                                    duration: 2,
                                    delay: i * 0.05
                                }}
                            />
                        ))}
                    </>
                )}

                <motion.div
                    style={{
                        fontSize: '96px',
                        fontWeight: '900',
                        color: scoreColor,
                        lineHeight: 1,
                        marginBottom: '20px',
                        filter: `drop-shadow(0 0 20px ${scoreColor}99)`
                    }}
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{
                        type: "spring",
                        stiffness: 200,
                        delay: 0.5
                    }}
                >
                    <CountUp
                        start={0}
                        end={score.total_score}
                        duration={2}
                        decimals={1}
                        delay={0.5}
                    />
                </motion.div>
                <motion.div
                    style={{
                        display: 'inline-block',
                        padding: '10px 30px',
                        background: `${scoreColor}44`,
                        border: `2px solid ${scoreColor}`,
                        borderRadius: '24px',
                        fontSize: '20px',
                        fontWeight: '700',
                        color: scoreColor,
                        letterSpacing: '2px',
                        textTransform: 'uppercase',
                        boxShadow: `0 0 30px ${scoreColor}66`
                    }}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.8 }}
                >
                    {score.classification}
                </motion.div>
                <motion.p
                    style={{
                        marginTop: '20px',
                        color: 'var(--text-secondary)',
                        fontSize: '15px',
                        maxWidth: '600px',
                        margin: '20px auto 0',
                        lineHeight: '1.6'
                    }}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 1 }}
                >
                    {score.summary}
                </motion.p>
            </motion.div>

            {/* Component Breakdown */}
            <motion.h3
                style={{
                    fontSize: '18px',
                    fontWeight: '600',
                    marginBottom: '24px',
                    color: 'var(--text-secondary)'
                }}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1.2 }}
            >
                Score Breakdown
            </motion.h3>

            <motion.div
                className="grid grid-2"
                style={{ gap: '18px', marginBottom: '36px' }}
                initial="hidden"
                animate="visible"
                variants={{
                    hidden: { opacity: 0 },
                    visible: {
                        opacity: 1,
                        transition: {
                            staggerChildren: 0.15,
                            delayChildren: 1.3
                        }
                    }
                }}
            >
                {[score.recovery_score, score.error_rate_score, score.availability_score, score.stability_score].map((component, idx) => (
                    <motion.div
                        key={idx}
                        style={{
                            background: 'rgba(255, 255, 255, 0.04)',
                            padding: '24px',
                            borderRadius: '18px',
                            border: '1px solid rgba(255, 255, 255, 0.1)'
                        }}
                        variants={{
                            hidden: { x: -30, opacity: 0 },
                            visible: { x: 0, opacity: 1 }
                        }}
                        whileHover={{
                            scale: 1.03,
                            background: 'rgba(255, 255, 255, 0.08)',
                            borderColor: 'rgba(255, 255, 255, 0.2)'
                        }}
                    >
                        <div style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            marginBottom: '14px'
                        }}>
                            <span style={{
                                fontSize: '13px',
                                fontWeight: '600',
                                color: 'var(--text-secondary)',
                                textTransform: 'uppercase',
                                letterSpacing: '0.5px'
                            }}>
                                {component.component}
                            </span>
                            <motion.span
                                style={{
                                    fontSize: '24px',
                                    fontWeight: '800',
                                    color: component.score >= 70 ? '#96c93d' : component.score >= 40 ? '#fa8531' : '#ff4757'
                                }}
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                transition={{
                                    type: "spring",
                                    delay: 1.5 + idx * 0.1
                                }}
                            >
                                <CountUp
                                    start={0}
                                    end={component.score}
                                    duration={1.5}
                                    decimals={0}
                                    delay={1.5 + idx * 0.1}
                                />
                            </motion.span>
                        </div>
                        <div className="progress-bar" style={{ height: '10px', marginBottom: '12px' }}>
                            <motion.div
                                style={{
                                    height: '100%',
                                    background: component.score >= 70 ?
                                        'linear-gradient(90deg, #00b09b, #96c93d)' :
                                        component.score >= 40 ?
                                            'linear-gradient(90deg, #fa8531, #ffd194)' :
                                            'linear-gradient(90deg, #f2709c, #ff9472)',
                                    borderRadius: '5px',
                                    boxShadow: `0 0 15px ${component.score >= 70 ? '#96c93d66' : component.score >= 40 ? '#fa853166' : '#f2709c66'}`
                                }}
                                initial={{ width: 0 }}
                                animate={{ width: `${component.score}%` }}
                                transition={{ duration: 1.5, delay: 1.6 + idx * 0.1 }}
                            />
                        </div>
                        <p style={{
                            fontSize: '12px',
                            color: 'var(--text-muted)',
                            lineHeight: '1.5'
                        }}>
                            {component.details}
                        </p>
                    </motion.div>
                ))}
            </motion.div>

            {/* Strengths & Weaknesses */}
            {(score.strengths.length > 0 || score.weaknesses.length > 0) && (
                <motion.div
                    className="grid grid-2"
                    style={{ gap: '18px' }}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 2 }}
                >
                    {score.strengths.length > 0 && (
                        <div>
                            <h4 style={{
                                fontSize: '14px',
                                fontWeight: '600',
                                color: 'var(--accent-green)',
                                marginBottom: '14px',
                                textTransform: 'uppercase',
                                letterSpacing: '1px'
                            }}>
                                ✅ Strengths
                            </h4>
                            <motion.ul
                                style={{
                                    listStyle: 'none',
                                    padding: 0,
                                    fontSize: '13px',
                                    color: 'var(--text-secondary)'
                                }}
                                initial="hidden"
                                animate="visible"
                                variants={{
                                    hidden: { opacity: 0 },
                                    visible: {
                                        opacity: 1,
                                        transition: {
                                            staggerChildren: 0.1,
                                            delayChildren: 2.1
                                        }
                                    }
                                }}
                            >
                                {score.strengths.map((strength, idx) => (
                                    <motion.li
                                        key={idx}
                                        style={{
                                            padding: '10px 14px',
                                            background: 'rgba(0, 176, 155, 0.12)',
                                            border: '1px solid rgba(0, 176, 155, 0.25)',
                                            borderRadius: '10px',
                                            marginBottom: '10px'
                                        }}
                                        variants={{
                                            hidden: { x: -20, opacity: 0 },
                                            visible: { x: 0, opacity: 1 }
                                        }}
                                        whileHover={{
                                            x: 5,
                                            background: 'rgba(0, 176, 155, 0.18)'
                                        }}
                                    >
                                        {strength}
                                    </motion.li>
                                ))}
                            </motion.ul>
                        </div>
                    )}

                    {score.weaknesses.length > 0 && (
                        <div>
                            <h4 style={{
                                fontSize: '14px',
                                fontWeight: '600',
                                color: 'var(--accent-pink)',
                                marginBottom: '14px',
                                textTransform: 'uppercase',
                                letterSpacing: '1px'
                            }}>
                                ⚠️ Weaknesses
                            </h4>
                            <motion.ul
                                style={{
                                    listStyle: 'none',
                                    padding: 0,
                                    fontSize: '13px',
                                    color: 'var(--text-secondary)'
                                }}
                                initial="hidden"
                                animate="visible"
                                variants={{
                                    hidden: { opacity: 0 },
                                    visible: {
                                        opacity: 1,
                                        transition: {
                                            staggerChildren: 0.1,
                                            delayChildren: 2.1
                                        }
                                    }
                                }}
                            >
                                {score.weaknesses.map((weakness, idx) => (
                                    <motion.li
                                        key={idx}
                                        style={{
                                            padding: '10px 14px',
                                            background: 'rgba(242, 112, 156, 0.12)',
                                            border: '1px solid rgba(242, 112, 156, 0.25)',
                                            borderRadius: '10px',
                                            marginBottom: '10px'
                                        }}
                                        variants={{
                                            hidden: { x: -20, opacity: 0 },
                                            visible: { x: 0, opacity: 1 }
                                        }}
                                        whileHover={{
                                            x: 5,
                                            background: 'rgba(242, 112, 156, 0.18)'
                                        }}
                                    >
                                        {weakness}
                                    </motion.li>
                                ))}
                            </motion.ul>
                        </div>
                    )}
                </motion.div>
            )}
        </motion.div>
    );
};

export default Results;
