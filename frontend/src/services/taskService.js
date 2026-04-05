import { apiRequest } from './api.js';

export const fetchTasks = (params = {}) => {
  const query = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '' && value !== 'all') {
      query.set(key, value);
    }
  });

  const suffix = query.toString() ? `?${query.toString()}` : '';
  return apiRequest(`/tasks${suffix}`);
};

export const fetchTaskById = (taskId) => apiRequest(`/tasks/${taskId}`);

export const createTask = (payload) =>
  apiRequest('/tasks', {
    method: 'POST',
    body: JSON.stringify(payload),
  });

export const updateTask = (taskId, payload) =>
  apiRequest(`/tasks/${taskId}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });

export const deleteTask = (taskId) =>
  apiRequest(`/tasks/${taskId}`, {
    method: 'DELETE',
  });

export const toggleTaskStatus = (taskId) =>
  apiRequest(`/tasks/${taskId}/toggle`, {
    method: 'PATCH',
  });

export const toggleTaskSubtask = (taskId, subtaskId) =>
  apiRequest(`/tasks/${taskId}/subtasks/${subtaskId}/toggle`, {
    method: 'PATCH',
  });
