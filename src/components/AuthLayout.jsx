import { Mountain } from "lucide-react";
import DarkModeToggle from "./DarkModeToggle";

export default function AuthLayout({ title, subtitle, children, footer }) {
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-slate-50 px-4 py-10 dark:bg-ink-950">
      <div className="pointer-events-none absolute inset-0 bg-ridge-light dark:bg-ridge-dark" />
      <div className="pointer-events-none absolute -left-24 top-1/3 h-72 w-72 rounded-full bg-brand-200/30 blur-3xl dark:bg-brand-800/20" />
      <div className="pointer-events-none absolute -right-20 bottom-10 h-72 w-72 rounded-full bg-camp-teal/20 blur-3xl" />

      <div className="absolute right-4 top-4">
        <DarkModeToggle />
      </div>

      <div className="relative w-full max-w-md">
        <div className="mb-8 flex flex-col items-center text-center">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500 to-camp-teal text-white shadow-glow">
            <Mountain size={22} />
          </div>
          <h1 className="font-display text-xl font-semibold text-slate-900 dark:text-white">
            {title}
          </h1>
          {subtitle && (
            <p className="mt-1.5 max-w-sm text-sm text-slate-500 dark:text-slate-400">{subtitle}</p>
          )}
        </div>

        <div className="card animate-fade-up p-6 sm:p-8">{children}</div>

        {footer && <div className="mt-6 text-center text-sm text-slate-500 dark:text-slate-400">{footer}</div>}
      </div>
    </div>
  );
}
