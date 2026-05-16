const express = require('express');
const authController = require('./auth.controller');
const authValidation = require('./auth.validation');
const validate = require('../../middlewares/validate');
const { authenticate } = require('../../middlewares/auth');

const router = express.Router();

router.post('/register', validate(authValidation.register), authController.register);
router.post('/login', validate(authValidation.login), authController.login);
router.post('/refresh-token', validate(authValidation.refresh), authController.refresh);
router.post('/logout', authenticate, validate(authValidation.refresh), authController.logout);
router.get('/me', authenticate, authController.me);

module.exports = router;
