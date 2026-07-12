import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Pencil, Trash2, Plus, Check, X as XIcon } from "lucide-react";
import clsx from "clsx";
import PageHeader from "../components/PageHeader";
import Button from "../components/Button";
import Modal from "../components/Modal";
import FormField from "../components/FormField";
import Input from "../components/Input";
import Select from "../components/Select";
import { CardSkeleton } from "../components/Skeleton";
import { ErrorState } from "../components/EmptyState";
import {
  getTaskById,
  updateTask,
  deleteTask,
  createSubtask,
  updateSubtask,
  deleteSubtask,
} from "../api/tasks";
import { getProjectMembers } from "../api/projects";
import { useToast } from "../hooks/useToast";
import { useAuth } from "../hooks/useAuth";
import { isNonEmpty } from "../utils/validators";
import { TASK_STATUSES, TASK_STATUS_LABELS, TASK_STATUS_STYLES } from "../utils/status";
import { getErrorMessage, formatDateTime, initials } from "../utils/format";

export default function TaskDetail() {
  const { projectId, taskId } = useParams();
  const navigate = useNavigate();
  const toast = useToast();

  const { user } = useAuth();
  const [task, setTask] = useState(null);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [editOpen, setEditOpen] = useState(false);
  const [form, setForm] = useState({ title: "", description: "", status: "todo", assignedTo: "" });
  const [formErrors, setFormErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [newSubtask, setNewSubtask] = useState("");
  const [addingSubtask, setAddingSubtask] = useState(false);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const [taskRes, membersRes] = await Promise.all([
        getTaskById(projectId, taskId),
        getProjectMembers(projectId),
      ]);
      const { task: taskData, subTasks } = taskRes.data.data;
      setTask({ ...taskData, subTasks });
      setMembers(membersRes.data.data || []);
    } catch (err) {
      setError(getErrorMessage(err, "Could not load this task."));
    } finally {
      setLoading(false);
    }
  };

  const currentMembership = members.find((m) => m.user?._id === user?._id);
  const canEditTask = ["admin", "project_admin"].includes(currentMembership?.role);

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [projectId, taskId]);

  const openEdit = () => {
    setForm({
      title: task.title || "",
      description: task.description || "",
      status: task.status || "todo",
      assignedTo: task.assignedTo?._id || "",
    });
    setFormErrors({});
    setEditOpen(true);
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    const next = {};
    if (!isNonEmpty(form.title)) next.title = "Give the task a title.";
    setFormErrors(next);
    if (Object.keys(next).length) return;

    setSaving(true);
    try {
      const payload = { ...form };
      if (!payload.assignedTo) delete payload.assignedTo;
      const { data } = await updateTask(projectId, taskId, payload);
      setTask((prev) => ({ ...prev, ...data.data, subTasks: prev.subTasks }));
      toast.success("Task updated.");
      setEditOpen(false);
    } catch (err) {
      toast.error(getErrorMessage(err, "Could not update the task."));
    } finally {
      setSaving(false);
    }
  };

  const handleStatusQuickChange = async (status) => {
    try {
      const { data } = await updateTask(projectId, taskId, { status });
      setTask((prev) => ({ ...prev, ...data.data, subTasks: prev.subTasks }));
    } catch (err) {
      toast.error(getErrorMessage(err, "Could not update status."));
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deleteTask(projectId, taskId);
      toast.success("Task deleted.");
      navigate(`/projects/${projectId}/tasks`);
    } catch (err) {
      toast.error(getErrorMessage(err, "Could not delete the task."));
      setDeleting(false);
    }
  };

  const handleAddSubtask = async (e) => {
    e.preventDefault();
    if (!isNonEmpty(newSubtask)) return;
    setAddingSubtask(true);
    try {
      const { data } = await createSubtask(projectId, taskId, { title: newSubtask });
      setTask((prev) => ({ ...prev, subTasks: [...(prev.subTasks || []), data.data] }));
      setNewSubtask("");
    } catch (err) {
      toast.error(getErrorMessage(err, "Could not add the subtask."));
    } finally {
      setAddingSubtask(false);
    }
  };

  const handleToggleSubtask = async (subTask) => {
    try {
      const { data } = await updateSubtask(projectId, subTask._id, {
        isCompleted: !subTask.isCompleted,
      });
      setTask((prev) => ({
        ...prev,
        subTasks: prev.subTasks.map((s) => (s._id === subTask._id ? data.data : s)),
      }));
    } catch (err) {
      toast.error(getErrorMessage(err, "Could not update the subtask."));
    }
  };

  const handleDeleteSubtask = async (subTaskId) => {
    try {
      await deleteSubtask(projectId, subTaskId);
      setTask((prev) => ({
        ...prev,
        subTasks: prev.subTasks.filter((s) => s._id !== subTaskId),
      }));
    } catch (err) {
      toast.error(getErrorMessage(err, "Could not delete the subtask."));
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

  if (error || !task) {
    return <ErrorState message={error} onRetry={load} />;
  }

  const subTasks = task.subTasks || [];

  return (
    <div>
      <PageHeader
        eyebrow="Task"
        title={task.title}
        actions={
          canEditTask ? (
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

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <div className="card p-5">
            <h3 className="mb-2 text-sm font-semibold text-slate-900 dark:text-white">Description</h3>
            <p className="whitespace-pre-wrap text-sm text-slate-600 dark:text-slate-300">
              {task.description || "No description provided."}
            </p>
          </div>

          <div className="card p-5">
            <h3 className="mb-3 text-sm font-semibold text-slate-900 dark:text-white">Subtasks</h3>
            <div className="space-y-2">
              {subTasks.length === 0 && (
                <p className="text-sm text-slate-400">No subtasks yet — break this down below.</p>
              )}
              {subTasks.map((sub) => (
                <div
                  key={sub._id}
                  className="flex items-center gap-3 rounded-2xl border border-slate-100 px-3 py-2 dark:border-ink-800"
                >
                  <button
                    onClick={() => handleToggleSubtask(sub)}
                    className={clsx(
                      "flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition",
                      sub.isCompleted
                        ? "border-emerald-500 bg-emerald-500 text-white"
                        : "border-slate-300 dark:border-ink-600"
                    )}
                    aria-label="Toggle subtask complete"
                  >
                    {sub.isCompleted && <Check size={12} />}
                  </button>
                  <span
                    className={clsx(
                      "flex-1 text-sm",
                      sub.isCompleted
                        ? "text-slate-400 line-through"
                        : "text-slate-700 dark:text-slate-200"
                    )}
                  >
                    {sub.title}
                  </span>
                  {canEditTask ? (
                    <button
                      onClick={() => handleDeleteSubtask(sub._id)}
                      className="text-slate-300 hover:text-rose-500"
                      aria-label="Delete subtask"
                    >
                      <XIcon size={16} />
                    </button>
                  ) : null}
                </div>
              ))}
            </div>
            {canEditTask && (
              <form onSubmit={handleAddSubtask} className="mt-3 flex gap-2">
                <Input
                  placeholder="Add a subtask"
                  value={newSubtask}
                  onChange={(e) => setNewSubtask(e.target.value)}
                />
                <Button type="submit" variant="secondary" icon={Plus} loading={addingSubtask}>
                  Add
                </Button>
              </form>
            )}
          </div>
        </div>

        <div className="space-y-6">
          <div className="card p-5">
            <h3 className="mb-3 text-sm font-semibold text-slate-900 dark:text-white">Status</h3>
            <div className="flex flex-wrap gap-2">
              {TASK_STATUSES.map((status) => (
                <button
                  key={status}
                  onClick={() => handleStatusQuickChange(status)}
                  className={clsx(
                    "badge border transition",
                    task.status === status
                      ? TASK_STATUS_STYLES[status]
                      : "border-slate-200 text-slate-500 dark:border-ink-700 dark:text-slate-400"
                  )}
                >
                  {TASK_STATUS_LABELS[status]}
                </button>
              ))}
            </div>
          </div>

          <div className="card space-y-3 p-5">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Details</h3>
            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-500 dark:text-slate-400">Assignee</span>
              {task.assignedTo ? (
                <span className="flex items-center gap-2 text-slate-700 dark:text-slate-200">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-brand-100 text-[10px] font-semibold text-brand-700 dark:bg-brand-900/40 dark:text-brand-300">
                    {initials(task.assignedTo.username)}
                  </span>
                  {task.assignedTo.username}
                </span>
              ) : (
                <span className="text-slate-400">Unassigned</span>
              )}
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-500 dark:text-slate-400">Created</span>
              <span className="text-slate-700 dark:text-slate-200">{formatDateTime(task.createdAt)}</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-500 dark:text-slate-400">Updated</span>
              <span className="text-slate-700 dark:text-slate-200">{formatDateTime(task.updatedAt)}</span>
            </div>
          </div>
        </div>
      </div>

      <Modal open={editOpen} onClose={() => setEditOpen(false)} title="Edit task">
        <form onSubmit={handleUpdate} className="space-y-4">
          <FormField label="Title" htmlFor="edit-title" error={formErrors.title}>
            <Input
              id="edit-title"
              value={form.title}
              error={formErrors.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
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
          <div className="grid grid-cols-2 gap-3">
            <FormField label="Status" htmlFor="edit-status">
              <Select
                id="edit-status"
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
              >
                {TASK_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {TASK_STATUS_LABELS[status]}
                  </option>
                ))}
              </Select>
            </FormField>
            <FormField label="Assignee" htmlFor="edit-assignedTo">
              <Select
                id="edit-assignedTo"
                value={form.assignedTo}
                onChange={(e) => setForm({ ...form, assignedTo: e.target.value })}
              >
                <option value="">Unassigned</option>
                {members.map((m) => {
                  const u = m.user || m;
                  return (
                    <option key={u._id} value={u._id}>
                      {u.username}
                    </option>
                  );
                })}
              </Select>
            </FormField>
          </div>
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
        title="Delete this task?"
        description="This also removes its subtasks. This can't be undone."
        size="sm"
      >
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={() => setDeleteOpen(false)}>
            Cancel
          </Button>
          <Button variant="danger" loading={deleting} onClick={handleDelete}>
            Delete task
          </Button>
        </div>
      </Modal>
    </div>
  );
}
