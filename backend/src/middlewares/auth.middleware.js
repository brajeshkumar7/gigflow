const jwt = require('jsonwebtoken');
const User = require('../models/User');

const COOKIE_NAME = process.env.COOKIE_NAME || 'gigflow_token';

const protect = async (req, res, next) => {
  try {
    const token = req.cookies[COOKIE_NAME];
    if (!token) return res.status(401).json({ message: 'Not authorized' });

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select('-password');
    if (!user) return res.status(401).json({ message: 'User not found' });

    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Invalid token' });
  }
};

const optionalAuth = async (req, res, next) => {
  try {
    const token = req.cookies[COOKIE_NAME];
    if (token) {
      try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await User.findById(decoded.id).select('-password');
        if (user) {
          req.user = user;
        }
      } catch (tokenErr) {
        // Token is invalid or expired, continue without req.user
        // This allows unauthenticated users to access public endpoints
      }
    }
    next();
  } catch (err) {
    // If any error occurs, continue without setting req.user
    next();
  }
};

const requireAuthForClients = async (req, res, next) => {
  try {
    const token = req.cookies[COOKIE_NAME];
    if (token) {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id).select('-password');
      if (user) {
        req.user = user;
        // If user is a client, we've authenticated them
        if (user.role === 'client') {
          return next();
        }
      }
    }
    // If no token or user is not a client, continue (for freelancers/public)
    next();
  } catch (err) {
    // If token is invalid, continue without setting req.user (for public access)
    next();
  }
};

module.exports = { protect, optionalAuth, requireAuthForClients, COOKIE_NAME };
