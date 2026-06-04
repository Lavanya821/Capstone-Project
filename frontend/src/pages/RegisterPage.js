import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './AuthPage.css';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: '', email: '', password: '', confirmPassword: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const handle = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const validate = () => {
    const e = {};
    if (!form.username || form.username.length < 3) e.username = 'At least 3 characters';
    if (!form.email || !/\S+@\S+\.\S+/.test(form.email)) e.email = 'Valid email required';
    if (!form.password || form.password.length < 6) e.password = 'At least 6 characters';
    if (form.password !== form.confirmPassword) e.confirmPassword = 'Passwords do not match';
    return e;
  };

  const submit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setLoading(true);
    try {
      await register({ username: form.username, email: form.email, password: form.password });
      navigate('/login');
    } catch (err) {
      setErrors({ api: err.response?.data?.message || 'Registration failed' });
    } finally {
      setLoading(false);
    }
  };

  const F = ({ name, label, type = 'text', placeholder }) => (
    <div className="form-group">
      <label className="form-label">{label}</label>
      <input name={name} type={type} value={form[name]} onChange={handle}
        className="form-input" placeholder={placeholder} />
      {errors[name] && <p className="error-msg">{errors[name]}</p>}
    </div>
  );

  return (
    <div className="auth-page">
      <div className="auth-card fade-in">
        <div className="auth-header">
          <div className="auth-logo">⚡</div>
          <h1 className="auth-title">Join DoConnect <span>AI</span></h1>
          <p className="auth-sub">Create your account</p>
        </div>

        <form onSubmit={submit} className="auth-form">
          <F name="username" label="Username" placeholder="Choose a username" />
          <F name="email"    label="Email"    type="email" placeholder="your@email.com" />
          <F name="password" label="Password" type="password" placeholder="Min. 6 characters" />
          <F name="confirmPassword" label="Confirm Password" type="password" placeholder="Repeat password" />

          {errors.api && <p className="error-msg" style={{marginBottom:'0.75rem'}}>{errors.api}</p>}

          <button type="submit" className="btn btn-primary" style={{width:'100%'}} disabled={loading}>
            {loading ? 'Creating account…' : 'Create Account'}
          </button>
        </form>

        <p className="auth-switch">
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
