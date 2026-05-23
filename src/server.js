require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 5000;

// ── CORS ──────────────────────────────────────────────────────
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true,
}));

// ── Body Parsers ───────────────────────────────────────────────
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// ── Static Files (uploads) ────────────────────────────────────
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ── Routes ────────────────────────────────────────────────────
const authRoutes     = require('./routes/auth');
const resumeRoutes   = require('./routes/resumes');
const jobRoutes      = require('./routes/jobs');
const matchRoutes    = require('./routes/matches');
const liveJobRoutes  = require('./routes/liveJobs');
const atsRoutes      = require('./routes/ats');
const userRoutes     = require('./routes/users');

app.use('/api/auth',      authRoutes);
app.use('/api/resumes',   resumeRoutes);
app.use('/api/jobs',      jobRoutes);
app.use('/api/matches',   matchRoutes);
app.use('/api/live-jobs', liveJobRoutes);
app.use('/api/ats',       atsRoutes);
app.use('/api/users',     userRoutes);

console.log('[SERVER] Routes mounted: /api/auth, /api/resumes, /api/jobs, /api/matches, /api/live-jobs, /api/ats, /api/users');

// ── Health Check ──────────────────────────────────────────────
app.get('/health', (req, res) => {
  res.json({ success: true, message: 'AIRAJ Backend is running', timestamp: new Date().toISOString() });
});

// ── Global Error Handler ──────────────────────────────────────
app.use((err, req, res, next) => {
  console.error('[ERROR]', err.stack);
  const status = err.statusCode || 500;
  res.status(status).json({
    success: false,
    error: err.message || 'Internal Server Error',
    message: 'Something went wrong. Please try again.',
  });
});

// ── 404 Handler ───────────────────────────────────────────────
app.use('*', (req, res) => {
  res.status(404).json({ success: false, error: 'Route not found', message: `Cannot ${req.method} ${req.originalUrl}` });
});

// ── MongoDB Connection ────────────────────────────────────────
mongoose
  .connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/airaj_v2')
  .then(() => {
    console.log('[DB] MongoDB connected successfully');
    app.listen(PORT, () => {
      console.log(`[SERVER] running on port ${PORT}`);
      console.log(`[SERVER] Environment: ${process.env.NODE_ENV || 'development'}`);
    });
  })
  .catch((err) => {
    console.error('[DB] Connection failed:', err.message);
    process.exit(1);
  });

module.exports = app;
