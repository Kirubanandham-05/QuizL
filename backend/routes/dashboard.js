const router = require('express').Router();
const auth = require('../middleware/auth');
const QuizResult = require('../models/QuizResult');
const User = require('../models/User');

// GET /api/dashboard/stats
router.get('/stats', auth, async (req, res) => {
  try {
    const userId = req.user._id;
    const results = await QuizResult.find({ user: userId }).sort({ completedAt: -1 });

    const recentActivity = results.slice(0, 10).map(r => ({
      language: r.language, difficulty: r.difficulty,
      score: r.score, correct: r.correct, total: r.total,
      timeTaken: r.timeTaken, xpEarned: r.xpEarned, completedAt: r.completedAt
    }));

    // Score trend (last 14 days)
    const trend = buildTrend(results);

    // Language breakdown
    const langBreakdown = buildLangBreakdown(results);

    res.json({
      user: {
        username: req.user.username, xp: req.user.xp,
        streak: req.user.streak, totalQuizzes: req.user.totalQuizzes,
        totalCorrect: req.user.totalCorrect, totalQuestions: req.user.totalQuestions,
        languageStats: req.user.languageStats
      },
      recentActivity, trend, langBreakdown
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/dashboard/history
router.get('/history', auth, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = 15;
    const results = await QuizResult.find({ user: req.user._id })
      .sort({ completedAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);
    const total = await QuizResult.countDocuments({ user: req.user._id });
    res.json({ results, total, pages: Math.ceil(total / limit), page });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/dashboard/leaderboard
router.get('/leaderboard', auth, async (req, res) => {
  try {
    const top = await User.find({})
      .select('username xp totalQuizzes languageStats')
      .sort({ xp: -1 })
      .limit(10);
    res.json(top);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

function buildTrend(results) {
  const days = {};
  const now = new Date();
  for (let i = 13; i >= 0; i--) {
    const d = new Date(now); d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    days[key] = { date: key, avgScore: 0, count: 0, total: 0 };
  }
  results.forEach(r => {
    const key = new Date(r.completedAt).toISOString().slice(0, 10);
    if (days[key]) { days[key].total += r.score; days[key].count++; }
  });
  return Object.values(days).map(d => ({
    ...d, avgScore: d.count ? Math.round(d.total / d.count) : 0
  }));
}

function buildLangBreakdown(results) {
  const map = {};
  results.forEach(r => {
    if (!map[r.language]) map[r.language] = { language: r.language, quizzes: 0, totalScore: 0, bestScore: 0 };
    map[r.language].quizzes++;
    map[r.language].totalScore += r.score;
    if (r.score > map[r.language].bestScore) map[r.language].bestScore = r.score;
  });
  return Object.values(map).map(l => ({ ...l, avgScore: Math.round(l.totalScore / l.quizzes) }));
}

module.exports = router;
