import {
  Activity,
  ArrowLeft,
  CalendarDays,
  Check,
  ChevronRight,
  Clock,
  Hash,
  Layers,
  Loader2,
  Pencil,
  Radio,
  RefreshCw,
  SearchX,
  Tag,
  Trash2,
  WifiOff,
} from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Button } from '../components/ui/Button.jsx';
import { buttonClassName } from '../components/ui/buttonStyles.js';
import { StatusBadge } from '../components/ui/StatusBadge.jsx';
import { TypeIcon } from '../components/ui/TypeIcon.jsx';
import { EQUIPMENT_STATUSES, STATUS_META } from '../constants/equipment.js';
import { useEquipment } from '../hooks/useEquipment.js';
import { useEquipmentDialogs } from '../hooks/useEquipmentDialogs.js';
import { useToast } from '../hooks/useToast.js';
import { cx } from '../lib/cx.js';
import { getApiErrorMessage } from '../lib/errors.js';
import {
  formatDateTime,
  formatRelativeTime,
  getEquipmentCode,
} from '../lib/formatters.js';

function DetailItem({ icon: Icon, label, children }) {
  return (
    <div className="min-w-0">
      <dt className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400">
        <Icon size={13} strokeWidth={2} aria-hidden="true" />
        {label}
      </dt>
      <dd className="mt-2.5 break-words text-sm font-semibold leading-6 text-ink-950">{children}</dd>
    </div>
  );
}

