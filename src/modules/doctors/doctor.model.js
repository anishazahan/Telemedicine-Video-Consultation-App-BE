const mongoose = require('mongoose');

const doctorSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    specialization: { type: String, required: true, trim: true },
    licenseNumber: { type: String, required: true, unique: true, trim: true },
    experienceYears: { type: Number, default: 0 },
    consultationFee: { type: Number, required: true },
    bio: { type: String, trim: true },
    documents: [{ url: String, publicId: String, type: String }],
    availability: [
      {
        dayOfWeek: { type: Number, min: 0, max: 6 },
        startTime: String,
        endTime: String,
      },
    ],
    ratingAverage: { type: Number, default: 0 },
    ratingCount: { type: Number, default: 0 },
    isVerified: { type: Boolean, default: false },
  },
  { timestamps: true },
);

doctorSchema.index({ specialization: 1, consultationFee: 1, isVerified: 1 });
doctorSchema.index({ specialization: 'text', bio: 'text' });

module.exports = mongoose.model('Doctor', doctorSchema);
