const express = require("express");
const router = express.Router();
const reviewController = require("../controllers/reviewController");
const {
  verifyToken,
  optionalVerifyToken,
  authorizeRoles,
} = require("../middlewares/authMiddleware");
const { ensureSelfOrAdmin } = require("../middlewares/ownershipMiddleware");

// Public routes
router.get("/", optionalVerifyToken, reviewController.getAll);
router.get("/service/:serviceId", optionalVerifyToken, reviewController.getByService);
router.get("/staff/:staffId", optionalVerifyToken, reviewController.getByStaff);
router.get("/user/:userId", verifyToken, ensureSelfOrAdmin("userId"), reviewController.getByUser);
router.get("/:id", optionalVerifyToken, reviewController.getById);

// Routes (user)
router.post("/", verifyToken, reviewController.create);

// Admin routes
router.put("/:id", verifyToken, authorizeRoles("admin"), reviewController.update);
router.delete("/:id", verifyToken, authorizeRoles("admin"), reviewController.delete);
router.patch("/:id/status", verifyToken, authorizeRoles("admin"), reviewController.updateStatus);

module.exports = router;
