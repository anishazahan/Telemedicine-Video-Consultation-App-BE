const jwt = require('jsonwebtoken');
const env = require('../config/env');
const User = require('../modules/users/user.model');

const socketAuth = async (socket, next) => {
  try {
    const token = socket.handshake.auth?.token || socket.handshake.headers.authorization?.replace('Bearer ', '');
    if (!token) throw new Error('Missing socket token');

    const payload = jwt.verify(token, env.jwt.accessSecret);
    const user = await User.findById(payload.sub);
    if (!user || !user.isActive) throw new Error('Invalid socket token');

    socket.user = user;
    next();
  } catch (error) {
    next(error);
  }
};

module.exports = socketAuth;
