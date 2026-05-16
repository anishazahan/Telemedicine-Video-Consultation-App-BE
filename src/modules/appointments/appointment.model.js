const mongoose = require('mongoose');

const appointmentSchema = new mongoose.Schema(
  {
    patient: { type: mongoose.Schema.Types.ObjectId, ref: 'Patient', required: true },
    doctor: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor', required: true },
    startsAt: { type: Date, required: true },
    endsAt: { type: Date, required: true },
    reason: { type: String, required: true, trim: true },
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'cancelled', 'completed', 'no_show'],
      default: 'pending',
    },
    meetingRoomId: { type: String, required: true },
    notes: String,
    prescription: {
      diagnosis: String,
      medications: [{ name: String, dose: String, duration: String, instructions: String }],
      attachments: [{ url: String, publicId: String }],
    },
  },
  { timestamps: true },
);

appointmentSchema.index({ doctor: 1, startsAt: 1 });
appointmentSchema.index({ patient: 1, startsAt: 1 });
appointmentSchema.index({ status: 1 });

module.exports = mongoose.model('Appointment', appointmentSchema);
