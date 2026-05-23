const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema({
  title: { type: String, required: [true, 'Job title is required'], trim: true },
  company: { type: String, required: [true, 'Company is required'], trim: true },
  location: { type: String, required: [true, 'Location is required'], trim: true },
  type: {
    type: String,
    enum: ['full-time', 'part-time', 'remote', 'contract'],
    default: 'full-time',
  },
  description: { type: String, required: [true, 'Job description is required'] },
  requirements: [{ type: String }],
  skills: [{ type: String }],
  salaryMin: { type: Number },
  salaryMax: { type: Number },
  currency: { type: String, default: 'INR' },
  recruiter: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  status: {
    type: String,
    enum: ['active', 'draft', 'closed'],
    default: 'active',
  },
  applicants: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('Job', jobSchema);
