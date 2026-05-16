const httpStatus = require('http-status');
const Doctor = require('./doctor.model');
const ApiError = require('../../utils/ApiError');
const catchAsync = require('../../utils/catchAsync');
const pick = require('../../utils/pick');
const { paginate } = require('../../utils/queryFeatures');

const listDoctors = catchAsync(async (req, res) => {
  const filters = pick(req.query, ['specialization', 'isVerified']);
  if (req.query.minFee || req.query.maxFee) {
    filters.consultationFee = {};
    if (req.query.minFee) filters.consultationFee.$gte = Number(req.query.minFee);
    if (req.query.maxFee) filters.consultationFee.$lte = Number(req.query.maxFee);
  }
  if (req.query.search) filters.$text = { $search: req.query.search };

  const result = await paginate(
    Doctor.find(filters).populate('user', 'name email phone avatar').sort(req.query.sort || '-ratingAverage'),
    Doctor.countDocuments(filters),
    req.query,
  );
  res.json({ success: true, data: result });
});

const getDoctor = catchAsync(async (req, res) => {
  const doctor = await Doctor.findById(req.params.doctorId).populate('user', 'name email phone avatar');
  if (!doctor) throw new ApiError(httpStatus.NOT_FOUND, 'Doctor not found');
  res.json({ success: true, data: { doctor } });
});

const updateMyDoctorProfile = catchAsync(async (req, res) => {
  const updates = pick(req.body, ['specialization', 'experienceYears', 'consultationFee', 'bio', 'availability']);
  const doctor = await Doctor.findOneAndUpdate({ user: req.user.id }, updates, { new: true, runValidators: true });
  if (!doctor) throw new ApiError(httpStatus.NOT_FOUND, 'Doctor profile not found');
  res.json({ success: true, data: { doctor } });
});

const verifyDoctor = catchAsync(async (req, res) => {
  const doctor = await Doctor.findByIdAndUpdate(
    req.params.doctorId,
    { isVerified: req.body.isVerified },
    { new: true, runValidators: true },
  );
  if (!doctor) throw new ApiError(httpStatus.NOT_FOUND, 'Doctor not found');
  res.json({ success: true, data: { doctor } });
});

module.exports = { listDoctors, getDoctor, updateMyDoctorProfile, verifyDoctor };
