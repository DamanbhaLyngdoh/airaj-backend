const express = require('express');
const router = express.Router();
const { getLiveJobs } = require('../controllers/liveJobController');

router.get('/', getLiveJobs);

module.exports = router;
