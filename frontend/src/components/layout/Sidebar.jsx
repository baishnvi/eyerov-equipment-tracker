import {
  Boxes,
  LayoutDashboard,
  LogOut,
  Radio,
  Wrench,
  X,
} from 'lucide-react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { STATUS_META } from '../../constants/equipment.js';
import { useAuth } from '../../hooks/useAuth.js';
import { useEquipment } from '../../hooks/useEquipment.js';
import { useSocket } from '../../hooks/useSocket.js';
import { useToast } from '../../hooks/useToast.js';
import { cx } from '../../lib/cx.js';
import { getInitials } from '../../lib/formatters.js';
import { Logo } from '../ui/Logo.jsx';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/equipment', label: 'Equipment register', icon: Boxes },
  { to: '/maintenance', label: 'Maintenance', icon: Wrench, badgeKey: 'maintenance' },
];

const FLEET_ROWS = [
  { status: 'Available', countKey: 'available' },
  { status: 'In Use', countKey: 'inUse' },
  { status: 'Maintenance', countKey: 'maintenance' },
];

const LIVE_COPY = {
  connected: {
    title: 'Live sync active',
    description: 'Changes appear on every open tab instantly.',
    dot: 'bg-emerald-400 text-emerald-400 live-dot',
    icon: 'bg-brand-400/15 text-brand-300',
  },
  connecting: {
    title: 'Connecting to live sync',
    description: 'Opening a secure realtime channel to the workspace…',
    dot: 'bg-amber-400 animate-pulse',
    icon: 'bg-amber-400/15 text-amber-300',
  },
  reconnecting: {
    title: 'Reconnecting…',
    description: 'Live sync paused. Retrying automatically in the background.',
    dot: 'bg-amber-400 animate-pulse',
    icon: 'bg-amber-400/15 text-amber-300',
  },
  disconnected: {
    title: 'Live sync offline',
    description: 'Realtime updates are unavailable until you reconnect.',
    dot: 'bg-slate-500',
    icon: 'bg-slate-500/15 text-slate-400',
  },
};

