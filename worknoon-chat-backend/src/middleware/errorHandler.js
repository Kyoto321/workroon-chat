import { ApiError } from '../utils/ApiError.js';
import { env } from '../config/env.js';
import { logger } from '../utils/logger.js';

export function notFoundHandler(req, res, next) {
  next(ApiError.notFound(`Route ${req.method} ${req.originalUrl} not found`));
}

export function errorHandler(err, req, res, _next) {
  if (err.code === 11000) {
    err = ApiError.conflict('Duplicate value already exists');
  }

  const statusCode = err.statusCode || 500;
  const isOperational = err instanceof ApiError || err.isOperational;

  if (!isOperational || statusCode >= 500) {
    logger.error({ err, path: req.originalUrl, method: req.method }, 'Request error');
  }

  const response = {
    success: false,
    message: isOperational ? err.message : 'Internal server error',
    ...(err.errors && { errors: err.errors }),
    ...(env.NODE_ENV === 'development' && !isOperational && { stack: err.stack }),
  };

  res.status(statusCode).json(response);
}
