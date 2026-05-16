const express = require('express');
const authRoutes = require('../modules/auth/auth.routes');
const userRoutes = require('../modules/users/user.routes');
const doctorRoutes = require('../modules/doctors/doctor.routes');
const patientRoutes = require('../modules/patients/patient.routes');
const appointmentRoutes = require('../modules/appointments/appointment.routes');
const chatRoutes = require('../modules/chat/chat.routes');
const notificationRoutes = require('../modules/notifications/notification.routes');
const adminRoutes = require('../modules/admin/admin.routes');

const router = express.Router();

router.get('/health', (req, res) => {
  res.json({ success: true, status: 'ok', timestamp: new Date().toISOString() });
});

router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/doctors', doctorRoutes);
router.use('/patients', patientRoutes);
router.use('/appointments', appointmentRoutes);
router.use('/chat', chatRoutes);
router.use('/notifications', notificationRoutes);
router.use('/admin', adminRoutes);

module.exports = router;
