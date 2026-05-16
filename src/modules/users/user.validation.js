const Joi = require('joi');
const ROLES = require('../../constants/roles');

const root = Joi;
const objectId = Joi.string().hex().length(24);

const listUsers = {
  root,
  query: Joi.object({
    role: Joi.string().valid(...Object.values(ROLES)),
    isActive: Joi.boolean(),
    search: Joi.string(),
    page: Joi.number().integer().min(1),
    limit: Joi.number().integer().min(1).max(100),
    sort: Joi.string(),
  }),
};

const userId = {
  root,
  params: Joi.object({ userId: objectId.required() }),
};

const updateProfile = {
  root,
  body: Joi.object({
    name: Joi.string().min(2).max(100),
    phone: Joi.string().max(30),
  }),
};

const setActiveStatus = {
  root,
  params: Joi.object({ userId: objectId.required() }),
  body: Joi.object({ isActive: Joi.boolean().required() }),
};

module.exports = { listUsers, userId, updateProfile, setActiveStatus };
