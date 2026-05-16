const httpStatus = require('http-status');
const authService = require('./auth.service');
const catchAsync = require('../../utils/catchAsync');

const register = catchAsync(async (req, res) => {
  const result = await authService.register(req.body, req.ip);
  res.status(httpStatus.CREATED).json({ success: true, data: result });
});

const login = catchAsync(async (req, res) => {
  const result = await authService.login(req.body, req.ip);
  res.json({ success: true, data: result });
});

const refresh = catchAsync(async (req, res) => {
  const tokens = await authService.refresh(req.body.refreshToken, req.ip);
  res.json({ success: true, data: { tokens } });
});

const logout = catchAsync(async (req, res) => {
  await authService.logout(req.user.id, req.body.refreshToken);
  res.status(httpStatus.NO_CONTENT).send();
});

const me = catchAsync(async (req, res) => {
  res.json({ success: true, data: { user: req.user } });
});

module.exports = { register, login, refresh, logout, me };
