const Joi = require('joi');

const root = Joi;

const list = {
  root,
  query: Joi.object({
    isRead: Joi.boolean(),
    page: Joi.number().integer().min(1),
    limit: Joi.number().integer().min(1).max(100),
  }),
};

const markRead = {
  root,
  body: Joi.object({
    notificationIds: Joi.array().items(Joi.string().hex().length(24)).min(1).required(),
  }),
};

const fcmToken = {
  root,
  body: Joi.object({ token: Joi.string().required() }),
};

module.exports = { list, markRead, fcmToken };
