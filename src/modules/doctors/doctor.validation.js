const Joi = require('joi');

const root = Joi;
const objectId = Joi.string().hex().length(24);

const listDoctors = {
  root,
  query: Joi.object({
    specialization: Joi.string(),
    isVerified: Joi.boolean(),
    search: Joi.string(),
    minFee: Joi.number().min(0),
    maxFee: Joi.number().min(0),
    page: Joi.number().integer().min(1),
    limit: Joi.number().integer().min(1).max(100),
    sort: Joi.string(),
  }),
};

const doctorId = { root, params: Joi.object({ doctorId: objectId.required() }) };

const updateProfile = {
  root,
  body: Joi.object({
    specialization: Joi.string(),
    experienceYears: Joi.number().min(0),
    consultationFee: Joi.number().min(0),
    bio: Joi.string().allow(''),
    availability: Joi.array().items(
      Joi.object({
        dayOfWeek: Joi.number().min(0).max(6).required(),
        startTime: Joi.string().required(),
        endTime: Joi.string().required(),
      }),
    ),
  }),
};

const verifyDoctor = {
  root,
  params: Joi.object({ doctorId: objectId.required() }),
  body: Joi.object({ isVerified: Joi.boolean().required() }),
};

module.exports = { listDoctors, doctorId, updateProfile, verifyDoctor };
