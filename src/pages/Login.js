// pages/Login.js
// Simple login page. In a real app, this would call an auth API.
// For this demo, we use hardcoded credentials.

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

function Login() {
  const navigate = useNavigate();

  // State for form fields
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });

  // State for error message
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Handle input changes
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError(''); // Clear error when user types
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault(); // Prevent page refresh
    setLoading(true);

    // Demo credentials (replace with real API call in production)
    const DEMO_EMAIL = 'admin@ems.com';
    const DEMO_PASSWORD = 'admin123';

    // Simulate a short delay (like a real API call)
    await new Promise(resolve => setTimeout(resolve, 800));

    if (formData.email === DEMO_EMAIL && formData.password === DEMO_PASSWORD) {
      // Store login state in localStorage
      localStorage.setItem('isLoggedIn', 'true');
      localStorage.setItem('user', JSON.stringify({ email: formData.email, name: 'Admin User' }));
      navigate('/dashboard'); // Redirect to dashboard
    } else {
      setError('Invalid email or password. Try: admin@ems.com / admin123');
    }

    setLoading(false);
  };

  return (
    <div className="login-page">
      <div className="login-card">
        {/* Logo */}
        <div className="login-logo">
          <span className="icon">👥</span>
          <h1>Employee Management</h1>
          <p>Sign in to your account</p>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="alert alert-danger">
            ⚠️ {error}
          </div>
        )}

        {/* Login Form */}
        <form className="login-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="email">Email Address</label>
            <input
              type="email"
              id="email"
              name="email"
              placeholder="admin@ems.com"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              type="password"
              id="password"
              name="password"
              placeholder="Enter your password"
              value={formData.password}
              onChange={handleChange}
              required
            />
          </div>

          <button type="submit" className="login-btn" disabled={loading}>
            {loading ? '⏳ Signing in...' : '🔐 Sign In'}
          </button>
        </form>

        {/* Demo hint */}
        <p style={{ 
          textAlign: 'center', 
          fontSize: '0.8rem', 
          color: '#94a3b8',
          marginTop: '20px' 
        }}>
          Demo: admin@ems.com / admin123
        </p>
      </div>
    </div>
  );
}

export default Login;
