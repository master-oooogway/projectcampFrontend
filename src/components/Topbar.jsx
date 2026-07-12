import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Menu, Search, LogOut, User, ChevronDown, Lock } from "lucide-react";
import DarkModeToggle from "./DarkModeToggle";
import { useAuth } from "../hooks/useAuth";
import { useToast } from "../hooks/useToast";
import { initials } from "../utils/format";

export default function Topbar({ onMenuClick, search, onSearchChange }) {
  const { user, logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const onClick = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const handleLogout = async () => {
    await logout();
    toast.success("Signed out. See you back at camp soon.");
    navigate("/login");
  };

  return (
    <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-slate-100 bg-white/80 px-4 py-3 backdrop-blur lg:px-6 dark:border-ink-800 dark:bg-ink-950/70">
      <button onClick={onMenuClick} className="btn-ghost !p-2 lg:hidden" aria-label="Open menu">
        <Menu size={20} />
      </button>

      {onSearchChange && (
        <div className="relative hidden max-w-md flex-1 sm:block">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search projects, tasks, notes..."
            className="input !py-2 pl-10"
          />
        </div>
      )}

      <div className="ml-auto flex items-center gap-2">
        <DarkModeToggle />
        <div className="relative" ref={menuRef}>
          <button
            onClick={() => setMenuOpen((v) => !v)}
            className="flex items-center gap-2 rounded-full border border-slate-200 py-1 pl-1 pr-2.5 transition hover:bg-slate-50 dark:border-ink-700 dark:hover:bg-ink-800"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-brand-500 to-camp-teal text-xs font-semibold text-white">
              {initials(user?.username || user?.email || "U")}
            </span>
            <span className="hidden max-w-[100px] truncate text-sm font-medium text-slate-700 sm:inline dark:text-slate-200">
              {user?.username || "Account"}
            </span>
            <ChevronDown size={14} className="hidden text-slate-400 sm:inline" />
          </button>

          {menuOpen && (
            <div className="card absolute right-0 mt-2 w-52 animate-fade-up p-1.5">
              <div className="px-3 py-2">
                <p className="truncate text-sm font-medium text-slate-900 dark:text-white">
                  {user?.username}
                </p>
                <p className="truncate text-xs text-slate-500 dark:text-slate-400">{user?.email}</p>
              </div>
              <div className="my-1 h-px bg-slate-100 dark:bg-ink-700" />
              <button
                onClick={() => {
                  setMenuOpen(false);
                  navigate("/dashboard");
                }}
                className="sidebar-link w-full"
              >
                <User size={16} />
                Dashboard
              </button>
              <button
                onClick={() => {
                  setMenuOpen(false);
                  navigate("/change-password");
                }}
                className="sidebar-link w-full"
              >
                <Lock size={16} />
                Change password
              </button>
              <button
                onClick={handleLogout}
                className="sidebar-link w-full text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-900/20"
              >
                <LogOut size={16} />
                Sign out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
