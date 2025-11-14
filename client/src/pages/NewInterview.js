import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

function NewInterview({ user }) {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    title: '',
    type: 'technical',
    difficulty: 'medium',
    targetRole: '',
    questionCount: 5
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await fetch('/api/interviews/start', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(formData)
      });

      const data = await response.json();

      if (response.ok) {
        navigate(`/interview/${data.interview.id}`);
      } else {
        setError(data.error || 'Failed to start interview');
      }
    } catch (error) {
      setError('An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container" style={{ maxWidth: '800px' }}>
      <h1 style={{ marginBottom: '32px' }}>Start New Interview</h1>

      {user.subscription === 'free' && (
        <div className="alert alert-info" style={{ marginBottom: '24px' }}>
          Free users are limited to 5 interviews per month. Upgrade to Premium for unlimited interviews!
        </div>
      )}

      {error && (
        <div className="alert alert-error">{error}</div>
      )}

      <div className="card">
        <form onSubmit={handleSubmit}>
          <label className="label">Interview Title</label>
          <input
            type="text"
            name="title"
            className="input"
            placeholder="e.g., Senior Software Engineer Practice"
            value={formData.title}
            onChange={handleChange}
            required
          />

          <label className="label">Interview Type</label>
          <select
            name="type"
            className="select"
            value={formData.type}
            onChange={handleChange}
            required
          >
            <option value="technical">Technical</option>
            <option value="behavioral">Behavioral</option>
            <option value="system-design">System Design</option>
            <option value="coding">Coding</option>
            <option value="mixed">Mixed</option>
          </select>

          <label className="label">Difficulty Level</label>
          <select
            name="difficulty"
            className="select"
            value={formData.difficulty}
            onChange={handleChange}
            required
          >
            <option value="easy">Easy</option>
            <option value="medium">Medium</option>
            <option value="hard">Hard</option>
          </select>

          <label className="label">Target Role</label>
          <input
            type="text"
            name="targetRole"
            className="input"
            placeholder="e.g., Software Engineer, Data Scientist"
            value={formData.targetRole}
            onChange={handleChange}
            required
          />

          <label className="label">Number of Questions</label>
          <select
            name="questionCount"
            className="select"
            value={formData.questionCount}
            onChange={handleChange}
            required
          >
            <option value="3">3 questions (~15 minutes)</option>
            <option value="5">5 questions (~25 minutes)</option>
            <option value="7">7 questions (~35 minutes)</option>
            <option value="10">10 questions (~50 minutes)</option>
          </select>

          <div style={{ display: 'flex', gap: '16px', marginTop: '32px' }}>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => navigate('/')}
              style={{ flex: 1 }}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading}
              style={{ flex: 1 }}
            >
              {loading ? 'Starting Interview...' : 'Start Interview'}
            </button>
          </div>
        </form>
      </div>

      <div className="card" style={{ marginTop: '24px', background: '#F0F9FF' }}>
        <h3 style={{ marginBottom: '16px', color: '#1E40AF' }}>Tips for Your Interview</h3>
        <ul style={{ paddingLeft: '24px', color: '#1E40AF' }}>
          <li>Find a quiet space where you won't be interrupted</li>
          <li>Take your time to think through each question</li>
          <li>Explain your thought process clearly</li>
          <li>Don't worry if you don't know the answer - learning is part of the process</li>
          <li>Review the AI feedback carefully to improve</li>
        </ul>
      </div>
    </div>
  );
}

export default NewInterview;
