'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useApp } from '@/context/AppContext';

export default function Login() {
  const { login, loading } = useApp();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (!email || !password) {
      setError('Please fill in all fields');
      return;
    }

    const res = await login(email, password);
    if (!res.success) {
      setError(res.error);
    }
  };

  return (
    <div className="login-container container">
      <div className="login-card glass-card">
        <div className="card-header">
          <h2>Welcome Back ⚡</h2>
          <p>Login to your NovaShop account to check out and track orders</p>
        </div>

        {error && <div className="error-message">{error}</div>}

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label className="form-label" htmlFor="email-input">Email Address</label>
            <input
              id="email-input"
              type="email"
              placeholder="you@example.com"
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

          <button type="submit" disabled={loading} className="btn-primary auth-submit-btn">
            {loading ? 'Authenticating...' : 'Sign In'}
          </button>
        </form>

        <div className="card-footer">
          <p>
            Don't have an account?{' '}
            <Link href="/register" className="auth-link">
              Create an account
            </Link>
          </p>
        </div>
      </div>

      <style jsx>{`
        .login-container {
          display: flex;
          align-items: center;
          justify-content: center;
          min-height: 70vh;
          padding-top: 40px;
        }

        .login-card {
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
          gap: 4px;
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
