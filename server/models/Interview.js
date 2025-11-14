const mongoose = require('mongoose');

const questionResponseSchema = new mongoose.Schema({
  question: {
    type: String,
    required: true
  },
  userAnswer: {
    type: String,
    required: true
  },
  aiEvaluation: {
    score: { type: Number, min: 0, max: 100 },
    feedback: String,
    strengths: [String],
    improvements: [String]
  },
  timeSpent: {
    type: Number, // in seconds
    required: true
  }
});

const interviewSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  title: {
    type: String,
    required: true
  },
  type: {
    type: String,
    enum: ['technical', 'behavioral', 'system-design', 'coding', 'mixed'],
    required: true
  },
  difficulty: {
    type: String,
    enum: ['easy', 'medium', 'hard'],
    required: true
  },
  targetRole: {
    type: String,
    required: true
  },
  questions: [questionResponseSchema],
  overallScore: {
    type: Number,
    min: 0,
    max: 100
  },
  duration: {
    type: Number, // in seconds
    required: true
  },
  status: {
    type: String,
    enum: ['in-progress', 'completed', 'abandoned'],
    default: 'in-progress'
  },
  aiSummary: {
    overallFeedback: String,
    keyStrengths: [String],
    areasForImprovement: [String],
    recommendations: [String]
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  completedAt: {
    type: Date
  }
});

module.exports = mongoose.model('Interview', interviewSchema);
