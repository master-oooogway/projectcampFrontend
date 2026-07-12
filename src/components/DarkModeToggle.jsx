import { Moon, Sun } from "lucide-react";
import { useDarkMode } from "../hooks/useDarkMode";

export default function DarkModeToggle() {
  const { isDark, toggle } = useDarkMode();

  return (
    <button
      onClick={toggle}
      aria-label="Toggle dark mode"
      className="relative flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50 dark:border-ink-700 dark:bg-ink-800 dark:text-slate-300 dark:hover:bg-ink-700"
    >
      {isDark ? <Sun size={16} /> : <Moon size={16} />}
    </button>
  );
}
