const User = require('../models/User');
const Resume = require('../models/Resume');
const Job = require('../models/Job');
const MatchScore = require('../models/MatchScore');

// GET /api/users (admin only)
const getUsers = async (req, res) => {
  try {
    const users = await User.find().sort({ createdAt: -1 });
    return res.status(200).json({ success: true, data: { users, count: users.length }, message: 'Users fetched successfully' });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message, message: 'Failed to fetch users' });
  }
};

// GET /api/users/stats (admin only)
const getStats = async (req, res) => {
  try {
    const [userCount, resumeCount, jobCount, matchCount] = await Promise.all([
      User.countDocuments(),
      Resume.countDocuments(),
      Job.countDocuments(),
      MatchScore.countDocuments(),
    ]);

    // Registrations per day for last 7 days
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const recentUsers = await User.aggregate([
      { $match: { createdAt: { $gte: sevenDaysAgo } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    return res.status(200).json({
      success: true,
      data: { userCount, resumeCount, jobCount, matchCount, recentRegistrations: recentUsers },
      message: 'Stats fetched successfully',
    });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message, message: 'Failed to fetch stats' });
  }
};

// DELETE /api/users/:id (admin only)
const deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, error: 'Not found', message: 'User not found' });
    if (user._id.toString() === req.user.id) {
      return res.status(400).json({ success: false, error: 'Self delete', message: 'You cannot delete your own admin account' });
    }

    await User.findByIdAndDelete(req.params.id);
    return res.status(200).json({ success: true, data: {}, message: 'User deleted successfully' });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message, message: 'Failed to delete user' });
  }
};

module.exports = { getUsers, getStats, deleteUser };
