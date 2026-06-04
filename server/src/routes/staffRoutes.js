const express = require('express');
const router = express.Router();
const staffController = require('../controllers/staffController');
const upload = require('../middlewares/upload');
const { verifyToken, authorizeRoles } = require('../middlewares/authMiddleware');

router.get('/', staffController.getAll);
router.get('/stats', verifyToken, authorizeRoles('admin'), staffController.getStats);
router.get('/:id', staffController.getById);
router.post('/', verifyToken, authorizeRoles('admin'), upload.single('image'), staffController.create);
router.put('/:id', verifyToken, authorizeRoles('admin'), upload.single('image'), staffController.update);
router.delete('/:id', verifyToken, authorizeRoles('admin'), staffController.delete);

module.exports = router;
