const jwt = require('jsonwebtoken');

const verifyToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, error: 'No token provided', message: 'Authorization token is required' });
  }

  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    console.log(`[AUTH] Token verified for user: ${decoded.email} (${decoded.role})`);
    next();
  } catch (err) {
    console.log('[AUTH] Token verification failed:', err.message);
    if (err.name === 'TokenExpiredError') {
      return res.status(403).json({ success: false, error: 'Token expired', message: 'Your session has expired. Please log in again.' });
    }
    return res.status(403).json({ success: false, error: 'Invalid token', message: 'Authentication failed. Please log in again.' });
  }
};

const requireRole = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ success: false, error: 'Unauthorized', message: 'Authentication required' });
    }
    if (!roles.includes(req.user.role)) {
      console.log(`[AUTH] Access denied: user role '${req.user.role}' not in [${roles.join(', ')}]`);
      return res.status(403).json({
        success: false,
        error: 'Forbidden',
        message: `Access denied. Required role: ${roles.join(' or ')}`,
      });
    }
    next();
  };
};

module.exports = { verifyToken, requireRole };
