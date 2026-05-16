const admin = require('../../config/firebase');
const Notification = require('./notification.model');
const User = require('../users/user.model');
const logger = require('../../utils/logger');

const sendPush = async (recipientId, title, body, data = {}) => {
  const user = await User.findById(recipientId);
  if (!user?.fcmTokens?.length || !admin.apps.length) return;

  try {
    await admin.messaging().sendEachForMulticast({
      tokens: user.fcmTokens,
      notification: { title, body },
      data: Object.fromEntries(Object.entries(data).map(([key, value]) => [key, String(value)])),
    });
  } catch (error) {
    logger.error('Firebase push failed', { error });
  }
};

const createAndSend = async (recipient, title, body, type = 'general', data = {}) => {
  const notification = await Notification.create({ recipient, title, body, type, data });
  await sendPush(recipient, title, body, data);
  return notification;
};

module.exports = { createAndSend, sendPush };
