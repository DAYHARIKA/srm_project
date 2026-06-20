'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useApp } from '@/context/AppContext';

export default function Register() {
  const { register, loading } = useApp();
  
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (!username || !email || !password || !confirmPassword) {
      setError('Please fill in all fields');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters long');
      return;
    }

    const res = await register(username, email.toLowerCase(), password);
    if (!res.success) {
      setError(res.error);
    }
  };

  return (
    <div className="register-container container">
      <div className="register-card glass-card">
        <div className="card-header">
          <h2>Create Account 🚀</h2>
          <p>Get started with NovaShop and enjoy persistent shopping carts</p>
        </div>

        {error && <div className="error-message">{error}</div>}

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label className="form-label" htmlFor="username-input">Username</label>
            <input
              id="username-input"
              type="text"
              placeholder="johndoe"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="form-input"
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="email-input">Email Address</label>
            <input
              id="email-input"
              type="email"
              placeholder="john@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="form-input"
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="password-input">Password</label>
            <input
              id="password-input"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="form-input"
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="confirm-password-input">Confirm Password</label>
            <input
              id="confirm-password-input"
              type="password"
              placeholder="••••••••"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="form-input"
              required
            />
          </div>

          <button type="submit" disabled={loading} className="btn-primary auth-submit-btn">
            {loading ? 'Creating Account...' : 'Sign Up'}
          </button>
        </form>

        <div className="card-footer">
          <p>
            Already have an account?{' '}
            <Link href="/login" className="auth-link">
              Sign In
            </Link>
          </p>
        </div>
      </div>

      <style jsx>{`
        .register-container {
          display: flex;
          align-items: center;
          justify-content: center;
          min-height: 80vh;
          padding-top: 40px;
        }

        .register-card {
          width: 100%;
          max-width: 450px;
          padding: 40px;
          animation: fadeIn 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }

        .card-header {
          text-align: center;
          margin-bottom: 30px;
        }

        .card-header h2 {
          font-size: 26px;
          font-weight: 800;
          margin-bottom: 8px;
        }

        .card-header p {
          color: var(--text-secondary);
          font-size: 14px;
          line-height: 1.5;
        }

        .error-message {
          background: rgba(239, 68, 68, 0.1);
          border: 1px solid rgba(239, 68, 68, 0.3);
          color: var(--error);
          padding: 12px;
          border-radius: var(--border-radius-md);
          font-size: 14px;
          font-weight: 500;
          margin-bottom: 24px;
          text-align: center;
        }

        .auth-form {
          display: flex;
          flex-direction: column;
          gap: 2px;
        }

        .auth-submit-btn {
          width: 100%;
          margin-top: 12px;
          padding: 14px;
        }

        .card-footer {
          margin-top: 24px;
          text-align: center;
          font-size: 14px;
          color: var(--text-secondary);
        }

        .auth-link {
          color: var(--accent-secondary);
          font-weight: 600;
        }

        .auth-link:hover {
          color: var(--accent-primary);
          text-decoration: underline;
        }
      `}</style>
    </div>
  );
}
