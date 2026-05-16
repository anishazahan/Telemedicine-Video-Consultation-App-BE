const express = require('express');
const ROLES = require('../../constants/roles');
const { authenticate, authorize } = require('../../middlewares/auth');
const validate = require('../../middlewares/validate');
const appointmentController = require('./appointment.controller');
const appointmentValidation = require('./appointment.validation');

const router = express.Router();

router.use(authenticate);
router.post('/', authorize(ROLES.PATIENT), validate(appointmentValidation.createAppointment), appointmentController.createAppointment);
router.get('/', validate(appointmentValidation.listAppointments), appointmentController.listAppointments);
router.get('/:appointmentId', validate(appointmentValidation.appointmentId), appointmentController.getAppointment);
router.patch('/:appointmentId/status', validate(appointmentValidation.updateStatus), appointmentController.updateStatus);
router.patch('/:appointmentId/prescription', authorize(ROLES.DOCTOR), validate(appointmentValidation.addPrescription), appointmentController.addPrescription);

module.exports = router;
