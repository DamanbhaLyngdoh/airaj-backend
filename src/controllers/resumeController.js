const fs = require('fs');
const path = require('path');
const multer = require('multer');
const axios = require('axios');
const pdfParse = require('pdf-parse');
const mammoth = require('mammoth');
const Resume = require('../models/Resume');

// ── Multer Config ─────────────────────────────────────────────
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, '../uploads');
    if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    cb(null, `${unique}-${file.originalname}`);
  },
});

const fileFilter = (req, file, cb) => {
  const allowed = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'text/plain'];
  if (allowed.includes(file.mimetype) || file.originalname.match(/\.(pdf|docx|txt)$/i)) {
    cb(null, true);
  } else {
    cb(new Error('Only PDF, DOCX, and TXT files are allowed'), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: parseInt(process.env.MAX_FILE_SIZE) || 5242880 },
}).single('resume');

// ── Extract Text ──────────────────────────────────────────────
const extractText = async (filePath, mimeType) => {
  const ext = path.extname(filePath).toLowerCase();
  if (ext === '.pdf' || mimeType === 'application/pdf') {
    const buffer = fs.readFileSync(filePath);
    const data = await pdfParse(buffer);
    return data.text;
  } else if (ext === '.docx' || mimeType.includes('wordprocessingml')) {
    const result = await mammoth.extractRawText({ path: filePath });
    return result.value;
  } else {
    return fs.readFileSync(filePath, 'utf8');
  }
};

// POST /api/resumes/upload
const uploadResume = async (req, res) => {
  upload(req, res, async (err) => {
    if (err) {
      console.error('[UPLOAD] Multer error:', err.message);
      return res.status(400).json({ success: false, error: err.message, message: 'File upload failed' });
    }
    if (!req.file) {
      return res.status(400).json({ success: false, error: 'No file', message: 'Please upload a PDF, DOCX, or TXT file' });
    }

    const startTime = Date.now();
    const { originalname, filename, path: filePath, mimetype, size } = req.file;
    console.log(`[UPLOAD] file: ${originalname}, size: ${size} bytes`);

    try {
      // Extract text
      const rawText = await extractText(filePath, mimetype);
      const extractionTime = Date.now() - startTime;
      console.log(`[UPLOAD] Text extracted in ${extractionTime}ms, length: ${rawText.length} chars`);

      // Call AI service
      let analysisData = null;
      let extractedSkills = [];
      let predictedCategory = 'Unknown';

      try {
        const aiStart = Date.now();
        const aiResponse = await axios.post(
          `${process.env.AI_SERVICE_URL || 'http://localhost:8000'}/analyze`,
          { resume_text: rawText },
          { timeout: 30000 }
        );
        console.log(`[AI] Analysis completed in ${Date.now() - aiStart}ms`);
        analysisData = aiResponse.data;
        extractedSkills = analysisData.skills || [];
        predictedCategory = analysisData.predicted_category || 'Unknown';
      } catch (aiErr) {
        console.log('[AI] AI service unavailable, saving with raw text only:', aiErr.message);
      }

      // Save resume
      const resume = await Resume.create({
        candidate: req.user.id,
        filename,
        originalName: originalname,
        filePath,
        fileType: mimetype,
        rawText,
        extractedSkills,
        predictedCategory,
        analysisData,
      });

      return res.status(201).json({
        success: true,
        data: { resume, analysis: analysisData },
        message: analysisData ? 'Resume uploaded and analyzed successfully' : 'Resume uploaded (AI analysis unavailable)',
      });
    } catch (err) {
      console.error('[UPLOAD] Error:', err.message);
      if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
      return res.status(500).json({ success: false, error: err.message, message: 'Resume processing failed' });
    }
  });
};

// GET /api/resumes/my
const getMyResumes = async (req, res) => {
  try {
    const resumes = await Resume.find({ candidate: req.user.id }).sort({ uploadedAt: -1 });
    return res.status(200).json({ success: true, data: { resumes, count: resumes.length }, message: 'Resumes fetched successfully' });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message, message: 'Failed to fetch resumes' });
  }
};

// GET /api/resumes/:id
const getResume = async (req, res) => {
  try {
    const resume = await Resume.findById(req.params.id).populate('candidate', 'name email');
    if (!resume) {
      return res.status(404).json({ success: false, error: 'Not found', message: 'Resume not found' });
    }
    if (resume.candidate._id.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, error: 'Forbidden', message: 'You do not have access to this resume' });
    }
    return res.status(200).json({ success: true, data: { resume }, message: 'Resume fetched successfully' });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message, message: 'Failed to fetch resume' });
  }
};

module.exports = { uploadResume, getMyResumes, getResume };
