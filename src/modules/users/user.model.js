const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const ROLES = require('../../constants/roles');

const refreshTokenSchema = new mongoose.Schema(
  {
    token: { type: String, required: true },
    expiresAt: { type: Date, required: true },
    createdByIp: String,
  },
  { _id: false },
);

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    phone: { type: String, trim: true },
    password: { type: String, required: true, minlength: 8, select: false },
    role: { type: String, enum: Object.values(ROLES), required: true },
    avatar: {
      url: String,
      publicId: String,
    },
    isActive: { type: Boolean, default: true },
    fcmTokens: [{ type: String }],
    refreshTokens: { type: [refreshTokenSchema], select: false, default: [] },
  },
  { timestamps: true },
);

userSchema.pre('save', async function hashPassword(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  return next();
});

userSchema.methods.comparePassword = function comparePassword(candidate) {
  return bcrypt.compare(candidate, this.password);
};

userSchema.index({ role: 1, isActive: 1 });
userSchema.index({ name: 'text', email: 'text', phone: 'text' });

module.exports = mongoose.model('User', userSchema);
