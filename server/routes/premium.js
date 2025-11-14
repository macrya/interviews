const express = require('express');
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const Interview = require('../models/Interview');
const User = require('../models/User');
const { auth, premium, recruiter } = require('../middleware/auth');

const router = express.Router();

// Get subscription plans
router.get('/plans', async (req, res) => {
  try {
    const plans = [
      {
        id: 'free',
        name: 'Free',
        price: 0,
        interval: 'forever',
        features: [
          '5 interviews per month',
          'Basic question library',
          'Performance tracking',
          'AI-powered feedback'
        ]
      },
      {
        id: 'premium',
        name: 'Premium',
        price: 29.99,
        interval: 'month',
        features: [
          'Unlimited interviews',
          'Advanced question library',
          'Detailed analytics',
          'Priority AI evaluation',
          'Custom question creation',
          'Interview recording',
          'Resume analysis'
        ]
      },
      {
        id: 'enterprise',
        name: 'Enterprise',
        price: 99.99,
        interval: 'month',
        features: [
          'Everything in Premium',
          'Recruiter dashboard',
          'Candidate management',
          'Custom question banks',
          'Team analytics',
          'API access',
          'Dedicated support'
        ]
      }
    ];

    res.json({ plans });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create checkout session
router.post('/checkout', auth, async (req, res) => {
  try {
    const { planId } = req.body;

    const priceMap = {
      premium: 2999, // $29.99 in cents
      enterprise: 9999 // $99.99 in cents
    };

    if (!priceMap[planId]) {
      return res.status(400).json({ error: 'Invalid plan' });
    }

    // Create Stripe checkout session (requires Stripe configuration)
    // This is a placeholder for actual Stripe integration
    const session = {
      id: `mock_session_${Date.now()}`,
      url: `${process.env.CLIENT_URL}/premium/success?session_id=mock_session_${Date.now()}`
    };

    res.json({ sessionId: session.id, checkoutUrl: session.url });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Verify subscription (webhook endpoint)
router.post('/webhook', express.raw({ type: 'application/json' }), async (req, res) => {
  try {
    // Stripe webhook verification would go here
    // For now, this is a placeholder

    res.json({ received: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get recruiter dashboard (enterprise feature)
router.get('/recruiter/candidates', auth, recruiter, async (req, res) => {
  try {
    // Get all candidates who have completed interviews
    const candidates = await User.find({
      role: 'candidate'
    }).select('name email profile createdAt');

    const candidateData = await Promise.all(
      candidates.map(async (candidate) => {
        const interviews = await Interview.find({
          userId: candidate._id,
          status: 'completed'
        });

        const averageScore = interviews.length > 0
          ? Math.round(interviews.reduce((sum, i) => sum + (i.overallScore || 0), 0) / interviews.length)
          : 0;

        return {
          id: candidate._id,
          name: candidate.name,
          email: candidate.email,
          profile: candidate.profile,
          totalInterviews: interviews.length,
          averageScore,
          lastInterviewDate: interviews.length > 0
            ? interviews[interviews.length - 1].completedAt
            : null
        };
      })
    );

    res.json({ candidates: candidateData });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get candidate details (recruiter feature)
router.get('/recruiter/candidates/:candidateId', auth, recruiter, async (req, res) => {
  try {
    const candidate = await User.findById(req.params.candidateId);

    if (!candidate) {
      return res.status(404).json({ error: 'Candidate not found' });
    }

    const interviews = await Interview.find({
      userId: candidate._id,
      status: 'completed'
    }).sort({ completedAt: -1 });

    res.json({
      candidate: {
        id: candidate._id,
        name: candidate.name,
        email: candidate.email,
        profile: candidate.profile
      },
      interviews: interviews.map(i => ({
        id: i._id,
        title: i.title,
        type: i.type,
        difficulty: i.difficulty,
        targetRole: i.targetRole,
        overallScore: i.overallScore,
        completedAt: i.completedAt,
        aiSummary: i.aiSummary
      }))
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Premium feature: Generate custom interview for candidate
router.post('/recruiter/generate-interview', auth, recruiter, async (req, res) => {
  try {
    const { candidateId, role, skills, difficulty } = req.body;

    // This would generate a custom interview based on candidate profile
    res.json({
      message: 'Custom interview generation would be implemented here',
      candidateId,
      role,
      skills,
      difficulty
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
