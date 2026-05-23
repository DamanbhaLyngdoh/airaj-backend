const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const generateToken = (user) => {
  return jwt.sign(
    { id: user._id, name: user.name, email: user.email, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
};

// POST /api/auth/register
const register = async (req, res) => {
  try {
    const { name, email, password, role, company } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ success: false, error: 'Validation failed', message: 'Name, email, and password are required' });
    }
    if (password.length < 6) {
      return res.status(400).json({ success: false, error: 'Validation failed', message: 'Password must be at least 6 characters' });
    }

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(400).json({ success: false, error: 'Duplicate email', message: 'An account with this email already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({
      name,
      email: email.toLowerCase(),
      password: hashedPassword,
      role: role || 'candidate',
      company: company || undefined,
    });

    const token = generateToken(user);
    console.log(`[AUTH] New user registered: ${email} (${user.role})`);

    return res.status(201).json({
      success: true,
      data: { token, user: { id: user._id, name: user.name, email: user.email, role: user.role, company: user.company } },
      message: 'Account created successfully',
    });
  } catch (err) {
    console.error('[AUTH] Register error:', err.message);
    return res.status(500).json({ success: false, error: err.message, message: 'Registration failed. Please try again.' });
  }
};

// POST /api/auth/login
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, error: 'Validation failed', message: 'Email and password are required' });
    }

    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
    if (!user) {
      return res.status(401).json({ success: false, error: 'Invalid credentials', message: 'No account found with this email' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, error: 'Invalid credentials', message: 'Incorrect password' });
    }

    const token = generateToken(user);
    console.log(`[AUTH] User logged in: ${email} (${user.role})`);

    return res.status(200).json({
      success: true,
      data: { token, user: { id: user._id, name: user.name, email: user.email, role: user.role, company: user.company } },
      message: 'Login successful',
    });
  } catch (err) {
    console.error('[AUTH] Login error:', err.message);
    return res.status(500).json({ success: false, error: err.message, message: 'Login failed. Please try again.' });
  }
};

// GET /api/auth/me
const me = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, error: 'User not found', message: 'User account no longer exists' });
    }
    return res.status(200).json({ success: true, data: { user }, message: 'User fetched successfully' });
  } catch (err) {
    console.error('[AUTH] Me error:', err.message);
    return res.status(500).json({ success: false, error: err.message, message: 'Failed to fetch user' });
  }
};

module.exports = { register, login, me };
