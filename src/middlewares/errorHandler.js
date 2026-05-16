const httpStatus = require('http-status');
const env = require('../config/env');
const ApiError = require('../utils/ApiError');
const logger = require('../utils/logger');

const notFound = (req, res, next) => {
  next(new ApiError(httpStatus.NOT_FOUND, `Route not found: ${req.originalUrl}`));
};

const errorConverter = (err, req, res, next) => {
  let error = err;
  if (!error.statusCode) {
    const statusCode = error.name === 'ValidationError' ? httpStatus.BAD_REQUEST : httpStatus.INTERNAL_SERVER_ERROR;
    error = new ApiError(statusCode, error.message, error.errors);
  }
  next(error);
};

const errorHandler = (err, req, res, next) => {
  const statusCode = err.statusCode || httpStatus.INTERNAL_SERVER_ERROR;
  const message = statusCode === httpStatus.INTERNAL_SERVER_ERROR && env.nodeEnv === 'production'
    ? 'Internal server error'
    : err.message;

  logger.error(message, { stack: err.stack, details: err.details });

  res.status(statusCode).json({
    success: false,
    message,
    details: env.nodeEnv === 'production' ? undefined : err.details,
    stack: env.nodeEnv === 'production' ? undefined : err.stack,
  });
};

module.exports = { notFound, errorConverter, errorHandler };
