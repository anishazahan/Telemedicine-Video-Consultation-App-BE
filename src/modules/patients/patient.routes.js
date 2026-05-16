const express = require('express');
const ROLES = require('../../constants/roles');
const { authenticate, authorize } = require('../../middlewares/auth');
const validate = require('../../middlewares/validate');
const patientController = require('./patient.controller');
const patientValidation = require('./patient.validation');

const router = express.Router();

router.use(authenticate);
router.get('/', authorize(ROLES.ADMIN, ROLES.DOCTOR), validate(patientValidation.listPatients), patientController.listPatients);
router.get('/me', authorize(ROLES.PATIENT), patientController.getMyProfile);
router.patch('/me', authorize(ROLES.PATIENT), validate(patientValidation.updateProfile), patientController.updateMyProfile);

module.exports = router;
