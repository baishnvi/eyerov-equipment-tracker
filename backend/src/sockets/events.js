import { getIO } from './index.js';

/**
 * Broadcasts an equipment event to every authenticated socket.
 * Called only after the matching database operation has completed successfully.
 */
export function emitEquipmentEvent(eventName, equipment, meta) {
  const io = getIO();

  if (!io) {
    return false;
  }

  io.emit(eventName, {
    equipment: typeof equipment.toJSON === 'function' ? equipment.toJSON() : equipment,
    meta,
  });

  return true;
}
