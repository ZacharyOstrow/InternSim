const mongoose = require('mongoose');

const ticketSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    difficulty: {
      type: String,
      enum: ['Easy', 'Medium', 'Hard'],
      required: true,
    },
    category: {
      type: String,
      enum: [
        'Debugging',
        'Requirements',
        'API Issue',
        'Database Issue',
        'Frontend Bug',
        'Backend Bug',
      ],
      required: true,
    },
    description: { type: String, required: true },
    codeSnippet: { type: String, default: '' },
    expectedBehavior: { type: String, required: true },
    actualBehavior: { type: String, required: true },
    hints: [{ type: String }],
    solutionExplanation: { type: String, required: true },
    // Keywords used by the scorer — not shown to the user
    scoringKeywords: [{ type: String }],
    acceptanceCriteria: [{ type: String }],
    comments: [
      {
        author: { type: String },
        role: { type: String },
        initials: { type: String },
        avatarColor: { type: String },
        timestamp: { type: String },
        text: { type: String },
      },
    ],
    industryLesson: { type: String, required: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Ticket', ticketSchema);
