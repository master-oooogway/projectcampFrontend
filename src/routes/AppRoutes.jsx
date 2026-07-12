import { Routes, Route, Navigate } from "react-router-dom";
import ProtectedRoute from "../components/ProtectedRoute";

import Login from "../pages/Login";
import Register from "../pages/Register";
import VerifyEmailOtp from "../pages/VerifyEmailOtp";
import ForgotPassword from "../pages/ForgotPassword";
import ResetPassword from "../pages/ResetPassword";
import ResendVerification from "../pages/ResendVerification";
import ChangePassword from "../pages/ChangePassword";
import Dashboard from "../pages/Dashboard";
import Projects from "../pages/Projects";
import ProjectDetails from "../pages/ProjectDetails";
import ProjectMembers from "../pages/ProjectMembers";
import AllMembers from "../pages/AllMembers";

import Tasks from "../pages/Tasks";
import TaskDetail from "../pages/TaskDetail";
import Notes from "../pages/Notes";
import NoteDetail from "../pages/NoteDetail";
import Health from "../pages/Health";
import NotFound from "../pages/NotFound";

export default function AppRoutes() {
  return (
    <Routes>
      {/* Public / auth routes */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/verify-email-otp" element={<VerifyEmailOtp />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password/:resetToken" element={<ResetPassword />} />
      <Route path="/resend-verification" element={<ResendVerification />} />

      {/* Protected routes */}
      <Route element={<ProtectedRoute />}>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/members" element={<AllMembers />} />
        <Route path="/projects" element={<Projects />} />
        <Route path="/projects/:projectId" element={<ProjectDetails />} />
        <Route path="/projects/:projectId/members" element={<ProjectMembers />} />

        <Route path="/projects/:projectId/tasks" element={<Tasks />} />
        <Route path="/projects/:projectId/tasks/:taskId" element={<TaskDetail />} />
        <Route path="/projects/:projectId/notes" element={<Notes />} />
        <Route path="/projects/:projectId/notes/:noteId" element={<NoteDetail />} />
        <Route path="/health" element={<Health />} />
        <Route path="/change-password" element={<ChangePassword />} />
      </Route>

      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
