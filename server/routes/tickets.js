const express = require('express');
const router = express.Router();
const Ticket = require('../models/Ticket');
const Attempt = require('../models/Attempt');
const UserProgress = require('../models/UserProgress');
const ticketData = require('../data/ticketData');
const requireAuth = require('../middleware/auth');

// GET /api/tickets — all tickets (hide solution from client)
router.get('/', async (req, res) => {
  try {
    const tickets = await Ticket.find({})
      .sort({ order: 1 })
      .select('-solutionExplanation -scoringKeywords');
    res.json({ tickets });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch tickets' });
  }
});

// GET /api/tickets/:id — single ticket (hide solution)
router.get('/:id', async (req, res) => {
  try {
    const ticket = await Ticket.findById(req.params.id).select(
      '-solutionExplanation -scoringKeywords'
    );
    if (!ticket) return res.status(404).json({ error: 'Ticket not found' });
    res.json({ ticket });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch ticket' });
  }
});

// POST /api/tickets/:id/submit — submit an answer (requires auth)
router.post('/:id/submit', requireAuth, async (req, res) => {
  try {
    const { answer } = req.body;
    const userId = req.userId;

    if (!answer) {
      return res.status(400).json({ error: 'answer is required' });
    }

    const ticket = await Ticket.findById(req.params.id);
    if (!ticket) return res.status(404).json({ error: 'Ticket not found' });

    // Score: count how many scoring keywords appear in the answer (case-insensitive)
    const lowerAnswer = answer.toLowerCase();
    const matched = ticket.scoringKeywords.filter((kw) =>
      lowerAnswer.includes(kw.toLowerCase())
    );
    const missed = ticket.scoringKeywords.filter(
      (kw) => !lowerAnswer.includes(kw.toLowerCase())
    );

    const wordCount = answer.trim().split(/\s+/).length;
    const allMatched = ticket.scoringKeywords.length > 0 &&
      matched.length === ticket.scoringKeywords.length;

    let score;
    if (allMatched) {
      // Full keyword coverage always earns 100 — pasting the solution should never score less
      score = 100;
    } else {
      // Base 30 for attempting + up to 60 from keyword coverage + up to 10 for detail
      const keywordScore = ticket.scoringKeywords.length
        ? Math.round((matched.length / ticket.scoringKeywords.length) * 60)
        : 30;
      const lengthBonus = wordCount >= 50 ? 10 : wordCount >= 30 ? 5 : 0;
      score = Math.min(99, 30 + keywordScore + lengthBonus);
    }

    const strengths = buildStrengths(matched, score);
    const improvements = buildImprovements(missed, ticket);
    const feedback = buildFeedback(score);

    await Attempt.create({
      ticketId: ticket._id,
      userId,
      userAnswer: answer,
      score,
      matchedKeywords: matched,
      missedKeywords: missed,
      feedback,
      strengths,
      improvements,
    });

    let progress = await UserProgress.findOne({ userId });
    if (!progress) {
      progress = new UserProgress({ userId });
    }

    const alreadyCompleted = progress.completedTickets.some(
      (id) => id.toString() === ticket._id.toString()
    );
    if (!alreadyCompleted) {
      progress.completedTickets.push(ticket._id);
    }

    const allAttempts = await Attempt.find({ userId });
    const totalScore = allAttempts.reduce((sum, a) => sum + a.score, 0);
    progress.totalScore = totalScore;
    progress.averageScore = Math.round(totalScore / allAttempts.length);
    progress.lastActiveAt = new Date();
    await progress.save();

    res.json({
      score,
      feedback,
      strengths,
      improvements,
      matchedKeywords: matched,
      missedKeywords: missed,
      solutionExplanation: ticket.solutionExplanation,
      industryLesson: ticket.industryLesson,
    });
  } catch (err) {
    console.error('Submit error:', err.message, err.code ?? '');
    res.status(500).json({ error: 'Submission failed', detail: err.message });
  }
});

// POST /api/tickets/seed — (re)seed the database from bundled data
router.post('/seed', async (req, res) => {
  try {
    await Ticket.deleteMany({});
    await Ticket.insertMany(ticketData);
    res.json({ message: `Seeded ${ticketData.length} tickets` });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Seed failed' });
  }
});

// ─── Scoring helpers ───────────────────────────────────────────────────────

function buildFeedback(score) {
  if (score >= 85) return 'Great work — you identified the core issue and articulated the fix clearly.';
  if (score >= 60) return 'Solid answer. You caught the main problem but missed a few details a reviewer would flag.';
  if (score >= 35) return 'You\'re on the right track, but the explanation needs more depth and specificity.';
  return 'This one was tough. Review the solution explanation and try to trace through the code manually next time.';
}

function buildStrengths(matched, score) {
  const strengths = [];
  if (score >= 50) strengths.push('Identified the root cause of the issue');
  if (matched.some((k) => ['await', 'async', 'promise'].includes(k)))
    strengths.push('Correctly reasoned about asynchronous behavior');
  if (matched.some((k) => ['injection', 'security', 'vulnerable', 'parameterized'].includes(k)))
    strengths.push('Recognized the security implications');
  if (matched.some((k) => ['return', 'early return', '400', '201'].includes(k)))
    strengths.push('Understood the correct HTTP semantics');
  if (matched.some((k) => ['n+1', 'aggregate', 'single query', 'index'].includes(k)))
    strengths.push('Diagnosed the database performance problem');
  if (matched.length > 0 && strengths.length === 0)
    strengths.push('Used relevant technical vocabulary in your answer');
  return strengths;
}

function buildImprovements(missed, ticket) {
  const improvements = [];
  if (missed.length === 0) return improvements;

  const conceptMap = {
    await: 'Mention missing await as the specific cause',
    'sql injection': 'Call out the SQL injection security risk explicitly',
    parameterized: 'Recommend parameterized queries as the fix',
    'n+1': 'Name the N+1 query pattern by name',
    'early return': 'Explain the need for a return statement after sending the error response',
    mutation: 'Describe why direct state mutation breaks React re-renders',
    reference: 'Explain shallow reference equality in React',
    async: 'Discuss the async execution model',
  };

  for (const key of Object.keys(conceptMap)) {
    if (missed.includes(key)) improvements.push(conceptMap[key]);
  }

  if (improvements.length === 0 && missed.length > 0) {
    improvements.push('Add more technical detail about the specific mechanism that causes the bug');
  }

  return improvements.slice(0, 3);
}

module.exports = router;
