import React, { useState, useEffect } from 'react';
import { adminApi } from '../services/api';
import './AdminPage.css';

const TABS = ['Users', 'Flagged Content', 'Moderation Log'];

export default function AdminPage() {
  const [tab, setTab]           = useState('Users');
  const [users, setUsers]       = useState([]);
  const [flagged, setFlagged]   = useState([]);
  const [loading, setLoading]   = useState(true);

  useEffect(() => { fetchAll(); }, []);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [u, f] = await Promise.all([adminApi.getUsers(), adminApi.getFlaggedContent()]);
      setUsers(u.data);
      setFlagged(f.data);
    } catch { } finally { setLoading(false); }
  };

  const changeRole = async (userId, newRole) => {
    await adminApi.updateUserRole(userId, newRole);
    fetchAll();
  };

  const moderate = async (id, action) => {
    await adminApi.moderateContent(id, action);
    fetchAll();
  };

  return (
    <div className="admin-page fade-in">
      <div className="admin-header">
        <h1 className="page-title">🛡️ Admin Panel</h1>
        <p className="page-sub">Manage users and content moderation</p>
      </div>

      <div className="admin-tabs">
        {TABS.map(t => (
          <button key={t} className={`filter-tab ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)}>{t}</button>
        ))}
      </div>

      {loading ? (
        <div className="spinner-center"><div className="spinner" /></div>
      ) : tab === 'Users' ? (
        <UsersTab users={users} onRoleChange={changeRole} />
      ) : tab === 'Flagged Content' ? (
        <FlaggedTab items={flagged} onModerate={moderate} />
      ) : (
        <ModerationLog />
      )}
    </div>
  );
}

function UsersTab({ users, onRoleChange }) {
  return (
    <div className="card">
      <table className="admin-table">
        <thead>
          <tr>
            <th>User</th><th>Email</th><th>Role</th><th>Joined</th><th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {users.map(u => (
            <tr key={u.id}>
              <td>
                <div className="user-cell">
                  <div className="table-avatar">{u.username?.[0]?.toUpperCase()}</div>
                  <span>{u.username}</span>
                </div>
              </td>
              <td className="text-muted">{u.email}</td>
              <td>
                <span className={`badge badge-${u.role === 'ADMIN' ? 'red' : u.role === 'MODERATOR' ? 'orange' : 'green'}`}>
                  {u.role}
                </span>
              </td>
              <td className="text-muted">{new Date(u.createdAt).toLocaleDateString()}</td>
              <td>
                <select
                  className="role-select"
                  value={u.role}
                  onChange={e => onRoleChange(u.id, e.target.value)}
                >
                  <option value="USER">User</option>
                  <option value="MODERATOR">Moderator</option>
                  <option value="ADMIN">Admin</option>
                </select>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function FlaggedTab({ items, onModerate }) {
  if (items.length === 0) return (
    <div className="card" style={{textAlign:'center',padding:'3rem',color:'var(--text2)'}}>
      ✅ No flagged content — platform is clean!
    </div>
  );

  return (
    <div style={{display:'flex',flexDirection:'column',gap:'0.75rem'}}>
      {items.map(item => (
        <div key={item.id} className="card flagged-item">
          <div className="flagged-header">
            <span className={`badge ${item.severity === 'HIGH' ? 'badge-red' : 'badge-orange'}`}>
              {item.severity} RISK
            </span>
            <span className="text-muted" style={{fontSize:'0.8rem'}}>{item.type} · by {item.author}</span>
            <span className="ai-label" style={{marginLeft:'auto'}}>AI: {item.aiReason}</span>
          </div>
          <p className="flagged-content">{item.content?.slice(0,200)}</p>
          <div className="flagged-actions">
            <button className="btn btn-ghost btn-sm" onClick={() => onModerate(item.id, 'APPROVE')}>✅ Approve</button>
            <button className="btn btn-danger btn-sm" onClick={() => onModerate(item.id, 'REMOVE')}>🗑️ Remove</button>
            <button className="btn btn-ghost btn-sm" onClick={() => onModerate(item.id, 'WARN')}>⚠️ Warn User</button>
          </div>
        </div>
      ))}
    </div>
  );
}

function ModerationLog() {
  return (
    <div className="card" style={{textAlign:'center',padding:'3rem',color:'var(--text2)'}}>
      <p style={{fontSize:'2rem',marginBottom:'0.5rem'}}>📋</p>
      Moderation log will appear here once actions are taken.
    </div>
  );
}
