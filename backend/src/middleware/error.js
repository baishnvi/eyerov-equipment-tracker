import mongoose from 'mongoose';
import { env } from '../config/env.js';
import { ApiError } from '../utils/ApiError.js';

export function notFound(req, _res, next) {
  next(new ApiError(404, `Route ${req.method} ${req.originalUrl} was not found.`));
}

// eslint-disable-next-line no-unused-vars
export function errorHandler(error, req, res, next) {
  if (res.headersSent) {
    return next(error);
  }

  let statusCode = error.statusCode || error.status || 500;
  let message = error.message || 'Something went wrong on the server.';
  let errors = Array.isArray(error.errors) ? error.errors : undefined;

  if (error instanceof mongoose.Error.ValidationError) {
    statusCode = 400;
    message = 'Validation failed. Please check the submitted data.';
    errors = Object.values(error.errors).map((item) => ({
      field: item.path,
      message: item.message,
    }));
  } else if (error instanceof mongoose.Error.CastError) {
    statusCode = 400;
    message = `Invalid value provided for ${error.path}.`;
  } else if (error?.code === 11000) {
    statusCode = 409;
    const field = Object.keys(error.keyPattern || error.keyValue || {})[0] || 'value';
    message = `A record with this ${field} already exists.`;
    errors = [{ field, message }];
  } else if (error instanceof SyntaxError && error.status === 400 && 'body' in error) {
    statusCode = 400;
    message = 'Request body contains invalid JSON.';
  } else if (error?.type === 'entity.too.large') {
    statusCode = 413;
    message = 'Request body is too large.';
  }

  if (statusCode >= 500) {
    console.error('[error]', error);
    message =
      env.nodeEnv === 'production'
        ? 'Something went wrong on our end. Please try again.'
        : error.message || 'Internal server error.';
  }

  const body = {
    success: false,
    message,
  };

  if (errors?.length) {
    body.errors = errors;
  }

  return res.status(statusCode).json(body);
}
