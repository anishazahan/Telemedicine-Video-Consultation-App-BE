const Joi = require('joi');

const root = Joi;
const objectId = Joi.string().hex().length(24);

const list = {
  root,
  query: Joi.object({
    page: Joi.number().integer().min(1),
    limit: Joi.number().integer().min(1).max(100),
  }),
};

const messages = {
  root,
  params: Joi.object({ conversationId: objectId.required() }),
  query: Joi.object({
    page: Joi.number().integer().min(1),
    limit: Joi.number().integer().min(1).max(100),
  }),
};

module.exports = { list, messages };
