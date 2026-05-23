const axios = require('axios');
const Resume = require('../models/Resume');
const Job = require('../models/Job');
const MatchScore = require('../models/MatchScore');

// GET /api/matches/my
const getMyMatches = async (req, res) => {
  try {
    const matches = await MatchScore.find({ candidate: req.user.id })
      .populate('job')
      .populate('resume', 'originalName predictedCategory extractedSkills uploadedAt')
      .sort({ matchScore: -1 });

    return res.status(200).json({ success: true, data: { matches, count: matches.length }, message: 'Matches fetched successfully' });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message, message: 'Failed to fetch matches' });
  }
};

// POST /api/matches/bulk
const bulkMatch = async (req, res) => {
  try {
    const startTime = Date.now();

    // Get candidate's latest resume
    const resume = await Resume.findOne({ candidate: req.user.id }).sort({ uploadedAt: -1 });
    if (!resume) {
      return res.status(400).json({ success: false, error: 'No resume', message: 'Please upload a resume first before running job matching' });
    }
    if (!resume.rawText) {
      return res.status(400).json({ success: false, error: 'Empty resume', message: 'Resume text could not be extracted. Please re-upload.' });
    }

    // Get all active jobs
    const jobs = await Job.find({ status: 'active' });
    if (!jobs.length) {
      return res.status(200).json({ success: true, data: { matches: [], count: 0 }, message: 'No active jobs found to match against' });
    }

    console.log(`[MATCH] Starting bulk match: ${jobs.length} jobs for ${req.user.email}`);

    // Call AI service for bulk analysis
    let recommendations = [];
    try {
      const aiStart = Date.now();
      const aiResponse = await axios.post(
        `${process.env.AI_SERVICE_URL || 'http://localhost:8000'}/bulk-analyze`,
        {
          resume_text: resume.rawText,
          jobs: jobs.map((j) => ({
            id: j._id.toString(),
            title: j.title,
            description: j.description,
            skills: j.skills,
          })),
        },
        { timeout: 60000 }
      );
      console.log(`[AI] Bulk match completed in ${Date.now() - aiStart}ms`);
      recommendations = aiResponse.data.recommendations || [];
    } catch (aiErr) {
      console.log('[AI] AI service unavailable for bulk match:', aiErr.message);
      // Fallback: simple keyword matching
      recommendations = jobs.map((j) => {
        const jobSkills = j.skills.map((s) => s.toLowerCase());
        const resumeSkills = resume.extractedSkills.map((s) => s.toLowerCase());
        const matched = jobSkills.filter((s) => resumeSkills.includes(s));
        const missing = jobSkills.filter((s) => !resumeSkills.includes(s));
        const score = jobSkills.length > 0 ? Math.round((matched.length / jobSkills.length) * 100) : 0;
        return { job_id: j._id.toString(), match_score: score, matched_skills: matched, missing_skills: missing, skill_gaps: [] };
      });
    }

    // Save/update match scores
    const savedMatches = [];
    for (const rec of recommendations) {
      try {
        const match = await MatchScore.findOneAndUpdate(
          { candidate: req.user.id, resume: resume._id, job: rec.job_id },
          {
            candidate: req.user.id,
            resume: resume._id,
            job: rec.job_id,
            matchScore: rec.match_score || 0,
            semanticScore: rec.semantic_score || 0,
            keywordScore: rec.keyword_score || 0,
            matchedSkills: rec.matched_skills || [],
            missingSkills: rec.missing_skills || [],
            skillGaps: rec.skill_gaps || [],
            analyzedAt: new Date(),
          },
          { upsert: true, new: true }
        );
        savedMatches.push(match);
      } catch (saveErr) {
        console.error('[MATCH] Error saving match score:', saveErr.message);
      }
    }

    const duration = Date.now() - startTime;
    console.log(`[MATCH] processed ${jobs.length} jobs in ${duration}ms`);

    const populatedMatches = await MatchScore.find({ candidate: req.user.id, resume: resume._id })
      .populate('job')
      .sort({ matchScore: -1 });

    return res.status(200).json({
      success: true,
      data: { matches: populatedMatches, count: populatedMatches.length, processingTime: duration },
      message: `Analyzed ${jobs.length} jobs successfully`,
    });
  } catch (err) {
    console.error('[MATCH] Bulk match error:', err.message);
    return res.status(500).json({ success: false, error: err.message, message: 'Bulk matching failed. Please try again.' });
  }
};

// GET /api/matches/job/:jobId
const getJobRanking = async (req, res) => {
  try {
    const job = await Job.findById(req.params.jobId);
    if (!job) return res.status(404).json({ success: false, error: 'Not found', message: 'Job not found' });

    if (job.recruiter.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, error: 'Forbidden', message: 'Access denied' });
    }

    const matches = await MatchScore.find({ job: req.params.jobId })
      .populate('candidate', 'name email')
      .populate('resume', 'extractedSkills predictedCategory originalName')
      .sort({ matchScore: -1 });

    return res.status(200).json({ success: true, data: { matches, count: matches.length }, message: 'Job rankings fetched successfully' });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message, message: 'Failed to fetch job rankings' });
  }
};

module.exports = { getMyMatches, bulkMatch, getJobRanking };
