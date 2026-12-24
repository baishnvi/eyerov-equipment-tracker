import { validationResult } from 'express-validator';
import { ApiError } from '../utils/ApiError.js';

/**
 * Converts express-validator results into a consistent 400 API error.
 */
export function validate(req, _res, next) {
  const result = validationResult(req);

  if (result.isEmpty()) {
    return next();
  }

  const errors = result.array({ onlyFirstError: true }).map((error) => ({
    field: error.path || error.param,
    message: error.msg,
  }));

  return next(new ApiError(400, 'Please correct the highlighted fields.', errors));
}

/**
 * Rejects request bodies that contain fields outside the documented contract,
 * so typos such as `stat` never fail silently.
 */
export function allowOnlyFields(allowedFields) {
  const allowed = new Set(allowedFields);
  const allowedList = allowedFields.join(', ');

  return function rejectUnknownFields(req, _res, next) {
    const body = req.body;

    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      return next();
    }

    const unknownFields = Object.keys(body).filter((field) => !allowed.has(field));

    if (unknownFields.length === 0) {
      return next();
    }

    const errors = unknownFields.map((field) => ({
      field,
      message: `Field "${field}" is not allowed. Allowed fields: ${allowedList}.`,
    }));

    return next(new ApiError(400, 'Request contains fields that are not allowed.', errors));
  };
}
