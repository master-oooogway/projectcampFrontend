import { useEffect, useState } from "react";
import { UserPlus } from "lucide-react";
import { useParams } from "react-router-dom";
import PageHeader from "../components/PageHeader";
import Button from "../components/Button";
import Modal from "../components/Modal";
import FormField from "../components/FormField";
import Input from "../components/Input";
import Select from "../components/Select";
import MemberTable from "../components/MemberTable";
import { RowSkeleton } from "../components/Skeleton";
import { ErrorState } from "../components/EmptyState";
import {
  getProjectMembers,
  addProjectMember,
  updateProjectMemberRole,
  removeProjectMember,
} from "../api/projects";
import { useToast } from "../hooks/useToast";
import { useAuth } from "../hooks/useAuth";
import { PROJECT_ROLES, ROLE_LABELS } from "../utils/status";
import { isValidEmail } from "../utils/validators";
import { getErrorMessage } from "../utils/format";

export default function ProjectMembers() {
  const { projectId } = useParams();
  const toast = useToast();
  const { user } = useAuth();

  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [inviteOpen, setInviteOpen] = useState(false);
  const [form, setForm] = useState({ email: "", role: "member" });
  const [formErrors, setFormErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await getProjectMembers(projectId);
      setMembers(data.data || []);
    } catch (err) {
      setError(getErrorMessage(err, "Could not load members."));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [projectId]);

  const currentMembership = members.find((m) => m.user?._id === user?._id);
  const canManage = currentMembership?.role === "admin";

  const handleInvite = async (e) => {
    e.preventDefault();
    const next = {};
    if (!isValidEmail(form.email)) next.email = "Enter a valid email address.";
    setFormErrors(next);
    if (Object.keys(next).length) return;

    setSaving(true);
    try {
      await addProjectMember(projectId, form);
      toast.success("Invitation sent.");
      setInviteOpen(false);
      setForm({ email: "", role: "member" });
      load();
    } catch (err) {
      const message = getErrorMessage(err, "Could not add this member.");
      if (err.response?.status === 404) {
        setFormErrors({ email: message });
      } else {
        toast.error(message);
      }
    } finally {
      setSaving(false);
    }
  };

  const handleRoleChange = async (userId, role) => {
    try {
      await updateProjectMemberRole(projectId, userId, { newRole: role });
      toast.success("Role updated.");
      load();
    } catch (err) {
      toast.error(getErrorMessage(err, "Could not update the role."));
    }
  };

  const handleRemove = async (userId) => {
    try {
      await removeProjectMember(projectId, userId);
      toast.success("Member removed.");
      load();
    } catch (err) {
      toast.error(getErrorMessage(err, "Could not remove this member."));
    }
  };

  return (
    <div>
      <PageHeader
        eyebrow="Project"
        title="Members"
        description="Everyone with access to this project, and what they can do."
        actions={
          canManage && (
            <Button icon={UserPlus} onClick={() => setInviteOpen(true)}>
              Invite member
            </Button>
          )
        }
      />

      {loading ? (
        <RowSkeleton />
      ) : error ? (
        <ErrorState message={error} onRetry={load} />
      ) : (
        <MemberTable
          members={members}
          canManage={canManage}
          onRoleChange={handleRoleChange}
          onRemove={handleRemove}
        />
      )}

      <Modal
        open={inviteOpen}
        onClose={() => setInviteOpen(false)}
        title="Invite a member"
        description="They'll get access based on the role you choose."
      >
        <form onSubmit={handleInvite} className="space-y-4">
          <FormField label="Email" htmlFor="invite-email" error={formErrors.email}>
            <Input
              id="invite-email"
              type="email"
              placeholder="teammate@basecamp.com"
              value={form.email}
              error={formErrors.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </FormField>
          <FormField label="Role" htmlFor="invite-role">
            <Select
              id="invite-role"
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value })}
            >
              {PROJECT_ROLES.map((role) => (
                <option key={role} value={role}>
                  {ROLE_LABELS[role]}
                </option>
              ))}
            </Select>
          </FormField>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setInviteOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={saving}>
              Send invite
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
