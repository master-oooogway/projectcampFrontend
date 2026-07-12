import api from "./axios";

export const getProjects = () => api.get("/projects/");

export const createProject = (payload) => api.post("/projects/", payload);

export const getProjectById = (projectId) => api.get(`/projects/${projectId}`);

export const updateProject = (projectId, payload) => api.put(`/projects/${projectId}`, payload);

export const deleteProject = (projectId) => api.delete(`/projects/${projectId}`);

export const getProjectMembers = (projectId) => api.get(`/projects/${projectId}/members`);

export const addProjectMember = (projectId, payload) =>
  api.post(`/projects/${projectId}/members`, payload);

export const updateProjectMemberRole = (projectId, userId, payload) =>
  api.put(`/projects/${projectId}/members/${userId}`, payload);

export const removeProjectMember = (projectId, userId) =>
  api.delete(`/projects/${projectId}/members/${userId}`);

export const getAllProjectMembers = () => api.get(`/projects/members`);

