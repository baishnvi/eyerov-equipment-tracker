import { CalendarDays, ChevronRight, Menu } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth.js';
import { useSocket } from '../../hooks/useSocket.js';
import { cx } from '../../lib/cx.js';
import { formatHeaderDate, getInitials } from '../../lib/formatters.js';

function getPageMeta(pathname) {
  if (pathname === '/dashboard') {
    return { section: 'Operations', page: 'Dashboard' };
  }

  if (pathname === '/equipment') {
    return { section: 'Operations', page: 'Equipment register' };
  }

  if (pathname === '/maintenance') {
    return { section: 'Operations', page: 'Maintenance queue' };
  }

  if (pathname.startsWith('/equipment/')) {
    return { section: 'Equipment', page: 'Asset profile' };
  }

  return { section: 'Workspace', page: 'Overview' };
}

const CONNECTION_STATES = {
  connected: {
    label: 'Live',
    title: 'Live sync connected — updates arrive instantly',
    pill: 'border-emerald-200/80 bg-emerald-50/80 text-emerald-700',
    dot: 'bg-emerald-500 text-emerald-500 live-dot',
  },
  connecting: {
    label: 'Connecting',
    title: 'Connecting to live sync…',
    pill: 'border-amber-200/80 bg-amber-50/80 text-amber-700',
    dot: 'bg-amber-500 animate-pulse',
  },
  reconnecting: {
    label: 'Reconnecting',
    title: 'Connection lost — reconnecting to live sync…',
    pill: 'border-amber-200/80 bg-amber-50/80 text-amber-700',
    dot: 'bg-amber-500 animate-pulse',
  },
  disconnected: {
    label: 'Offline',
    title: 'Live sync is offline',
    pill: 'border-slate-200 bg-slate-50 text-slate-500',
    dot: 'bg-slate-400',
  },
};

export function Header({ onOpenSidebar }) {
  const { user } = useAuth();
  const { status } = useSocket();
  const { pathname } = useLocation();
  const meta = getPageMeta(pathname);
  const connection = CONNECTION_STATES[status] || CONNECTION_STATES.disconnected;

  return (
    <header className="sticky top-0 z-30 flex h-[72px] shrink-0 items-center justify-between gap-3 border-b border-slate-200/70 bg-white/85 px-4 backdrop-blur-xl sm:px-6 lg:px-8">
      <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
        <button
          type="button"
          onClick={onOpenSidebar}
          aria-label="Open navigation"
          className="-ml-1 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/40 lg:hidden"
        >
          <Menu size={20} strokeWidth={2} aria-hidden="true" />
        </button>

        <nav aria-label="Breadcrumb" className="min-w-0">
          <ol className="flex items-center gap-2 text-[13px]">
            <li className="hidden font-medium text-slate-400 sm:block">{meta.section}</li>
            <li className="hidden text-slate-300 sm:block" aria-hidden="true">
              <ChevronRight size={14} />
            </li>
            <li className="truncate font-semibold tracking-[-0.01em] text-ink-950">{meta.page}</li>
          </ol>
        </nav>
      </div>

      <div className="flex shrink-0 items-center gap-2.5 sm:gap-3.5">
        <span className="hidden items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1.5 font-mono text-[10px] font-medium uppercase tracking-[0.1em] text-slate-500 xl:inline-flex">
          <CalendarDays size={13} strokeWidth={2} className="text-slate-400" aria-hidden="true" />
          {formatHeaderDate()}
        </span>

        <span
          title={connection.title}
          role="status"
          aria-label={connection.title}
          className={cx(
            'inline-flex items-center gap-2 rounded-full border px-2.5 py-1.5 text-xs font-semibold',
            connection.pill,
          )}
        >
          <span className={cx('relative h-2 w-2 rounded-full', connection.dot)} aria-hidden="true" />
          {connection.label}
        </span>

        <div className="hidden h-7 w-px bg-slate-200 sm:block" aria-hidden="true" />

        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-ink-900 font-mono text-[11px] font-semibold text-brand-200 shadow-[0_8px_18px_-10px_rgba(10,28,38,0.8)]">
            {getInitials(user?.name)}
          </span>
          <div className="hidden leading-tight md:block">
            <p className="max-w-[140px] truncate text-[13px] font-semibold tracking-[-0.01em] text-ink-950">
              {user?.name || 'Operator'}
            </p>
            <p className="mt-0.5 text-[11px] text-slate-400">Fleet operator</p>
          </div>
        </div>
      </div>
    </header>
  );
}
