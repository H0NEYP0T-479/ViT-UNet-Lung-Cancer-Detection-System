import axios from 'axios'

const BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'
const api  = axios.create({ baseURL: BASE, timeout: 300_000 })

export const healthCheck       = ()         => api.get('/health')
export const getModelInfo      = ()         => api.get('/models/info')
export const getDataStats      = ()         => api.get('/data/stats')
export const predictImage      = (formData) => api.post('/predict', formData, { headers: { 'Content-Type': 'multipart/form-data' } })
export const uploadData        = (formData) => api.post('/data/upload', formData, { headers: { 'Content-Type': 'multipart/form-data' } })
export const startTraining     = (config)   => api.post('/train/start', config)
export const getTrainingStatus = ()         => api.get('/train/status')
export const stopTraining      = ()         => api.post('/train/stop')

export default api