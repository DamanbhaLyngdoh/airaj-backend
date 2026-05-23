const mongoose = require('mongoose');

const matchScoreSchema = new mongoose.Schema({
  candidate: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  resume: { type: mongoose.Schema.Types.ObjectId, ref: 'Resume', required: true },
  job: { type: mongoose.Schema.Types.ObjectId, ref: 'Job', required: true },
  matchScore: { type: Number },
  semanticScore: { type: Number },
  keywordScore: { type: Number },
  matchedSkills: [{ type: String }],
  missingSkills: [{ type: String }],
  skillGaps: [{ type: mongoose.Schema.Types.Mixed }],
  analyzedAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('MatchScore', matchScoreSchema);
