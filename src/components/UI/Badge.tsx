// ---------------------------------------------------------------------------
// Badge — small coloured label component used for priority and status tags
// ---------------------------------------------------------------------------

import { clsx } from "clsx";
import type { ReactNode } from "react";

interface BadgeProps {
  children: ReactNode;
  className?: string;
  variant?: "default" | "outline";
}

export function Badge({
  children,
  className,
  variant = "default",
}: BadgeProps) {
  return (
    <span
      className={clsx(
        "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium leading-none",
        variant === "outline" && "border border-current bg-transparent",
        className,
      )}
    >
      {children}
    </span>
  );
}
