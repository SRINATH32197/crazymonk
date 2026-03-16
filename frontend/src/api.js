/**
 * API Client for CrazyMonk Backend
 * 
 * Provides typed API methods for all backend endpoints
 */

import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000';

const api = axios.create({
    baseURL: API_BASE_URL,
    timeout: 10000,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Request interceptor
api.interceptors.request.use(
    (config) => {
        console.log(`API Request: ${config.method?.toUpperCase()} ${config.url}`);
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Response interceptor
api.interceptors.response.use(
    (response) => {
        console.log(`API Response: ${response.status} ${response.config.url}`);
        return response;
    },
    (error) => {
        console.error('API Error:', error.response?.data || error.message);
        return Promise.reject(error);
    }
);

/**
 * API Methods
 */

export const startExperiment = async (chaosType, duration, intensity = 0.7) => {
    const response = await api.post('/experiment/start', {
        chaos_type: chaosType,
        duration: duration,
        intensity: intensity,
        target_url: 'http://localhost:8001'
    });
    return response.data;
};

export const stopExperiment = async () => {
    const response = await api.post('/experiment/stop');
    return response.data;
};

export const getExperimentStatus = async () => {
    const response = await api.get('/experiment/status');
    return response.data;
};

export const getExperimentResults = async () => {
    const response = await api.get('/experiment/results');
    return response.data;
};

export const checkHealth = async () => {
    const response = await api.get('/health');
    return response.data;
};

export default api;
