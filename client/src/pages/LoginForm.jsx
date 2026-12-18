import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export default function LoginForm({ onAuthSuccess }) {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await axios.post(`${API_BASE}/api/auth/login`, {
        email: email.trim(),
        password,
      });
      if (onAuthSuccess) {
        onAuthSuccess(res.data, email.trim());
      }
      navigate('/');
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.response?.data?.error ||
          'Invalid email or password.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="im-auth-shell">
      <div className="im-auth-box">
        <div style={{ textAlign: 'center', marginBottom: '18px' }}>
          <h2 className="im-brand" style={{ margin: 0 }}>
            <span>i</span>Movies
          </h2>
          <p style={{ margin: '6px 0 0', fontWeight: 600, fontSize: '1.05rem' }}>
            Login
          </p>
        </div>

        {error && (
          <p style={{ color: '#fb7185', fontSize: '0.85rem', margin: '0 0 12px', textAlign: 'center' }}>
            {error}
          </p>
        )}

        <form onSubmit={handleSubmit}>
          <div className="im-field">
            <label htmlFor="im-login-email">Email</label>
            <input
              id="im-login-email"
              type="email"
              className="im-input"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="im-field">
            <label htmlFor="im-login-password">Password</label>
            <input
              id="im-login-password"
              type={showPassword ? 'text' : 'password'}
              className="im-input"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <label
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '7px',
              fontSize: '0.82rem',
              color: 'var(--text-secondary)',
              marginBottom: '16px',
              cursor: 'pointer',
            }}
          >
            <input
              type="checkbox"
              checked={showPassword}
              onChange={(e) => setShowPassword(e.target.checked)}
            />
            Show Password
          </label>

          <div style={{ textAlign: 'center' }}>
            <button
              type="submit"
              className="im-btn-pink"
              style={{ minWidth: '100px' }}
              disabled={loading}
            >
              {loading ? 'Submitting...' : 'Submit'}
            </button>
          </div>
        </form>

        <p
          style={{
            marginTop: '18px',
            marginBottom: 0,
            textAlign: 'center',
            fontSize: '0.82rem',
            color: 'var(--text-secondary)',
          }}
        >
          Create an account?{' '}
          <Link to="/register" style={{ color: 'var(--accent-pink)', fontWeight: 600 }}>
            Register
          </Link>
        </p>
      </div>
    </div>
  );
}