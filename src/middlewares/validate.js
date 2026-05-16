const httpStatus = require('http-status');
const ApiError = require('../utils/ApiError');

const validate = (schema) => (req, res, next) => {
  const validSchema = ['params', 'query', 'body'].reduce((result, key) => {
    if (schema[key]) result[key] = schema[key];
    return result;
  }, {});

  const object = ['params', 'query', 'body'].reduce((result, key) => {
    if (schema[key]) result[key] = req[key];
    return result;
  }, {});

  const { value, error } = schema.root.object(validSchema).prefs({ errors: { label: 'key' }, abortEarly: false }).validate(object);
  if (error) {
    const message = error.details.map((detail) => detail.message).join(', ');
    return next(new ApiError(httpStatus.BAD_REQUEST, message));
  }

  Object.assign(req, value);
  return next();
};

module.exports = validate;
