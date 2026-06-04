const apiResponse = require("../utils/apiResponse");

const errorHandler = (err, req, res, next) => {
  if (res.headersSent) {
    return next(err);
  }

  const statusCode = err.statusCode || err.status || 500;
  const message = err.message || "Internal server error";
  const extra = {
    ...(err.extra || {}),
  };

  if (process.env.NODE_ENV === "development") {
    extra.details = err.stack;
  }

  return apiResponse.error(res, message, statusCode, extra);
};

module.exports = errorHandler;
