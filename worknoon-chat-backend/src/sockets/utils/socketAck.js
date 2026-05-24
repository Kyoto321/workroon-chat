import { ApiError } from '../../utils/ApiError.js';

export function socketSuccess(ack, data) {
  if (typeof ack === 'function') {
    ack({ success: true, data });
  }
}

export function socketError(ack, err) {
  const message = err instanceof ApiError ? err.message : err.message ?? 'Socket error';
  const statusCode = err instanceof ApiError ? err.statusCode : 500;
  const errors = err.errors ?? undefined;

  if (typeof ack === 'function') {
    ack({ success: false, message, statusCode, errors });
  }
}
