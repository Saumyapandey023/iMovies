import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export default function RegisterForm({ onAuthSuccess }) {
  const navigate = useNavigate();
  const [name, setName] = useState('');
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
      const res = await axios.post(`${API_BASE}/api/auth/register`, {
        name: name.trim(),
        email: email.trim(),
        password,
      });
      if (res.data?.token && onAuthSuccess) {
        onAuthSuccess(res.data, email.trim());
        navigate('/');
      } else {
        navigate('/login');
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.response?.data?.error ||
          'Registration failed.'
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
            Register
          </p>
        </div>

        {error && (
          <p style={{ color: '#fb7185', fontSize: '0.85rem', margin: '0 0 12px', textAlign: 'center' }}>
            {error}
          </p>
        )}

        <form onSubmit={handleSubmit}>
          <div className="im-field">
            <label htmlFor="im-reg-name">Name</label>
            <input
              id="im-reg-name"
              type="text"
              className="im-input"
              placeholder="Enter your name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div className="im-field">
            <label htmlFor="im-reg-email">Email</label>
            <input
              id="im-reg-email"
              type="email"
              className="im-input"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="im-field">
            <label htmlFor="im-reg-password">Password</label>
            <input
              id="im-reg-password"
              type={showPassword ? 'text' : 'password'}
              className="im-input"
              placeholder="Create a password"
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
              onChange={(e) => setShowPassword(e.target.value)}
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
          Already have an account?{' '}
          <Link to="/login" style={{ color: 'var(--accent-pink)', fontWeight: 600 }}>
            Login
          </Link>
        </p>
      </div>
    </div>
  );
}