import { AlertCircle, CheckCircle2, Info, TriangleAlert, X } from 'lucide-react';
import { createContext, useCallback, useEffect, useMemo, useRef, useState } from 'react';

export const ToastContext = createContext(null);

const VARIANT_STYLES = {
  success: {
    icon: CheckCircle2,
    iconWrap: 'bg-emerald-50 text-emerald-600',
  },
  error: {
    icon: AlertCircle,
    iconWrap: 'bg-rose-50 text-rose-600',
  },
  warning: {
    icon: TriangleAlert,
    iconWrap: 'bg-amber-50 text-amber-600',
  },
  info: {
    icon: Info,
    iconWrap: 'bg-brand-50 text-brand-700',
  },
};

function ToastCard({ toast, onDismiss }) {
  const styles = VARIANT_STYLES[toast.variant] || VARIANT_STYLES.info;
  const Icon = styles.icon;

  return (
    <div
      role="status"
      className="animate-toast-in pointer-events-auto relative flex w-full items-start gap-3 overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-4 pr-10 shadow-[0_20px_45px_-20px_rgba(6,21,28,0.38)]"
    >
      <span
        className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${styles.iconWrap}`}
      >
        <Icon size={17} strokeWidth={2.2} aria-hidden="true" />
      </span>

      <div className="min-w-0">
        <p className="text-sm font-semibold tracking-[-0.01em] text-slate-900">{toast.title}</p>
        {toast.message ? (
          <p className="mt-0.5 text-[13px] leading-5 text-slate-500">{toast.message}</p>
        ) : null}
      </div>

      <button
        type="button"
        onClick={() => onDismiss(toast.id)}
        aria-label="Dismiss notification"
        className="absolute right-2.5 top-2.5 inline-flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/40"
      >
        <X size={15} aria-hidden="true" />
      </button>
    </div>
  );
}

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const timersRef = useRef(new Map());
  const nextIdRef = useRef(0);

  const dismissToast = useCallback((id) => {
    const timer = timersRef.current.get(id);

    if (timer) {
      clearTimeout(timer);
      timersRef.current.delete(id);
    }

    setToasts((current) => current.filter((item) => item.id !== id));
  }, []);

  const pushToast = useCallback(({ variant = 'info', title, message, duration }) => {
    nextIdRef.current += 1;
    const id = nextIdRef.current;
    const timeout = duration ?? (variant === 'error' ? 6000 : 4200);

    setToasts((current) => [...current.slice(-3), { id, variant, title, message }]);

    const timer = setTimeout(() => {
      timersRef.current.delete(id);
      setToasts((current) => current.filter((item) => item.id !== id));
    }, timeout);

    timersRef.current.set(id, timer);
    return id;
  }, []);

  useEffect(() => {
    const timers = timersRef.current;

    return () => {
      timers.forEach((timer) => clearTimeout(timer));
      timers.clear();
    };
  }, []);

  const toast = useMemo(
    () => ({
      success: (title, message, options = {}) =>
        pushToast({ variant: 'success', title, message, ...options }),
      error: (title, message, options = {}) =>
        pushToast({ variant: 'error', title, message, ...options }),
      warning: (title, message, options = {}) =>
        pushToast({ variant: 'warning', title, message, ...options }),
      info: (title, message, options = {}) =>
        pushToast({ variant: 'info', title, message, ...options }),
    }),
    [pushToast],
  );

  const value = useMemo(
    () => ({ toasts, pushToast, dismissToast, toast }),
    [toasts, pushToast, dismissToast, toast],
  );

  return (
    <ToastContext.Provider value={value}>
      {children}

      <div
        aria-live="polite"
        aria-label="Notifications"
        className="pointer-events-none fixed inset-x-4 top-4 z-[120] flex flex-col items-end gap-2.5 sm:inset-x-auto sm:right-6 sm:top-6 sm:w-[370px]"
      >
        {toasts.map((item) => (
          <ToastCard key={item.id} toast={item} onDismiss={dismissToast} />
        ))}
      </div>
    </ToastContext.Provider>
  );
}
