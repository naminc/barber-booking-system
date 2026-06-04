const apiResponse = require("../utils/apiResponse");

const ensureSelfOrAdmin = (paramName = "userId") => {
  return (req, res, next) => {
    if (req.user?.role === "admin") {
      return next();
    }

    if (Number(req.params[paramName]) === Number(req.user?.id)) {
      return next();
    }

    return apiResponse.forbidden(res, "Bạn không có quyền truy cập dữ liệu này");
  };
};

module.exports = {
  ensureSelfOrAdmin,
};
