const express = require('express');
const { authenticate } = require('../../middlewares/auth');
const validate = require('../../middlewares/validate');
const notificationController = require('./notification.controller');
const notificationValidation = require('./notification.validation');

const router = express.Router();

router.use(authenticate);
router.get('/', validate(notificationValidation.list), notificationController.listNotifications);
router.patch('/read', validate(notificationValidation.markRead), notificationController.markRead);
router.post('/fcm-token', validate(notificationValidation.fcmToken), notificationController.registerFcmToken);

module.exports = router;
