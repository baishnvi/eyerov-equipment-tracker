import {
  Boxes,
  Eye,
  Pencil,
  Plus,
  Radio,
  RefreshCw,
  RotateCcw,
  SearchX,
  Trash2,
  WifiOff,
  Wrench,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useEquipmentDialogs } from '../../hooks/useEquipmentDialogs.js';
import { cx } from '../../lib/cx.js';
import {
  formatDateTime,
  formatRelativeTime,
  getEquipmentCode,
  pluralize,
} from '../../lib/formatters.js';
import { Button } from '../ui/Button.jsx';
import { buttonClassName } from '../ui/buttonStyles.js';
import { StatusBadge } from '../ui/StatusBadge.jsx';
import { TypeIcon } from '../ui/TypeIcon.jsx';
import { EquipmentToolbar } from './EquipmentToolbar.jsx';

function SkeletonRows() {
  return (
    <tbody aria-hidden="true">
      {[0, 1, 2, 3, 4].map((row) => (
        <tr key={row} className="border-b border-slate-100 last:border-0">
          <td className="px-5 py-4 sm:px-6">
            <div className="flex items-center gap-3">
              <div className="skeleton h-10 w-10 shrink-0 rounded-[11px]" />
              <div className="min-w-0 flex-1">
                <div className="skeleton h-3.5 w-32 rounded sm:w-44" />
                <div className="skeleton mt-2 h-2.5 w-20 rounded" />
              </div>
            </div>
          </td>
          <td className="hidden px-4 py-4 md:table-cell">
            <div className="skeleton h-3.5 w-24 rounded" />
          </td>
          <td className="hidden px-4 py-4 sm:table-cell">
            <div className="skeleton h-6 w-20 rounded-full" />
          </td>
          <td className="hidden px-4 py-4 xl:table-cell">
            <div className="skeleton h-3.5 w-20 rounded" />
          </td>
          <td className="px-5 py-4 sm:px-6">
            <div className="flex items-center justify-end gap-1">
              <div className="skeleton h-9 w-9 rounded-lg" />
              <div className="skeleton h-9 w-9 rounded-lg" />
            </div>
          </td>
        </tr>
      ))}
    </tbody>
  );
}

