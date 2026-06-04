const jwt = require("jsonwebtoken");
const apiResponse = require("../utils/apiResponse");

exports.verifyToken = (req, res, next) => {
  const authHeader = req.headers["authorization"];
  if (!authHeader) {
    return apiResponse.unauthorized(res, "Access denied. No token provided.");
  }
  const token = authHeader.split(" ")[1];
  if (!token) {
    return apiResponse.unauthorized(res, "Invalid token format.");
  }
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    return apiResponse.forbidden(res, "Invalid or expired token.");
  }
};

exports.optionalVerifyToken = (req, res, next) => {
  const authHeader = req.headers["authorization"];
  const token = authHeader?.split(" ")[1];

  if (!token) {
    return next();
  }

  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
  } catch (err) {
    req.user = null;
  }

  return next();
};

// Check roles
exports.authorizeRoles = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return apiResponse.forbidden(
        res,
        `Forbidden: only [${allowedRoles.join(
          ", "
        )}] can access this route.`
      );
    }
    next();
  };
};
