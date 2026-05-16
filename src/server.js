const http = require('http');
const app = require('./app');
const env = require('./config/env');
const connectDatabase = require('./config/database');
const createSocketServer = require('./sockets');
const logger = require('./utils/logger');

let server;

const start = async () => {
  await connectDatabase();
  server = http.createServer(app);
  createSocketServer(server);

  server.listen(env.port, () => {
    logger.info(`Telemedicine API running on port ${env.port}`);
  });
};

const shutdown = (signal) => {
  logger.info(`${signal} received. Shutting down gracefully`);
  if (server) {
    server.close(() => process.exit(0));
  } else {
    process.exit(0);
  }
};

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
process.on('unhandledRejection', (error) => {
  logger.error('Unhandled rejection', { error });
  shutdown('unhandledRejection');
});

start().catch((error) => {
  logger.error('Failed to start server', { error });
  process.exit(1);
});
