import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import './ProfilePage.css';

export default function ProfilePage() {
  const { user, logout } = useAuth();
  const [tab, setTab] = useState('Profile');

  return (
    <div className="profile-page fade-in">
      <div className="profile-header card">
        <div className="profile-avatar">{user?.username?.[0]?.toUpperCase()}</div>
        <div className="profile-info">
          <h1 className="profile-name">{user?.username}</h1>
          <span className={`badge badge-${user?.role === 'ADMIN' ? 'red' : user?.role === 'MODERATOR' ? 'orange' : 'green'}`}>
            {user?.role}
          </span>
          <p style={{color:'var(--text2)',fontSize:'0.85rem',marginTop:'0.25rem'}}>Member since 2024</p>
        </div>
      </div>

      <div className="profile-tabs">
        {['Profile','Activity','Settings'].map(t => (
          <button key={t} className={`filter-tab ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)}>{t}</button>
        ))}
      </div>

      {tab === 'Profile' && (
        <div className="card">
          <h3 style={{marginBottom:'1rem',fontSize:'0.95rem',fontWeight:600}}>Profile Information</h3>
          <div className="profile-fields">
            <div className="profile-field"><span className="field-label">Username</span><span>{user?.username}</span></div>
            <div className="profile-field"><span className="field-label">Role</span><span>{user?.role}</span></div>
            <div className="profile-field"><span className="field-label">User ID</span><span className="text-mono">{user?.id}</span></div>
          </div>
        </div>
      )}

      {tab === 'Activity' && (
        <div className="card" style={{textAlign:'center',padding:'3rem',color:'var(--text2)'}}>
          <p style={{fontSize:'2rem',marginBottom:'0.5rem'}}>📊</p>
          Activity feed coming soon.
        </div>
      )}

      {tab === 'Settings' && (
        <div className="card">
          <h3 style={{marginBottom:'1rem',fontSize:'0.95rem',fontWeight:600}}>Account Settings</h3>
          <button className="btn btn-danger" onClick={logout}>🚪 Logout</button>
        </div>
      )}
    </div>
  );
}
