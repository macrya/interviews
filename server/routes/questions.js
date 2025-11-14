const express = require('express');
const OpenAI = require('openai');
const Question = require('../models/Question');
const { auth, premium } = require('../middleware/auth');

const router = express.Router();
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

// Generate questions using AI
router.post('/generate', auth, async (req, res) => {
  try {
    const { type, difficulty, targetRole, count = 5, category } = req.body;

    const prompt = `Generate ${count} ${difficulty} ${type} interview questions for a ${targetRole} position${category ? ` in the ${category} category` : ''}.

For each question, provide:
1. The question text
2. Key evaluation criteria (3-5 points)
3. A brief sample answer outline

Format the response as a JSON array of questions.`;

    const completion = await openai.chat.completions.create({
      model: "gpt-4",
      messages: [
        {
          role: "system",
          content: "You are an expert technical interviewer. Generate high-quality, realistic interview questions that assess both technical knowledge and problem-solving skills."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      response_format: { type: "json_object" }
    });

    const generatedQuestions = JSON.parse(completion.choices[0].message.content);

    // Save questions to database
    const questions = await Promise.all(
      (generatedQuestions.questions || []).map(async (q) => {
        const question = new Question({
          question: q.question,
          type,
          difficulty,
          category: category || 'general',
          targetRole,
          tags: q.tags || [],
          sampleAnswer: q.sampleAnswer,
          evaluationCriteria: q.evaluationCriteria,
          createdBy: 'ai'
        });
        return await question.save();
      })
    );

    res.json({ questions });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get questions by filters
router.get('/', auth, async (req, res) => {
  try {
    const { type, difficulty, targetRole, category, limit = 10 } = req.query;

    const filter = {};
    if (type) filter.type = type;
    if (difficulty) filter.difficulty = difficulty;
    if (targetRole) filter.targetRole = targetRole;
    if (category) filter.category = category;

    // Free users can't access premium questions
    if (req.user.subscription === 'free') {
      filter.isPremium = false;
    }

    const questions = await Question.find(filter)
      .limit(parseInt(limit))
      .sort({ createdAt: -1 });

    res.json({ questions });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get random question
router.get('/random', auth, async (req, res) => {
  try {
    const { type, difficulty, targetRole } = req.query;

    const filter = {};
    if (type) filter.type = type;
    if (difficulty) filter.difficulty = difficulty;
    if (targetRole) filter.targetRole = targetRole;
    if (req.user.subscription === 'free') {
      filter.isPremium = false;
    }

    const count = await Question.countDocuments(filter);
    const random = Math.floor(Math.random() * count);
    const question = await Question.findOne(filter).skip(random);

    res.json({ question });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create custom question (premium feature)
router.post('/', auth, premium, async (req, res) => {
  try {
    const { question, type, difficulty, category, targetRole, tags, sampleAnswer, evaluationCriteria } = req.body;

    const newQuestion = new Question({
      question,
      type,
      difficulty,
      category,
      targetRole,
      tags,
      sampleAnswer,
      evaluationCriteria,
      isPremium: true,
      createdBy: req.user.role === 'recruiter' ? 'recruiter' : 'admin'
    });

    await newQuestion.save();
    res.status(201).json({ question: newQuestion });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
