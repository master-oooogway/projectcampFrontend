import clsx from "clsx";

export default function StatCard({ label, value, icon: Icon, accent = "brand", loading }) {
  const accents = {
    brand: "bg-brand-50 text-brand-600 dark:bg-brand-900/30 dark:text-brand-300",
    teal: "bg-teal-50 text-camp-teal dark:bg-teal-900/20 dark:text-teal-300",
    amber: "bg-amber-50 text-camp-amber dark:bg-amber-900/20 dark:text-amber-300",
    rose: "bg-rose-50 text-rose-600 dark:bg-rose-900/20 dark:text-rose-300",
  };

  return (
    <div className="card flex items-center gap-4 p-5">
      <div className={clsx("flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl", accents[accent])}>
        {Icon && <Icon size={20} />}
      </div>
      <div className="min-w-0">
        <p className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
          {label}
        </p>
        {loading ? (
          <div className="skeleton mt-1.5 h-7 w-14" />
        ) : (
          <p className="font-display text-2xl font-semibold text-slate-900 dark:text-white">{value}</p>
        )}
      </div>
    </div>
  );
}
