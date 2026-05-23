const Job = require('../models/Job');

// POST /api/jobs
const createJob = async (req, res) => {
  try {
    const { title, company, location, type, description, requirements, skills, salaryMin, salaryMax, currency } = req.body;

    if (!title || !company || !location || !description) {
      return res.status(400).json({ success: false, error: 'Validation failed', message: 'Title, company, location, and description are required' });
    }

    const job = await Job.create({
      title, company, location, type, description,
      requirements: requirements || [],
      skills: skills || [],
      salaryMin, salaryMax,
      currency: currency || 'INR',
      recruiter: req.user.id,
    });

    console.log(`[JOB] Created: "${title}" by recruiter ${req.user.email}`);
    return res.status(201).json({ success: true, data: { job }, message: 'Job posted successfully' });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message, message: 'Failed to create job' });
  }
};

// GET /api/jobs
const getJobs = async (req, res) => {
  try {
    const { skill, type, location, search, status } = req.query;
    const filter = { status: status || 'active' };

    if (skill) filter.skills = { $in: [new RegExp(skill, 'i')] };
    if (type) filter.type = type;
    if (location) filter.location = new RegExp(location, 'i');
    if (search) {
      filter.$or = [
        { title: new RegExp(search, 'i') },
        { company: new RegExp(search, 'i') },
        { description: new RegExp(search, 'i') },
      ];
    }

    const jobs = await Job.find(filter).populate('recruiter', 'name company').sort({ createdAt: -1 });
    return res.status(200).json({ success: true, data: { jobs, count: jobs.length }, message: 'Jobs fetched successfully' });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message, message: 'Failed to fetch jobs' });
  }
};

// GET /api/jobs/:id
const getJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id).populate('recruiter', 'name company email');
    if (!job) {
      return res.status(404).json({ success: false, error: 'Not found', message: 'Job not found' });
    }
    return res.status(200).json({ success: true, data: { job }, message: 'Job fetched successfully' });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message, message: 'Failed to fetch job' });
  }
};

// PUT /api/jobs/:id
const updateJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ success: false, error: 'Not found', message: 'Job not found' });
    if (job.recruiter.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, error: 'Forbidden', message: 'You can only edit your own jobs' });
    }

    const updated = await Job.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    return res.status(200).json({ success: true, data: { job: updated }, message: 'Job updated successfully' });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message, message: 'Failed to update job' });
  }
};

// DELETE /api/jobs/:id
const deleteJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ success: false, error: 'Not found', message: 'Job not found' });
    if (job.recruiter.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, error: 'Forbidden', message: 'You can only delete your own jobs' });
    }

    await Job.findByIdAndDelete(req.params.id);
    return res.status(200).json({ success: true, data: {}, message: 'Job deleted successfully' });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message, message: 'Failed to delete job' });
  }
};

// POST /api/jobs/:id/apply
const applyToJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ success: false, error: 'Not found', message: 'Job not found' });
    if (job.status !== 'active') {
      return res.status(400).json({ success: false, error: 'Job closed', message: 'This job is no longer accepting applications' });
    }
    if (job.applicants.includes(req.user.id)) {
      return res.status(400).json({ success: false, error: 'Already applied', message: 'You have already applied to this job' });
    }

    job.applicants.push(req.user.id);
    await job.save();

    console.log(`[JOB] Application: ${req.user.email} applied to "${job.title}"`);
    return res.status(200).json({ success: true, data: { job }, message: 'Application submitted successfully' });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message, message: 'Failed to apply to job' });
  }
};

module.exports = { createJob, getJobs, getJob, updateJob, deleteJob, applyToJob };
