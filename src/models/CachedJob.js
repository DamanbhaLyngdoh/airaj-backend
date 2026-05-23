const mongoose = require('mongoose');

const cachedJobSchema = new mongoose.Schema({
  jobId: { type: String, unique: true, required: true },
  title: { type: String },
  company: { type: String },
  location: { type: String },
  type: { type: String },
  description: { type: String },
  salary: { type: String },
  applyLink: { type: String },
  logo: { type: String },
  postedDate: { type: String },
  query: { type: String },
  expiresAt: { type: Date, index: { expireAfterSeconds: 0 } },
});

module.exports = mongoose.model('CachedJob', cachedJobSchema);
