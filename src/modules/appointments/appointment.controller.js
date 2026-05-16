const crypto = require('crypto');
const httpStatus = require('http-status');
const Appointment = require('./appointment.model');
const Doctor = require('../doctors/doctor.model');
const Patient = require('../patients/patient.model');
const Conversation = require('../chat/conversation.model');
const notificationService = require('../notifications/notification.service');
const ApiError = require('../../utils/ApiError');
const catchAsync = require('../../utils/catchAsync');
const pick = require('../../utils/pick');
const { paginate } = require('../../utils/queryFeatures');
const ROLES = require('../../constants/roles');

const getScopedFilter = async (user) => {
  if (user.role === ROLES.ADMIN) return {};
  if (user.role === ROLES.DOCTOR) {
    const doctor = await Doctor.findOne({ user: user.id });
    return { doctor: doctor?._id };
  }
  const patient = await Patient.findOne({ user: user.id });
  return { patient: patient?._id };
};

const createAppointment = catchAsync(async (req, res) => {
  const patient = await Patient.findOne({ user: req.user.id });
  if (!patient) throw new ApiError(httpStatus.NOT_FOUND, 'Patient profile not found');

  const doctor = await Doctor.findById(req.body.doctor);
  if (!doctor || !doctor.isVerified) throw new ApiError(httpStatus.BAD_REQUEST, 'Doctor is unavailable');

  const appointment = await Appointment.create({
    patient: patient._id,
    doctor: doctor._id,
    startsAt: req.body.startsAt,
    endsAt: req.body.endsAt,
    reason: req.body.reason,
    meetingRoomId: crypto.randomUUID(),
  });

  await Conversation.create({ appointment: appointment._id, participants: [req.user._id, doctor.user] });
  await notificationService.createAndSend(doctor.user, 'New appointment request', req.body.reason, 'appointment', {
    appointmentId: appointment.id,
  });

  res.status(httpStatus.CREATED).json({ success: true, data: { appointment } });
});

const listAppointments = catchAsync(async (req, res) => {
  const filters = { ...(await getScopedFilter(req.user)), ...pick(req.query, ['status']) };
  if (req.query.from || req.query.to) {
    filters.startsAt = {};
    if (req.query.from) filters.startsAt.$gte = new Date(req.query.from);
    if (req.query.to) filters.startsAt.$lte = new Date(req.query.to);
  }

  const result = await paginate(
    Appointment.find(filters).populate('doctor patient').sort(req.query.sort || '-startsAt'),
    Appointment.countDocuments(filters),
    req.query,
  );
  res.json({ success: true, data: result });
});

const getAppointment = catchAsync(async (req, res) => {
  const filters = { _id: req.params.appointmentId, ...(await getScopedFilter(req.user)) };
  const appointment = await Appointment.findOne(filters).populate('doctor patient');
  if (!appointment) throw new ApiError(httpStatus.NOT_FOUND, 'Appointment not found');
  res.json({ success: true, data: { appointment } });
});

const updateStatus = catchAsync(async (req, res) => {
  const filters = { _id: req.params.appointmentId, ...(await getScopedFilter(req.user)) };
  const appointment = await Appointment.findOneAndUpdate(filters, { status: req.body.status }, { new: true });
  if (!appointment) throw new ApiError(httpStatus.NOT_FOUND, 'Appointment not found');
  res.json({ success: true, data: { appointment } });
});

const addPrescription = catchAsync(async (req, res) => {
  const doctor = await Doctor.findOne({ user: req.user.id });
  const appointment = await Appointment.findOneAndUpdate(
    { _id: req.params.appointmentId, doctor: doctor?._id },
    { prescription: req.body.prescription, status: 'completed' },
    { new: true, runValidators: true },
  );
  if (!appointment) throw new ApiError(httpStatus.NOT_FOUND, 'Appointment not found');
  res.json({ success: true, data: { appointment } });
});

module.exports = { createAppointment, listAppointments, getAppointment, updateStatus, addPrescription };
