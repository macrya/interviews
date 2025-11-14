import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';

function InterviewResults({ user }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [interview, setInterview] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchInterview();
  }, [id]);

  const fetchInterview = async () => {
    try {
      const response = await fetch(`/api/interviews/${id}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        if (data.interview.status !== 'completed') {
          navigate(`/interview/${id}`);
        } else {
          setInterview(data.interview);
        }
      } else {
        navigate('/');
      }
    } catch (error) {
      console.error('Error fetching interview:', error);
      navigate('/');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
      </div>
    );
  }

  if (!interview) {
    return null;
  }

  const getScoreColor = (score) => {
    if (score >= 80) return '#059669';
    if (score >= 60) return '#D97706';
    return '#DC2626';
  };

  return (
    <div className="container" style={{ maxWidth: '1000px' }}>
      <div style={{ textAlign: 'center', marginBottom: '48px' }}>
        <h1 style={{ marginBottom: '16px' }}>Interview Complete!</h1>
        <p style={{ fontSize: '18px', color: '#6B7280' }}>
          Great job completing "{interview.title}"
        </p>
      </div>

      <div className="card" style={{ textAlign: 'center', marginBottom: '32px' }}>
        <h2 style={{ marginBottom: '16px' }}>Overall Score</h2>
        <div style={{
          fontSize: '72px',
          fontWeight: 'bold',
          color: getScoreColor(interview.overallScore),
          marginBottom: '8px'
        }}>
          {interview.overallScore}%
        </div>
        <p style={{ color: '#6B7280' }}>
          Based on {interview.questions.length} questions
        </p>
      </div>

      {interview.aiSummary && (
        <>
          <div className="card" style={{ marginBottom: '32px' }}>
            <h2 style={{ marginBottom: '16px' }}>Overall Feedback</h2>
            <p style={{ lineHeight: '1.6', fontSize: '16px' }}>
              {interview.aiSummary.overallFeedback}
            </p>
          </div>

          <div className="grid grid-2" style={{ marginBottom: '32px' }}>
            <div className="card" style={{ background: '#ECFDF5' }}>
              <h3 style={{ marginBottom: '16px', color: '#059669' }}>Key Strengths</h3>
              <ul style={{ paddingLeft: '24px' }}>
                {interview.aiSummary.keyStrengths?.map((strength, index) => (
                  <li key={index} style={{ marginBottom: '8px', color: '#065F46' }}>
                    {strength}
                  </li>
                ))}
              </ul>
            </div>

            <div className="card" style={{ background: '#FEF3C7' }}>
              <h3 style={{ marginBottom: '16px', color: '#D97706' }}>Areas for Improvement</h3>
              <ul style={{ paddingLeft: '24px' }}>
                {interview.aiSummary.areasForImprovement?.map((area, index) => (
                  <li key={index} style={{ marginBottom: '8px', color: '#92400E' }}>
                    {area}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="card" style={{ marginBottom: '32px' }}>
            <h2 style={{ marginBottom: '16px' }}>Recommendations</h2>
            <ul style={{ paddingLeft: '24px' }}>
              {interview.aiSummary.recommendations?.map((recommendation, index) => (
                <li key={index} style={{ marginBottom: '12px', lineHeight: '1.6' }}>
                  {recommendation}
                </li>
              ))}
            </ul>
          </div>
        </>
      )}

      <div className="card">
        <h2 style={{ marginBottom: '24px' }}>Question-by-Question Breakdown</h2>
        {interview.questions.map((question, index) => (
          <div
            key={question._id}
            style={{
              padding: '20px',
              background: '#F9FAFB',
              borderRadius: '8px',
              marginBottom: '16px'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '12px' }}>
              <div style={{ flex: 1 }}>
                <strong>Question {index + 1}:</strong> {question.question}
              </div>
              {question.aiEvaluation && (
                <div style={{
                  fontSize: '24px',
                  fontWeight: 'bold',
                  color: getScoreColor(question.aiEvaluation.score),
                  marginLeft: '16px'
                }}>
                  {question.aiEvaluation.score}/100
                </div>
              )}
            </div>

            {question.aiEvaluation && (
              <>
                <p style={{ marginBottom: '12px', color: '#6B7280' }}>
                  <strong>Your Answer:</strong> {question.userAnswer}
                </p>
                <p style={{ marginBottom: '12px' }}>
                  <strong>Feedback:</strong> {question.aiEvaluation.feedback}
                </p>
              </>
            )}
          </div>
        ))}
      </div>

      <div style={{ display: 'flex', gap: '16px', marginTop: '32px' }}>
        <Link to="/interview/new" style={{ flex: 1 }}>
          <button className="btn btn-primary" style={{ width: '100%' }}>
            Start Another Interview
          </button>
        </Link>
        <Link to="/analytics" style={{ flex: 1 }}>
          <button className="btn btn-secondary" style={{ width: '100%' }}>
            View Analytics
          </button>
        </Link>
        <Link to="/" style={{ flex: 1 }}>
          <button className="btn btn-secondary" style={{ width: '100%' }}>
            Back to Dashboard
          </button>
        </Link>
      </div>
    </div>
  );
}

export default InterviewResults;
