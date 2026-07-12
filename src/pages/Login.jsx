import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Lock, Mail } from "lucide-react";
import AuthLayout from "../components/AuthLayout";
import Button from "../components/Button";
import FormField from "../components/FormField";
import Input from "../components/Input";
import { useAuth } from "../hooks/useAuth";
import { useToast } from "../hooks/useToast";
import { getErrorMessage } from "../utils/format";
import { isNonEmpty, isValidEmail } from "../utils/validators";

export default function Login() {
  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const nextErrors = {};
    if (!isValidEmail(form.email)) nextErrors.email = "Enter a valid email address.";
    if (!isNonEmpty(form.password)) nextErrors.password = "Password is required.";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    setLoading(true);
    try {
      await login(form);
      toast.success("Welcome back to ProjectCamp.");
      navigate(location.state?.from?.pathname || "/dashboard", { replace: true });
    } catch (error) {
      const message = getErrorMessage(error, "Could not sign in. Check your credentials.");
      if (error.response?.status === 403) {
        toast.error("Verify your email first. Check your inbox or request a new code.");
      } else {
        toast.error(message);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Sign in to ProjectCamp"
      subtitle="Your projects, tasks, and notes are waiting."
      footer={<>New here? <Link to="/register" className="font-medium text-brand-600 hover:underline dark:text-brand-400">Create an account</Link></>}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <FormField label="Email" htmlFor="email" error={errors.email}>
          <div className="relative"><Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" /><Input id="email" type="email" className="pl-10" placeholder="you@example.com" value={form.email} error={errors.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
        </FormField>
        <FormField label="Password" htmlFor="password" error={errors.password}>
          <div className="relative"><Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" /><Input id="password" type="password" className="pl-10" placeholder="••••••••" value={form.password} error={errors.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /></div>
        </FormField>
        <div className="flex justify-between text-sm"><Link to="/forgot-password" className="text-brand-600 hover:underline dark:text-brand-400">Forgot password?</Link><Link to="/resend-verification" className="text-brand-600 hover:underline dark:text-brand-400">Resend code</Link></div>
        <Button type="submit" className="w-full" loading={loading}>Sign in</Button>
      </form>
    </AuthLayout>
  );
}
