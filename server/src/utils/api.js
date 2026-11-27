export class ApiError extends Error {
  constructor(statusCode, message, details) {
    super(message);
    this.statusCode = statusCode;
    this.details = details;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}

export const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

const send = (res, status, payload) => res.status(status).json(payload);

export const ok = (res, data, message, meta) =>
  send(res, 200, {
    success: true,
    ...(message ? { message } : {}),
    ...(data !== undefined ? { data } : {}),
    ...(meta ? { meta } : {}),
  });

export const created = (res, data, message = 'Created successfully') =>
  send(res, 201, { success: true, message, data });

export const noContent = (res) => res.status(204).end();

export const fail = (res, statusCode, error) => send(res, statusCode, { error });

export const errorHandler = (err, _req, res, _next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal server error';

  if (err.code === 11000) {
    statusCode = 409;
    const field = Object.keys(err.keyValue || {})[0] || 'field';
    message = `A record with this ${field} already exists`;
  } else if (err.name === 'CastError') {
    statusCode = 400;
    message = `Invalid identifier: ${err.value}`;
  } else if (err.name === 'ValidationError') {
    statusCode = 400;
    message = Object.values(err.errors).map((e) => e.message).join('; ');
  } else if (err.name === 'JsonWebTokenError') {
    statusCode = 401;
    message = 'Invalid authentication token';
  } else if (err.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Your session has expired. Please sign in again';
  } else if (err.name === 'MulterError') {
    statusCode = err.code === 'LIMIT_FILE_SIZE' ? 413 : 400;
    message = err.code === 'LIMIT_FILE_SIZE'
      ? 'File is too large. Maximum size is 6 MB'
      : `Invalid upload: ${err.message}`;
  }

  if (statusCode >= 500) console.error('[aurelia]', err);
  return fail(res, statusCode, message);
};

export const notFound = (req, _res, next) =>
  next(new ApiError(404, `Route ${req.method} ${req.originalUrl} was not found`));
