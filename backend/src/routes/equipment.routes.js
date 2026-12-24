import { Router } from 'express';
import {
  createEquipment,
  deleteEquipment,
  getEquipmentById,
  listEquipment,
  updateEquipment,
} from '../controllers/equipment.controller.js';
import { requireAuth } from '../middleware/auth.js';
import { allowOnlyFields, validate } from '../middleware/validate.js';
import {
  createEquipmentValidators,
  equipmentIdValidators,
  listEquipmentValidators,
  updateEquipmentValidators,
} from '../validators/equipment.validators.js';

const router = Router();

const equipmentPayloadFields = allowOnlyFields(['name', 'type', 'status']);

// Every equipment endpoint requires a valid JWT.
router.use(requireAuth);

router
  .route('/')
  .get(listEquipmentValidators, validate, listEquipment)
  .post(equipmentPayloadFields, createEquipmentValidators, validate, createEquipment);

router
  .route('/:id')
  .get(equipmentIdValidators, validate, getEquipmentById)
  .put(
    equipmentIdValidators,
    equipmentPayloadFields,
    updateEquipmentValidators,
    validate,
    updateEquipment,
  )
  .delete(equipmentIdValidators, validate, deleteEquipment);

export default router;
