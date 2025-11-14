import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

function RecruiterDashboard({ user }) {
  const [candidates, setCandidates] = useState([]);
  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const [candidateDetails, setCandidateDetails] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCandidates();
  }, []);

  useEffect(() => {
    if (selectedCandidate) {
      fetchCandidateDetails(selectedCandidate);
    }
  }, [selectedCandidate]);

  const fetchCandidates = async () => {
    try {
      const response = await fetch('/api/premium/recruiter/candidates', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setCandidates(data.candidates);
      }
    } catch (error) {
      console.error('Error fetching candidates:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchCandidateDetails = async (candidateId) => {
    try {
      const response = await fetch(`/api/premium/recruiter/candidates/${candidateId}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setCandidateDetails(data);
      }
    } catch (error) {
      console.error('Error fetching candidate details:', error);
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
      <h1 style={{ marginBottom: '32px' }}>Recruiter Dashboard</h1>

      {candidates.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '64px' }}>
          <h2 style={{ marginBottom: '16px' }}>No candidates yet</h2>
          <p style={{ color: '#6B7280' }}>
            Candidates who complete interviews will appear here
          </p>
        </div>
      ) : (
        <div className="grid grid-2">
          <div className="card">
            <h2 style={{ marginBottom: '24px' }}>Candidates</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {candidates.map((candidate) => (
                <div
                  key={candidate.id}
                  onClick={() => setSelectedCandidate(candidate.id)}
                  style={{
                    padding: '16px',
                    background: selectedCandidate === candidate.id ? '#EEF2FF' : '#F9FAFB',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    border: selectedCandidate === candidate.id ? '2px solid #4F46E5' : 'none'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                    <strong>{candidate.name}</strong>
                    <span style={{ fontSize: '18px', fontWeight: 'bold', color: '#4F46E5' }}>
                      {candidate.averageScore}%
                    </span>
                  </div>
                  <div style={{ fontSize: '14px', color: '#6B7280' }}>
                    {candidate.email}
                  </div>
                  <div style={{ fontSize: '14px', color: '#6B7280', marginTop: '4px' }}>
                    {candidate.totalInterviews} interview{candidate.totalInterviews !== 1 ? 's' : ''}
                  </div>
                  {candidate.profile?.targetRole && (
                    <div style={{ marginTop: '8px' }}>
                      <span className="badge badge-info">{candidate.profile.targetRole}</span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div>
            {candidateDetails ? (
              <>
                <div className="card" style={{ marginBottom: '20px' }}>
                  <h2 style={{ marginBottom: '16px' }}>{candidateDetails.candidate.name}</h2>
                  <div style={{ marginBottom: '12px' }}>
                    <strong>Email:</strong> {candidateDetails.candidate.email}
                  </div>
                  {candidateDetails.candidate.profile?.targetRole && (
                    <div style={{ marginBottom: '12px' }}>
                      <strong>Target Role:</strong> {candidateDetails.candidate.profile.targetRole}
                    </div>
                  )}
                  {candidateDetails.candidate.profile?.yearsOfExperience && (
                    <div style={{ marginBottom: '12px' }}>
                      <strong>Experience:</strong> {candidateDetails.candidate.profile.yearsOfExperience} years
                    </div>
                  )}
                  {candidateDetails.candidate.profile?.skills && (
                    <div>
                      <strong>Skills:</strong>
                      <div style={{ marginTop: '8px', display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                        {candidateDetails.candidate.profile.skills.map((skill, index) => (
                          <span key={index} className="badge badge-info">{skill}</span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <div className="card">
                  <h3 style={{ marginBottom: '16px' }}>Interview History</h3>
                  {candidateDetails.interviews.length === 0 ? (
                    <p style={{ color: '#6B7280' }}>No completed interviews</p>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                      {candidateDetails.interviews.map((interview) => (
                        <div
                          key={interview.id}
                          style={{
                            padding: '16px',
                            background: '#F9FAFB',
                            borderRadius: '8px'
                          }}
                        >
                          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                            <strong>{interview.title}</strong>
                            <span style={{ fontSize: '18px', fontWeight: 'bold', color: '#4F46E5' }}>
                              {interview.overallScore}%
                            </span>
                          </div>
                          <div style={{ fontSize: '14px', color: '#6B7280', marginBottom: '8px' }}>
                            {interview.type} • {interview.difficulty} • {interview.targetRole}
                          </div>
                          <div style={{ fontSize: '14px', color: '#6B7280' }}>
                            {new Date(interview.completedAt).toLocaleDateString()}
                          </div>
                          {interview.aiSummary?.overallFeedback && (
                            <div style={{ marginTop: '12px', padding: '12px', background: 'white', borderRadius: '6px' }}>
                              <strong style={{ fontSize: '12px' }}>AI Summary:</strong>
                              <p style={{ fontSize: '14px', marginTop: '4px' }}>
                                {interview.aiSummary.overallFeedback}
                              </p>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="card" style={{ textAlign: 'center', padding: '64px' }}>
                <p style={{ color: '#6B7280' }}>Select a candidate to view details</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default RecruiterDashboard;
