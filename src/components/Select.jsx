import clsx from "clsx";
import { ChevronDown } from "lucide-react";

export default function Select({ className, error, children, ...rest }) {
  return (
    <div className="relative">
      <select
        className={clsx(
          "input appearance-none pr-9",
          error && "border-rose-400 focus:border-rose-400 focus:ring-rose-100",
          className
        )}
        {...rest}
      >
        {children}
      </select>
      <ChevronDown
        size={16}
        className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
      />
    </div>
  );
}
