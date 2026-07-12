import { useState } from "react";
import { Link } from "react-router-dom";
import { CheckCircle2, Mail, MailCheck } from "lucide-react";
import AuthLayout from "../components/AuthLayout";
import Button from "../components/Button";
import FormField from "../components/FormField";
import Input from "../components/Input";
import * as authApi from "../api/auth";
import { useToast } from "../hooks/useToast";
import { isValidEmail } from "../utils/validators";
import { getErrorMessage } from "../utils/format";

export default function ResendVerification() {
  const toast = useToast();
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [receivedOtp, setReceivedOtp] = useState("");

  const handleResend = async () => {
    if (!isValidEmail(email)) {
      setError("Enter a valid email address.");
      return;
    }
    setError("");
    setLoading(true);
    try {
      const response = await authApi.resendEmailVerification({ email });
      if (response.data?.data?.developmentOtp) setReceivedOtp(response.data.data.developmentOtp);
      setSent(true);
    } catch (err) {
      toast.error(getErrorMessage(err, "Could not resend the verification email."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Resend verification email"
      subtitle="Enter your email to receive a fresh verification code."
      footer={
        <Link to="/login" className="font-medium text-brand-600 hover:underline dark:text-brand-400">
          Back to sign in
        </Link>
      }
    >
      <div className="space-y-4 py-2">
        <FormField label="Email" htmlFor="email" error={error}>
          <div className="relative">
            <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <Input
              id="email"
              type="email"
              className="pl-10"
              placeholder="you@projectcamp.com"
              value={email}
              error={error}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
        </FormField>

        <Button className="w-full" onClick={handleResend} loading={loading} disabled={sent}>
          {sent ? "Email sent" : "Send verification email"}
        </Button>

        <div className="flex flex-col items-center gap-4 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-50 text-brand-500 dark:bg-brand-900/30 dark:text-brand-300">
            {sent ? <CheckCircle2 size={28} /> : <MailCheck size={28} />}
          </div>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            {sent
              ? "A new verification code has been sent to your email."
              : "Enter your email above and we'll send a new verification OTP."}
          </p>
          {receivedOtp && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-center text-sm text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200">
              <div className="font-semibold">Local development code</div>
              <div className="mt-2 text-lg tracking-[0.28em]">{receivedOtp}</div>
              <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Use this code on the Verify OTP page if email delivery does not arrive.
              </div>
            </div>
          )}
          <Link to="/verify-email-otp" className="text-sm text-brand-600 hover:underline dark:text-brand-400">
            Already have an OTP? Verify it here
          </Link>
        </div>
      </div>
    </AuthLayout>
  );
}
