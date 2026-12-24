import { Plus, Wrench } from 'lucide-react';
import { EquipmentWorkspace } from '../components/equipment/EquipmentWorkspace.jsx';
import { PageHeader } from '../components/layout/PageHeader.jsx';
import { Button } from '../components/ui/Button.jsx';
import { useEquipment } from '../hooks/useEquipment.js';
import { useEquipmentDialogs } from '../hooks/useEquipmentDialogs.js';
import { pluralize } from '../lib/formatters.js';

export function MaintenancePage() {
  const { stats, initialLoading } = useEquipment();
  const { openCreate } = useEquipmentDialogs();

  return (
    <div className="space-y-6 sm:space-y-7">
      <PageHeader
        eyebrow="Fleet operations · Workshop"
        title="Maintenance queue"
        description="Keep an eye on assets that are out of service. Open a record to move it back to Available as soon as it passes inspection."
        action={
          <Button onClick={() => openCreate({ defaultStatus: 'Maintenance' })}>
            <Plus size={16} strokeWidth={2.4} aria-hidden="true" />
            Add equipment
          </Button>
        }
      />

      {!initialLoading && stats.maintenance > 0 ? (
        <div className="flex flex-col gap-3 rounded-2xl border border-amber-200/80 bg-amber-50/70 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <div className="flex items-start gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-amber-600 ring-1 ring-inset ring-amber-600/10">
              <Wrench size={17} strokeWidth={2} aria-hidden="true" />
            </span>
            <div>
              <p className="text-sm font-semibold tracking-[-0.01em] text-amber-950">
                {pluralize(stats.maintenance, 'asset')} currently out of service
              </p>
              <p className="mt-0.5 text-[13px] leading-5 text-amber-800/80">
                Service updates sync to the whole team the moment a status changes.
              </p>
            </div>
          </div>

          <span className="inline-flex w-fit items-center gap-2 rounded-full border border-amber-200 bg-white/70 px-3 py-1.5 font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-amber-800">
            <span className="h-1.5 w-1.5 rounded-full bg-amber-500" aria-hidden="true" />
            Workshop watch
          </span>
        </div>
      ) : null}

      <EquipmentWorkspace variant="maintenance" lockedStatus="Maintenance" />
    </div>
  );
}
