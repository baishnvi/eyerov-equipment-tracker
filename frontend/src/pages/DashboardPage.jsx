import { Plus } from 'lucide-react';
import { EquipmentWorkspace } from '../components/equipment/EquipmentWorkspace.jsx';
import { StatsCards } from '../components/equipment/StatsCards.jsx';
import { PageHeader } from '../components/layout/PageHeader.jsx';
import { Button } from '../components/ui/Button.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { useEquipment } from '../hooks/useEquipment.js';
import { useEquipmentDialogs } from '../hooks/useEquipmentDialogs.js';
import { getFirstName, getGreeting } from '../lib/formatters.js';

export function DashboardPage() {
  const { user } = useAuth();
  const { stats, initialLoading } = useEquipment();
  const { openCreate } = useEquipmentDialogs();

  return (
    <div className="space-y-6 sm:space-y-7">
      <PageHeader
        eyebrow="Fleet operations · Live register"
        title="Equipment overview"
        description={`${getGreeting()}, ${getFirstName(
          user?.name,
        )}. Monitor availability and keep every ROV system mission-ready — every change syncs across your open tabs.`}
        action={
          <Button onClick={() => openCreate()}>
            <Plus size={16} strokeWidth={2.4} aria-hidden="true" />
            Add equipment
          </Button>
        }
      />

      <StatsCards stats={stats} loading={initialLoading} />

      <EquipmentWorkspace variant="dashboard" />
    </div>
  );
}
