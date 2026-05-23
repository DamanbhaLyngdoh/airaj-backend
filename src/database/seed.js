require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Job = require('../models/Job');

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/airaj_v2');
    console.log('[DB] Connected to MongoDB');

    // Clear existing data
    await User.deleteMany({});
    await Job.deleteMany({});
    console.log('[DB] Cleared existing users and jobs');

    // Create users
    const users = await User.insertMany([
      {
        name: 'Alex Chen',
        email: 'candidate@gmail.com',
        password: bcrypt.hashSync('candidate123', 10),
        role: 'candidate',
      },
      {
        name: 'Sarah Miller',
        email: 'recruiter@techcorp.com',
        password: bcrypt.hashSync('recruiter123', 10),
        role: 'recruiter',
        company: 'TechCorp Inc',
      },
      {
        name: 'Admin User',
        email: 'admin@airaj.com',
        password: bcrypt.hashSync('admin123', 10),
        role: 'admin',
      },
    ]);

    const recruiter = users.find((u) => u.role === 'recruiter');
    console.log('[DB] Created 3 users (candidate, recruiter, admin)');

    // Create jobs
    await Job.insertMany([
      {
        title: 'Full Stack Developer',
        company: 'TechCorp Inc',
        location: 'Bangalore',
        type: 'full-time',
        description: 'We are looking for an experienced Full Stack Developer to join our team. You will work on building scalable web applications using modern technologies. You will collaborate with cross-functional teams and contribute to all phases of the development lifecycle.',
        requirements: ['3+ years experience', 'Strong problem-solving skills', 'Experience with Agile methodologies', 'Good communication skills'],
        skills: ['React', 'Node.js', 'MongoDB', 'TypeScript', 'Express', 'Git'],
        salaryMin: 1500000,
        salaryMax: 2500000,
        currency: 'INR',
        recruiter: recruiter._id,
        status: 'active',
      },
      {
        title: 'Data Scientist',
        company: 'DataMinds',
        location: 'Hyderabad',
        type: 'full-time',
        description: 'Join our data science team to build and deploy machine learning models that drive business decisions. You will work with large datasets and cutting-edge ML frameworks to solve real-world problems.',
        requirements: ['Masters or PhD in CS/Statistics', '2+ years ML experience', 'Strong Python skills', 'Experience with cloud platforms'],
        skills: ['Python', 'Machine Learning', 'TensorFlow', 'SQL', 'Pandas', 'NumPy'],
        salaryMin: 1800000,
        salaryMax: 3000000,
        currency: 'INR',
        recruiter: recruiter._id,
        status: 'active',
      },
      {
        title: 'React Developer',
        company: 'WebWave',
        location: 'Remote',
        type: 'full-time',
        description: 'We need a skilled React Developer to help build our next-generation web platform. You will design and implement user interface components and ensure high performance of our web applications.',
        requirements: ['2+ years React experience', 'Strong JavaScript/TypeScript', 'Understanding of state management', 'Responsive design skills'],
        skills: ['React', 'Redux', 'TypeScript', 'REST API', 'Git', 'CSS'],
        salaryMin: 1200000,
        salaryMax: 2000000,
        currency: 'INR',
        recruiter: recruiter._id,
        status: 'active',
      },
      {
        title: 'Python Backend Engineer',
        company: 'CloudBase',
        location: 'Pune',
        type: 'full-time',
        description: 'Build and maintain backend services and APIs for our cloud platform. Work with microservices architecture, databases, and cloud infrastructure to deliver reliable, scalable solutions.',
        requirements: ['3+ years Python experience', 'Experience with Django/FastAPI', 'Database design skills', 'Cloud infrastructure knowledge'],
        skills: ['Python', 'Django', 'PostgreSQL', 'Docker', 'AWS', 'REST API'],
        salaryMin: 1400000,
        salaryMax: 2200000,
        currency: 'INR',
        recruiter: recruiter._id,
        status: 'active',
      },
      {
        title: 'ML Engineer',
        company: 'AI Nexus',
        location: 'Bangalore',
        type: 'full-time',
        description: 'Work on cutting-edge machine learning systems including computer vision and NLP applications. Deploy models at scale and optimize them for production performance.',
        requirements: ['Strong ML/DL background', 'Production ML experience', 'Knowledge of MLOps', 'Strong Python skills'],
        skills: ['PyTorch', 'Python', 'NLP', 'Computer Vision', 'Kubernetes', 'Docker'],
        salaryMin: 2000000,
        salaryMax: 3500000,
        currency: 'INR',
        recruiter: recruiter._id,
        status: 'active',
      },
      {
        title: 'DevOps Engineer',
        company: 'InfraOps',
        location: 'Chennai',
        type: 'full-time',
        description: 'Manage and improve our cloud infrastructure, CI/CD pipelines, and deployment processes. Work closely with development teams to ensure reliable, scalable operations.',
        requirements: ['3+ years DevOps experience', 'Strong Linux/scripting skills', 'Container orchestration experience', 'Security-conscious mindset'],
        skills: ['Docker', 'Kubernetes', 'AWS', 'CI/CD', 'Linux', 'Bash'],
        salaryMin: 1600000,
        salaryMax: 2800000,
        currency: 'INR',
        recruiter: recruiter._id,
        status: 'active',
      },
      {
        title: 'UI/UX Developer',
        company: 'DesignHub',
        location: 'Remote',
        type: 'contract',
        description: 'Create beautiful, user-friendly interfaces for web and mobile applications. Collaborate with designers and backend engineers to bring designs to life with clean, maintainable code.',
        requirements: ['Strong design sensibility', 'Proficiency in modern CSS', 'Experience with Figma', 'Animation and interaction design'],
        skills: ['React', 'CSS', 'Tailwind', 'Figma', 'JavaScript', 'Framer Motion'],
        salaryMin: 1000000,
        salaryMax: 1800000,
        currency: 'INR',
        recruiter: recruiter._id,
        status: 'active',
      },
      {
        title: 'Data Analyst',
        company: 'InsightCo',
        location: 'Mumbai',
        type: 'full-time',
        description: 'Analyze complex datasets to generate actionable business insights. Build dashboards, reports, and data models that help stakeholders make informed decisions.',
        requirements: ['2+ years data analysis', 'Strong SQL skills', 'Business intelligence tools', 'Statistical analysis background'],
        skills: ['SQL', 'Excel', 'Tableau', 'Power BI', 'Python', 'Statistics'],
        salaryMin: 800000,
        salaryMax: 1500000,
        currency: 'INR',
        recruiter: recruiter._id,
        status: 'active',
      },
    ]);

    console.log('[DB] Created 8 sample jobs');
    console.log('[DB] Seed complete!');
    console.log('\n--- Demo Credentials ---');
    console.log('Candidate: candidate@gmail.com / candidate123');
    console.log('Recruiter: recruiter@techcorp.com / recruiter123');
    console.log('Admin:     admin@airaj.com / admin123');

    process.exit(0);
  } catch (err) {
    console.error('[DB] Seed failed:', err.message);
    process.exit(1);
  }
};

seed();
