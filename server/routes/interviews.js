const express = require('express');
const OpenAI = require('openai');
const Interview = require('../models/Interview');
const Question = require('../models/Question');
const { auth } = require('../middleware/auth');

const router = express.Router();
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

// Start a new interview
router.post('/start', auth, async (req, res) => {
  try {
    const { title, type, difficulty, targetRole, questionCount = 5 } = req.body;

    // Get questions for the interview
    const filter = { type, difficulty, targetRole };
    if (req.user.subscription === 'free') {
      filter.isPremium = false;
    }

    const questions = await Question.aggregate([
      { $match: filter },
      { $sample: { size: questionCount } }
    ]);

    if (questions.length === 0) {
      return res.status(404).json({ error: 'No questions found matching criteria' });
    }

    const interview = new Interview({
      userId: req.userId,
      title,
      type,
      difficulty,
      targetRole,
      questions: questions.map(q => ({
        question: q.question,
        userAnswer: '',
        timeSpent: 0
      })),
      duration: 0,
      status: 'in-progress'
    });

    await interview.save();

    res.status(201).json({
      interview: {
        id: interview._id,
        title: interview.title,
        type: interview.type,
        difficulty: interview.difficulty,
        targetRole: interview.targetRole,
        questions: interview.questions.map(q => ({
          question: q.question,
          _id: q._id
        })),
        status: interview.status
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Submit answer to a question
router.post('/:interviewId/answer', auth, async (req, res) => {
  try {
    const { interviewId } = req.params;
    const { questionId, answer, timeSpent } = req.body;

    const interview = await Interview.findOne({
      _id: interviewId,
      userId: req.userId
    });

    if (!interview) {
      return res.status(404).json({ error: 'Interview not found' });
    }

    const question = interview.questions.id(questionId);
    if (!question) {
      return res.status(404).json({ error: 'Question not found' });
    }

    question.userAnswer = answer;
    question.timeSpent = timeSpent;

    // Evaluate answer using AI
    const evaluationPrompt = `Evaluate this interview answer:

Question: ${question.question}
Answer: ${answer}

Provide a JSON response with:
1. score (0-100)
2. feedback (concise overall feedback)
3. strengths (array of 2-3 key strengths)
4. improvements (array of 2-3 areas for improvement)`;

    const completion = await openai.chat.completions.create({
      model: "gpt-4",
      messages: [
        {
          role: "system",
          content: "You are an expert technical interviewer. Evaluate answers fairly and provide constructive feedback."
        },
        {
          role: "user",
          content: evaluationPrompt
        }
      ],
      response_format: { type: "json_object" }
    });

    const evaluation = JSON.parse(completion.choices[0].message.content);

    question.aiEvaluation = {
      score: evaluation.score,
      feedback: evaluation.feedback,
      strengths: evaluation.strengths,
      improvements: evaluation.improvements
    };

    await interview.save();

    res.json({
      evaluation: question.aiEvaluation,
      questionId: question._id
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Complete interview
router.post('/:interviewId/complete', auth, async (req, res) => {
  try {
    const { interviewId } = req.params;
    const { duration } = req.body;

    const interview = await Interview.findOne({
      _id: interviewId,
      userId: req.userId
    });

    if (!interview) {
      return res.status(404).json({ error: 'Interview not found' });
    }

    interview.duration = duration;
    interview.status = 'completed';
    interview.completedAt = new Date();

    // Calculate overall score
    const scores = interview.questions
      .filter(q => q.aiEvaluation && q.aiEvaluation.score)
      .map(q => q.aiEvaluation.score);

    if (scores.length > 0) {
      interview.overallScore = Math.round(
        scores.reduce((a, b) => a + b, 0) / scores.length
      );
    }

    // Generate overall summary using AI
    const answeredQuestions = interview.questions
      .filter(q => q.userAnswer)
      .map(q => `Q: ${q.question}\nA: ${q.userAnswer}\nScore: ${q.aiEvaluation?.score || 'N/A'}`)
      .join('\n\n');

    const summaryPrompt = `Provide an overall interview summary based on these Q&As:

${answeredQuestions}

Overall Score: ${interview.overallScore}

Provide a JSON response with:
1. overallFeedback (comprehensive summary)
2. keyStrengths (array of 3-5 main strengths)
3. areasForImprovement (array of 3-5 areas to work on)
4. recommendations (array of 3-5 specific next steps)`;

    const completion = await openai.chat.completions.create({
      model: "gpt-4",
      messages: [
        {
          role: "system",
          content: "You are an expert career coach. Provide actionable, encouraging feedback."
        },
        {
          role: "user",
          content: summaryPrompt
        }
      ],
      response_format: { type: "json_object" }
    });

    const summary = JSON.parse(completion.choices[0].message.content);
    interview.aiSummary = summary;

    await interview.save();

    res.json({
      interview: {
        id: interview._id,
        overallScore: interview.overallScore,
        aiSummary: interview.aiSummary,
        status: interview.status
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get interview details
router.get('/:interviewId', auth, async (req, res) => {
  try {
    const interview = await Interview.findOne({
      _id: req.params.interviewId,
      userId: req.userId
    });

    if (!interview) {
      return res.status(404).json({ error: 'Interview not found' });
    }

    res.json({ interview });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get user's interviews
router.get('/', auth, async (req, res) => {
  try {
    const { status, limit = 10, skip = 0 } = req.query;

    const filter = { userId: req.userId };
    if (status) filter.status = status;

    const interviews = await Interview.find(filter)
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .skip(parseInt(skip))
      .select('-questions.aiEvaluation -aiSummary');

    const total = await Interview.countDocuments(filter);

    res.json({
      interviews,
      total,
      hasMore: skip + interviews.length < total
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
