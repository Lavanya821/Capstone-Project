import React, { useState } from 'react';
import { answerApi } from '../../services/api';
import './AnswerCard.css';

export default function AnswerCard({ answer, questionAuthorId, currentUser, onAccept, onRefresh }) {
  const [editing, setEditing] = useState(false);
  const [body, setBody] = useState(answer.body);
  const [saving, setSaving] = useState(false);
  const [summarized, setSummarized] = useState('');
  const [summarizing, setSummarizing] = useState(false);

  const isOwner = currentUser?.id === answer.author?.id;
  const isQAuthor = currentUser?.id === questionAuthorId;

  const vote = async (v) => { await answerApi.vote(answer.id, v); onRefresh(); };

  const save = async () => {
    setSaving(true);
    await answerApi.update(answer.id, { body });
    setSaving(false);
    setEditing(false);
    onRefresh();
  };

  const summarize = async () => {
    setSummarizing(true);
    try {
      const { data } = await answerApi.summarize(answer.body);
      setSummarized(data.summary);
    } catch { setSummarized('Could not summarize.'); }
    finally { setSummarizing(false); }
  };

  const del = async () => {
    if (!window.confirm('Delete this answer?')) return;
    await answerApi.delete(answer.id);
    onRefresh();
  };

  return (
    <div className={`answer-card card ${answer.accepted ? 'accepted' : ''}`}>
      {answer.accepted && <div className="accepted-badge">✓ Accepted Answer</div>}

      <div className="answer-content">
        <div className="vote-col">
          <button className="vote-btn" onClick={() => vote(1)}>▲</button>
          <span className="vote-count">{answer.votes ?? 0}</span>
          <button className="vote-btn" onClick={() => vote(-1)}>▼</button>
          {isQAuthor && !answer.accepted && (
            <button className="accept-btn" onClick={() => onAccept(answer.id)} title="Accept answer">✓</button>
          )}
        </div>

        <div className="answer-body">
          {editing ? (
            <>
              <textarea value={body} onChange={e => setBody(e.target.value)} className="form-input" rows={5} />
              <div className="answer-actions" style={{marginTop:'0.5rem'}}>
                <button className="btn btn-primary btn-sm" onClick={save} disabled={saving}>{saving ? 'Saving…' : 'Save'}</button>
                <button className="btn btn-ghost btn-sm" onClick={() => setEditing(false)}>Cancel</button>
              </div>
            </>
          ) : (
            <>
              <p className="answer-text">{answer.body}</p>
              {summarized && (
                <div className="ai-summary">
                  <span className="ai-label">✨ AI Summary</span>
                  <p>{summarized}</p>
                </div>
              )}
            </>
          )}

          <div className="answer-footer">
            <div className="answer-meta">
              <span>by <strong>{answer.author?.username}</strong></span>
              <span>{new Date(answer.createdAt).toLocaleDateString()}</span>
            </div>
            <div className="answer-actions">
              <button className="btn btn-ghost btn-sm" onClick={summarize} disabled={summarizing}>
                {summarizing ? '⏳' : '📋 Summarize'}
              </button>
              {isOwner && !editing && (
                <>
                  <button className="btn btn-ghost btn-sm" onClick={() => setEditing(true)}>✏️ Edit</button>
                  <button className="btn btn-danger btn-sm" onClick={del}>🗑️</button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
