import api, { refreshSession as refreshSessionRequest } from "./axios";

export const registerUser = (payload) => api.post("/auth/register", payload);

export const loginUser = (payload) => api.post("/auth/login", payload);

export const logoutUser = () => api.post("/auth/logout");

export const getCurrentUser = () => api.get("/auth/current-user");

export const refreshSession = () => refreshSessionRequest();

export const changePassword = (payload) => api.post("/auth/change-password", payload);

export const verifyEmailOtp = (payload) => api.post("/auth/verify-email-otp", payload);

export const forgotPassword = (payload) => api.post("/auth/forgot-password", payload);

export const resetPassword = (resetToken, payload) =>
  api.post(`/auth/reset-password/${resetToken}`, payload);

export const resendEmailVerification = (payload) => api.post("/auth/resend-email-verification", payload);