export function Sidebar({ open, onClose }) {
  const { user, logout } = useAuth();
  const { stats, initialLoading } = useEquipment();
  const { status } = useSocket();
  const { toast } = useToast();
  const navigate = useNavigate();

  const live = LIVE_COPY[status] || LIVE_COPY.disconnected;

  const handleLogout = () => {
    onClose();
    logout();
    toast.success('Signed out', 'Your workspace session has been closed.');
    navigate('/login', { replace: true });
  };

  return (
    <>
      {open ? (
        <div
          aria-hidden="true"
          onClick={onClose}
          className="animate-overlay-in fixed inset-0 z-40 bg-ink-950/60 backdrop-blur-[2px] lg:hidden"
        />
      ) : null}

      <aside
        aria-label="Primary navigation"
        className={cx(
          'fixed inset-y-0 left-0 z-50 flex w-[272px] max-w-[86vw] flex-col overflow-hidden bg-ink-900 text-slate-300 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] lg:w-[264px] lg:translate-x-0',
          open ? 'translate-x-0 shadow-[24px_0_60px_-30px_rgba(6,21,28,0.8)]' : '-translate-x-full',
        )}
      >
        {/* Ambient depth: soft teal glow and sonar rings that echo the brand mark. */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute -right-24 top-14 h-64 w-64 rounded-full border border-white/[0.045]" />
          <div className="absolute -right-10 top-28 h-36 w-36 rounded-full border border-white/[0.045]" />
          <div className="absolute -right-2 top-36 h-16 w-16 rounded-full border border-brand-400/10" />
          <div className="absolute inset-x-0 bottom-0 h-72 bg-[radial-gradient(85%_70%_at_15%_100%,rgba(23,157,162,0.2),transparent_72%)]" />
          <svg
            viewBox="0 0 264 220"
            fill="none"
            preserveAspectRatio="none"
            className="absolute bottom-0 left-0 h-52 w-full opacity-[0.16]"
          >
            <path
              d="M-10 148C34 112 62 166 108 146C154 126 170 78 220 92C244 99 258 118 282 104"
              stroke="#5EEAD4"
              strokeWidth="1"
            />
            <path
              d="M-10 170C38 138 70 184 116 164C162 144 182 104 228 116C250 122 264 138 282 128"
              stroke="#99F6E4"
              strokeWidth="1"
            />
            <path
              d="M-10 194C42 166 78 204 126 184C170 166 194 130 238 142C256 147 268 158 282 152"
              stroke="#99F6E4"
              strokeWidth="1"
            />
          </svg>
        </div>

        <div className="relative flex h-[76px] shrink-0 items-center justify-between px-5">
          <Link
            to="/dashboard"
            onClick={onClose}
            aria-label="EyeROV Equipment Tracker — go to dashboard"
            className="rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400/60 focus-visible:ring-offset-4 focus-visible:ring-offset-ink-900"
          >
            <Logo />
          </Link>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 transition hover:bg-white/[0.08] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400/50 lg:hidden"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <div className="no-scrollbar relative flex-1 overflow-y-auto px-4 pb-4 pt-4">
          <p className="px-3 font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-slate-500">
            Workspace
          </p>

          <nav aria-label="Workspace" className="mt-2.5 space-y-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const badgeValue = item.badgeKey ? stats[item.badgeKey] : 0;

              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={onClose}
                  className={({ isActive }) =>
                    cx(
                      'group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13.5px] font-semibold tracking-[-0.005em] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400/50',
                      isActive
                        ? 'bg-white/[0.08] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]'
                        : 'text-slate-400 hover:bg-white/[0.045] hover:text-slate-100',
                    )
                  }
                >
                  {({ isActive }) => (
                    <>
                      <span
                        aria-hidden="true"
                        className={cx(
                          'absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-r-full bg-brand-400 transition-opacity',
                          isActive ? 'opacity-100' : 'opacity-0',
                        )}
                      />
                      <Icon
                        size={17.5}
                        strokeWidth={2}
                        aria-hidden="true"
                        className={cx(
                          'shrink-0 transition-colors',
                          isActive ? 'text-brand-300' : 'text-slate-500 group-hover:text-slate-300',
                        )}
                      />
                      <span className="truncate">{item.label}</span>
                      {item.badgeKey && badgeValue > 0 ? (
                        <span className="ml-auto inline-flex min-w-6 items-center justify-center rounded-full bg-amber-400/15 px-2 py-0.5 font-mono text-[10px] font-semibold text-amber-300 ring-1 ring-inset ring-amber-400/20">
                          {badgeValue}
                        </span>
                      ) : null}
                    </>
                  )}
                </NavLink>
              );
            })}
          </nav>

          <div className="mt-7">
            <p className="px-3 font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-slate-500">
              Live fleet
            </p>

            <ul aria-label="Fleet summary" className="mt-2 space-y-0.5">
              {FLEET_ROWS.map((row) => {
                const meta = STATUS_META[row.status];

                return (
                  <li
                    key={row.status}
                    className="flex items-center justify-between rounded-lg px-3 py-2 text-[13px]"
                  >
                    <span className="flex items-center gap-2.5 text-slate-400">
                      <span className={cx('h-1.5 w-1.5 rounded-full', meta.solidDotClass)} aria-hidden="true" />
                      {row.status}
                    </span>
                    <span className="font-mono text-xs font-medium tabular-nums text-slate-300">
                      {initialLoading ? '—' : stats[row.countKey]}
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="mt-7 rounded-2xl border border-white/[0.07] bg-white/[0.035] p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.035)]">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className={cx('flex h-7 w-7 items-center justify-center rounded-lg', live.icon)}>
                  <Radio size={15} strokeWidth={2.1} aria-hidden="true" />
                </span>
                <p className="text-[13px] font-semibold text-white">{live.title}</p>
              </div>
              <span className={cx('relative h-2 w-2 rounded-full', live.dot)} aria-hidden="true" />
            </div>
            <p className="mt-2.5 text-xs leading-5 text-slate-400">{live.description}</p>
          </div>
        </div>

        <div className="relative shrink-0 border-t border-white/[0.07] p-4">
          <div className="flex items-center gap-3 rounded-2xl bg-white/[0.04] p-3 ring-1 ring-inset ring-white/[0.06]">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-500/20 font-mono text-[11px] font-semibold text-brand-200 ring-1 ring-inset ring-brand-400/20">
              {getInitials(user?.name)}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] font-semibold text-white">{user?.name || 'Operator'}</p>
              <p className="truncate text-[11px] text-slate-400">{user?.email || ''}</p>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              title="Sign out"
              aria-label="Sign out"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-slate-400 transition hover:bg-white/[0.08] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400/50"
            >
              <LogOut size={16.5} strokeWidth={2} aria-hidden="true" />
            </button>
          </div>
          <p className="mt-3 px-1 font-mono text-[9px] font-medium uppercase tracking-[0.18em] text-slate-600">
            EyeROV R&amp;D · Fleet workspace
          </p>
        </div>
      </aside>
    </>
  );
}
