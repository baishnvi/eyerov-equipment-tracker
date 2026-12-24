import { useContext } from 'react';
import { EquipmentDialogContext } from '../context/EquipmentDialogContext.jsx';

export function useEquipmentDialogs() {
  const context = useContext(EquipmentDialogContext);

  if (!context) {
    throw new Error('useEquipmentDialogs must be used inside an EquipmentDialogProvider.');
  }

  return context;
}
