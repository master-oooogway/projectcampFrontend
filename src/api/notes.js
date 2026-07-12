import api from "./axios";

export const getNotes = (projectId) => api.get(`/notes/${projectId}`);

export const createNote = (projectId, payload) => api.post(`/notes/${projectId}`, payload);

export const getNoteById = (projectId, noteId) => api.get(`/notes/${projectId}/${noteId}`);

export const updateNote = (projectId, noteId, payload) =>
  api.put(`/notes/${projectId}/${noteId}`, payload);

export const deleteNote = (projectId, noteId) => api.delete(`/notes/${projectId}/${noteId}`);
