const express = require('express');
const ROLES = require('../../constants/roles');
const { authenticate, authorize } = require('../../middlewares/auth');
const User = require('../users/user.model');
const Doctor = require('../doctors/doctor.model');
const Patient = require('../patients/patient.model');
const Appointment = require('../appointments/appointment.model');
const catchAsync = require('../../utils/catchAsync');

const router = express.Router();

router.use(authenticate, authorize(ROLES.ADMIN));

router.get('/dashboard', catchAsync(async (req, res) => {
  const [users, doctors, patients, appointments] = await Promise.all([
    User.countDocuments(),
    Doctor.countDocuments(),
    Patient.countDocuments(),
    Appointment.countDocuments(),
  ]);
  res.json({ success: true, data: { users, doctors, patients, appointments } });
}));

module.exports = router;
