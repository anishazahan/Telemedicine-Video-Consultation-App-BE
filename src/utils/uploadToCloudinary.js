const cloudinary = require('../config/cloudinary');
const env = require('../config/env');

const uploadToCloudinary = (file, folder = 'telemedicine') =>
  new Promise((resolve, reject) => {
    if (!file) return resolve(undefined);
    if (!env.cloudinary.cloudName) {
      return resolve({
        url: undefined,
        publicId: undefined,
        originalName: file.originalname,
        mimeType: file.mimetype,
      });
    }

    const stream = cloudinary.uploader.upload_stream(
      { folder, resource_type: 'auto' },
      (error, result) => {
        if (error) return reject(error);
        return resolve({
          url: result.secure_url,
          publicId: result.public_id,
          originalName: file.originalname,
          mimeType: file.mimetype,
        });
      },
    );

    stream.end(file.buffer);
  });

module.exports = uploadToCloudinary;
