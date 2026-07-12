import { NavLink, useParams } from "react-router-dom";
import {
  LayoutDashboard,
  FolderKanban,
  CheckSquare,
  StickyNote,
  Users,
  Mountain,
  X,
  Activity,
} from "lucide-react";

const baseLinks = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/projects", label: "Projects", icon: FolderKanban },
  { to: "/members", label: "Members", icon: Users },
];


export default function Sidebar({ open, onClose }) {
  const { projectId } = useParams();

  const projectLinks = projectId
    ? [
        { to: `/projects/${projectId}`, label: "Overview", icon: FolderKanban, end: true },
        { to: `/projects/${projectId}/tasks`, label: "Tasks", icon: CheckSquare },
        { to: `/projects/${projectId}/notes`, label: "Notes", icon: StickyNote },
        { to: `/projects/${projectId}/members`, label: "Members", icon: Users },
      ]
    : [];

  const content = (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between px-2 pb-6 pt-1">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500 to-camp-teal text-white shadow-glow">
            <Mountain size={18} />
          </div>
          <div>
            <p className="font-display text-sm font-semibold leading-tight text-slate-900 dark:text-white">
              ProjectCamp
            </p>
            <p className="text-[11px] text-slate-400">ProjectCamp for your work</p>
          </div>
        </div>
        <button onClick={onClose} className="btn-ghost !p-1.5 lg:hidden" aria-label="Close menu">
          <X size={18} />
        </button>
      </div>

      <nav className="flex flex-1 flex-col gap-1 overflow-y-auto">
        {baseLinks.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            onClick={onClose}
            className={({ isActive }) => `sidebar-link ${isActive ? "active" : ""}`}
          >
            <Icon size={18} />
            {label}
          </NavLink>
        ))}

        {projectLinks.length > 0 && (
          <>
            <p className="mb-1 mt-5 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Current project
            </p>
            {projectLinks.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                onClick={onClose}
                className={({ isActive }) => `sidebar-link ${isActive ? "active" : ""}`}
              >
                <Icon size={18} />
                {label}
              </NavLink>
            ))}
          </>
        )}
      </nav>

      <NavLink
        to="/health"
        onClick={onClose}
        className={({ isActive }) => `sidebar-link ${isActive ? "active" : ""}`}
      >
        <Activity size={18} />
        System status
      </NavLink>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 border-r border-slate-100 bg-white/70 px-3 py-4 backdrop-blur lg:flex dark:border-ink-800 dark:bg-ink-900/60">
        {content}
      </aside>

      {/* Mobile drawer */}
      {open && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-ink-950/50" onClick={onClose} aria-hidden="true" />
          <aside className="absolute left-0 top-0 h-full w-72 animate-fade-up border-r border-slate-100 bg-white px-3 py-4 dark:border-ink-800 dark:bg-ink-900">
            {content}
          </aside>
        </div>
      )}
    </>
  );
}
