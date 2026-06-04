import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './AuthPage.css';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate  = useNavigate();
  const [form, setForm]   = useState({ username: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handle = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(form.username, form.password);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card fade-in">
        <div className="auth-header">
          <div className="auth-logo">⚡</div>
          <h1 className="auth-title">DoConnect <span>AI</span></h1>
          <p className="auth-sub">Sign in to your account</p>
        </div>

        <form onSubmit={submit} className="auth-form">
          <div className="form-group">
            <label className="form-label">Username</label>
            <input name="username" value={form.username} onChange={handle}
              className="form-input" placeholder="Enter username" required />
          </div>
          <div className="form-group">
            <label className="form-label">Password</label>
            <input name="password" type="password" value={form.password} onChange={handle}
              className="form-input" placeholder="Enter password" required />
          </div>

          {error && <p className="error-msg" style={{marginBottom:'0.75rem'}}>{error}</p>}

          <button type="submit" className="btn btn-primary" style={{width:'100%'}} disabled={loading}>
            {loading ? 'Signing in…' : 'Sign In'}
          </button>
        </form>

        <p className="auth-switch">
          Don't have an account? <Link to="/register">Register</Link>
        </p>

        <div className="demo-creds">
          <p className="demo-title">Demo credentials</p>
          <div className="demo-row"><span className="badge badge-red">Admin</span> admin / admin123</div>
          <div className="demo-row"><span className="badge badge-orange">Mod</span> moderator / mod123</div>
          <div className="demo-row"><span className="badge badge-green">User</span> user / user123</div>
        </div>
      </div>
    </div>
  );
}
