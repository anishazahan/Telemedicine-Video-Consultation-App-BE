const httpStatus = require('http-status');
const Patient = require('./patient.model');
const ApiError = require('../../utils/ApiError');
const catchAsync = require('../../utils/catchAsync');
const pick = require('../../utils/pick');
const { paginate } = require('../../utils/queryFeatures');

const listPatients = catchAsync(async (req, res) => {
  const filters = pick(req.query, ['bloodGroup']);
  const result = await paginate(
    Patient.find(filters).populate('user', 'name email phone avatar').sort(req.query.sort || '-createdAt'),
    Patient.countDocuments(filters),
    req.query,
  );
  res.json({ success: true, data: result });
});

const getMyProfile = catchAsync(async (req, res) => {
  const patient = await Patient.findOne({ user: req.user.id }).populate('user', 'name email phone avatar');
  if (!patient) throw new ApiError(httpStatus.NOT_FOUND, 'Patient profile not found');
  res.json({ success: true, data: { patient } });
});

const updateMyProfile = catchAsync(async (req, res) => {
  const updates = pick(req.body, ['dateOfBirth', 'gender', 'bloodGroup', 'allergies', 'chronicConditions', 'emergencyContact']);
  const patient = await Patient.findOneAndUpdate({ user: req.user.id }, updates, { new: true, runValidators: true });
  if (!patient) throw new ApiError(httpStatus.NOT_FOUND, 'Patient profile not found');
  res.json({ success: true, data: { patient } });
});

module.exports = { listPatients, getMyProfile, updateMyProfile };
