import { useCallback, useMemo, useState } from 'react';
import { useEquipment } from '../../hooks/useEquipment.js';
import { useEquipmentDialogs } from '../../hooks/useEquipmentDialogs.js';
import { EquipmentTable } from './EquipmentTable.jsx';

const COPY = {
  dashboard: {
    title: 'Equipment register',
    subtitle: 'Every tracked asset, synced live across all your open tabs.',
  },
  register: {
    title: 'Equipment register',
    subtitle: 'Search, filter and manage every tracked asset in one place.',
  },
  maintenance: {
    title: 'Equipment in maintenance',
    subtitle: 'Assets currently out of service for inspection, repair or servicing.',
  },
};

/**
 * The full equipment management surface: live register data, name search,
 * type/status filters, and the management table. Reused by the dashboard,
 * equipment register, and maintenance queue pages.
 */
export function EquipmentWorkspace({ lockedStatus = null, variant = 'register' }) {
  const { items, initialLoading, error, refresh } = useEquipment();
  const { openCreate } = useEquipmentDialogs();

  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState(lockedStatus || '');

  // Each view mounts its own workspace instance, so the initial status filter
  // can safely come straight from `lockedStatus`.
  const effectiveStatus = lockedStatus || statusFilter;

  const visibleItems = useMemo(() => {
    const query = search.trim().toLowerCase();

    return items.filter((item) => {
      if (query && !item.name.toLowerCase().includes(query)) {
        return false;
      }

      if (typeFilter && item.type !== typeFilter) {
        return false;
      }

      if (effectiveStatus && item.status !== effectiveStatus) {
        return false;
      }

      return true;
    });
  }, [items, search, typeFilter, effectiveStatus]);

  const scopeCount = useMemo(() => {
    if (!lockedStatus) {
      return items.length;
    }

    return items.filter((item) => item.status === lockedStatus).length;
  }, [items, lockedStatus]);

  const hasActiveFilters = Boolean(search.trim() || typeFilter || (!lockedStatus && statusFilter));

  const handleClearFilters = useCallback(() => {
    setSearch('');
    setTypeFilter('');

    if (!lockedStatus) {
      setStatusFilter('');
    }
  }, [lockedStatus]);

  const handleCreate = useCallback(() => {
    openCreate({ defaultStatus: lockedStatus || 'Available' });
  }, [lockedStatus, openCreate]);

  let emptyVariant = null;

  if (!initialLoading && !error && visibleItems.length === 0) {
    if (lockedStatus && scopeCount === 0) {
      emptyVariant = 'maintenance';
    } else if (items.length === 0) {
      emptyVariant = 'register';
    } else {
      emptyVariant = 'filters';
    }
  }

  const copy = COPY[variant] || COPY.register;

  return (
    <EquipmentTable
      items={visibleItems}
      registerCount={items.length}
      scopeCount={scopeCount}
      loading={initialLoading}
      error={error}
      onRetry={refresh}
      title={copy.title}
      subtitle={copy.subtitle}
      emptyVariant={emptyVariant}
      search={search}
      onSearchChange={setSearch}
      typeFilter={typeFilter}
      onTypeChange={setTypeFilter}
      statusFilter={statusFilter}
      onStatusChange={setStatusFilter}
      lockedStatus={lockedStatus}
      hasActiveFilters={hasActiveFilters}
      onClearFilters={handleClearFilters}
      onCreate={handleCreate}
    />
  );
}
