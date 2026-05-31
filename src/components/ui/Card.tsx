import { HTMLAttributes } from "react";
import clsx from "clsx";

export function Card({
  className,
  children,
  ...rest
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={clsx(
        "rounded-2xl bg-[var(--bg-elevated)] border border-[var(--border)] shadow-[var(--shadow-card)]",
        className
      )}
      {...rest}
    >
      {children}
    </div>
  );
}
