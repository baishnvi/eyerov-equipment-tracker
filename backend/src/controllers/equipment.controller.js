import { Equipment } from '../models/Equipment.js';
import { emitEquipmentEvent } from '../sockets/events.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function buildMeta(req, extra = {}) {
  const originSocketId = req.get('x-socket-id');

  return {
    originSocketId: typeof originSocketId === 'string' && originSocketId ? originSocketId.slice(0, 64) : null,
    actor: {
      id: req.user.id,
      name: req.user.name,
    },
    ...extra,
  };
}

function extractUpdatePayload(body) {
  const payload = {};

  if (body.name !== undefined) {
    payload.name = body.name.trim();
  }

  if (body.type !== undefined) {
    payload.type = body.type.trim();
  }

  if (body.status !== undefined) {
    payload.status = body.status.trim();
  }

  return payload;
}

/**
 * GET /api/equipment
 * Supports optional `search` (name), `type`, and `status` query filters.
 */
export const listEquipment = asyncHandler(async (req, res) => {
  const filter = {};
  const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';

  if (search) {
    filter.name = { $regex: escapeRegex(search), $options: 'i' };
  }

  if (req.query.type) {
    filter.type = req.query.type;
  }

  if (req.query.status) {
    filter.status = req.query.status;
  }

  const equipment = await Equipment.find(filter).sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    count: equipment.length,
    data: equipment,
  });
});

/**
 * GET /api/equipment/:id
 */
export const getEquipmentById = asyncHandler(async (req, res) => {
  const equipment = await Equipment.findById(req.params.id);

  if (!equipment) {
    throw new ApiError(404, 'Equipment not found.');
  }

  res.status(200).json({
    success: true,
    data: equipment,
  });
});

/**
 * POST /api/equipment
 */
export const createEquipment = asyncHandler(async (req, res) => {
  const equipment = await Equipment.create({
    name: req.body.name.trim(),
    type: req.body.type.trim(),
    status: req.body.status?.trim() || 'Available',
  });

  emitEquipmentEvent('equipment:created', equipment, buildMeta(req));

  res.status(201).json({
    success: true,
    message: 'Equipment added successfully.',
    data: equipment,
  });
});

/**
 * PUT /api/equipment/:id
 * Accepts a full record or a partial update (for example, only `status`).
 */
export const updateEquipment = asyncHandler(async (req, res) => {
  const payload = extractUpdatePayload(req.body);

  if (Object.keys(payload).length === 0) {
    throw new ApiError(400, 'Provide at least one field to update: name, type, or status.');
  }

  const equipment = await Equipment.findById(req.params.id);

  if (!equipment) {
    throw new ApiError(404, 'Equipment not found.');
  }

  const changedFields = Object.keys(payload).filter((field) => equipment[field] !== payload[field]);

  if (changedFields.length === 0) {
    return res.status(200).json({
      success: true,
      message: 'No changes were needed.',
      data: equipment,
    });
  }

  // Only label the broadcast as a status move when status was the sole change;
  // combined edits (for example, renaming and re-status in one save) are details.
  const statusOnlyChange = changedFields.length === 1 && changedFields[0] === 'status';

  Object.assign(equipment, payload);
  await equipment.save();

  emitEquipmentEvent(
    'equipment:updated',
    equipment,
    buildMeta(req, { change: statusOnlyChange ? 'status' : 'details' }),
  );

  return res.status(200).json({
    success: true,
    message: 'Equipment updated successfully.',
    data: equipment,
  });
});

/**
 * DELETE /api/equipment/:id
 */
export const deleteEquipment = asyncHandler(async (req, res) => {
  const equipment = await Equipment.findByIdAndDelete(req.params.id);

  if (!equipment) {
    throw new ApiError(404, 'Equipment not found.');
  }

  emitEquipmentEvent('equipment:deleted', equipment, buildMeta(req));

  res.status(200).json({
    success: true,
    message: 'Equipment deleted successfully.',
    data: equipment,
  });
});
