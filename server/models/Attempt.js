const mongoose = require('mongoose');

const attemptSchema = new mongoose.Schema(
  {
    ticketId: { type: mongoose.Schema.Types.ObjectId, ref: 'Ticket', required: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    userAnswer: { type: String, required: true },
    score: { type: Number, min: 0, max: 100, required: true },
    matchedKeywords: [{ type: String }],
    missedKeywords: [{ type: String }],
    feedback: { type: String },
    strengths: [{ type: String }],
    improvements: [{ type: String }],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Attempt', attemptSchema);
