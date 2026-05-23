const express = require('express');
const router = express.Router();
const { uploadResume, getMyResumes, getResume } = require('../controllers/resumeController');
const { verifyToken, requireRole } = require('../middleware/auth');

router.post('/upload', verifyToken, requireRole('candidate'), uploadResume);
router.get('/my', verifyToken, getMyResumes);
router.get('/:id', verifyToken, getResume);

module.exports = router;
