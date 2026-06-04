const express = require('express');
const router = express.Router();
const contactController = require('../controllers/contactController');
const { verifyToken, authorizeRoles } = require('../middlewares/authMiddleware');

router.get('/', verifyToken, authorizeRoles('admin'), contactController.getAll);
router.post('/', contactController.create);
router.get('/:id', verifyToken, authorizeRoles('admin'), contactController.getById);
router.patch('/:id/status', verifyToken, authorizeRoles('admin'), contactController.updateStatus);
router.delete('/:id', verifyToken, authorizeRoles('admin'), contactController.delete);

module.exports = router;

