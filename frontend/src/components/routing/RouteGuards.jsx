import { RefreshCw, WifiOff } from 'lucide-react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth.js';
import { Button } from '../ui/Button.jsx';
import { Logo } from '../ui/Logo.jsx';
import { PageLoader } from '../ui/PageLoader.jsx';

/**
 * Shown when a stored session cannot be verified because the API is
 * unreachable. The token is kept so a single retry restores the workspace.
 */
function SessionRestoreError({ message, onRetry }) {
  return (
    <div className="dot-grid-light flex min-h-screen items-center justify-center bg-[#f3f6f4] px-4 py-10 sm:px-6">
      <div className="w-full max-w-lg rounded-[28px] border border-slate-200/80 bg-white px-6 py-9 text-center shadow-card sm:px-10 sm:py-11">
        <div className="flex justify-center">
          <Logo theme="light" />
        </div>

        <span className="mx-auto mt-8 flex h-16 w-16 items-center justify-center rounded-[22px] bg-rose-50 text-rose-600 ring-1 ring-inset ring-rose-600/10">
          <WifiOff size={27} strokeWidth={1.7} aria-hidden="true" />
        </span>

        <p className="mt-5 font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-rose-600">
          Connection interrupted
        </p>
        <h1 className="mt-2 text-[24px] font-bold leading-tight tracking-[-0.035em] text-ink-950 sm:text-[27px]">
          We couldn&apos;t reach the workspace
        </h1>
        <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-slate-500">{message}</p>
        <p className="mx-auto mt-2 max-w-sm text-[13px] leading-5 text-slate-400">
          Your session is still saved on this device. Retry as soon as the API is back online.
        </p>

        <Button size="lg" onClick={onRetry} className="mt-7 w-full sm:w-auto">
          <RefreshCw size={15} strokeWidth={2.2} aria-hidden="true" />
          Retry connection
        </Button>
      </div>
    </div>
  );
}

/**
 * Only signed-in operators may reach the dashboard. While a stored session is
 * being verified, a loader is shown instead of flashing the login screen.
 */
export function ProtectedRoute() {
  const { isAuthenticated, initializing, restoreError, retrySessionRestore } = useAuth();
  const location = useLocation();

  if (initializing) {
    return <PageLoader />;
  }

  if (restoreError) {
    return <SessionRestoreError message={restoreError} onRetry={retrySessionRestore} />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return <Outlet />;
}

/**
 * Signed-in operators are redirected away from the login and registration pages.
 */
export function PublicOnlyRoute() {
  const { isAuthenticated, initializing, restoreError, retrySessionRestore } = useAuth();

  if (initializing) {
    return <PageLoader />;
  }

  if (restoreError) {
    return <SessionRestoreError message={restoreError} onRetry={retrySessionRestore} />;
  }

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
}
