const express = require('express');
const { authenticate } = require('../../middlewares/auth');
const validate = require('../../middlewares/validate');
const chatController = require('./chat.controller');
const chatValidation = require('./chat.validation');

const router = express.Router();

router.use(authenticate);
router.get('/conversations', validate(chatValidation.list), chatController.listConversations);
router.get('/conversations/:conversationId/messages', validate(chatValidation.messages), chatController.getMessages);

module.exports = router;
