const axios = require('axios');

// POST /api/ats/analyze
const analyze = async (req, res) => {
  try {
    const { resume_text, job_description } = req.body;

    if (!resume_text) {
      return res.status(400).json({ success: false, error: 'Missing data', message: 'Resume text is required for ATS analysis' });
    }
    if (!job_description) {
      return res.status(400).json({ success: false, error: 'Missing data', message: 'Job description is required for ATS analysis' });
    }

    try {
      const aiStart = Date.now();
      const response = await axios.post(
        `${process.env.AI_SERVICE_URL || 'http://localhost:8000'}/ats-analyze`,
        { resume_text, job_description },
        { timeout: 30000 }
      );
      console.log(`[AI] ATS analysis completed in ${Date.now() - aiStart}ms`);

      return res.status(200).json({
        success: true,
        data: response.data,
        message: 'ATS analysis completed successfully',
      });
    } catch (aiErr) {
      console.log('[AI] ATS service unavailable:', aiErr.message);

      if (aiErr.code === 'ECONNREFUSED' || aiErr.code === 'ETIMEDOUT') {
        return res.status(503).json({
          success: false,
          error: 'AI service unavailable',
          message: 'The AI analysis service is currently offline. Please start the Python AI service (uvicorn main:app --port 8000) and try again.',
        });
      }

      return res.status(500).json({
        success: false,
        error: aiErr.message,
        message: 'ATS analysis failed. Please try again.',
      });
    }
  } catch (err) {
    console.error('[ATS] Error:', err.message);
    return res.status(500).json({ success: false, error: err.message, message: 'ATS analysis failed' });
  }
};

module.exports = { analyze };
