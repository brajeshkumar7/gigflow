const User = require('../models/User');
const { signToken } = require('../utils/jwt');
const { COOKIE_NAME } = require('../middlewares/auth.middleware');

const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
  maxAge: 7 * 24 * 60 * 60 * 1000,
  path: '/',
};

const register = async (req, res) => {
  const { name, email, password, role } = req.body;
  const existing = await User.findOne({ email });
  if (existing) return res.status(400).json({ message: 'Email already used' });

  const user = await User.create({ name, email, password, role });
  const token = signToken({ id: user._id });

  res
    .cookie(COOKIE_NAME, token, cookieOptions)
    .status(201)
    .json({ user: { id: user._id, name: user.name, email: user.email, role: user.role } });
};

const login = async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email });
  if (!user) return res.status(400).json({ message: 'Invalid credentials' });

  const isMatch = await user.comparePassword(password);
  if (!isMatch) return res.status(400).json({ message: 'Invalid credentials' });

  const token = signToken({ id: user._id });
  res
    .cookie(COOKIE_NAME, token, cookieOptions)
    .json({ user: { id: user._id, name: user.name, email: user.email, role: user.role } });
};

const me = async (req, res) => {
  res.json({ user: req.user });
};

const logout = (_req, res) => {
  res.clearCookie(COOKIE_NAME, { 
    httpOnly: true, 
    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
  });
  res.json({ message: 'Logged out' });
};

module.exports = { register, login, me, logout };
