const multer = require('multer');
const env = require('../config/env');
const ApiError = require('../utils/ApiError');

const allowedMimeTypes = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: env.maxFileSizeMb * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (!allowedMimeTypes.includes(file.mimetype)) {
      return cb(new ApiError(400, 'Only images and PDF files are allowed'));
    }
    return cb(null, true);
  },
});

module.exports = upload;
