const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema({
  question: {
    type: String,
    required: true
  },
  type: {
    type: String,
    enum: ['technical', 'behavioral', 'system-design', 'coding'],
    required: true
  },
  difficulty: {
    type: String,
    enum: ['easy', 'medium', 'hard'],
    required: true
  },
  category: {
    type: String,
    required: true
  },
  tags: [String],
  targetRole: {
    type: String,
    required: true
  },
  sampleAnswer: {
    type: String
  },
  evaluationCriteria: {
    type: [String]
  },
  isPremium: {
    type: Boolean,
    default: false
  },
  createdBy: {
    type: String,
    enum: ['ai', 'admin', 'recruiter'],
    default: 'ai'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Question', questionSchema);
