const { validationResult } = require('express-validator');
const ApiError = require('../utils/apiError');

function validate(req, res, next) {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    const error = new ApiError(400, 'Validation failed');
    error.errors = errors.array().map((item) => ({
      field: item.path,
      message: item.msg
    }));
    return next(error);
  }

  next();
}

module.exports = validate;
