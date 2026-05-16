const compression = require('compression');
const cors = require('cors');
const helmet = require('helmet');
const mongoSanitize = require('express-mongo-sanitize');
const hpp = require('hpp');
const rateLimit = require('express-rate-limit');
const env = require('../config/env');

const corsOptions = {
  origin(origin, callback) {
    if (!origin || env.corsOrigins.includes(origin)) return callback(null, true);
    return callback(new Error('Not allowed by CORS'));
  },
  credentials: true,
};

const limiter = rateLimit({
  windowMs: env.rateLimit.windowMs,
  max: env.rateLimit.max,
  standardHeaders: true,
  legacyHeaders: false,
});

const applySecurity = (app) => {
  app.use(helmet());
  app.use(cors(corsOptions));
  app.use(compression());
  app.use(mongoSanitize());
  app.use(hpp());
  app.use(limiter);
};

module.exports = { applySecurity, corsOptions };
