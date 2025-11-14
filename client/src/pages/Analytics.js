import React, { useState, useEffect } from 'react';

function Analytics({ user }) {
  const [dashboard, setDashboard] = useState(null);
  const [period, setPeriod] = useState('30d');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalytics();
  }, [period]);

  const fetchAnalytics = async () => {
    try {
      const token = localStorage.getItem('token');

      const [dashboardRes, trendsRes] = await Promise.all([
        fetch('/api/analytics/dashboard', {
          headers: { 'Authorization': `Bearer ${token}` }
        }),
        fetch(`/api/analytics/trends?period=${period}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        })
      ]);

      if (dashboardRes.ok) {
        const dashboardData = await dashboardRes.json();
        setDashboard(dashboardData);
      }
    } catch (error) {
      console.error('Error fetching analytics:', error);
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

  if (!dashboard || dashboard.totalInterviews === 0) {
    return (
      <div className="container">
        <h1 style={{ marginBottom: '32px' }}>Analytics</h1>
        <div className="card" style={{ textAlign: 'center', padding: '64px' }}>
          <h2 style={{ marginBottom: '16px' }}>No data yet</h2>
          <p style={{ color: '#6B7280' }}>
            Complete some interviews to see your analytics
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
        <h1>Performance Analytics</h1>
        <select
          className="select"
          value={period}
          onChange={(e) => setPeriod(e.target.value)}
          style={{ width: 'auto', marginBottom: 0 }}
        >
          <option value="7d">Last 7 days</option>
          <option value="30d">Last 30 days</option>
          <option value="90d">Last 90 days</option>
          <option value="1y">Last year</option>
        </select>
      </div>

      <div className="grid grid-3">
        <div className="stat-card">
          <div className="stat-value">{dashboard.totalInterviews}</div>
          <div className="stat-label">Total Interviews</div>
        </div>
        <div className="stat-card" style={{ background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)' }}>
          <div className="stat-value">{dashboard.averageScore}%</div>
          <div className="stat-label">Average Score</div>
        </div>
        <div className="stat-card" style={{ background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)' }}>
          <div className="stat-value">
            {dashboard.improvementRate > 0 ? '+' : ''}{dashboard.improvementRate}%
          </div>
          <div className="stat-label">Improvement Rate</div>
        </div>
      </div>

      <div className="grid grid-2" style={{ marginTop: '32px' }}>
        <div className="card">
          <h2 style={{ marginBottom: '24px' }}>Performance by Type</h2>
          {Object.entries(dashboard.performanceByType).map(([type, data]) => (
            <div key={type} style={{ marginBottom: '16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <span style={{ fontWeight: 600, textTransform: 'capitalize' }}>{type}</span>
                <span style={{ fontWeight: 'bold', color: '#4F46E5' }}>{data.averageScore}%</span>
              </div>
              <div style={{ width: '100%', height: '8px', background: '#E5E7EB', borderRadius: '4px', overflow: 'hidden' }}>
                <div
                  style={{
                    width: `${data.averageScore}%`,
                    height: '100%',
                    background: '#4F46E5'
                  }}
                ></div>
              </div>
              <div style={{ fontSize: '14px', color: '#6B7280', marginTop: '4px' }}>
                {data.count} interview{data.count !== 1 ? 's' : ''}
              </div>
            </div>
          ))}
        </div>

        <div className="card">
          <h2 style={{ marginBottom: '24px' }}>Performance by Difficulty</h2>
          {Object.entries(dashboard.performanceByDifficulty).map(([difficulty, data]) => (
            <div key={difficulty} style={{ marginBottom: '16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <span style={{ fontWeight: 600, textTransform: 'capitalize' }}>{difficulty}</span>
                <span style={{ fontWeight: 'bold', color: '#4F46E5' }}>{data.averageScore}%</span>
              </div>
              <div style={{ width: '100%', height: '8px', background: '#E5E7EB', borderRadius: '4px', overflow: 'hidden' }}>
                <div
                  style={{
                    width: `${data.averageScore}%`,
                    height: '100%',
                    background: difficulty === 'easy' ? '#059669' : difficulty === 'medium' ? '#D97706' : '#DC2626'
                  }}
                ></div>
              </div>
              <div style={{ fontSize: '14px', color: '#6B7280', marginTop: '4px' }}>
                {data.count} interview{data.count !== 1 ? 's' : ''}
              </div>
            </div>
          ))}
        </div>
      </div>

      {dashboard.recentTrend && dashboard.recentTrend.length > 0 && (
        <div className="card" style={{ marginTop: '32px' }}>
          <h2 style={{ marginBottom: '24px' }}>Recent Performance Trend</h2>
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: '8px', height: '200px', padding: '20px 0' }}>
            {dashboard.recentTrend.map((data, index) => (
              <div
                key={index}
                style={{
                  flex: 1,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '8px'
                }}
              >
                <div style={{ fontSize: '12px', fontWeight: 'bold', color: '#4F46E5' }}>
                  {data.score}%
                </div>
                <div
                  style={{
                    width: '100%',
                    height: `${data.score * 1.5}px`,
                    background: '#4F46E5',
                    borderRadius: '4px 4px 0 0',
                    transition: 'height 0.3s'
                  }}
                ></div>
                <div style={{ fontSize: '10px', color: '#6B7280', textAlign: 'center' }}>
                  {new Date(data.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {dashboard.topStrengths && dashboard.topStrengths.length > 0 && (
        <div className="grid grid-2" style={{ marginTop: '32px' }}>
          <div className="card" style={{ background: '#ECFDF5' }}>
            <h2 style={{ marginBottom: '24px', color: '#059669' }}>Top Strengths</h2>
            {dashboard.topStrengths.map((item, index) => (
              <div key={index} style={{ marginBottom: '12px', display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#065F46' }}>{item.strength}</span>
                <span className="badge badge-success">{item.count}x</span>
              </div>
            ))}
          </div>

          <div className="card" style={{ background: '#FEF3C7' }}>
            <h2 style={{ marginBottom: '24px', color: '#D97706' }}>Areas to Improve</h2>
            {dashboard.topWeaknesses.map((item, index) => (
              <div key={index} style={{ marginBottom: '12px', display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#92400E' }}>{item.weakness}</span>
                <span className="badge badge-warning">{item.count}x</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default Analytics;
