import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Plus, CheckSquare } from "lucide-react";
import clsx from "clsx";
import PageHeader from "../components/PageHeader";
import Button from "../components/Button";
import Modal from "../components/Modal";
import FormField from "../components/FormField";
import Input from "../components/Input";
import Select from "../components/Select";
import TaskCard from "../components/TaskCard";
import { GridSkeleton } from "../components/Skeleton";
import { EmptyState, ErrorState } from "../components/EmptyState";
import { getTasks, createTask } from "../api/tasks";
import { getProjectMembers } from "../api/projects";
import { useToast } from "../hooks/useToast";
import { useAuth } from "../hooks/useAuth";
import { isNonEmpty } from "../utils/validators";
import { TASK_STATUSES, TASK_STATUS_LABELS } from "../utils/status";
import { getErrorMessage } from "../utils/format";

export default function Tasks() {
  const { projectId } = useParams();
  const toast = useToast();

  const { user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [statusFilter, setStatusFilter] = useState("all");

  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ title: "", description: "", status: "todo", assignedTo: "" });
  const [formErrors, setFormErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const [tasksRes, membersRes] = await Promise.all([
        getTasks(projectId),
        getProjectMembers(projectId),
      ]);
      setTasks(tasksRes.data.data || []);
      setMembers(membersRes.data.data || []);
    } catch (err) {
      setError(getErrorMessage(err, "Could not load tasks."));
    } finally {
      setLoading(false);
    }
  };

  const currentMembership = members.find((m) => m.user?._id === user?._id);
  const canCreateTask = ["admin", "project_admin"].includes(currentMembership?.role);

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [projectId]);

  const openModal = () => {
    setForm({ title: "", description: "", status: "todo", assignedTo: "" });
    setFormErrors({});
    setModalOpen(true);
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    const next = {};
    if (!isNonEmpty(form.title)) next.title = "Give the task a title.";
    setFormErrors(next);
    if (Object.keys(next).length) return;

    setSaving(true);
    try {
      const payload = { ...form };
      if (!payload.assignedTo) delete payload.assignedTo;
      await createTask(projectId, payload);
      toast.success("Task created.");
      setModalOpen(false);
      load();
    } catch (err) {
      toast.error(getErrorMessage(err, "Could not create the task."));
    } finally {
      setSaving(false);
    }
  };

  const filteredTasks = tasks.filter((t) => statusFilter === "all" || t.status === statusFilter);

  return (
    <div>
      <PageHeader
        eyebrow="Project"
        title="Tasks"
        description="Everything that needs doing, grouped by status."
        actions={
          canCreateTask ? (
            <Button icon={Plus} onClick={openModal}>
              New task
            </Button>
          ) : (
            <p className="text-sm text-slate-500 dark:text-slate-400">Only project admins can create tasks.</p>
          )
        }
      />

      <div className="mb-5 flex flex-wrap gap-2">
        <button
          onClick={() => setStatusFilter("all")}
          className={clsx(
            "badge border",
            statusFilter === "all"
              ? "border-brand-300 bg-brand-50 text-brand-700 dark:border-brand-700 dark:bg-brand-900/30 dark:text-brand-300"
              : "border-slate-200 text-slate-500 dark:border-ink-700 dark:text-slate-400"
          )}
        >
          All ({tasks.length})
        </button>
        {TASK_STATUSES.map((status) => (
          <button
            key={status}
            onClick={() => setStatusFilter(status)}
            className={clsx(
              "badge border",
              statusFilter === status
                ? "border-brand-300 bg-brand-50 text-brand-700 dark:border-brand-700 dark:bg-brand-900/30 dark:text-brand-300"
                : "border-slate-200 text-slate-500 dark:border-ink-700 dark:text-slate-400"
            )}
          >
            {TASK_STATUS_LABELS[status]} ({tasks.filter((t) => t.status === status).length})
          </button>
        ))}
      </div>

      {loading ? (
        <GridSkeleton />
      ) : error ? (
        <ErrorState message={error} onRetry={load} />
      ) : filteredTasks.length === 0 ? (
        <EmptyState
          icon={CheckSquare}
          title="No tasks here"
          description={
            canCreateTask
              ? "Create a task to start tracking work for this project."
              : "Only project admins can create new tasks for this project."
          }
          action={
            canCreateTask ? (
              <Button icon={Plus} onClick={openModal}>
                New task
              </Button>
            ) : undefined
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filteredTasks.map((task) => (
            <TaskCard key={task._id} task={task} />
          ))}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Create a task">
        <form onSubmit={handleCreate} className="space-y-4">
          <FormField label="Title" htmlFor="title" error={formErrors.title}>
            <Input
              id="title"
              placeholder="Set up staging environment"
              value={form.title}
              error={formErrors.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />
          </FormField>
          <FormField label="Description" htmlFor="description">
            <textarea
              id="description"
              rows={3}
              className="input resize-none"
              placeholder="Add any helpful context"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </FormField>
          <div className="grid grid-cols-2 gap-3">
            <FormField label="Status" htmlFor="status">
              <Select
                id="status"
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
            <FormField label="Assignee" htmlFor="assignedTo">
              <Select
                id="assignedTo"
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
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={saving}>
              Create task
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
