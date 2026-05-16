const Appointment = require('../modules/appointments/appointment.model');
const Doctor = require('../modules/doctors/doctor.model');
const Patient = require('../modules/patients/patient.model');
const ROLES = require('../constants/roles');

const canJoinRoom = async (user, roomId) => {
  const appointment = await Appointment.findOne({ meetingRoomId: roomId }).populate('doctor patient');
  if (!appointment) return false;
  if (user.role === ROLES.ADMIN) return true;
  if (user.role === ROLES.DOCTOR) {
    const doctor = await Doctor.findOne({ user: user._id });
    return appointment.doctor._id.equals(doctor?._id);
  }
  const patient = await Patient.findOne({ user: user._id });
  return appointment.patient._id.equals(patient?._id);
};

const registerWebRtcSocket = (io, socket) => {
  socket.on('call:join', async ({ roomId }, callback) => {
    if (!(await canJoinRoom(socket.user, roomId))) {
      return callback?.({ ok: false, message: 'Not allowed to join this call' });
    }
    socket.join(`call:${roomId}`);
    socket.to(`call:${roomId}`).emit('call:user-joined', { userId: socket.user.id, name: socket.user.name });
    return callback?.({ ok: true });
  });

  socket.on('call:offer', ({ roomId, offer }) => {
    socket.to(`call:${roomId}`).emit('call:offer', { from: socket.user.id, offer });
  });

  socket.on('call:answer', ({ roomId, answer }) => {
    socket.to(`call:${roomId}`).emit('call:answer', { from: socket.user.id, answer });
  });

  socket.on('call:ice-candidate', ({ roomId, candidate }) => {
    socket.to(`call:${roomId}`).emit('call:ice-candidate', { from: socket.user.id, candidate });
  });

  socket.on('call:leave', ({ roomId }) => {
    socket.leave(`call:${roomId}`);
    socket.to(`call:${roomId}`).emit('call:user-left', { userId: socket.user.id });
  });
};

module.exports = registerWebRtcSocket;
