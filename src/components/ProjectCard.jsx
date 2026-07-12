import { Link } from "react-router-dom";
import { Users, ArrowUpRight } from "lucide-react";
import { ROLE_LABELS } from "../utils/status";

export default function ProjectCard({ project }) {
  const memberCount = project.members?.length ?? project.memberCount ?? 0;
  const roleLabel = project.role ? ROLE_LABELS[project.role] : null;

  return (
    <Link
      to={`/projects/${project._id}`}
      className="card group relative flex flex-col gap-4 overflow-hidden p-5 transition hover:-translate-y-0.5 hover:shadow-glow"
    >
      <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-brand-500 to-camp-teal opacity-70" />
      <div className="flex items-start justify-between gap-3">
        <h3 className="font-display text-base font-semibold text-slate-900 group-hover:text-brand-600 dark:text-white dark:group-hover:text-brand-300">
          {project.name}
        </h3>
        <ArrowUpRight
          size={18}
          className="shrink-0 text-slate-300 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-brand-500"
        />
      </div>
      <p className="line-clamp-2 text-sm text-slate-500 dark:text-slate-400">
        {project.description || "No description provided yet."}
      </p>
      <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs text-slate-500 dark:border-ink-700 dark:text-slate-400">
        <span className="inline-flex items-center gap-1.5">
          <Users size={14} />
          {memberCount} member{memberCount === 1 ? "" : "s"}
        </span>
        {roleLabel && (
          <span className="rounded-full border border-slate-200 px-2 py-0.5 text-[11px] uppercase tracking-[0.18em] text-slate-500 dark:border-ink-700 dark:text-slate-300">
            {roleLabel}
          </span>
        )}
        {project.createdAt && (
          <span className="whitespace-nowrap">Created {new Date(project.createdAt).toLocaleDateString()}</span>
        )}
      </div>
    </Link>
  );
}
