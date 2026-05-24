import { ApiError } from '../utils/ApiError.js';

export function validate(schema, source = 'body') {
  return (req, _res, next) => {
    const data = source === 'query' ? req.query : req.body;
    const result = schema.safeParse(data);

    if (!result.success) {
      const errors = result.error.flatten().fieldErrors;
      return next(ApiError.badRequest('Validation failed', errors));
    }

    if (source === 'query') {
      req.validatedQuery = result.data;
    } else {
      req.validated = result.data;
    }

    next();
  };
}
