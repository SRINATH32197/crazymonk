import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import Dashboard from './Dashboard';
import ExperimentForm from './ExperimentForm';
import StatusPanel from './StatusPanel';
import Results from './Results';
import Recommendations from './Recommendations';
import './index.css';

function App() {
    const [isRunning, setIsRunning] = useState(false);
    const [experimentCompleted, setExperimentCompleted] = useState(false);

    const handleExperimentStart = useCallback((result) => {
        console.log('Experiment started:', result);
        setIsRunning(true);
        setExperimentCompleted(false);
    }, []);

    const handleExperimentStop = useCallback((result) => {
        console.log('Experiment stopped:', result);
        setIsRunning(false);
    }, []);

    const handleStatusUpdate = useCallback((status) => {
        const runningStates = ['PLANNED', 'SAFETY_CHECK', 'RUNNING', 'OBSERVING', 'SCORING'];
        const completedStates = ['COMPLETED', 'STOPPED'];

        setIsRunning(runningStates.includes(status.state));

        if (completedStates.includes(status.state)) {
            setExperimentCompleted(true);
        }
    }, []);

    return (
        <motion.div
            style={{
                minHeight: '100vh',
                padding: '40px 20px'
            }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6 }}
        >
            <div style={{
                maxWidth: '1400px',
                margin: '0 auto'
            }}>
                {/* Dashboard Header */}
                <Dashboard />

                {/* Main Content Grid */}
                <motion.div
                    style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(500px, 1fr))',
                        gap: '32px',
                        marginBottom: '32px'
                    }}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3, duration: 0.6 }}
                >
                    {/* Left Column - Experiment Configuration */}
                    <ExperimentForm
                        isRunning={isRunning}
                        onExperimentStart={handleExperimentStart}
                        onExperimentStop={handleExperimentStop}
                    />

                    {/* Right Column - Status Panel */}
                    <StatusPanel
                        isRunning={isRunning}
                        onStatusUpdate={handleStatusUpdate}
                    />
                </motion.div>

                {/* Results Section */}
                <motion.div
                    style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(500px, 1fr))',
                        gap: '32px'
                    }}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4, duration: 0.6 }}
                >
                    <Results experimentCompleted={experimentCompleted} />
                    <Recommendations experimentCompleted={experimentCompleted} />
                </motion.div>

                {/* Footer */}
                <motion.div
                    style={{
                        marginTop: '60px',
                        padding: '28px',
                        textAlign: 'center',
                        color: 'var(--text-muted)',
                        fontSize: '13px',
                        background: 'rgba(255, 255, 255, 0.03)',
                        borderRadius: '16px',
                        border: '1px solid rgba(255, 255, 255, 0.05)'
                    }}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.8 }}
                >
                    <motion.p
                        initial={{ y: 10, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ delay: 0.9 }}
                    >
                        <strong>CrazyMonk v0.1.0</strong> - Chaos Engineering Platform
                    </motion.p>
                    <motion.p
                        style={{ marginTop: '10px', lineHeight: '1.6' }}
                        initial={{ y: 10, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ delay: 1.0 }}
                    >
                        Built with safety-first principles • Local testing only • Full audit trail
                    </motion.p>
                    <motion.div
                        style={{ marginTop: '12px', fontSize: '11px', opacity: 0.6 }}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 0.6 }}
                        transition={{ delay: 1.1 }}
                    >
                        Powered by Framer Motion • React 18 • Premium Animations
                    </motion.div>
                </motion.div>
            </div>
        </motion.div>
    );
}

export default App;
