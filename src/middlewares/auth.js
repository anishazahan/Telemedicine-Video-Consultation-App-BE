const httpStatus = require('http-status');
const jwt = require('jsonwebtoken');
const env = require('../config/env');
const User = require('../modules/users/user.model');
const ApiError = require('../utils/ApiError');

const authenticate = async (req, res, next) => {
  try {
    const header = req.headers.authorization;
    if (!header?.startsWith('Bearer ')) {
      throw new ApiError(httpStatus.UNAUTHORIZED, 'Authentication token is required');
    }

    const token = header.replace('Bearer ', '');
    const payload = jwt.verify(token, env.jwt.accessSecret);
    const user = await User.findById(payload.sub).select('+refreshTokens');
    if (!user || !user.isActive) {
      throw new ApiError(httpStatus.UNAUTHORIZED, 'Invalid authentication token');
    }

    req.user = user;
    next();
  } catch (error) {
    next(error instanceof ApiError ? error : new ApiError(httpStatus.UNAUTHORIZED, 'Invalid authentication token'));
  }
};

const authorize = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) {
    return next(new ApiError(httpStatus.FORBIDDEN, 'You do not have permission to access this resource'));
  }
  return next();
};

module.exports = { authenticate, authorize };
