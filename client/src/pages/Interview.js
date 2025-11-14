import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';

function Interview({ user }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [interview, setInterview] = useState(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answer, setAnswer] = useState('');
  const [startTime, setStartTime] = useState(Date.now());
  const [interviewStartTime] = useState(Date.now());
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    fetchInterview();
  }, [id]);

  useEffect(() => {
    setStartTime(Date.now());
    setAnswer('');
    setFeedback(null);
  }, [currentQuestionIndex]);

  const fetchInterview = async () => {
    try {
      const response = await fetch(`/api/interviews/${id}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setInterview(data.interview);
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

  const handleSubmitAnswer = async () => {
    if (!answer.trim()) {
      alert('Please provide an answer before submitting');
      return;
    }

    setSubmitting(true);

    try {
      const timeSpent = Math.floor((Date.now() - startTime) / 1000);
      const currentQuestion = interview.questions[currentQuestionIndex];

      const response = await fetch(`/api/interviews/${id}/answer`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          questionId: currentQuestion._id,
          answer,
          timeSpent
        })
      });

      if (response.ok) {
        const data = await response.json();
        setFeedback(data.evaluation);
      }
    } catch (error) {
      console.error('Error submitting answer:', error);
      alert('Failed to submit answer. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleNextQuestion = () => {
    if (currentQuestionIndex < interview.questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    } else {
      handleCompleteInterview();
    }
  };

  const handleCompleteInterview = async () => {
    try {
      const duration = Math.floor((Date.now() - interviewStartTime) / 1000);

      const response = await fetch(`/api/interviews/${id}/complete`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ duration })
      });

      if (response.ok) {
        navigate(`/interview/${id}/results`);
      }
    } catch (error) {
      console.error('Error completing interview:', error);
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

  const currentQuestion = interview.questions[currentQuestionIndex];
  const progress = ((currentQuestionIndex + 1) / interview.questions.length) * 100;

  return (
    <div className="container" style={{ maxWidth: '900px' }}>
      <div style={{ marginBottom: '32px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <h1>{interview.title}</h1>
          <span className="badge badge-info">
            Question {currentQuestionIndex + 1} of {interview.questions.length}
          </span>
        </div>
        <div style={{ width: '100%', height: '8px', background: '#E5E7EB', borderRadius: '4px', overflow: 'hidden' }}>
          <div
            style={{
              width: `${progress}%`,
              height: '100%',
              background: '#4F46E5',
              transition: 'width 0.3s'
            }}
          ></div>
        </div>
      </div>

      <div className="card">
        <h2 style={{ marginBottom: '24px', color: '#4F46E5' }}>Question {currentQuestionIndex + 1}</h2>
        <p style={{ fontSize: '18px', lineHeight: '1.6', marginBottom: '32px' }}>
          {currentQuestion.question}
        </p>

        {!feedback ? (
          <>
            <label className="label">Your Answer</label>
            <textarea
              className="textarea"
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              placeholder="Type your answer here..."
              style={{ minHeight: '200px' }}
              disabled={submitting}
            />

            <button
              onClick={handleSubmitAnswer}
              className="btn btn-primary"
              style={{ width: '100%' }}
              disabled={submitting}
            >
              {submitting ? 'Evaluating your answer...' : 'Submit Answer'}
            </button>
          </>
        ) : (
          <>
            <div className="alert alert-success">
              <strong>Answer submitted!</strong> Here's your feedback:
            </div>

            <div style={{ marginTop: '24px', padding: '24px', background: '#F9FAFB', borderRadius: '8px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                <h3>Your Score</h3>
                <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#4F46E5' }}>
                  {feedback.score}/100
                </div>
              </div>

              <div style={{ marginBottom: '24px' }}>
                <h4 style={{ marginBottom: '8px', color: '#059669' }}>Strengths</h4>
                <ul style={{ paddingLeft: '24px' }}>
                  {feedback.strengths.map((strength, index) => (
                    <li key={index} style={{ marginBottom: '4px' }}>{strength}</li>
                  ))}
                </ul>
              </div>

              <div style={{ marginBottom: '24px' }}>
                <h4 style={{ marginBottom: '8px', color: '#DC2626' }}>Areas for Improvement</h4>
                <ul style={{ paddingLeft: '24px' }}>
                  {feedback.improvements.map((improvement, index) => (
                    <li key={index} style={{ marginBottom: '4px' }}>{improvement}</li>
                  ))}
                </ul>
              </div>

              <div>
                <h4 style={{ marginBottom: '8px' }}>Overall Feedback</h4>
                <p style={{ lineHeight: '1.6' }}>{feedback.feedback}</p>
              </div>
            </div>

            <button
              onClick={handleNextQuestion}
              className="btn btn-primary"
              style={{ width: '100%', marginTop: '24px' }}
            >
              {currentQuestionIndex < interview.questions.length - 1
                ? 'Next Question'
                : 'Complete Interview'}
            </button>
          </>
        )}
      </div>
    </div>
  );
}

export default Interview;
