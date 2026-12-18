import { AppError } from '../utils/AppError.js';

export function notFoundHandler(_req, _res, next) {
  next(new AppError(404, 'Route not found.'));
}

export function errorHandler(error, _req, res, _next) {
  const candidateStatus = error.statusCode || error.status;
  const status = Number.isInteger(candidateStatus) && candidateStatus >= 400 && candidateStatus < 600
    ? candidateStatus
    : error.name === 'ValidationError' || error.name === 'CastError' ? 400 : 500;
  if (status >= 500) console.error(error);
  res.status(status).json({
    error: status >= 500 && !error.isOperational ? 'Internal server error.' : error.message,
  });
}
