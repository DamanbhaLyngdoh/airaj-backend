const express = require('express');
const router = express.Router();
const { analyze } = require('../controllers/atsController');
const { verifyToken } = require('../middleware/auth');

router.post('/analyze', verifyToken, analyze);

module.exports = router;
