const apiResponse = require("../utils/apiResponse");

module.exports = (schema, source = "body") => {
  return (req, res, next) => {
    const { error } = schema.validate(req[source], {
      abortEarly: true,
      allowUnknown: false,
      stripUnknown: true,
    });
    if (error) {
      const detail = error.details[0];
      return apiResponse.validationError(res, detail.message, detail.path[0]);
    }
    next();
  };
};
