const express = require("express");
const router = express.Router();
const upload = require("../middlewares/upload");
const apiResponse = require("../utils/apiResponse");
const {
  verifyToken,
  authorizeRoles,
} = require("../middlewares/authMiddleware");

router.post(
  "/image",
  verifyToken,
  authorizeRoles("admin"),
  upload.single("image"),
  (req, res) => {
    if (!req.file) {
      return apiResponse.validationError(res, "Vui lòng chọn file", "image");
    }

    const imageUrl = `/uploads/${req.file.filename}`;
    return apiResponse.success(
      res,
      { imageUrl },
      "Upload hình ảnh thành công",
      200,
      { imageUrl }
    );
  }
);

module.exports = router;
