const { Server } = require('socket.io');
const env = require('../config/env');
const logger = require('../utils/logger');
const socketAuth = require('./auth.socket');
const registerChatSocket = require('./chat.socket');
const registerWebRtcSocket = require('./webrtc.socket');

const createSocketServer = (httpServer) => {
  const io = new Server(httpServer, {
    cors: {
      origin: env.corsOrigins,
      credentials: true,
    },
  });

  io.use(socketAuth);

  io.on('connection', (socket) => {
    logger.info('Socket connected', { socketId: socket.id, userId: socket.user.id });
    registerChatSocket(io, socket);
    registerWebRtcSocket(io, socket);

    socket.on('disconnect', () => {
      logger.info('Socket disconnected', { socketId: socket.id, userId: socket.user.id });
    });
  });

  return io;
};

module.exports = createSocketServer;
