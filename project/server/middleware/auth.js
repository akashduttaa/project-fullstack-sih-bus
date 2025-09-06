const jwt = require('jsonwebtoken');
const pool = require('../config/database');

const authenticateToken = async (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key');
    const result = await pool.query('SELECT * FROM users WHERE id = $1', [decoded.userId]);
    
    if (result.rows.length === 0) {
      return res.status(403).json({ error: 'Invalid token' });
    }

    req.user = result.rows[0];
    next();
  } catch (error) {
    return res.status(403).json({ error: 'Invalid token' });
  }
};

const requireDriver = (req, res, next) => {
  if (req.user.user_type !== 'driver') {
    return res.status(403).json({ error: 'Driver access required' });
  }
  next();
};

const requirePremium = (req, res, next) => {
  if (!req.user.is_premium || new Date() > new Date(req.user.premium_expires_at)) {
    return res.status(403).json({ error: 'Premium subscription required' });
  }
  next();
};

module.exports = {
  authenticateToken,
  requireDriver,
  requirePremium
};