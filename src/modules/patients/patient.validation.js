const Joi = require('joi');

const root = Joi;

const listPatients = {
  root,
  query: Joi.object({
    bloodGroup: Joi.string(),
    page: Joi.number().integer().min(1),
    limit: Joi.number().integer().min(1).max(100),
    sort: Joi.string(),
  }),
};

const updateProfile = {
  root,
  body: Joi.object({
    dateOfBirth: Joi.date(),
    gender: Joi.string().valid('male', 'female', 'other'),
    bloodGroup: Joi.string(),
    allergies: Joi.array().items(Joi.string()),
    chronicConditions: Joi.array().items(Joi.string()),
    emergencyContact: Joi.object({
      name: Joi.string(),
      phone: Joi.string(),
      relation: Joi.string(),
    }),
  }),
};

module.exports = { listPatients, updateProfile };
