import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Lock, Mail, User } from "lucide-react";
import AuthLayout from "../components/AuthLayout";
import Button from "../components/Button";
import FormField from "../components/FormField";
import Input from "../components/Input";
import { useAuth } from "../hooks/useAuth";
import { useToast } from "../hooks/useToast";
import { getErrorMessage } from "../utils/format";
import { isNonEmpty, isValidEmail, minLength } from "../utils/validators";

export default function Register() {
  const { register } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: "", email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const allowedEmailDomain = import.meta.env.VITE_ALLOWED_EMAIL_DOMAIN?.trim().toLowerCase().replace(/^@/, "");

  const handleSubmit = async (event) => {
    event.preventDefault();
    const nextErrors = {};
    if (!isNonEmpty(form.username)) nextErrors.username = "Username is required.";
    if (!isValidEmail(form.email)) nextErrors.email = "Enter a valid email address.";
    else if (allowedEmailDomain && form.email.trim().toLowerCase().split("@")[1] !== allowedEmailDomain) {
      nextErrors.email = `Use your @${allowedEmailDomain} email address.`;
    }
    if (!minLength(form.password, 8) || !/[A-Za-z]/.test(form.password) || !/\d/.test(form.password)) nextErrors.password = "Use 8+ characters with a letter and number.";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    setLoading(true);
    try {
      const result = await register(form);
      navigate("/verify-email-otp", { replace: true, state: { email: form.email, developmentOtp: result?.data?.developmentOtp } });
      toast.success("Account created. Check your inbox for the verification code.");
    } catch (error) {
      toast.error(getErrorMessage(error, "Could not create your account."));
    } finally {
      setLoading(false);
    }
  };

  return <AuthLayout title="Set up ProjectCamp" subtitle="Create an account to start organizing projects, tasks, and notes." footer={<>Already have an account? <Link to="/login" className="font-medium text-brand-600 hover:underline dark:text-brand-400">Sign in</Link></>}>
    <form onSubmit={handleSubmit} className="space-y-4">
      <FormField label="Username" htmlFor="username" error={errors.username}><div className="relative"><User size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" /><Input id="username" className="pl-10" placeholder="trailblazer" value={form.username} error={errors.username} onChange={(e) => setForm({ ...form, username: e.target.value })} /></div></FormField>
      <FormField label="Email" htmlFor="email" error={errors.email} hint={allowedEmailDomain ? `Use your @${allowedEmailDomain} email address.` : undefined}><div className="relative"><Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" /><Input id="email" type="email" className="pl-10" placeholder="you@example.com" value={form.email} error={errors.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div></FormField>
      <FormField label="Password" htmlFor="password" error={errors.password} hint="At least 8 characters, with a letter and number."><div className="relative"><Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" /><Input id="password" type="password" className="pl-10" placeholder="••••••••" value={form.password} error={errors.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /></div></FormField>
      <Button type="submit" className="w-full" loading={loading}>Create account</Button>
    </form>
  </AuthLayout>;
}