function EmptyState({ variant, totalCount, onClearFilters, onCreate }) {
  if (variant === 'filters') {
    return (
      <div className="flex flex-col items-center px-6 py-16 text-center">
        <span className="flex h-16 w-16 items-center justify-center rounded-[22px] bg-slate-100 text-slate-500 ring-1 ring-inset ring-slate-200/80">
          <SearchX size={27} strokeWidth={1.7} aria-hidden="true" />
        </span>
        <h3 className="mt-5 text-[17px] font-bold tracking-[-0.02em] text-ink-950">
          No equipment matches your filters
        </h3>
        <p className="mt-1.5 max-w-sm text-[13px] leading-6 text-slate-500">
          Nothing lines up with this search and filter combination. Clear them to see all{' '}
          {pluralize(totalCount, 'asset')}.
        </p>
        <Button variant="secondary" onClick={onClearFilters} className="mt-5">
          <RotateCcw size={15} aria-hidden="true" />
          Clear filters
        </Button>
      </div>
    );
  }

  if (variant === 'maintenance') {
    return (
      <div className="flex flex-col items-center px-6 py-16 text-center">
        <span className="flex h-16 w-16 items-center justify-center rounded-[22px] bg-emerald-50 text-emerald-600 ring-1 ring-inset ring-emerald-600/10">
          <Wrench size={26} strokeWidth={1.7} aria-hidden="true" />
        </span>
        <h3 className="mt-5 text-[17px] font-bold tracking-[-0.02em] text-ink-950">
          Maintenance queue is clear
        </h3>
        <p className="mt-1.5 max-w-md text-[13px] leading-6 text-slate-500">
          Nothing is flagged for service right now. When an asset is moved to Maintenance, it shows
          up here instantly on every open tab.
        </p>
        <Link to="/equipment" className={buttonClassName({ variant: 'secondary', className: 'mt-5' })}>
          View full register
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center px-6 py-16 text-center">
      <span className="relative flex h-16 w-16 items-center justify-center rounded-[22px] bg-brand-50 text-brand-700 ring-1 ring-inset ring-brand-600/10">
        <Boxes size={27} strokeWidth={1.7} aria-hidden="true" />
        <span className="absolute -right-1 -top-1 h-3.5 w-3.5 rounded-full border-2 border-white bg-brand-400" />
      </span>
      <h3 className="mt-5 text-[17px] font-bold tracking-[-0.02em] text-ink-950">
        Your register is empty
      </h3>
      <p className="mt-1.5 max-w-md text-[13px] leading-6 text-slate-500">
        Add your first ROV system, spare or tool. It will appear here — and in every other open tab
        — straight away.
      </p>
      <Button onClick={onCreate} className="mt-5">
        <Plus size={16} strokeWidth={2.4} aria-hidden="true" />
        Add equipment
      </Button>
    </div>
  );
}

export function EquipmentTable({
  items,
  registerCount,
  scopeCount = registerCount,
  loading = false,
  error = null,
  onRetry,
  title = 'Equipment register',
  subtitle = 'Search, filter and manage every tracked asset.',
  emptyVariant = null,
  search,
  onSearchChange,
  typeFilter,
  onTypeChange,
  statusFilter,
  onStatusChange,
  lockedStatus = null,
  hasActiveFilters,
  onClearFilters,
  onCreate,
}) {
  const { openEdit, openDelete } = useEquipmentDialogs();

  const showErrorState = !loading && Boolean(error) && registerCount === 0;
  const showSkeleton = loading;
  const showEmpty = !loading && !showErrorState && items.length === 0;
  const showRows = !loading && !showErrorState && items.length > 0;

  return (
    <section aria-label={title} className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-card">
      <div className="flex flex-col gap-2 px-5 pb-4 pt-5 sm:flex-row sm:items-start sm:justify-between sm:gap-4 sm:px-6 sm:pb-5 sm:pt-6">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="text-[17px] font-bold tracking-[-0.025em] text-ink-950">{title}</h2>
            {loading ? (
              <span className="skeleton inline-block h-5 w-16 rounded-full" />
            ) : (
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-[0.1em] text-slate-500">
                {pluralize(scopeCount, 'asset')}
              </span>
            )}
          </div>
          <p className="mt-1 text-[13px] leading-5 text-slate-500">{subtitle}</p>
        </div>

        <div className="hidden shrink-0 items-center gap-2 pt-1 text-xs font-medium text-slate-400 xl:flex">
          <span className="relative flex h-2 w-2">
            <span className="live-dot relative inline-flex h-2 w-2 rounded-full bg-brand-500 text-brand-500" />
          </span>
          Synced across all open tabs
        </div>
      </div>

      <EquipmentToolbar
        search={search}
        onSearchChange={onSearchChange}
        typeFilter={typeFilter}
        onTypeChange={onTypeChange}
        statusFilter={statusFilter}
        onStatusChange={onStatusChange}
        lockedStatus={lockedStatus}
        hasActiveFilters={hasActiveFilters}
        onClearFilters={onClearFilters}
      />

      {error && registerCount > 0 && !loading ? (
        <div
          role="alert"
          className="flex flex-col gap-2 border-b border-amber-100 bg-amber-50/70 px-5 py-3 text-[13px] text-amber-900 sm:flex-row sm:items-center sm:justify-between sm:px-6"
        >
          <div className="flex items-start gap-2.5">
            <WifiOff size={15} className="mt-0.5 shrink-0 text-amber-600" aria-hidden="true" />
            <p>
              <span className="font-semibold">Live data may be out of date.</span> {error}
            </p>
          </div>
          <button
            type="button"
            onClick={onRetry}
            className="self-start rounded-lg px-2.5 py-1 text-[13px] font-semibold text-amber-900 underline decoration-amber-400 underline-offset-2 transition hover:bg-amber-100/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500/40 sm:self-auto"
          >
            Retry sync
          </button>
        </div>
      ) : null}

      {showErrorState ? (
        <div className="flex flex-col items-center px-6 py-16 text-center">
          <span className="flex h-16 w-16 items-center justify-center rounded-[22px] bg-rose-50 text-rose-600 ring-1 ring-inset ring-rose-600/10">
            <WifiOff size={27} strokeWidth={1.7} aria-hidden="true" />
          </span>
          <h3 className="mt-5 text-[17px] font-bold tracking-[-0.02em] text-ink-950">
            We couldn&apos;t load the register
          </h3>
          <p className="mt-1.5 max-w-md text-[13px] leading-6 text-slate-500">{error}</p>
          <Button variant="secondary" onClick={onRetry} className="mt-5">
            <RefreshCw size={15} aria-hidden="true" />
            Try again
          </Button>
        </div>
      ) : null}

      {showEmpty ? (
        <EmptyState
          variant={emptyVariant}
          totalCount={registerCount}
          onClearFilters={onClearFilters}
          onCreate={onCreate}
        />
      ) : null}

      {showRows || showSkeleton ? (
        <>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/70">
                  <th
                    scope="col"
                    className="px-5 py-3 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500 sm:px-6"
                  >
                    Equipment
                  </th>
                  <th
                    scope="col"
                    className="hidden px-4 py-3 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500 md:table-cell"
                  >
                    Type
                  </th>
                  <th
                    scope="col"
                    className="hidden px-4 py-3 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500 sm:table-cell"
                  >
                    Status
                  </th>
                  <th
                    scope="col"
                    className="hidden px-4 py-3 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500 xl:table-cell"
                  >
                    Last updated
                  </th>
                  <th
                    scope="col"
                    className="px-5 py-3 text-right text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500 sm:px-6"
                  >
                    Actions
                  </th>
                </tr>
              </thead>

              {showSkeleton ? <SkeletonRows /> : null}

              {showRows ? (
                <tbody>
                  {items.map((item) => (
                    <tr
                      key={item.id}
                      className="group border-b border-slate-100 transition-colors last:border-0 hover:bg-slate-50/70"
                    >
                      <td className="px-5 py-3.5 sm:px-6">
                        <div className="flex items-center gap-3">
                          <TypeIcon type={item.type} size="md" className="hidden min-[400px]:inline-flex" />
                          <div className="min-w-0">
                            <Link
                              to={`/equipment/${item.id}`}
                              title={item.name}
                              className="block max-w-[150px] truncate rounded text-sm font-semibold tracking-[-0.01em] text-ink-950 transition-colors hover:text-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/40 focus-visible:ring-offset-2 min-[400px]:max-w-[190px] sm:max-w-[250px] lg:max-w-[300px] 2xl:max-w-[380px]"
                            >
                              {item.name}
                            </Link>
                            <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1">
                              <span className="font-mono text-[10px] font-medium uppercase tracking-[0.08em] text-slate-400">
                                {getEquipmentCode(item.id)}
                              </span>
                              <span className="text-slate-300 sm:hidden" aria-hidden="true">
                                •
                              </span>
                              <StatusBadge status={item.status} size="sm" className="sm:hidden" />
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="hidden px-4 py-3.5 md:table-cell">
                        <span className="whitespace-nowrap text-[13px] font-medium text-slate-600">
                          {item.type}
                        </span>
                      </td>

                      <td className="hidden px-4 py-3.5 sm:table-cell">
                        <StatusBadge status={item.status} />
                      </td>

                      <td className="hidden px-4 py-3.5 xl:table-cell">
                        <span
                          title={formatDateTime(item.updatedAt)}
                          className="whitespace-nowrap text-[13px] text-slate-500"
                        >
                          {formatRelativeTime(item.updatedAt)}
                        </span>
                      </td>

                      <td className="px-5 py-3.5 sm:px-6">
                        <div className="flex items-center justify-end gap-0.5">
                          <Link
                            to={`/equipment/${item.id}`}
                            aria-label={`View details for ${item.name}`}
                            title="View details"
                            className={cx(
                              'hidden h-9 w-9 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/40 lg:inline-flex',
                            )}
                          >
                            <Eye size={16} strokeWidth={1.9} aria-hidden="true" />
                          </Link>
                          <Button
                            variant="icon"
                            onClick={() => openEdit(item)}
                            aria-label={`Edit ${item.name}`}
                            title="Edit equipment"
                          >
                            <Pencil size={15.5} strokeWidth={1.9} aria-hidden="true" />
                          </Button>
                          <Button
                            variant="iconDanger"
                            onClick={() => openDelete(item)}
                            aria-label={`Delete ${item.name}`}
                            title="Delete equipment"
                          >
                            <Trash2 size={15.5} strokeWidth={1.9} aria-hidden="true" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              ) : null}
            </table>
          </div>

          {showRows ? (
            <div className="flex flex-col gap-1.5 border-t border-slate-100 px-5 py-3.5 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6">
              <p>
                Showing <span className="font-semibold text-slate-700">{items.length}</span> of{' '}
                <span className="font-semibold text-slate-700">{scopeCount}</span>{' '}
                {scopeCount === 1 ? 'asset' : 'assets'}
              </p>
              <p className="inline-flex items-center gap-1.5 text-slate-400">
                <Radio size={12} strokeWidth={2} aria-hidden="true" />
                Newest first · updates live
              </p>
            </div>
          ) : null}
        </>
      ) : null}
    </section>
  );
}
