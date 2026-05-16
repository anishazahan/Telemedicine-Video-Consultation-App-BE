const crypto = require('crypto');
const httpStatus = require('http-status');
const jwt = require('jsonwebtoken');
const env = require('../../config/env');
const User = require('../users/user.model');
const Patient = require('../patients/patient.model');
const Doctor = require('../doctors/doctor.model');
const ApiError = require('../../utils/ApiError');
const ROLES = require('../../constants/roles');

const signAccessToken = (user) =>
  jwt.sign({ sub: user.id, role: user.role }, env.jwt.accessSecret, { expiresIn: env.jwt.accessExpiresIn });

const createRefreshToken = () => crypto.randomBytes(64).toString('hex');

const refreshExpiryDate = () => {
  const days = Number.parseInt(env.jwt.refreshExpiresIn, 10) || 30;
  return new Date(Date.now() + days * 24 * 60 * 60 * 1000);
};

const generateAuthTokens = async (user, ip) => {
  const accessToken = signAccessToken(user);
  const refreshToken = createRefreshToken();

  user.refreshTokens.push({
    token: refreshToken,
    expiresAt: refreshExpiryDate(),
    createdByIp: ip,
  });
  await user.save();

  return { accessToken, refreshToken };
};

const register = async (payload, ip) => {
  const existingUser = await User.findOne({ email: payload.email });
  if (existingUser) throw new ApiError(httpStatus.CONFLICT, 'Email is already registered');

  const user = await User.create({
    name: payload.name,
    email: payload.email,
    phone: payload.phone,
    password: payload.password,
    role: payload.role || ROLES.PATIENT,
  });

  if (user.role === ROLES.PATIENT) {
    await Patient.create({ user: user._id });
  }

  if (user.role === ROLES.DOCTOR) {
    await Doctor.create({
      user: user._id,
      specialization: payload.specialization,
      licenseNumber: payload.licenseNumber,
      consultationFee: payload.consultationFee,
      experienceYears: payload.experienceYears || 0,
    });
  }

  const tokens = await generateAuthTokens(user, ip);
  return { user, tokens };
};

const login = async ({ email, password }, ip) => {
  const user = await User.findOne({ email }).select('+password +refreshTokens');
  if (!user || !(await user.comparePassword(password)) || !user.isActive) {
    throw new ApiError(httpStatus.UNAUTHORIZED, 'Incorrect email or password');
  }

  const tokens = await generateAuthTokens(user, ip);
  user.password = undefined;
  return { user, tokens };
};

const refresh = async (refreshToken, ip) => {
  const user = await User.findOne({ 'refreshTokens.token': refreshToken }).select('+refreshTokens');
  if (!user) throw new ApiError(httpStatus.UNAUTHORIZED, 'Invalid refresh token');

  const tokenRecord = user.refreshTokens.find((item) => item.token === refreshToken);
  if (!tokenRecord || tokenRecord.expiresAt < new Date()) {
    user.refreshTokens = user.refreshTokens.filter((item) => item.token !== refreshToken);
    await user.save();
    throw new ApiError(httpStatus.UNAUTHORIZED, 'Refresh token expired');
  }

  user.refreshTokens = user.refreshTokens.filter((item) => item.token !== refreshToken);
  return generateAuthTokens(user, ip);
};

const logout = async (userId, refreshToken) => {
  await User.findByIdAndUpdate(userId, { $pull: { refreshTokens: { token: refreshToken } } });
};

module.exports = { register, login, refresh, logout };
