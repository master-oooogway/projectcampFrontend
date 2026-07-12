import clsx from "clsx";

export default function Input({ className, error, ...rest }) {
  return (
    <input
      className={clsx("input", error && "border-rose-400 focus:border-rose-400 focus:ring-rose-100", className)}
      {...rest}
    />
  );
}
