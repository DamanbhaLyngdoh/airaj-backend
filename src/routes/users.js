const express = require('express');
const router = express.Router();
const { getUsers, getStats, deleteUser } = require('../controllers/usersController');
const { verifyToken, requireRole } = require('../middleware/auth');

router.get('/', verifyToken, requireRole('admin'), getUsers);
router.get('/stats', verifyToken, requireRole('admin'), getStats);
router.delete('/:id', verifyToken, requireRole('admin'), deleteUser);

module.exports = router;