function DetailSkeleton() {
  return (
    <div role="status" aria-label="Loading asset details" className="animate-pulse space-y-6">
      <div className="skeleton h-4 w-32 rounded" />

      <div className="flex items-start gap-4">
        <div className="skeleton h-16 w-16 shrink-0 rounded-[20px]" />
        <div className="min-w-0 flex-1">
          <div className="skeleton h-3 w-36 rounded" />
          <div className="skeleton mt-3 h-8 w-full max-w-md rounded-lg" />
          <div className="skeleton mt-3 h-6 w-44 rounded-full" />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card sm:p-6">
          <div className="skeleton h-4 w-36 rounded" />
          <div className="skeleton mt-2.5 h-3 w-56 rounded" />
          <div className="mt-8 grid grid-cols-1 gap-x-8 gap-y-7 sm:grid-cols-2">
            {[0, 1, 2, 3, 4, 5].map((item) => (
              <div key={item}>
                <div className="skeleton h-2.5 w-24 rounded" />
                <div className="skeleton mt-3 h-4 w-36 rounded" />
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-5">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card sm:p-6">
            <div className="skeleton h-4 w-32 rounded" />
            <div className="mt-5 space-y-3">
              {[0, 1, 2].map((item) => (
                <div key={item} className="skeleton h-16 w-full rounded-xl" />
              ))}
            </div>
          </div>
          <div className="skeleton h-40 w-full rounded-2xl" />
        </div>
      </div>
    </div>
  );
}

function BackLink() {
  return (
    <Link
      to="/equipment"
      className="inline-flex items-center gap-2 rounded-lg py-1 pr-2 text-[13px] font-semibold text-slate-500 transition hover:text-ink-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/40"
    >
      <ArrowLeft size={15} strokeWidth={2.2} aria-hidden="true" />
      Back to equipment
    </Link>
  );
}

export function EquipmentDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { items, initialLoading, error, refresh, updateEquipment } = useEquipment();
  const { openEdit, openDelete } = useEquipmentDialogs();
  const { toast } = useToast();
  const [statusUpdating, setStatusUpdating] = useState(null);

  const item = items.find((entry) => entry.id === id);

  const handleStatusChange = async (nextStatus) => {
    if (!item || statusUpdating || nextStatus === item.status) {
      return;
    }

    setStatusUpdating(nextStatus);

    try {
      const updated = await updateEquipment(item.id, { status: nextStatus });
      toast.success('Status updated', `“${updated.name}” is now marked ${updated.status}.`);
    } catch (err) {
      toast.error(
        'Status not updated',
        getApiErrorMessage(err, 'We could not change this status. Please try again.'),
      );
    } finally {
      setStatusUpdating(null);
    }
  };

  if (initialLoading && !item) {
    return (
      <div className="space-y-6">
        <BackLink />
        <DetailSkeleton />
      </div>
    );
  }

  if (!item && error) {
    return (
      <div className="space-y-6">
        <BackLink />
        <div className="flex flex-col items-center rounded-2xl border border-slate-200/80 bg-white px-6 py-16 text-center shadow-card">
          <span className="flex h-16 w-16 items-center justify-center rounded-[22px] bg-rose-50 text-rose-600 ring-1 ring-inset ring-rose-600/10">
            <WifiOff size={27} strokeWidth={1.7} aria-hidden="true" />
          </span>
          <h1 className="mt-5 text-[20px] font-bold tracking-[-0.025em] text-ink-950">
            We couldn&apos;t load this asset
          </h1>
          <p className="mt-2 max-w-md text-sm leading-6 text-slate-500">{error}</p>
          <Button variant="secondary" onClick={refresh} className="mt-5">
            <RefreshCw size={15} aria-hidden="true" />
            Try again
          </Button>
        </div>
      </div>
    );
  }

  if (!item) {
    return (
      <div className="space-y-6">
        <BackLink />
        <div className="flex flex-col items-center rounded-2xl border border-slate-200/80 bg-white px-6 py-16 text-center shadow-card">
          <span className="flex h-16 w-16 items-center justify-center rounded-[22px] bg-slate-100 text-slate-500 ring-1 ring-inset ring-slate-200/80">
            <SearchX size={27} strokeWidth={1.7} aria-hidden="true" />
          </span>
          <p className="mt-5 font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-400">
            404 · Asset not found
          </p>
          <h1 className="mt-2 text-[22px] font-bold tracking-[-0.03em] text-ink-950">
            This record is no longer in the register
          </h1>
          <p className="mt-2 max-w-md text-sm leading-6 text-slate-500">
            It may have been deleted from another tab or the link could be out of date. Head back
            to the register to see what&apos;s currently tracked.
          </p>
          <Link to="/equipment" className={buttonClassName({ className: 'mt-5' })}>
            <ArrowLeft size={15} aria-hidden="true" />
            Back to equipment
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <BackLink />

      <header className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
        <div className="flex min-w-0 items-start gap-3.5 sm:gap-4">
          <TypeIcon type={item.type} size="lg" className="sm:hidden" />
          <TypeIcon type={item.type} size="xl" className="hidden sm:inline-flex" />

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-brand-700">
                Asset profile
              </p>
              <span className="text-slate-300" aria-hidden="true">
                /
              </span>
              <p className="font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-slate-400">
                {getEquipmentCode(item.id)}
              </p>
            </div>

            <h1 className="mt-2 break-words text-[26px] font-bold leading-[1.15] tracking-[-0.035em] text-ink-950 sm:text-[32px]">
              {item.name}
            </h1>

            <div className="mt-3 flex flex-wrap items-center gap-x-2.5 gap-y-2">
              <StatusBadge status={item.status} />
              <span className="text-[13px] font-medium text-slate-500">{item.type}</span>
            </div>
          </div>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2.5">
          <Button variant="secondary" onClick={() => openEdit(item)}>
            <Pencil size={15} strokeWidth={2} aria-hidden="true" />
            Edit equipment
          </Button>
          <Button
            variant="dangerGhost"
            onClick={() =>
              openDelete(item, { onDeleted: () => navigate('/equipment', { replace: true }) })
            }
          >
            <Trash2 size={15} strokeWidth={2} aria-hidden="true" />
            Delete
          </Button>
        </div>
      </header>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
        <section
          aria-labelledby="equipment-details-heading"
          className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card sm:p-6"
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2
                id="equipment-details-heading"
                className="text-[15px] font-bold tracking-[-0.02em] text-ink-950"
              >
                Equipment details
              </h2>
              <p className="mt-1 text-[13px] text-slate-500">
                Core record stored in the live register.
              </p>
            </div>
            <span className="hidden rounded-full bg-slate-100 px-2.5 py-1 font-mono text-[10px] font-medium uppercase tracking-[0.1em] text-slate-500 sm:inline-flex">
              MongoDB record
            </span>
          </div>

          <dl className="mt-7 grid grid-cols-1 gap-x-8 gap-y-7 sm:grid-cols-2">
            <DetailItem icon={Tag} label="Equipment name">
              {item.name}
            </DetailItem>
            <DetailItem icon={Layers} label="Equipment type">
              {item.type}
            </DetailItem>
            <DetailItem icon={Activity} label="Current status">
              <StatusBadge status={item.status} />
            </DetailItem>
            <DetailItem icon={Hash} label="Asset ID">
              <span className="font-mono text-[13px] font-medium">{getEquipmentCode(item.id)}</span>
            </DetailItem>
            <DetailItem icon={CalendarDays} label="Created at">
              <span title={formatRelativeTime(item.createdAt)}>
                {formatDateTime(item.createdAt)}
              </span>
            </DetailItem>
            <DetailItem icon={Clock} label="Last updated">
              <span title={formatRelativeTime(item.updatedAt)}>
                {formatDateTime(item.updatedAt)}
              </span>
            </DetailItem>
          </dl>
        </section>

        <aside className="space-y-5">
          <section
            aria-labelledby="update-status-heading"
            aria-busy={Boolean(statusUpdating)}
            className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card sm:p-6"
          >
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700 ring-1 ring-inset ring-brand-600/10">
                <RefreshCw size={16} strokeWidth={2} aria-hidden="true" />
              </span>
              <div>
                <h2
                  id="update-status-heading"
                  className="text-[15px] font-bold tracking-[-0.02em] text-ink-950"
                >
                  Update status
                </h2>
                <p className="text-xs text-slate-500">Broadcasts to every open tab.</p>
              </div>
            </div>

            <div className="mt-5 space-y-1.5">
              {EQUIPMENT_STATUSES.map((status) => {
                const meta = STATUS_META[status];
                const isCurrent = item.status === status;
                const isPending = statusUpdating === status;

                return (
                  <button
                    key={status}
                    type="button"
                    onClick={() => handleStatusChange(status)}
                    disabled={Boolean(statusUpdating) || isCurrent}
                    aria-pressed={isCurrent}
                    aria-label={
                      isCurrent
                        ? `${status} — current status`
                        : `Change status to ${status}`
                    }
                    className={cx(
                      'group flex w-full items-center gap-3 rounded-xl border px-3 py-3 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/40 disabled:cursor-default',
                      isCurrent
                        ? 'border-slate-200 bg-slate-50/80'
                        : 'border-transparent hover:border-slate-200 hover:bg-slate-50/80',
                    )}
                  >
                    <span
                      className={cx(
                        'flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ring-1 ring-inset',
                        meta.iconTileClass,
                      )}
                    >
                      <span
                        className={cx('h-2.5 w-2.5 rounded-full', meta.solidDotClass)}
                        aria-hidden="true"
                      />
                    </span>

                    <span className="min-w-0 flex-1">
                      <span className="flex flex-wrap items-center gap-2 text-[13px] font-semibold text-ink-950">
                        {status}
                        {isCurrent ? (
                          <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold text-slate-500 ring-1 ring-inset ring-slate-200">
                            Current
                          </span>
                        ) : null}
                      </span>
                      <span className="mt-0.5 block text-xs leading-5 text-slate-500">
                        {meta.description}
                      </span>
                    </span>

                    {isPending ? (
                      <Loader2 size={16} className="shrink-0 animate-spin text-brand-600" aria-hidden="true" />
                    ) : isCurrent ? (
                      <Check size={16} strokeWidth={2.4} className="shrink-0 text-slate-400" aria-hidden="true" />
                    ) : (
                      <ChevronRight
                        size={15}
                        aria-hidden="true"
                        className="shrink-0 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-slate-500"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </section>

          <section
            aria-label="Realtime record"
            className="rounded-2xl border border-brand-100 bg-brand-50/60 p-5 sm:p-6"
          >
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-brand-700 ring-1 ring-inset ring-brand-600/10">
                <Radio size={15} strokeWidth={2.1} aria-hidden="true" />
              </span>
              <h2 className="text-sm font-bold tracking-[-0.015em] text-ink-950">Always in sync</h2>
            </div>

            <p className="mt-3 text-[13px] leading-6 text-slate-600">
              This asset is part of the live register. Edits, status changes and deletions reach
              every connected tab over Socket.IO — no refresh needed.
            </p>

            <div className="mt-4 flex items-center gap-2 border-t border-brand-600/10 pt-3.5 font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-brand-800/75">
              <span className="live-dot relative h-1.5 w-1.5 rounded-full bg-brand-500 text-brand-500" aria-hidden="true" />
              Broadcasting live updates
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}
