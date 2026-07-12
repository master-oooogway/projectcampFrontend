import clsx from "clsx";
import { Link, useParams } from "react-router-dom";
import { ListChecks } from "lucide-react";
import { TASK_STATUS_LABELS, TASK_STATUS_STYLES } from "../utils/status";
import { initials } from "../utils/format";

export default function TaskCard({ task }) {
  const { projectId } = useParams();
  const subtaskCount = task.subTasks?.length ?? 0;
  const doneSubtasks = task.subTasks?.filter((s) => s.isCompleted).length ?? 0;

  return (
    <Link
      to={`/projects/${projectId}/tasks/${task._id}`}
      className="card flex flex-col gap-3 p-4 transition hover:-translate-y-0.5 hover:shadow-glow"
    >
      <div className="flex items-start justify-between gap-2">
        <h4 className="font-medium text-slate-900 dark:text-white">{task.title}</h4>
        <span className={clsx("badge shrink-0", TASK_STATUS_STYLES[task.status])}>
          {TASK_STATUS_LABELS[task.status] || task.status}
        </span>
      </div>
      {task.description && (
        <p className="line-clamp-2 text-sm text-slate-500 dark:text-slate-400">{task.description}</p>
      )}
      <div className="mt-auto flex items-center justify-between pt-1 text-xs text-slate-500 dark:text-slate-400">
        {subtaskCount > 0 ? (
          <span className="inline-flex items-center gap-1.5">
            <ListChecks size={14} />
            {doneSubtasks}/{subtaskCount} subtasks
          </span>
        ) : (
          <span />
        )}
        {task.assignedTo?.username && (
          <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-brand-100 text-[10px] font-semibold text-brand-700 dark:bg-brand-900/40 dark:text-brand-300">
            {initials(task.assignedTo.username)}
          </span>
        )}
      </div>
    </Link>
  );
}
