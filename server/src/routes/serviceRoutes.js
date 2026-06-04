const express = require('express');
const router = express.Router();
const serviceController = require('../controllers/serviceController');
const { verifyToken, authorizeRoles } = require('../middlewares/authMiddleware');

router.get('/', serviceController.getAll);
router.get('/:id', serviceController.getById);
router.post('/create', verifyToken, authorizeRoles('admin'), serviceController.create);
router.put('/:id', verifyToken, authorizeRoles('admin'), serviceController.update);
router.delete('/:id', verifyToken, authorizeRoles('admin'), serviceController.delete);

module.exports = router;
