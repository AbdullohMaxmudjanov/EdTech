import { z } from 'zod';
import { ApiError } from './api.js';

export const validate = (schema, source = 'body') => (req, _res, next) => {
  const result = schema.safeParse(req[source] ?? {});
  if (!result.success) {
    const message = result.error.issues
      .map((issue) => `${issue.path.join('.') || 'input'}: ${issue.message}`)
      .join('; ');
    return next(new ApiError(400, message));
  }
  req.validated = { ...(req.validated || {}), [source]: result.data };
  next();
};

export const objectId = (message = 'Invalid identifier') =>
  z.string().regex(/^[0-9a-fA-F]{24}$/, { message });
