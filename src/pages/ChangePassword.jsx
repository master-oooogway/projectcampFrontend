import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Lock, CheckCircle2 } from "lucide-react";
import PageHeader from "../components/PageHeader";
import Button from "../components/Button";
import FormField from "../components/FormField";
import Input from "../components/Input";
import * as authApi from "../api/auth";
import { useToast } from "../hooks/useToast";
import { minLength } from "../utils/validators";
import { getErrorMessage } from "../utils/format";

export default function ChangePassword() {
  const navigate = useNavigate();
  const toast = useToast();
  const [form, setForm] = useState({ oldPassword: "", newPassword: "", confirmPassword: "" });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const validate = () => {
    const next = {};
    if (!form.oldPassword.trim()) next.oldPassword = "Old password is required.";
    if (!minLength(form.newPassword, 8)) next.newPassword = "Use at least 8 characters.";
    if (form.newPassword !== form.confirmPassword) next.confirmPassword = "Passwords don't match.";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      await authApi.changePassword({ oldPassword: form.oldPassword, newPassword: form.newPassword });
      setSuccess(true);
      toast.success("Password updated successfully.");
    } catch (err) {
      toast.error(getErrorMessage(err, "Could not update your password."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl">
      <PageHeader
        eyebrow="Account"
        title="Change password"
        description="Keep your account secure by updating your password periodically."
      />

      {success ? (
        <div className="card p-8 text-center">
          <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-500 dark:bg-emerald-900/30 dark:text-emerald-300">
            <CheckCircle2 size={28} />
          </div>
          <p className="mb-6 text-sm text-slate-600 dark:text-slate-300">
            Your password has been updated. Use your new password the next time you sign in.
          </p>
          <Button className="w-full" onClick={() => navigate("/dashboard")}>Return to dashboard</Button>
        </div>
      ) : (
        <div className="card p-8">
          <form onSubmit={handleSubmit} className="space-y-5">
            <FormField label="Current password" htmlFor="oldPassword" error={errors.oldPassword}>
              <Input
                id="oldPassword"
                type="password"
                placeholder="••••••••"
                value={form.oldPassword}
                error={errors.oldPassword}
                onChange={(e) => setForm({ ...form, oldPassword: e.target.value })}
              />
            </FormField>
            <FormField label="New password" htmlFor="newPassword" error={errors.newPassword}>
              <Input
                id="newPassword"
                type="password"
                placeholder="••••••••"
                value={form.newPassword}
                error={errors.newPassword}
                onChange={(e) => setForm({ ...form, newPassword: e.target.value })}
              />
            </FormField>
            <FormField label="Confirm password" htmlFor="confirmPassword" error={errors.confirmPassword}>
              <Input
                id="confirmPassword"
                type="password"
                placeholder="••••••••"
                value={form.confirmPassword}
                error={errors.confirmPassword}
                onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
              />
            </FormField>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="secondary" type="button" onClick={() => navigate("/dashboard")}>
                Cancel
              </Button>
              <Button type="submit" loading={loading}>
                Update password
              </Button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
