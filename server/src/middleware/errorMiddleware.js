const AppError = require('../utils/AppError');

const notFoundHandler = (req, res, next) => {
  next(new AppError(`Route not found: ${req.method} ${req.originalUrl}`, 404));
};

const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal server error';
  let details = err.details || null;

  // Handle PostgreSQL specific errors cleanly without leaking internals
  if (err.code === '23505') {
    statusCode = 409;
    message = 'A record with this unique value already exists.';
  } else if (err.code === '23503') {
    statusCode = 400;
    message = 'Invalid reference to a related resource.';
  } else if (err.code === '23514') {
    statusCode = 400;
    message = 'Input violates database integrity constraints.';
  } else if (err.code === '22P02') {
    statusCode = 400;
    message = 'Invalid identifier or parameter format.';
  }

  if (process.env.NODE_ENV !== 'production' && statusCode >= 500) {
    console.error('Server Error:', err);
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(details ? { details } : {}),
  });
};

module.exports = {
  notFoundHandler,
  errorHandler,
};
