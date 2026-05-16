const Joi = require('joi');

const root = Joi;
const objectId = Joi.string().hex().length(24);

const createAppointment = {
  root,
  body: Joi.object({
    doctor: objectId.required(),
    startsAt: Joi.date().greater('now').required(),
    endsAt: Joi.date().greater(Joi.ref('startsAt')).required(),
    reason: Joi.string().min(5).max(500).required(),
  }),
};

const listAppointments = {
  root,
  query: Joi.object({
    status: Joi.string().valid('pending', 'confirmed', 'cancelled', 'completed', 'no_show'),
    from: Joi.date(),
    to: Joi.date(),
    page: Joi.number().integer().min(1),
    limit: Joi.number().integer().min(1).max(100),
    sort: Joi.string(),
  }),
};

const appointmentId = { root, params: Joi.object({ appointmentId: objectId.required() }) };

const updateStatus = {
  root,
  params: Joi.object({ appointmentId: objectId.required() }),
  body: Joi.object({
    status: Joi.string().valid('pending', 'confirmed', 'cancelled', 'completed', 'no_show').required(),
  }),
};

const addPrescription = {
  root,
  params: Joi.object({ appointmentId: objectId.required() }),
  body: Joi.object({
    prescription: Joi.object({
      diagnosis: Joi.string().required(),
      medications: Joi.array().items(
        Joi.object({
          name: Joi.string().required(),
          dose: Joi.string().required(),
          duration: Joi.string().required(),
          instructions: Joi.string().allow(''),
        }),
      ),
      attachments: Joi.array().items(Joi.object({ url: Joi.string().uri(), publicId: Joi.string() })),
    }).required(),
  }),
};

module.exports = { createAppointment, listAppointments, appointmentId, updateStatus, addPrescription };
