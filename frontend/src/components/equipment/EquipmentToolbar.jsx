import { ChevronDown, Layers, Search, X } from 'lucide-react';
import { useEffect, useRef } from 'react';
import {
  EQUIPMENT_STATUSES,
  EQUIPMENT_TYPES,
  STATUS_META,
} from '../../constants/equipment.js';
import { cx } from '../../lib/cx.js';
import { Button } from '../ui/Button.jsx';
import { inputClassName, selectClassName } from '../ui/fieldStyles.js';

export function EquipmentToolbar({
  search,
  onSearchChange,
  typeFilter,
  onTypeChange,
  statusFilter,
  onStatusChange,
  lockedStatus = null,
  hasActiveFilters,
  onClearFilters,
}) {
  const searchRef = useRef(null);

  // Keyboard shortcut: press "/" anywhere on the page to jump to name search.
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key !== '/' || event.metaKey || event.ctrlKey || event.altKey) {
        return;
      }

      const target = event.target;
      const tagName = target?.tagName?.toLowerCase();
      const isTyping =
        tagName === 'input' ||
        tagName === 'textarea' ||
        tagName === 'select' ||
        target?.isContentEditable;

      if (isTyping || document.querySelector('[role="dialog"]')) {
        return;
      }

      event.preventDefault();
      searchRef.current?.focus();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const activeStatus = lockedStatus || statusFilter;
  const statusDotClass = activeStatus
    ? STATUS_META[activeStatus]?.solidDotClass || 'bg-slate-400'
    : 'bg-slate-300';

  return (
    <div className="flex flex-col gap-3 border-b border-slate-100 px-5 py-4 sm:px-6 lg:flex-row lg:items-center">
      <div className="relative min-w-0 flex-1">
        <Search
          size={16}
          strokeWidth={2.1}
          aria-hidden="true"
          className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
        />
        <input
          ref={searchRef}
          id="equipment-search"
          type="search"
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Search equipment by name…"
          aria-label="Search equipment by name"
          autoComplete="off"
          className={inputClassName(false, 'h-10 pl-10 pr-12 text-[13px] [&::-webkit-search-cancel-button]:hidden')}
        />
        {search ? (
          <button
            type="button"
            onClick={() => onSearchChange('')}
            aria-label="Clear search"
            className="absolute right-2.5 top-1/2 inline-flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/40"
          >
            <X size={15} aria-hidden="true" />
          </button>
        ) : (
          <kbd className="pointer-events-none absolute right-3 top-1/2 hidden h-6 min-w-6 -translate-y-1/2 items-center justify-center rounded-md border border-slate-200 bg-slate-50 px-1.5 font-mono text-[10px] font-medium text-slate-400 sm:inline-flex">
            /
          </kbd>
        )}
      </div>

      <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center lg:flex-nowrap">
        <div className="relative w-full sm:w-[190px]">
          <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
            <Layers size={15} strokeWidth={2} aria-hidden="true" />
          </span>
          <select
            value={typeFilter}
            onChange={(event) => onTypeChange(event.target.value)}
            aria-label="Filter by equipment type"
            className={selectClassName(false, 'h-10 pl-9 text-[13px] font-medium')}
          >
            <option value="">All types</option>
            {EQUIPMENT_TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
          <ChevronDown
            size={15}
            aria-hidden="true"
            className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400"
          />
        </div>

        {lockedStatus ? (
          <div className="inline-flex h-10 items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-amber-200 bg-amber-50 px-3.5 text-[13px] font-semibold text-amber-800 sm:justify-start">
            <span className="h-1.5 w-1.5 rounded-full bg-amber-500" aria-hidden="true" />
            Maintenance only
          </div>
        ) : (
          <div className="relative w-full sm:w-[170px]">
            <span
              aria-hidden="true"
              className={cx(
                'pointer-events-none absolute left-3.5 top-1/2 h-2 w-2 -translate-y-1/2 rounded-full',
                statusDotClass,
              )}
            />
            <select
              value={statusFilter}
              onChange={(event) => onStatusChange(event.target.value)}
              aria-label="Filter by status"
              className={selectClassName(false, 'h-10 pl-7 text-[13px] font-medium')}
            >
              <option value="">All statuses</option>
              {EQUIPMENT_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
            <ChevronDown
              size={15}
              aria-hidden="true"
              className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400"
            />
          </div>
        )}

        {hasActiveFilters ? (
          <Button
            variant="ghost"
            size="sm"
            onClick={onClearFilters}
            className="h-10 justify-center px-3 text-[13px] text-slate-500 sm:justify-start"
          >
            <X size={14} aria-hidden="true" />
            Clear filters
          </Button>
        ) : null}
      </div>
    </div>
  );
}
