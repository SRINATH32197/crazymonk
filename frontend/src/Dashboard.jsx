import React from 'react';
import { motion } from 'framer-motion';

const Dashboard = () => {
    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: {
                staggerChildren: 0.15,
                delayChildren: 0.1
            }
        }
    };

    const itemVariants = {
        hidden: { y: 30, opacity: 0 },
        visible: {
            y: 0,
            opacity: 1,
            transition: {
                type: "spring",
                stiffness: 100,
                damping: 12
            }
        }
    };

    const titleVariants = {
        hidden: { scale: 0.8, opacity: 0 },
        visible: {
            scale: 1,
            opacity: 1,
            transition: {
                type: "spring",
                stiffness: 200,
                damping: 20
            }
        }
    };

    const iconVariants = {
        initial: { scale: 1 },
        animate: {
            scale: [1, 1.2, 1],
            rotate: [0, 5, -5, 0],
            transition: {
                duration: 2,
                repeat: Infinity,
                repeatDelay: 3
            }
        }
    };

    return (
        <motion.div
            style={{ marginBottom: '32px' }}
            initial="hidden"
            animate="visible"
            variants={containerVariants}
        >
            {/* Header */}
            <motion.div
                style={{ textAlign: 'center', marginBottom: '40px' }}
                variants={titleVariants}
            >
                <h1 className="text-shimmer" style={{
                    fontSize: '64px',
                    fontWeight: '900',
                    marginBottom: '16px',
                    letterSpacing: '-2px'
                }}>
                    🧘 CrazyMonk
                </h1>
                <motion.p
                    style={{
                        fontSize: '22px',
                        color: 'var(--text-secondary)',
                        fontWeight: '500'
                    }}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3, duration: 0.5 }}
                >
                    AI-Driven Chaos Engineering Platform
                </motion.p>
            </motion.div>

            {/* Warning Banner */}
            <motion.div
                className="glass-card pulse-glow"
                style={{
                    background: 'linear-gradient(135deg, rgba(242, 112, 156, 0.15), rgba(255, 148, 114, 0.15))',
                    border: '2px solid rgba(242, 112, 156, 0.4)',
                    textAlign: 'center',
                    padding: '28px',
                    marginBottom: '40px',
                    position: 'relative',
                    overflow: 'hidden'
                }}
                variants={itemVariants}
                whileHover={{ scale: 1.02, borderColor: 'rgba(242, 112, 156, 0.6)' }}
            >
                <motion.div
                    style={{
                        fontSize: '42px',
                        marginBottom: '12px'
                    }}
                    animate={{
                        scale: [1, 1.1, 1],
                        rotate: [0, -5, 5, 0]
                    }}
                    transition={{
                        duration: 3,
                        repeat: Infinity,
                        repeatDelay: 1
                    }}
                >
                    ⚠️
                </motion.div>
                <h3 style={{
                    fontSize: '22px',
                    fontWeight: '700',
                    color: 'var(--accent-pink)',
                    marginBottom: '8px'
                }}>
                    Authorized Demo Testing Only
                </h3>
                <p style={{
                    color: 'var(--text-secondary)',
                    fontSize: '15px',
                    lineHeight: '1.6'
                }}>
                    This platform conducts controlled chaos experiments in a safe, local environment.
                    <br />
                    No production systems. No unauthorized access. Full safety controls enabled.
                </p>
            </motion.div>

            {/* Info Cards */}
            <motion.div
                className="grid grid-3"
                variants={containerVariants}
            >
                {[
                    { icon: '🎯', title: 'Policy-Controlled', desc: 'All chaos operations are validated against safety policies', color: 'rgba(102, 126, 234, 0.1)' },
                    { icon: '🔬', title: 'Observable', desc: 'Real-time telemetry and comprehensive metrics collection', color: 'rgba(242, 112, 156, 0.1)' },
                    { icon: '🧠', title: 'AI-Driven Insights', desc: 'Automated scoring and actionable recommendations', color: 'rgba(0, 176, 155, 0.1)' }
                ].map((card, index) => (
                    <motion.div
                        key={index}
                        className="glass-card card-3d"
                        style={{
                            textAlign: 'center',
                            position: 'relative',
                            overflow: 'hidden'
                        }}
                        variants={itemVariants}
                        whileHover={{
                            scale: 1.05,
                            y: -8,
                            transition: { type: "spring", stiffness: 300 }
                        }}
                    >
                        <motion.div
                            style={{
                                position: 'absolute',
                                top: 0,
                                left: 0,
                                right: 0,
                                bottom: 0,
                                background: card.color,
                                opacity: 0
                            }}
                            whileHover={{ opacity: 1 }}
                            transition={{ duration: 0.3 }}
                        />
                        <motion.div
                            style={{
                                fontSize: '48px',
                                marginBottom: '16px',
                                position: 'relative'
                            }}
                            variants={iconVariants}
                            initial="initial"
                            animate="animate"
                        >
                            {card.icon}
                        </motion.div>
                        <h4 style={{
                            fontSize: '18px',
                            fontWeight: '600',
                            marginBottom: '10px',
                            position: 'relative'
                        }}>
                            {card.title}
                        </h4>
                        <p style={{
                            fontSize: '13px',
                            color: 'var(--text-muted)',
                            lineHeight: '1.6',
                            position: 'relative'
                        }}>
                            {card.desc}
                        </p>
                    </motion.div>
                ))}
            </motion.div>
        </motion.div>
    );
};

export default Dashboard;
