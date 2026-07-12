import api from "./axios";

export const getHealthStatus = () => api.get("/healthcheck/");
