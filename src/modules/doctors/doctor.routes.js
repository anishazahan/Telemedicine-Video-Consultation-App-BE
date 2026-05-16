const express = require('express');
const ROLES = require('../../constants/roles');
const { authenticate, authorize } = require('../../middlewares/auth');
const validate = require('../../middlewares/validate');
const doctorController = require('./doctor.controller');
const doctorValidation = require('./doctor.validation');

const router = express.Router();

router.get('/', validate(doctorValidation.listDoctors), doctorController.listDoctors);
router.get('/:doctorId', validate(doctorValidation.doctorId), doctorController.getDoctor);
router.patch('/me/profile', authenticate, authorize(ROLES.DOCTOR), validate(doctorValidation.updateProfile), doctorController.updateMyDoctorProfile);
router.patch('/:doctorId/verify', authenticate, authorize(ROLES.ADMIN), validate(doctorValidation.verifyDoctor), doctorController.verifyDoctor);

module.exports = router;
