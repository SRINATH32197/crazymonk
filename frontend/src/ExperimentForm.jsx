import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { startExperiment, stopExperiment } from './api';

const CHAOS_TYPES = [
    { value: 'latency', label: '🐌 Latency Injection', description: 'Adds delay to requests (1-10s)', gradient: 'linear-gradient(135deg, #667eea, #764ba2)' },
    { value: 'cpu', label: '⚡ CPU Stress', description: 'Creates CPU load (busy loop)', gradient: 'linear-gradient(135deg, #fa8531, #ffd194)' },
    { value: 'kill', label: '💀 Kill Service', description: 'Simulates service failure', gradient: 'linear-gradient(135deg, #f2709c, #ff9472)' },
    { value: 'invalid_input', label: '🔥 Invalid Input', description: 'Sends malformed payloads', gradient: 'linear-gradient(135deg, #00b09b, #96c93d)' }
];

const ExperimentForm = ({ isRunning, onExperimentStart, onExperimentStop }) => {
    const [chaosType, setChaosType] = useState('latency');
    const [duration, setDuration] = useState(30);
    const [loading, setLoading] = useState(false);
    const [showToast, setShowToast] = useState(false);
    const [toastMessage, setToastMessage] = useState('');
    const [toastType, setToastType] = useState('success');

    const showNotification = (message, type = 'success') => {
        setToastMessage(message);
        setToastType(type);
        setShowToast(true);
        setTimeout(() => setShowToast(false), 3000);
    };

    const handleStart = async () => {
        setLoading(true);
        try {
            const result = await startExperiment(chaosType, duration);
            console.log('Experiment started:', result);
            showNotification('Chaos experiment started successfully!', 'success');
            if (onExperimentStart) {
                onExperimentStart(result);
            }
        } catch (error) {
            console.error('Failed to start experiment:', error);
            const errorMsg = error.response?.data?.detail || error.message;
            showNotification(`Failed to start: ${errorMsg}`, 'error');
        } finally {
            setLoading(false);
        }
    };

    const handleStop = async () => {
        setLoading(true);
        try {
            const result = await stopExperiment();
            console.log('Experiment stopped:', result);
            showNotification('Experiment stopped successfully!', 'warning');
            if (onExperimentStop) {
                onExperimentStop(result);
            }
        } catch (error) {
            console.error('Failed to stop experiment:', error);
            const errorMsg = error.response?.data?.detail || error.message;
            showNotification(`Failed to stop: ${errorMsg}`, 'error');
        } finally {
            setLoading(false);
        }
    };

    const selectedChaos = CHAOS_TYPES.find(c => c.value === chaosType);

    return (
        <>
            <motion.div
                className="glass-card"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.2 }}
            >
                <motion.h2
                    style={{
                        fontSize: '24px',
                        fontWeight: '700',
                        marginBottom: '28px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '12px'
                    }}
                    initial={{ x: -20, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{ delay: 0.3 }}
                >
                    <motion.span
                        style={{ fontSize: '28px' }}
                        animate={{ rotate: [0, -10, 10, 0] }}
                        transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
                    >
                        🎛️
                    </motion.span>
                    Chaos Experiment Configuration
                </motion.h2>

                {/* Chaos Type Selection */}
                <motion.div
                    className="input-group"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.4 }}
                >
                    <label className="input-label">Chaos Type</label>
                    <motion.select
                        className="select-field"
                        value={chaosType}
                        onChange={(e) => setChaosType(e.target.value)}
                        disabled={isRunning || loading}
                        whileFocus={{ scale: 1.02 }}
                        style={{
                            background: selectedChaos ? `${selectedChaos.gradient.replace('135deg', '135deg, rgba(0,0,0,0.3)')}, rgba(255, 255, 255, 0.05)` : 'rgba(255, 255, 255, 0.05)'
                        }}
                    >
                        {CHAOS_TYPES.map(type => (
                            <option key={type.value} value={type.value}>
                                {type.label}
                            </option>
                        ))}
                    </motion.select>
                    <AnimatePresence mode="wait">
                        {selectedChaos && (
                            <motion.p
                                key={selectedChaos.value}
                                style={{
                                    fontSize: '13px',
                                    color: 'var(--text-muted)',
                                    marginTop: '10px',
                                    fontStyle: 'italic'
                                }}
                                initial={{ opacity: 0, y: -10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -10 }}
                                transition={{ duration: 0.2 }}
                            >
                                {selectedChaos.description}
                            </motion.p>
                        )}
                    </AnimatePresence>
                </motion.div>

                {/* Duration Slider */}
                <motion.div
                    className="input-group"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.5 }}
                >
                    <label className="input-label">
                        Duration: <motion.span
                            key={duration}
                            initial={{ scale: 1.3, color: '#667eea' }}
                            animate={{ scale: 1, color: 'inherit' }}
                            transition={{ type: "spring", stiffness: 300 }}
                        >
                            {duration}
                        </motion.span> seconds
                    </label>
                    <input
                        type="range"
                        className="range-slider"
                        min="5"
                        max="60"
                        step="5"
                        value={duration}
                        onChange={(e) => setDuration(parseInt(e.target.value))}
                        disabled={isRunning || loading}
                    />
                    <div style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        marginTop: '10px',
                        fontSize: '12px',
                        color: 'var(--text-muted)'
                    }}>
                        <span>5s</span>
                        <span>30s</span>
                        <span>60s (max)</span>
                    </div>
                </motion.div>

                {/* Target Endpoint */}
                <motion.div
                    className="input-group"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.6 }}
                >
                    <label className="input-label">Target Endpoint</label>
                    <input
                        type="text"
                        className="input-field"
                        value="http://localhost:8001 (Demo App)"
                        disabled
                        style={{ opacity: 0.6 }}
                    />
                </motion.div>

                {/* Action Buttons */}
                <motion.div
                    style={{
                        display: 'grid',
                        gridTemplateColumns: isRunning ? '1fr 1fr' : '1fr',
                        gap: '16px',
                        marginTop: '32px'
                    }}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.7 }}
                >
                    {!isRunning ? (
                        <motion.button
                            className="btn btn-primary"
                            onClick={handleStart}
                            disabled={loading}
                            style={{
                                fontSize: '18px',
                                padding: '18px 32px',
                                position: 'relative'
                            }}
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                        >
                            <AnimatePresence mode="wait">
                                {loading ? (
                                    <motion.span
                                        key="loading"
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        exit={{ opacity: 0 }}
                                    >
                                        <motion.span
                                            animate={{ rotate: 360 }}
                                            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                                            style={{ display: 'inline-block' }}
                                        >
                                            ⭐
                                        </motion.span> Starting...
                                    </motion.span>
                                ) : (
                                    <motion.span
                                        key="start"
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        exit={{ opacity: 0 }}
                                    >
                                        🚀 Run Chaos Experiment
                                    </motion.span>
                                )}
                            </AnimatePresence>
                        </motion.button>
                    ) : (
                        <>
                            <motion.button
                                className="btn btn-primary"
                                disabled
                                style={{ opacity: 0.5 }}
                                animate={{ opacity: [0.5, 0.7, 0.5] }}
                                transition={{ duration: 2, repeat: Infinity }}
                            >
                                Experiment Running...
                            </motion.button>
                            <motion.button
                                className="btn btn-danger"
                                onClick={handleStop}
                                disabled={loading}
                                style={{
                                    fontSize: '18px',
                                    padding: '18px 32px'
                                }}
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                animate={{ boxShadow: ['0 0 20px rgba(242, 112, 156, 0.4)', '0 0 40px rgba(242, 112, 156, 0.7)', '0 0 20px rgba(242, 112, 156, 0.4)'] }}
                                transition={{ duration: 1.5, repeat: Infinity }}
                            >
                                {loading ? 'Stopping...' : '🛑 STOP CHAOS'}
                            </motion.button>
                        </>
                    )}
                </motion.div>

                {/* Safety Notice */}
                <motion.div
                    style={{
                        marginTop: '24px',
                        padding: '18px',
                        background: 'rgba(102, 126, 234, 0.1)',
                        border: '1px solid rgba(102, 126, 234, 0.3)',
                        borderRadius: '12px',
                        fontSize: '13px',
                        color: 'var(--text-secondary)'
                    }}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.8 }}
                >
                    <strong>🛡️ Safety Controls Active:</strong> Max duration 60s &middot; Auto-recovery enabled &middot; Emergency stop available
                </motion.div>
            </motion.div>

            {/* Toast Notification */}
            <AnimatePresence>
                {showToast && (
                    <motion.div
                        initial={{ opacity: 0, y: -50, scale: 0.8 }}
                        animate={{ opacity: 1, y: 20, scale: 1 }}
                        exit={{ opacity: 0, y: -50, scale: 0.8 }}
                        style={{
                            position: 'fixed',
                            top: '20px',
                            right: '20px',
                            padding: '16px 24px',
                            borderRadius: '12px',
                            background: toastType === 'success' ? 'linear-gradient(135deg, rgba(0, 176, 155, 0.9), rgba(150, 201, 61, 0.9))' :
                                toastType === 'error' ? 'linear-gradient(135deg, rgba(242, 112, 156, 0.9), rgba(255, 148, 114, 0.9))' :
                                    'linear-gradient(135deg, rgba(250, 133, 49, 0.9), rgba(255, 209, 148, 0.9))',
                            color: 'white',
                            fontWeight: '600',
                            fontSize: '14px',
                            boxShadow: '0 10px 40px rgba(0, 0, 0, 0.3)',
                            zIndex: 9999,
                            backdropFilter: 'blur(10px)'
                        }}
                    >
                        {toastMessage}
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
};

export default ExperimentForm;
