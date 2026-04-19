const router = require('express').Router();
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const auth = require('../middleware/auth');

const JWT_SECRET = process.env.JWT_SECRET || 'quiz_app_secret_2024';
const sign = (id) => jwt.sign({ id }, JWT_SECRET, { expiresIn: '7d' });

// POST /api/auth/signup
router.post('/signup', async (req, res) => {
  try {
    const { username, email, password } = req.body;
    if (!username || !email || !password)
      return res.status(400).json({ message: 'All fields required' });

    const exists = await User.findOne({ $or: [{ email }, { username }] });
    if (exists) return res.status(409).json({ message: 'Username or email already taken' });

    const user = await User.create({ username, email, password });
    res.status(201).json({ token: sign(user._id), user: sanitize(user) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user || !(await user.comparePassword(password)))
      return res.status(401).json({ message: 'Invalid credentials' });

    // Update streak
    const now = new Date();
    const last = new Date(user.lastActive);
    const diffDays = Math.floor((now - last) / 86400000);
    if (diffDays === 1) user.streak += 1;
    else if (diffDays > 1) user.streak = 1;
    user.lastActive = now;
    await user.save();

    res.json({ token: sign(user._id), user: sanitize(user) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/auth/me
router.get('/me', auth, (req, res) => res.json({ user: sanitize(req.user) }));

function sanitize(u) {
  return {
    _id: u._id, username: u.username, email: u.email,
    avatar: u.avatar, totalQuizzes: u.totalQuizzes,
    totalCorrect: u.totalCorrect, totalQuestions: u.totalQuestions,
    xp: u.xp, streak: u.streak, languageStats: u.languageStats,
    createdAt: u.createdAt
  };
}

module.exports = router;
