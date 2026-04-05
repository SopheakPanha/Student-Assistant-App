import { apiRequest } from './api.js';

export const fetchFocusRecommendation = () => apiRequest('/focus/recommend');

