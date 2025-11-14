import React, { useState, useEffect } from 'react';

function Premium({ user }) {
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPlans();
  }, []);

  const fetchPlans = async () => {
    try {
      const response = await fetch('/api/premium/plans');
      if (response.ok) {
        const data = await response.json();
        setPlans(data.plans);
      }
    } catch (error) {
      console.error('Error fetching plans:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleUpgrade = async (planId) => {
    try {
      const response = await fetch('/api/premium/checkout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ planId })
      });

      if (response.ok) {
        const data = await response.json();
        // In a real implementation, redirect to Stripe checkout
        alert('Checkout would redirect to payment page. This is a demo.');
      }
    } catch (error) {
      console.error('Error creating checkout:', error);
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
      <div style={{ textAlign: 'center', marginBottom: '48px' }}>
        <h1 style={{ marginBottom: '16px' }}>Upgrade Your Interview Coaching</h1>
        <p style={{ fontSize: '18px', color: '#6B7280' }}>
          Choose the plan that fits your needs
        </p>
      </div>

      {user.subscription !== 'free' && (
        <div className="alert alert-success" style={{ marginBottom: '32px', textAlign: 'center' }}>
          You are currently on the <strong>{user.subscription}</strong> plan
        </div>
      )}

      <div className="grid grid-3">
        {plans.map((plan) => (
          <div
            key={plan.id}
            className="card"
            style={{
              textAlign: 'center',
              border: plan.id === 'premium' ? '2px solid #4F46E5' : 'none',
              position: 'relative'
            }}
          >
            {plan.id === 'premium' && (
              <div style={{
                position: 'absolute',
                top: '-12px',
                left: '50%',
                transform: 'translateX(-50%)',
                background: '#4F46E5',
                color: 'white',
                padding: '4px 16px',
                borderRadius: '12px',
                fontSize: '12px',
                fontWeight: 'bold'
              }}>
                POPULAR
              </div>
            )}

            <h2 style={{ marginBottom: '16px', color: plan.id === 'free' ? '#6B7280' : '#4F46E5' }}>
              {plan.name}
            </h2>

            <div style={{ marginBottom: '24px' }}>
              <span style={{ fontSize: '48px', fontWeight: 'bold' }}>
                ${plan.price}
              </span>
              {plan.interval !== 'forever' && (
                <span style={{ color: '#6B7280' }}>/{plan.interval}</span>
              )}
            </div>

            <ul style={{ textAlign: 'left', marginBottom: '32px', paddingLeft: '24px' }}>
              {plan.features.map((feature, index) => (
                <li key={index} style={{ marginBottom: '12px', lineHeight: '1.5' }}>
                  {feature}
                </li>
              ))}
            </ul>

            {user.subscription === plan.id ? (
              <button
                className="btn btn-secondary"
                style={{ width: '100%' }}
                disabled
              >
                Current Plan
              </button>
            ) : plan.id === 'free' ? (
              <button
                className="btn btn-secondary"
                style={{ width: '100%' }}
                disabled
              >
                Free Forever
              </button>
            ) : (
              <button
                className="btn btn-primary"
                style={{ width: '100%' }}
                onClick={() => handleUpgrade(plan.id)}
              >
                Upgrade to {plan.name}
              </button>
            )}
          </div>
        ))}
      </div>

      <div className="card" style={{ marginTop: '48px', background: '#F0F9FF' }}>
        <h2 style={{ marginBottom: '16px', color: '#1E40AF' }}>Why Upgrade?</h2>
        <div className="grid grid-2">
          <div>
            <h3 style={{ marginBottom: '12px', color: '#1E40AF' }}>For Candidates</h3>
            <ul style={{ paddingLeft: '24px', color: '#1E40AF' }}>
              <li>Unlimited practice interviews</li>
              <li>Advanced AI feedback and insights</li>
              <li>Custom question creation</li>
              <li>Detailed performance analytics</li>
              <li>Interview recording and playback</li>
            </ul>
          </div>
          <div>
            <h3 style={{ marginBottom: '12px', color: '#1E40AF' }}>For Recruiters</h3>
            <ul style={{ paddingLeft: '24px', color: '#1E40AF' }}>
              <li>Candidate assessment dashboard</li>
              <li>Custom question banks</li>
              <li>Team performance analytics</li>
              <li>API access for integrations</li>
              <li>Priority support</li>
            </ul>
          </div>
        </div>
      </div>

      <div style={{ textAlign: 'center', marginTop: '48px', padding: '32px' }}>
        <p style={{ color: '#6B7280', marginBottom: '16px' }}>
          Have questions about our plans?
        </p>
        <button className="btn btn-secondary">
          Contact Sales
        </button>
      </div>
    </div>
  );
}

export default Premium;
