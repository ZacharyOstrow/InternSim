const express = require('express');
const router = express.Router();
const requireAuth = require('../middleware/auth');
const UserProgress = require('../models/UserProgress');
const Attempt = require('../models/Attempt');

// All progress routes require a valid JWT
router.use(requireAuth);

// GET /api/progress — fetch progress for the logged-in user
router.get('/', async (req, res) => {
  try {
    const progress = await UserProgress.findOne({ userId: req.userId }).populate(
      'completedTickets',
      'title difficulty category order'
    );

    if (!progress) {
      return res.json({ progress: { completedTickets: [], averageScore: 0, totalScore: 0 } });
    }

    res.json({ progress });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch progress' });
  }
});

// GET /api/progress/attempts — all attempts for the logged-in user
router.get('/attempts', async (req, res) => {
  try {
    const attempts = await Attempt.find({ userId: req.userId })
      .sort({ createdAt: -1 })
      .populate('ticketId', 'title difficulty category');
    res.json({ attempts });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch attempts' });
  }
});

// POST /api/progress/reset — clear all progress for the logged-in user
router.post('/reset', async (req, res) => {
  try {
    await UserProgress.deleteOne({ userId: req.userId });
    await Attempt.deleteMany({ userId: req.userId });
    res.json({ message: 'Progress reset' });
  } catch (err) {
    res.status(500).json({ error: 'Reset failed' });
  }
});

module.exports = router;
