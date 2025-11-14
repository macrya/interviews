const express = require('express');
const Interview = require('../models/Interview');
const { auth } = require('../middleware/auth');

const router = express.Router();

// Get user analytics dashboard
router.get('/dashboard', auth, async (req, res) => {
  try {
    const userId = req.userId;

    // Get all completed interviews
    const completedInterviews = await Interview.find({
      userId,
      status: 'completed'
    });

    if (completedInterviews.length === 0) {
      return res.json({
        totalInterviews: 0,
        averageScore: 0,
        totalTimeSpent: 0,
        improvementRate: 0,
        performanceByType: {},
        performanceByDifficulty: {},
        recentTrend: []
      });
    }

    // Calculate metrics
    const totalInterviews = completedInterviews.length;
    const averageScore = Math.round(
      completedInterviews.reduce((sum, i) => sum + (i.overallScore || 0), 0) / totalInterviews
    );
    const totalTimeSpent = completedInterviews.reduce((sum, i) => sum + i.duration, 0);

    // Performance by type
    const performanceByType = {};
    completedInterviews.forEach(interview => {
      if (!performanceByType[interview.type]) {
        performanceByType[interview.type] = {
          count: 0,
          totalScore: 0,
          averageScore: 0
        };
      }
      performanceByType[interview.type].count++;
      performanceByType[interview.type].totalScore += interview.overallScore || 0;
    });

    Object.keys(performanceByType).forEach(type => {
      const data = performanceByType[type];
      data.averageScore = Math.round(data.totalScore / data.count);
      delete data.totalScore;
    });

    // Performance by difficulty
    const performanceByDifficulty = {};
    completedInterviews.forEach(interview => {
      if (!performanceByDifficulty[interview.difficulty]) {
        performanceByDifficulty[interview.difficulty] = {
          count: 0,
          totalScore: 0,
          averageScore: 0
        };
      }
      performanceByDifficulty[interview.difficulty].count++;
      performanceByDifficulty[interview.difficulty].totalScore += interview.overallScore || 0;
    });

    Object.keys(performanceByDifficulty).forEach(difficulty => {
      const data = performanceByDifficulty[difficulty];
      data.averageScore = Math.round(data.totalScore / data.count);
      delete data.totalScore;
    });

    // Recent trend (last 10 interviews)
    const recentInterviews = completedInterviews
      .sort((a, b) => new Date(b.completedAt) - new Date(a.completedAt))
      .slice(0, 10)
      .reverse();

    const recentTrend = recentInterviews.map(interview => ({
      date: interview.completedAt,
      score: interview.overallScore,
      type: interview.type
    }));

    // Calculate improvement rate
    let improvementRate = 0;
    if (recentTrend.length >= 2) {
      const firstHalf = recentTrend.slice(0, Math.floor(recentTrend.length / 2));
      const secondHalf = recentTrend.slice(Math.floor(recentTrend.length / 2));

      const firstAvg = firstHalf.reduce((sum, i) => sum + i.score, 0) / firstHalf.length;
      const secondAvg = secondHalf.reduce((sum, i) => sum + i.score, 0) / secondHalf.length;

      improvementRate = Math.round(((secondAvg - firstAvg) / firstAvg) * 100);
    }

    // Strengths and weaknesses analysis
    const allStrengths = {};
    const allWeaknesses = {};

    completedInterviews.forEach(interview => {
      if (interview.aiSummary) {
        interview.aiSummary.keyStrengths?.forEach(strength => {
          allStrengths[strength] = (allStrengths[strength] || 0) + 1;
        });
        interview.aiSummary.areasForImprovement?.forEach(weakness => {
          allWeaknesses[weakness] = (allWeaknesses[weakness] || 0) + 1;
        });
      }
    });

    const topStrengths = Object.entries(allStrengths)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([strength, count]) => ({ strength, count }));

    const topWeaknesses = Object.entries(allWeaknesses)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([weakness, count]) => ({ weakness, count }));

    res.json({
      totalInterviews,
      averageScore,
      totalTimeSpent,
      improvementRate,
      performanceByType,
      performanceByDifficulty,
      recentTrend,
      topStrengths,
      topWeaknesses
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get performance trends over time
router.get('/trends', auth, async (req, res) => {
  try {
    const { period = '30d' } = req.query;

    const daysMap = {
      '7d': 7,
      '30d': 30,
      '90d': 90,
      '1y': 365
    };

    const days = daysMap[period] || 30;
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const interviews = await Interview.find({
      userId: req.userId,
      status: 'completed',
      completedAt: { $gte: startDate }
    }).sort({ completedAt: 1 });

    const trends = interviews.map(interview => ({
      date: interview.completedAt,
      score: interview.overallScore,
      type: interview.type,
      difficulty: interview.difficulty,
      duration: interview.duration
    }));

    res.json({ trends });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get detailed question analytics
router.get('/questions', auth, async (req, res) => {
  try {
    const interviews = await Interview.find({
      userId: req.userId,
      status: 'completed'
    });

    const questionStats = {};

    interviews.forEach(interview => {
      interview.questions.forEach(q => {
        if (q.aiEvaluation && q.aiEvaluation.score) {
          if (!questionStats[q.question]) {
            questionStats[q.question] = {
              attempts: 0,
              totalScore: 0,
              averageScore: 0,
              bestScore: 0,
              averageTime: 0,
              totalTime: 0
            };
          }

          const stats = questionStats[q.question];
          stats.attempts++;
          stats.totalScore += q.aiEvaluation.score;
          stats.totalTime += q.timeSpent;
          stats.bestScore = Math.max(stats.bestScore, q.aiEvaluation.score);
        }
      });
    });

    Object.keys(questionStats).forEach(question => {
      const stats = questionStats[question];
      stats.averageScore = Math.round(stats.totalScore / stats.attempts);
      stats.averageTime = Math.round(stats.totalTime / stats.attempts);
      delete stats.totalScore;
      delete stats.totalTime;
    });

    const topQuestions = Object.entries(questionStats)
      .sort((a, b) => b[1].averageScore - a[1].averageScore)
      .slice(0, 10)
      .map(([question, stats]) => ({ question, ...stats }));

    const strugglingQuestions = Object.entries(questionStats)
      .sort((a, b) => a[1].averageScore - b[1].averageScore)
      .slice(0, 10)
      .map(([question, stats]) => ({ question, ...stats }));

    res.json({
      topQuestions,
      strugglingQuestions,
      totalQuestionsAnswered: Object.keys(questionStats).length
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
