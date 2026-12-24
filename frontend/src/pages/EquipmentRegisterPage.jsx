import { Plus } from 'lucide-react';
import { EquipmentWorkspace } from '../components/equipment/EquipmentWorkspace.jsx';
import { PageHeader } from '../components/layout/PageHeader.jsx';
import { Button } from '../components/ui/Button.jsx';
import { useEquipmentDialogs } from '../hooks/useEquipmentDialogs.js';

export function EquipmentRegisterPage() {
  const { openCreate } = useEquipmentDialogs();

  return (
    <div className="space-y-6 sm:space-y-7">
      <PageHeader
        eyebrow="Fleet operations · Register"
        title="Equipment register"
        description="The single source of truth for every ROV system, component and spare — add, update or retire assets as the fleet evolves."
        action={
          <Button onClick={() => openCreate()}>
            <Plus size={16} strokeWidth={2.4} aria-hidden="true" />
            Add equipment
          </Button>
        }
      />

      <EquipmentWorkspace variant="register" />
    </div>
  );
}
