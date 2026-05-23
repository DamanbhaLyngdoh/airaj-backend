const axios = require('axios');
const CachedJob = require('../models/CachedJob');
const Job = require('../models/Job');

// GET /api/live-jobs
const getLiveJobs = async (req, res) => {
  try {
    const { query = 'software developer', location = 'India', type = '' } = req.query;
    const cacheKey = `${query}-${location}-${type}`.toLowerCase().replace(/\s+/g, '-');

    // Check cache
    const cached = await CachedJob.find({ query: cacheKey, expiresAt: { $gt: new Date() } }).limit(20);
    if (cached.length > 0) {
      console.log(`[CACHE] Cache hit for query: "${cacheKey}", ${cached.length} jobs`);
      return res.status(200).json({
        success: true,
        data: { jobs: cached, count: cached.length, source: 'cache' },
        message: 'Jobs loaded from cache',
      });
    }

    console.log(`[CACHE] Cache miss for query: "${cacheKey}", fetching from API`);

    // Try RapidAPI JSearch
    if (process.env.RAPIDAPI_KEY && process.env.RAPIDAPI_KEY !== 'your_rapidapi_key_here') {
      try {
        const apiStart = Date.now();
        const response = await axios.get('https://jsearch.p.rapidapi.com/search', {
          params: {
            query: `${query} ${location}`.trim(),
            page: '1',
            num_pages: '1',
            date_posted: 'month',
          },
          headers: {
            'X-RapidAPI-Key': process.env.RAPIDAPI_KEY,
            'X-RapidAPI-Host': process.env.RAPIDAPI_HOST || 'jsearch.p.rapidapi.com',
          },
          timeout: 10000,
        });

        const apiJobs = response.data.data || [];
        console.log(`[LIVE JOBS] fetched ${apiJobs.length} jobs from RapidAPI in ${Date.now() - apiStart}ms`);

        if (apiJobs.length > 0) {
          const expiresAt = new Date(Date.now() + 6 * 60 * 60 * 1000); // 6 hours
          const jobDocs = apiJobs.map((j) => ({
            jobId: j.job_id || `rapid-${Date.now()}-${Math.random()}`,
            title: j.job_title || 'Unknown Position',
            company: j.employer_name || 'Unknown Company',
            location: j.job_city ? `${j.job_city}, ${j.job_country}` : (j.job_country || 'Remote'),
            type: j.job_employment_type ? j.job_employment_type.toLowerCase().replace('_', '-') : 'full-time',
            description: j.job_description ? j.job_description.slice(0, 1000) : '',
            salary: j.job_min_salary && j.job_max_salary
              ? `${j.job_min_salary} - ${j.job_max_salary} ${j.job_salary_currency || 'USD'}`
              : j.job_salary_period || 'Competitive',
            applyLink: j.job_apply_link || j.job_google_link || '#',
            logo: j.employer_logo || '',
            postedDate: j.job_posted_at_datetime_utc || new Date().toISOString(),
            query: cacheKey,
            expiresAt,
          }));

          // Bulk insert, ignore duplicates
          try {
            await CachedJob.insertMany(jobDocs, { ordered: false });
            console.log(`[CACHE] Stored ${jobDocs.length} jobs (cache key: ${cacheKey})`);
          } catch (dupErr) {
            // Ignore duplicate key errors
          }

          return res.status(200).json({
            success: true,
            data: { jobs: jobDocs, count: jobDocs.length, source: 'live' },
            message: 'Live jobs fetched successfully',
          });
        }
      } catch (apiErr) {
        console.log('[LIVE JOBS] API error, using fallback:', apiErr.message);
      }
    } else {
      console.log('[LIVE JOBS] No RapidAPI key configured, using platform jobs as fallback');
    }

    // Fallback: return platform jobs
    const platformJobs = await Job.find({ status: 'active' }).limit(20).sort({ createdAt: -1 });
    const fallbackJobs = platformJobs.map((j) => ({
      jobId: j._id.toString(),
      title: j.title,
      company: j.company,
      location: j.location,
      type: j.type,
      description: j.description,
      salary: j.salaryMin && j.salaryMax
        ? `₹${(j.salaryMin / 100000).toFixed(1)}L - ₹${(j.salaryMax / 100000).toFixed(1)}L`
        : 'Competitive',
      applyLink: null,
      logo: '',
      postedDate: j.createdAt,
      isPlatformJob: true,
    }));

    return res.status(200).json({
      success: true,
      data: { jobs: fallbackJobs, count: fallbackJobs.length, source: 'platform', note: 'Configure RAPIDAPI_KEY in .env for live job listings' },
      message: 'Showing platform jobs (no live API key configured)',
    });
  } catch (err) {
    console.error('[LIVE JOBS] Error:', err.message);
    return res.status(500).json({ success: false, error: err.message, message: 'Failed to fetch live jobs' });
  }
};

module.exports = { getLiveJobs };
