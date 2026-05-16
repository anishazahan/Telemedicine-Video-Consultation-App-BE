const Joi = require('joi');
const ROLES = require('../../constants/roles');

const root = Joi;

const register = {
  root,
  body: Joi.object({
    name: Joi.string().min(2).max(100).required(),
    email: Joi.string().email().required(),
    phone: Joi.string().max(30),
    password: Joi.string().min(8).required(),
    role: Joi.string().valid(ROLES.DOCTOR, ROLES.PATIENT).default(ROLES.PATIENT),
    specialization: Joi.when('role', { is: ROLES.DOCTOR, then: Joi.string().required(), otherwise: Joi.forbidden() }),
    licenseNumber: Joi.when('role', { is: ROLES.DOCTOR, then: Joi.string().required(), otherwise: Joi.forbidden() }),
    consultationFee: Joi.when('role', { is: ROLES.DOCTOR, then: Joi.number().min(0).required(), otherwise: Joi.forbidden() }),
    experienceYears: Joi.number().min(0),
  }),
};

const login = {
  root,
  body: Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().required(),
  }),
};

const refresh = {
  root,
  body: Joi.object({
    refreshToken: Joi.string().required(),
  }),
};

module.exports = { register, login, refresh };
