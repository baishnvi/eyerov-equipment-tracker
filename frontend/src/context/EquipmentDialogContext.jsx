import { createContext, useCallback, useMemo, useState } from 'react';
import { DeleteEquipmentDialog } from '../components/equipment/DeleteEquipmentDialog.jsx';
import { EquipmentFormModal } from '../components/equipment/EquipmentFormModal.jsx';
import { useEquipment } from '../hooks/useEquipment.js';
import { useToast } from '../hooks/useToast.js';

export const EquipmentDialogContext = createContext(null);

const CLOSED_FORM = { open: false, mode: 'create', equipment: null, defaultStatus: 'Available' };
const CLOSED_DELETE = { open: false, equipment: null, onDeleted: null };

/**
 * A single owner for the add/edit modal and delete confirmation. Any page or
 * table row can open them without duplicating dialog state.
 */
export function EquipmentDialogProvider({ children }) {
  const { createEquipment, updateEquipment, deleteEquipment } = useEquipment();
  const { toast } = useToast();
  const [formState, setFormState] = useState(CLOSED_FORM);
  const [deleteState, setDeleteState] = useState(CLOSED_DELETE);

  const openCreate = useCallback((options = {}) => {
    setDeleteState(CLOSED_DELETE);
    setFormState({
      open: true,
      mode: 'create',
      equipment: null,
      defaultStatus: options.defaultStatus || 'Available',
    });
  }, []);

  const openEdit = useCallback((equipment) => {
    if (!equipment) {
      return;
    }

    setDeleteState(CLOSED_DELETE);
    setFormState({
      open: true,
      mode: 'edit',
      equipment,
      defaultStatus: equipment.status,
    });
  }, []);

  const openDelete = useCallback((equipment, options = {}) => {
    if (!equipment) {
      return;
    }

    setFormState(CLOSED_FORM);
    setDeleteState({
      open: true,
      equipment,
      onDeleted: typeof options.onDeleted === 'function' ? options.onDeleted : null,
    });
  }, []);

  const closeForm = useCallback(() => setFormState(CLOSED_FORM), []);
  const closeDelete = useCallback(() => setDeleteState(CLOSED_DELETE), []);

  const handleFormSubmit = useCallback(
    async (values) => {
      if (formState.mode === 'edit' && formState.equipment) {
        const updated = await updateEquipment(formState.equipment.id, values);
        toast.success('Equipment updated', `“${updated.name}” has been saved to the register.`);
        setFormState(CLOSED_FORM);
        return updated;
      }

      const created = await createEquipment(values);
      toast.success('Equipment added', `“${created.name}” is now in the register.`);
      setFormState(CLOSED_FORM);
      return created;
    },
    [createEquipment, formState.equipment, formState.mode, toast, updateEquipment],
  );

  const handleDeleteConfirm = useCallback(async () => {
    const target = deleteState.equipment;

    if (!target) {
      return;
    }

    await deleteEquipment(target.id);
    toast.success('Equipment deleted', `“${target.name}” was removed from the register.`);

    const onDeleted = deleteState.onDeleted;
    setDeleteState(CLOSED_DELETE);
    onDeleted?.();
  }, [deleteEquipment, deleteState.equipment, deleteState.onDeleted, toast]);

  const value = useMemo(
    () => ({ openCreate, openEdit, openDelete }),
    [openCreate, openEdit, openDelete],
  );

  return (
    <EquipmentDialogContext.Provider value={value}>
      {children}

      {formState.open ? (
        <EquipmentFormModal
          key={
            formState.mode === 'edit'
              ? `edit-${formState.equipment?.id ?? 'unknown'}`
              : `create-${formState.defaultStatus}`
          }
          open
          mode={formState.mode}
          equipment={formState.equipment}
          defaultStatus={formState.defaultStatus}
          onClose={closeForm}
          onSubmit={handleFormSubmit}
        />
      ) : null}

      {deleteState.open && deleteState.equipment ? (
        <DeleteEquipmentDialog
          key={deleteState.equipment.id}
          open
          equipment={deleteState.equipment}
          onClose={closeDelete}
          onConfirm={handleDeleteConfirm}
        />
      ) : null}
    </EquipmentDialogContext.Provider>
  );
}
