const express = require('express');
const router = express.Router();
const { createJob, getJobs, getJob, updateJob, deleteJob, applyToJob } = require('../controllers/jobController');
const { verifyToken, requireRole } = require('../middleware/auth');

router.get('/', getJobs);
router.post('/', verifyToken, requireRole('recruiter'), createJob);
router.get('/:id', getJob);
router.put('/:id', verifyToken, requireRole('recruiter', 'admin'), updateJob);
router.delete('/:id', verifyToken, requireRole('recruiter', 'admin'), deleteJob);
router.post('/:id/apply', verifyToken, requireRole('candidate'), applyToJob);

module.exports = router;
