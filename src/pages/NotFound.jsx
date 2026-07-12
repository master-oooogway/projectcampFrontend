import { Link } from "react-router-dom";
import { Mountain } from "lucide-react";
import Button from "../components/Button";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-slate-50 px-4 text-center dark:bg-ink-950">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500 to-camp-teal text-white shadow-glow">
        <Mountain size={26} />
      </div>
      <h1 className="font-display text-3xl font-semibold text-slate-900 dark:text-white">
        Off the trail
      </h1>
      <p className="max-w-sm text-sm text-slate-500 dark:text-slate-400">
        We couldn&apos;t find the page you were looking for. It may have moved or never existed.
      </p>
      <Link to="/dashboard">
        <Button>Back to dashboard</Button>
      </Link>
    </div>
  );
}
