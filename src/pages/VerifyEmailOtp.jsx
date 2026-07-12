import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Mail, Key, CheckCircle2 } from "lucide-react";
import AuthLayout from "../components/AuthLayout";
import Button from "../components/Button";
import FormField from "../components/FormField";
import Input from "../components/Input";
import * as authApi from "../api/auth";
import { useToast } from "../hooks/useToast";
import { isValidEmail, isNonEmpty } from "../utils/validators";
import { getErrorMessage } from "../utils/format";

export default function VerifyEmailOtp() {
  const toast = useToast();
  const location = useLocation();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [form, setForm] = useState({ email: location.state?.email || "", otp: "" });
  const [errors, setErrors] = useState({});

  const validate = () => {
    const next = {};
    if (!isValidEmail(form.email)) next.email = "Enter a valid email address.";
    if (!isNonEmpty(form.otp)) next.otp = "OTP is required.";
    else if (form.otp.trim().length !== 6) next.otp = "OTP must be 6 digits.";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      await authApi.verifyEmailOtp(form);
      setSuccess(true);
      toast.success("Email verified successfully. You can now sign in.");
    } catch (err) {
      toast.error(getErrorMessage(err, "Unable to verify email with OTP."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Verify your email"
      subtitle="Enter the code we sent to your inbox."
      footer={
        <Link to="/login" className="font-medium text-brand-600 hover:underline dark:text-brand-400">
          Back to sign in
        </Link>
      }
    >
      {success ? (
        <div className="space-y-4 py-4 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-500 dark:bg-emerald-900/30 dark:text-emerald-300">
            <CheckCircle2 size={28} />
          </div>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Your email is verified. Continue to sign in and start working on your projects.
          </p>
          <Link to="/login" className="w-full">
            <Button className="w-full">Continue to sign in</Button>
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          {location.state?.developmentOtp && (
            <p className="rounded-lg bg-amber-50 p-3 text-center text-xs text-amber-900 dark:bg-amber-950/40 dark:text-amber-200">
              Local development code: {location.state.developmentOtp}
            </p>
          )}
          <FormField label="Email" htmlFor="email" error={errors.email}>
            <div className="relative">
              <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <Input
                id="email"
                type="email"
                className="pl-10"
                placeholder="you@projectcamp.com"
                value={form.email}
                error={errors.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>
          </FormField>

          <FormField label="OTP" htmlFor="otp" error={errors.otp}>
            <div className="relative">
              <Key size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <Input
                id="otp"
                type="text"
                className="pl-10"
                placeholder="Enter 6-digit code"
                value={form.otp}
                error={errors.otp}
                onChange={(e) => setForm({ ...form, otp: e.target.value })}
              />
            </div>
          </FormField>

          <Button type="submit" className="w-full" loading={loading}>
            Verify email
          </Button>

          <p className="text-center text-sm text-slate-400">
            If you didn't receive a code, check your spam folder or resend the verification email.
          </p>

          <div className="flex flex-col items-center gap-3 text-center">
            <Link to="/resend-verification" className="text-sm text-brand-600 hover:underline dark:text-brand-400">
              Resend verification email
            </Link>
          </div>
        </form>
      )}
    </AuthLayout>
  );
}
