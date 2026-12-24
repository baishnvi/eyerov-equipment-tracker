import { body, param, query } from 'express-validator';
import { EQUIPMENT_STATUSES, EQUIPMENT_TYPES } from '../models/Equipment.js';

const TYPE_MESSAGE = `Type must be one of: ${EQUIPMENT_TYPES.join(', ')}.`;
const STATUS_MESSAGE = 'Status must be Available, In Use, or Maintenance.';

function nameRule({ optional = false } = {}) {
  let rule = body('name');

  if (optional) {
    rule = rule.optional();
  }

  return rule
    .exists({ checkFalsy: true })
    .withMessage('Equipment name is required.')
    .bail()
    .isString()
    .withMessage('Equipment name must be text.')
    .bail()
    .trim()
    .isLength({ min: 2, max: 80 })
    .withMessage('Equipment name must be between 2 and 80 characters.');
}

function typeRule({ optional = false } = {}) {
  let rule = body('type');

  if (optional) {
    rule = rule.optional();
  }

  return rule
    .exists({ checkFalsy: true })
    .withMessage('Equipment type is required.')
    .bail()
    .isString()
    .withMessage('Equipment type must be text.')
    .bail()
    .trim()
    .isIn(EQUIPMENT_TYPES)
    .withMessage(TYPE_MESSAGE);
}

function statusRule({ optional = false } = {}) {
  let rule = body('status');

  if (optional) {
    rule = rule.optional();
  }

  return rule.isString().withMessage(STATUS_MESSAGE).bail().trim().isIn(EQUIPMENT_STATUSES).withMessage(STATUS_MESSAGE);
}

export const equipmentIdValidators = [
  param('id').isMongoId().withMessage('Equipment ID must be a valid MongoDB ObjectId.'),
];

export const listEquipmentValidators = [
  query('search')
    .optional({ values: 'falsy' })
    .isString()
    .withMessage('Search must be text.')
    .bail()
    .trim()
    .isLength({ max: 80 })
    .withMessage('Search cannot exceed 80 characters.'),
  query('type')
    .optional({ values: 'falsy' })
    .isString()
    .withMessage(TYPE_MESSAGE)
    .bail()
    .isIn(EQUIPMENT_TYPES)
    .withMessage(TYPE_MESSAGE),
  query('status')
    .optional({ values: 'falsy' })
    .isString()
    .withMessage(STATUS_MESSAGE)
    .bail()
    .isIn(EQUIPMENT_STATUSES)
    .withMessage(STATUS_MESSAGE),
];

export const createEquipmentValidators = [
  nameRule(),
  typeRule(),
  statusRule({ optional: true }),
];

export const updateEquipmentValidators = [
  nameRule({ optional: true }),
  typeRule({ optional: true }),
  statusRule({ optional: true }),
];
