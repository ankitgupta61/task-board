// ---------------------------------------------------------------------------
// ToastContainer - renders the active toast queue
// ---------------------------------------------------------------------------

import { useCallback, useEffect, useRef, useState } from "react";
import { clsx } from "clsx";
import { CheckCircle, XCircle, Info, AlertTriangle, X } from "lucide-react";
import { useUIContext } from "../../context/UIContext";
import type { Toast, ToastVariant } from "../../types";

const DEFAULT_TOAST_DURATION_MS = 5000;

const ICONS: Record<
  ToastVariant,
  React.ComponentType<{ className?: string }>
> = {
  success: CheckCircle,
  error: XCircle,
  info: Info,
  warning: AlertTriangle,
};

const COLORS: Record<ToastVariant, string> = {
  success:
    "bg-emerald-50 border-emerald-400 text-emerald-900 dark:bg-emerald-900 dark:border-emerald-600 dark:text-emerald-200",
  error:
    "bg-rose-50 border-rose-400 text-rose-900 dark:bg-rose-900 dark:border-rose-600 dark:text-rose-200",
  info: "bg-blue-50 border-blue-400 text-blue-900 dark:bg-blue-900 dark:border-blue-600 dark:text-blue-200",
  warning:
    "bg-amber-50 border-amber-400 text-amber-900 dark:bg-amber-900 dark:border-amber-600 dark:text-amber-200",
};

const ICON_COLORS: Record<ToastVariant, string> = {
  success: "text-emerald-500",
  error: "text-rose-500",
  info: "text-blue-500",
  warning: "text-amber-500",
};

const PROGRESS_COLORS: Record<ToastVariant, string> = {
  success: "bg-emerald-600 dark:bg-emerald-300",
  error: "bg-rose-600 dark:bg-rose-300",
  info: "bg-blue-600 dark:bg-blue-300",
  warning: "bg-amber-600 dark:bg-amber-300",
};

function ToastItem({
  toast,
  removeToast,
}: {
  toast: Toast;
  removeToast: (id: string) => void;
}) {
  const duration = toast.duration ?? DEFAULT_TOAST_DURATION_MS;
  const Icon = ICONS[toast.variant];

  const [paused, setPaused] = useState(false);
  const remainingRef = useRef(duration);
  const startTimeRef = useRef<number>(0);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const startTimer = useCallback(() => {
    startTimeRef.current = Date.now();
    timeoutRef.current = setTimeout(() => {
      removeToast(toast.id);
    }, remainingRef.current);
  }, [removeToast, toast.id]);

  useEffect(() => {
    startTimer();
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, [startTimer]);

  const handleMouseEnter = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    remainingRef.current = Math.max(
      0,
      remainingRef.current - (Date.now() - startTimeRef.current),
    );
    setPaused(true);
  };

  const handleMouseLeave = () => {
    setPaused(false);
    startTimer();
  };

  return (
    <div
      role="alert"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className={clsx(
        "pointer-events-auto relative overflow-hidden rounded-lg border px-4 py-3 shadow-lg",
        "w-80 max-w-[calc(100vw-2rem)]",
        "animate-[slide-in_0.2s_ease-out]",
        COLORS[toast.variant],
      )}
    >
      <div className="flex items-start gap-3">
        <Icon
          className={clsx("mt-0.5 size-4 shrink-0", ICON_COLORS[toast.variant])}
        />
        <p className="flex-1 text-sm leading-snug">{toast.message}</p>
        <button
          onClick={() => removeToast(toast.id)}
          aria-label="Dismiss notification"
          className="shrink-0 cursor-pointer rounded p-0.5 opacity-60 transition-opacity hover:opacity-100"
        >
          <X className="size-3.5" />
        </button>
      </div>

      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-black/20 dark:bg-white/15">
        <div
          className={clsx(
            "toast-progress-bar h-full",
            PROGRESS_COLORS[toast.variant],
          )}
          style={{
            animationDuration: `${duration}ms`,
            animationPlayState: paused ? "paused" : "running",
          }}
          aria-hidden="true"
        />
      </div>
    </div>
  );
}

export function ToastContainer() {
  const { toasts, removeToast } = useUIContext();

  return (
    <div
      aria-live="polite"
      aria-atomic="false"
      className="pointer-events-none fixed right-4 top-4 z-[9999] flex flex-col gap-2"
    >
      {toasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} removeToast={removeToast} />
      ))}
    </div>
  );
}
