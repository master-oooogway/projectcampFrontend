import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Pencil, Trash2, Users, CheckSquare, StickyNote, ArrowRight } from "lucide-react";
import PageHeader from "../components/PageHeader";
import Button from "../components/Button";
import Modal from "../components/Modal";
import FormField from "../components/FormField";
import Input from "../components/Input";
import { CardSkeleton } from "../components/Skeleton";
import { ErrorState } from "../components/EmptyState";
import { getProjectById, updateProject, deleteProject, getProjectMembers } from "../api/projects";
import { getTasks } from "../api/tasks";
import { getNotes } from "../api/notes";
import { useToast } from "../hooks/useToast";
import { useAuth } from "../hooks/useAuth";
import { isNonEmpty } from "../utils/validators";
import { ROLE_LABELS } from "../utils/status";
import { getErrorMessage, initials, formatDate } from "../utils/format";

export default function ProjectDetails() {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const toast = useToast();

  const { user } = useAuth();
  const [project, setProject] = useState(null);
  const [members, setMembers] = useState([]);
  const [counts, setCounts] = useState({ tasks: 0, notes: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [editOpen, setEditOpen] = useState(false);
  const [form, setForm] = useState({ name: "", description: "" });
  const [formErrors, setFormErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const [projectRes, membersRes, tasksRes, notesRes] = await Promise.all([
        getProjectById(projectId),
        getProjectMembers(projectId),
        getTasks(projectId),
        getNotes(projectId),
      ]);
      setProject(projectRes.data.data);
      setMembers(membersRes.data.data || []);
      setCounts({ tasks: (tasksRes.data.data || []).length, notes: (notesRes.data.data || []).length });
    } catch (err) {
      setError(getErrorMessage(err, "Could not load this project."));
    } finally {
      setLoading(false);
    }
  };

  const currentMembership = members.find((m) => m.user?._id === user?._id);
  const isAdmin = currentMembership?.role === "admin";

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [projectId]);

  const openEdit = () => {
    setForm({ name: project.name || "", description: project.description || "" });
    setFormErrors({});
    setEditOpen(true);
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    const next = {};
    if (!isNonEmpty(form.name)) next.name = "Give your project a name.";
    setFormErrors(next);
    if (Object.keys(next).length) return;

    setSaving(true);
    try {
      const { data } = await updateProject(projectId, form);
      setProject(data.data);
      toast.success("Project updated.");
      setEditOpen(false);
    } catch (err) {
      toast.error(getErrorMessage(err, "Could not update the project."));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deleteProject(projectId);
      toast.success("Project deleted.");
      navigate("/projects");
    } catch (err) {
      toast.error(getErrorMessage(err, "Could not delete the project."));
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="skeleton h-8 w-64" />
        <CardSkeleton />
      </div>
    );
  }

  if (error || !project) {
    return <ErrorState message={error} onRetry={load} />;
  }

  const roleLabel = currentMembership ? ROLE_LABELS[currentMembership.role] : "Member";

  return (
    <div>
      <PageHeader
        eyebrow="Project"
        title={project.name}
        description={`${project.description || "No description yet."} ${currentMembership ? `Your role: ${roleLabel}.` : ""}`}
        actions={
          isAdmin ? (
            <>
              <Button variant="secondary" icon={Pencil} onClick={openEdit}>
                Edit
              </Button>
              <Button variant="danger" icon={Trash2} onClick={() => setDeleteOpen(true)}>
                Delete
              </Button>
            </>
          ) : null
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Link to={`/projects/${projectId}/tasks`} className="card flex items-center gap-4 p-5 transition hover:-translate-y-0.5 hover:shadow-glow">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-50 text-camp-amber dark:bg-amber-900/20">
            <CheckSquare size={20} />
          </div>
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">Tasks</p>
            <p className="font-display text-xl font-semibold text-slate-900 dark:text-white">{counts.tasks}</p>
          </div>
          <ArrowRight size={16} className="ml-auto text-slate-300" />
        </Link>

        <Link to={`/projects/${projectId}/notes`} className="card flex items-center gap-4 p-5 transition hover:-translate-y-0.5 hover:shadow-glow">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-teal-50 text-camp-teal dark:bg-teal-900/20">
            <StickyNote size={20} />
          </div>
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">Notes</p>
            <p className="font-display text-xl font-semibold text-slate-900 dark:text-white">{counts.notes}</p>
          </div>
          <ArrowRight size={16} className="ml-auto text-slate-300" />
        </Link>

        <Link to={`/projects/${projectId}/members`} className="card flex items-center gap-4 p-5 transition hover:-translate-y-0.5 hover:shadow-glow">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-50 text-brand-600 dark:bg-brand-900/30 dark:text-brand-300">
            <Users size={20} />
          </div>
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">Members</p>
            <p className="font-display text-xl font-semibold text-slate-900 dark:text-white">{members.length}</p>
          </div>
          <ArrowRight size={16} className="ml-auto text-slate-300" />
        </Link>
      </div>

      <div className="mt-8">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">Team</h2>
          <Link to={`/projects/${projectId}/members`} className="inline-flex items-center gap-1 text-sm text-brand-600 hover:underline dark:text-brand-400">
            Manage members <ArrowRight size={14} />
          </Link>
        </div>
        <div className="card flex flex-wrap gap-3 p-5">
          {members.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400">No members yet.</p>
          ) : (
            members.slice(0, 8).map((m) => {
              const u = m.user || m;
              return (
                <div key={m._id} className="flex items-center gap-2 rounded-full border border-slate-200 py-1 pl-1 pr-3 dark:border-ink-700">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-brand-100 text-xs font-semibold text-brand-700 dark:bg-brand-900/40 dark:text-brand-300">
                    {initials(u.username || u.email)}
                  </span>
                  <span className="text-sm text-slate-700 dark:text-slate-200">{u.username}</span>
                </div>
              );
            })
          )}
        </div>
      </div>

      <p className="mt-6 text-xs text-slate-400">Created {formatDate(project.createdAt)}</p>

      <Modal open={editOpen} onClose={() => setEditOpen(false)} title="Edit project">
        <form onSubmit={handleUpdate} className="space-y-4">
          <FormField label="Project name" htmlFor="edit-name" error={formErrors.name}>
            <Input
              id="edit-name"
              value={form.name}
              error={formErrors.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </FormField>
          <FormField label="Description" htmlFor="edit-description">
            <textarea
              id="edit-description"
              rows={3}
              className="input resize-none"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </FormField>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setEditOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={saving}>
              Save changes
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        title="Delete this project?"
        description="This removes the project along with its tasks and notes. This can't be undone."
        size="sm"
      >
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={() => setDeleteOpen(false)}>
            Cancel
          </Button>
          <Button variant="danger" loading={deleting} onClick={handleDelete}>
            Delete project
          </Button>
        </div>
      </Modal>
    </div>
  );
}
