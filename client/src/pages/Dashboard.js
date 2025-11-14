import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

function Dashboard({ user }) {
  const [interviews, setInterviews] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const token = localStorage.getItem('token');

      const [interviewsRes, statsRes] = await Promise.all([
        fetch('/api/interviews?limit=5', {
          headers: { 'Authorization': `Bearer ${token}` }
        }),
        fetch('/api/analytics/dashboard', {
          headers: { 'Authorization': `Bearer ${token}` }
        })
      ]);

      if (interviewsRes.ok && statsRes.ok) {
        const interviewsData = await interviewsRes.json();
        const statsData = await statsRes.json();
        setInterviews(interviewsData.interviews);
        setStats(statsData);
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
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

  return (
    <div className="container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
        <div>
          <h1>Welcome back, {user.name}!</h1>
          <p style={{ color: '#6B7280', marginTop: '8px' }}>
            Ready to practice your interview skills?
          </p>
        </div>
        <Link to="/interview/new">
          <button className="btn btn-primary">Start New Interview</button>
        </Link>
      </div>

      {stats && stats.totalInterviews > 0 ? (
        <>
          <div className="grid grid-3">
            <div className="stat-card">
              <div className="stat-value">{stats.totalInterviews}</div>
              <div className="stat-label">Total Interviews</div>
            </div>
            <div className="stat-card" style={{ background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)' }}>
              <div className="stat-value">{stats.averageScore}%</div>
              <div className="stat-label">Average Score</div>
            </div>
            <div className="stat-card" style={{ background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)' }}>
              <div className="stat-value">
                {stats.improvementRate > 0 ? '+' : ''}{stats.improvementRate}%
              </div>
              <div className="stat-label">Improvement Rate</div>
            </div>
          </div>

          <div className="card" style={{ marginTop: '32px' }}>
            <h2 style={{ marginBottom: '24px' }}>Performance by Type</h2>
            <div className="grid grid-2">
              {Object.entries(stats.performanceByType).map(([type, data]) => (
                <div key={type} style={{ padding: '16px', background: '#F9FAFB', borderRadius: '8px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <div style={{ fontWeight: 600, textTransform: 'capitalize', marginBottom: '4px' }}>
                        {type}
                      </div>
                      <div style={{ fontSize: '14px', color: '#6B7280' }}>
                        {data.count} interview{data.count !== 1 ? 's' : ''}
                      </div>
                    </div>
                    <div style={{ fontSize: '28px', fontWeight: 'bold', color: '#4F46E5' }}>
                      {data.averageScore}%
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      ) : (
        <div className="card" style={{ textAlign: 'center', padding: '64px' }}>
          <h2 style={{ marginBottom: '16px' }}>No interviews yet</h2>
          <p style={{ color: '#6B7280', marginBottom: '32px' }}>
            Start your first interview to begin tracking your progress
          </p>
          <Link to="/interview/new">
            <button className="btn btn-primary">Start Your First Interview</button>
          </Link>
        </div>
      )}

      {interviews.length > 0 && (
        <div className="card" style={{ marginTop: '32px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
            <h2>Recent Interviews</h2>
            <Link to="/analytics" className="nav-link">View all</Link>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {interviews.map(interview => (
              <div
                key={interview._id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '16px',
                  background: '#F9FAFB',
                  borderRadius: '8px'
                }}
              >
                <div>
                  <div style={{ fontWeight: 600, marginBottom: '4px' }}>{interview.title}</div>
                  <div style={{ fontSize: '14px', color: '#6B7280' }}>
                    {interview.type} • {interview.difficulty} • {interview.targetRole}
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                  {interview.status === 'completed' && interview.overallScore && (
                    <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#4F46E5' }}>
                      {interview.overallScore}%
                    </div>
                  )}
                  <span className={`badge badge-${
                    interview.status === 'completed' ? 'success' :
                    interview.status === 'in-progress' ? 'warning' : 'info'
                  }`}>
                    {interview.status}
                  </span>
                  {interview.status === 'completed' && (
                    <Link to={`/interview/${interview._id}/results`}>
                      <button className="btn btn-secondary" style={{ padding: '8px 16px' }}>
                        View Results
                      </button>
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default Dashboard;
