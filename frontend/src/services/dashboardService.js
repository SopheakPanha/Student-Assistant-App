import { apiRequest } from './api.js';

export const fetchDashboardSummary = () => apiRequest('/dashboard/summary');

export const fetchRecommendation = () => apiRequest('/dashboard/recommendation');

