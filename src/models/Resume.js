const mongoose = require('mongoose');

const resumeSchema = new mongoose.Schema({
  candidate: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  filename: { type: String },
  originalName: { type: String },
  filePath: { type: String },
  fileType: { type: String },
  rawText: { type: String },
  extractedSkills: [{ type: String }],
  predictedCategory: { type: String },
  analysisData: { type: mongoose.Schema.Types.Mixed },
  uploadedAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('Resume', resumeSchema);
