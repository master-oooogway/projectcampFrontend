import api from "./axios";

export const getTasks = (projectId) => api.get(`/tasks/${projectId}`);

export const createTask = (projectId, payload) => api.post(`/tasks/${projectId}`, payload);

export const getTaskById = (projectId, taskId) => api.get(`/tasks/${projectId}/t/${taskId}`);

export const updateTask = (projectId, taskId, payload) =>
  api.put(`/tasks/${projectId}/t/${taskId}`, payload);

export const deleteTask = (projectId, taskId) => api.delete(`/tasks/${projectId}/t/${taskId}`);

export const createSubtask = (projectId, taskId, payload) =>
  api.post(`/tasks/${projectId}/t/${taskId}/subtasks`, payload);

export const updateSubtask = (projectId, subTaskId, payload) =>
  api.put(`/tasks/${projectId}/st/${subTaskId}`, payload);

export const deleteSubtask = (projectId, subTaskId) =>
  api.delete(`/tasks/${projectId}/st/${subTaskId}`);
