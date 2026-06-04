const isDevelopment = process.env.NODE_ENV === "development";

const cleanPayload = (payload) => {
  return Object.fromEntries(
    Object.entries(payload).filter(([, value]) => value !== undefined)
  );
};

const success = (
  res,
  data,
  message = "Success",
  statusCode = 200,
  meta = {}
) => {
  return res.status(statusCode).json(
    cleanPayload({
      success: true,
      message,
      data: data === undefined ? null : data,
      ...meta,
    })
  );
};

const created = (res, data, message = "Created successfully") => {
  return success(res, data, message, 201);
};

const updated = (res, data, message = "Updated successfully") => {
  return success(res, data, message);
};

const deleted = (res, message = "Deleted successfully") => {
  return success(res, null, message);
};

const paginated = (res, data, pagination, message = "Success") => {
  return success(res, data, message, 200, { pagination });
};

const error = (
  res,
  message = "Internal server error",
  statusCode = 500,
  extra = {}
) => {
  const payload = {
    success: false,
    error: message,
    message,
    ...extra,
  };

  if (!isDevelopment) {
    delete payload.details;
  }

  return res.status(statusCode).json(cleanPayload(payload));
};

const validationError = (res, message, field) => {
  return error(res, message, 400, { field });
};

const notFound = (res, message = "Resource not found") => {
  return error(res, message, 404);
};

const unauthorized = (res, message = "Unauthorized") => {
  return error(res, message, 401);
};

const forbidden = (res, message = "Forbidden") => {
  return error(res, message, 403);
};

const conflict = (res, message = "Conflict") => {
  return error(res, message, 409);
};

module.exports = {
  success,
  created,
  updated,
  deleted,
  paginated,
  error,
  validationError,
  notFound,
  unauthorized,
  forbidden,
  conflict,
};
