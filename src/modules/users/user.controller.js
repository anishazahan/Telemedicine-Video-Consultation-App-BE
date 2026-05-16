const httpStatus = require('http-status');
const User = require('./user.model');
const ApiError = require('../../utils/ApiError');
const catchAsync = require('../../utils/catchAsync');
const pick = require('../../utils/pick');
const { paginate } = require('../../utils/queryFeatures');
const uploadToCloudinary = require('../../utils/uploadToCloudinary');

const listUsers = catchAsync(async (req, res) => {
  const filters = pick(req.query, ['role', 'isActive']);
  if (req.query.search) filters.$text = { $search: req.query.search };
  const sort = req.query.sort || '-createdAt';

  const result = await paginate(
    User.find(filters).sort(sort),
    User.countDocuments(filters),
    req.query,
  );
  res.json({ success: true, data: result });
});

const getUser = catchAsync(async (req, res) => {
  const user = await User.findById(req.params.userId);
  if (!user) throw new ApiError(httpStatus.NOT_FOUND, 'User not found');
  res.json({ success: true, data: { user } });
});

const updateProfile = catchAsync(async (req, res) => {
  const updates = pick(req.body, ['name', 'phone']);
  if (req.file) {
    const uploaded = await uploadToCloudinary(req.file, 'telemedicine/avatars');
    updates.avatar = {
      url: uploaded.url,
      publicId: uploaded.publicId,
    };
  }
  const user = await User.findByIdAndUpdate(req.user.id, updates, { new: true, runValidators: true });
  res.json({ success: true, data: { user } });
});

const setActiveStatus = catchAsync(async (req, res) => {
  const user = await User.findByIdAndUpdate(
    req.params.userId,
    { isActive: req.body.isActive },
    { new: true, runValidators: true },
  );
  if (!user) throw new ApiError(httpStatus.NOT_FOUND, 'User not found');
  res.json({ success: true, data: { user } });
});

module.exports = { listUsers, getUser, updateProfile, setActiveStatus };
