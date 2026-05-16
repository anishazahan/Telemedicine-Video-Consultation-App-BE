const connectDatabase = require('../config/database');
const User = require('../modules/users/user.model');
const ROLES = require('../constants/roles');
const logger = require('../utils/logger');

const seedAdmin = async () => {
  await connectDatabase();

  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;
  const name = process.env.ADMIN_NAME || 'System Admin';

  if (!email || !password || password.length < 8) {
    throw new Error('ADMIN_EMAIL and ADMIN_PASSWORD with at least 8 characters are required');
  }

  const existing = await User.findOne({ email });
  if (existing) {
    logger.info('Admin already exists', { email });
    return;
  }

  await User.create({ name, email, password, role: ROLES.ADMIN });
  logger.info('Admin created', { email });
};

seedAdmin()
  .then(() => process.exit(0))
  .catch((error) => {
    logger.error('Admin seed failed', { error });
    process.exit(1);
  });
