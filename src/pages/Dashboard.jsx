import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FolderKanban, CircleDot, CheckCircle2, StickyNote, Plus, ArrowRight } from "lucide-react";
import PageHeader from "../components/PageHeader";
import StatCard from "../components/StatCard";
import ProjectCard from "../components/ProjectCard";
import Button from "../components/Button";
import { EmptyState, ErrorState } from "../components/EmptyState";
import { GridSkeleton } from "../components/Skeleton";
import { getProjects } from "../api/projects";
import { getTasks } from "../api/tasks";
import { getNotes } from "../api/notes";
import { useAuth } from "../hooks/useAuth";
import { TASK_STATUS_LABELS, TASK_STATUS_STYLES } from "../utils/status";
import { getErrorMessage } from "../utils/format";
import clsx from "clsx";

export default function Dashboard() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [projects, setProjects] = useState([]);
  const [taskStats, setTaskStats] = useState({ open: 0, done: 0, recent: [] });
  const [noteCount, setNoteCount] = useState(0);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await getProjects();
      const projectList = data.data || [];
      const normalizedProjects = projectList.map((item) =>
        item.project ? { ...item.project, role: item.role } : item
      );
      setProjects(normalizedProjects);

      const results = await Promise.allSettled(
        normalizedProjects.map((p) =>
          Promise.all([getTasks(p._id), getNotes(p._id)]).then(([tasksRes, notesRes]) => ({
            projectId: p._id,
            tasks: tasksRes.data.data || [],
            notes: notesRes.data.data || [],
          }))
        )
      );

      let open = 0;
      let done = 0;
      let notes = 0;
      let recentTasks = [];

      results.forEach((r) => {
        if (r.status !== "fulfilled") return;
        const tasks = r.value.tasks;
        notes += r.value.notes.length;
        tasks.forEach((t) => {
          if (t.status === "done") done += 1;
          else open += 1;
        });
        recentTasks = recentTasks.concat(
          tasks.map((t) => ({ ...t, projectId: r.value.projectId }))
        );
      });

      recentTasks.sort(
        (a, b) => new Date(b.updatedAt || b.createdAt) - new Date(a.updatedAt || a.createdAt)
      );

      setTaskStats({ open, done, recent: recentTasks.slice(0, 5) });
      setNoteCount(notes);
    } catch (err) {
      setError(getErrorMessage(err, "Could not load your dashboard."));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const recentProjects = projects.slice(0, 3);

  return (
    <div>
      <PageHeader
        eyebrow="ProjectCamp"
        title={`Welcome back${user?.username ? `, ${user.username}` : ""}`}
        description="Here's what's moving across your projects right now."
        actions={
          <Link to="/projects">
            <Button icon={Plus}>New project</Button>
          </Link>
        }
      />

      {error && !loading ? (
        <ErrorState message={error} onRetry={load} />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard label="Accessible projects" value={projects.length} icon={FolderKanban} accent="brand" loading={loading} />
            <StatCard label="Open tasks" value={taskStats.open} icon={CircleDot} accent="amber" loading={loading} />
            <StatCard label="Done tasks" value={taskStats.done} icon={CheckCircle2} accent="teal" loading={loading} />
            <StatCard label="Notes" value={noteCount} icon={StickyNote} accent="rose" loading={loading} />
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-5">
            <div className="lg:col-span-3">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                  Active projects
                </h2>
                <Link to="/projects" className="inline-flex items-center gap-1 text-sm text-brand-600 hover:underline dark:text-brand-400">
                  View all <ArrowRight size={14} />
                </Link>
              </div>
              {loading ? (
                <GridSkeleton count={3} />
              ) : recentProjects.length === 0 ? (
                <EmptyState
                  title="No projects yet"
                  description="Create your first project to start tracking tasks and notes."
                  action={
                    <Link to="/projects">
                      <Button icon={Plus}>Create a project</Button>
                    </Link>
                  }
                />
              ) : (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                  {recentProjects.map((project) => (
                    <ProjectCard key={project._id} project={project} />
                  ))}
                </div>
              )}
            </div>

            <div className="lg:col-span-2">
              <h2 className="mb-3 font-display text-base font-semibold text-slate-900 dark:text-white">
                Recently updated tasks
              </h2>
              {loading ? (
                <div className="card divide-y divide-slate-100 p-1 dark:divide-ink-800">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <div key={i} className="skeleton m-3 h-10" />
                  ))}
                </div>
              ) : taskStats.recent.length === 0 ? (
                <EmptyState title="No tasks yet" description="Tasks you create will show up here." />
              ) : (
                <div className="card divide-y divide-slate-100 dark:divide-ink-800">
                  {taskStats.recent.map((task) => (
                    <Link
                      key={task._id}
                      to={`/projects/${task.projectId}/tasks/${task._id}`}
                      className="flex items-center justify-between gap-3 p-4 text-sm transition hover:bg-slate-50 dark:hover:bg-ink-800"
                    >
                      <span className="truncate font-medium text-slate-800 dark:text-slate-100">
                        {task.title}
                      </span>
                      <span className={clsx("badge shrink-0", TASK_STATUS_STYLES[task.status])}>
                        {TASK_STATUS_LABELS[task.status] || task.status}
                      </span>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
