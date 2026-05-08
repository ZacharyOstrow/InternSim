const mongoose = require('mongoose');

const userProgressSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    completedTickets: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Ticket' }],
    totalScore: { type: Number, default: 0 },
    averageScore: { type: Number, default: 0 },
    lastActiveAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

module.exports = mongoose.model('UserProgress', userProgressSchema);
