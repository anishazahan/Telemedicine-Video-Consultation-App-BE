const express = require('express');
const ROLES = require('../../constants/roles');
const { authenticate, authorize } = require('../../middlewares/auth');
const upload = require('../../middlewares/upload');
const validate = require('../../middlewares/validate');
const userController = require('./user.controller');
const userValidation = require('./user.validation');

const router = express.Router();

router.use(authenticate);
router.get('/', authorize(ROLES.ADMIN), validate(userValidation.listUsers), userController.listUsers);
router.get('/:userId', authorize(ROLES.ADMIN), validate(userValidation.userId), userController.getUser);
router.patch('/me', upload.single('avatar'), validate(userValidation.updateProfile), userController.updateProfile);
router.patch('/:userId/status', authorize(ROLES.ADMIN), validate(userValidation.setActiveStatus), userController.setActiveStatus);

module.exports = router;
