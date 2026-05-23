const express = require('express');
const router = express.Router();
const { getMyMatches, bulkMatch, getJobRanking } = require('../controllers/matchController');
const { verifyToken, requireRole } = require('../middleware/auth');

router.get('/my', verifyToken, getMyMatches);
router.post('/bulk', verifyToken, requireRole('candidate'), bulkMatch);
router.get('/job/:jobId', verifyToken, requireRole('recruiter', 'admin'), getJobRanking);

module.exports = router;
