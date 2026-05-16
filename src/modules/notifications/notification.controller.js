const Notification = require('./notification.model');
const User = require('../users/user.model');
const catchAsync = require('../../utils/catchAsync');
const { paginate } = require('../../utils/queryFeatures');

const listNotifications = catchAsync(async (req, res) => {
  const filter = { recipient: req.user._id };
  if (req.query.isRead !== undefined) filter.isRead = req.query.isRead;
  const result = await paginate(
    Notification.find(filter).sort('-createdAt'),
    Notification.countDocuments(filter),
    req.query,
  );
  res.json({ success: true, data: result });
});

const markRead = catchAsync(async (req, res) => {
  await Notification.updateMany({ recipient: req.user._id, _id: { $in: req.body.notificationIds } }, { isRead: true });
  res.json({ success: true });
});

const registerFcmToken = catchAsync(async (req, res) => {
  await User.findByIdAndUpdate(req.user.id, { $addToSet: { fcmTokens: req.body.token } });
  res.json({ success: true });
});

module.exports = { listNotifications, markRead, registerFcmToken };
