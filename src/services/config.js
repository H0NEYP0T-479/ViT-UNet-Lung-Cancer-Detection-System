// Frontend configuration
export const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';
export const API_TIMEOUT = 30000;

export const MODEL_CLASSES = ['Normal', 'Cancer'];

export const CONFIDENCE_THRESHOLD = 0.7;

export const config = {
  apiUrl: API_URL,
  timeout: API_TIMEOUT,
  modelClasses: MODEL_CLASSES,
  confidenceThreshold: CONFIDENCE_THRESHOLD
};

export default config;
