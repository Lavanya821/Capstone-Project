import React from 'react';
import { Link } from 'react-router-dom';
import './QuestionCard.css';

export default function QuestionCard({ question }) {
  const { id, title, body, tags, author, votes, answerCount, createdAt, status } = question;

  return (
    <div className="q-card">
      <div className="q-stats">
        <div className="q-stat">
          <span className="q-stat-num">{votes ?? 0}</span>
          <span className="q-stat-label">votes</span>
        </div>
        <div className={`q-stat ${answerCount > 0 ? 'has-answers' : ''} ${status === 'ANSWERED' ? 'answered' : ''}`}>
          <span className="q-stat-num">{answerCount ?? 0}</span>
          <span className="q-stat-label">answers</span>
        </div>
      </div>

      <div className="q-body">
        <Link to={`/questions/${id}`} className="q-title">{title}</Link>
        <p className="q-excerpt">{body?.slice(0, 120)}{body?.length > 120 ? '…' : ''}</p>
        <div className="q-footer">
          <div className="q-tags">
            {tags?.map(t => <span key={t} className="tag">{t}</span>)}
          </div>
          <div className="q-meta">
            <span className="q-author">asked by <strong>{author?.username}</strong></span>
            <span className="q-time">{new Date(createdAt).toLocaleDateString()}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
