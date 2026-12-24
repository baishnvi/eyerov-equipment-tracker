import { Boxes, CircleCheck, Waves, Wrench } from 'lucide-react';
import { cx } from '../../lib/cx.js';

function percentage(count, total) {
  if (!total) {
    return 0;
  }

  return Math.round((count / total) * 100);
}

const STATUS_CARDS = [
  {
    key: 'available',
    label: 'Available',
    note: 'Ready to deploy',
    icon: CircleCheck,
    iconWrap: 'bg-emerald-50 text-emerald-600 ring-emerald-600/10',
    bar: 'bg-emerald-500',
  },
  {
    key: 'inUse',
    label: 'In use',
    note: 'On active missions',
    icon: Waves,
    iconWrap: 'bg-sky-50 text-sky-600 ring-sky-600/10',
    bar: 'bg-sky-500',
  },
  {
    key: 'maintenance',
    label: 'Maintenance',
    note: 'In the workshop',
    icon: Wrench,
    iconWrap: 'bg-amber-50 text-amber-600 ring-amber-600/10',
    bar: 'bg-amber-500',
  },
];

function StatsSkeleton() {
  return (
    <section
      aria-label="Loading equipment statistics"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
    >
      <div className="relative overflow-hidden rounded-2xl bg-ink-900 p-5 sm:p-6">
        <div className="flex items-start justify-between">
          <div className="h-4 w-28 animate-pulse rounded bg-white/10" />
          <div className="h-10 w-10 animate-pulse rounded-xl bg-white/10" />
        </div>
        <div className="mt-5 h-10 w-20 animate-pulse rounded-lg bg-white/10" />
        <div className="mt-5 h-1.5 w-full animate-pulse rounded-full bg-white/10" />
        <div className="mt-3 h-3 w-36 animate-pulse rounded bg-white/[0.07]" />
      </div>

      {[1, 2, 3].map((item) => (
        <div
          key={item}
          className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card sm:p-6"
        >
          <div className="flex items-start justify-between">
            <div className="skeleton h-4 w-24 rounded" />
            <div className="skeleton h-10 w-10 rounded-xl" />
          </div>
          <div className="mt-5 flex items-end justify-between">
            <div className="skeleton h-10 w-14 rounded-lg" />
            <div className="skeleton h-3 w-16 rounded" />
          </div>
          <div className="skeleton mt-5 h-1.5 w-full rounded-full" />
          <div className="skeleton mt-3 h-3 w-24 rounded" />
        </div>
      ))}
    </section>
  );
}

export function StatsCards({ stats, loading = false }) {
  if (loading) {
    return <StatsSkeleton />;
  }

  const total = stats.total;
  const availablePct = percentage(stats.available, total);
  const inUsePct = percentage(stats.inUse, total);
  const maintenancePct = total ? Math.max(0, 100 - availablePct - inUsePct) : 0;

  return (
    <section
      aria-label="Equipment statistics"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
    >
      <article className="relative overflow-hidden rounded-2xl bg-ink-900 p-5 text-white shadow-[0_20px_45px_-26px_rgba(10,28,38,0.9)] sm:p-6">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-14 -top-16 h-44 w-44 rounded-full border border-white/[0.07]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-4 -top-6 h-28 w-28 rounded-full border border-white/[0.07]"
        />
        <div
          aria-hidden="true"
          className="dot-grid pointer-events-none absolute inset-y-0 right-0 w-1/2 opacity-35 [mask-image:linear-gradient(to_left,black,transparent)]"
        />

        <div className="relative flex items-start justify-between gap-3">
          <p className="text-[13px] font-semibold text-brand-100/80">Total equipment</p>
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/[0.08] text-brand-200 ring-1 ring-inset ring-white/10">
            <Boxes size={19} strokeWidth={1.9} aria-hidden="true" />
          </span>
        </div>

        <div className="relative mt-4 flex items-end gap-2.5">
          <span className="text-[40px] font-semibold leading-none tracking-[-0.04em] text-white">
            {total}
          </span>
          <span className="pb-1 font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-brand-200/70">
            {total === 1 ? 'asset' : 'assets'}
          </span>
        </div>

        <div className="relative mt-5 flex h-1.5 gap-1 overflow-hidden rounded-full bg-white/10">
          {stats.available > 0 ? (
            <span
              className="h-full rounded-full bg-emerald-400 transition-[width] duration-500"
              style={{ width: `${availablePct}%` }}
            />
          ) : null}
          {stats.inUse > 0 ? (
            <span
              className="h-full rounded-full bg-sky-400 transition-[width] duration-500"
              style={{ width: `${inUsePct}%` }}
            />
          ) : null}
          {stats.maintenance > 0 ? (
            <span
              className="h-full rounded-full bg-amber-400 transition-[width] duration-500"
              style={{ width: `${maintenancePct}%` }}
            />
          ) : null}
        </div>

        <p className="relative mt-3 text-xs text-slate-300/80">Live fleet composition by status</p>
      </article>

      {STATUS_CARDS.map((card) => {
        const Icon = card.icon;
        const value = stats[card.key];
        const pct = percentage(value, total);

        return (
          <article
            key={card.key}
            className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card sm:p-6"
          >
            <div className="flex items-start justify-between gap-3">
              <p className="text-[13px] font-semibold text-slate-500">{card.label}</p>
              <span
                className={cx(
                  'flex h-10 w-10 items-center justify-center rounded-xl ring-1 ring-inset',
                  card.iconWrap,
                )}
              >
                <Icon size={19} strokeWidth={1.9} aria-hidden="true" />
              </span>
            </div>

            <div className="mt-4 flex items-end justify-between gap-2">
              <span className="text-[40px] font-semibold leading-none tracking-[-0.04em] text-ink-950">
                {value}
              </span>
              <span className="pb-0.5 text-xs font-medium text-slate-400">{pct}% of fleet</span>
            </div>

            <div className="mt-5 h-1.5 overflow-hidden rounded-full bg-slate-100">
              <div
                className={cx('h-full rounded-full transition-[width] duration-500', card.bar)}
                style={{ width: `${pct}%` }}
              />
            </div>

            <p className="mt-3 text-xs text-slate-500">{card.note}</p>
          </article>
        );
      })}
    </section>
  );
}
