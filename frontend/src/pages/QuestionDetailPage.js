import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { questionApi, answerApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import AnswerCard from '../components/questions/AnswerCard';
import AISuggestPanel from '../components/questions/AISuggestPanel';
import './QuestionDetailPage.css';

export default function QuestionDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const [question, setQuestion]   = useState(null);
  const [answers, setAnswers]     = useState([]);
  const [similar, setSimilar]     = useState([]);
  const [loading, setLoading]     = useState(true);
  const [answerBody, setAnswerBody] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [showAI, setShowAI]       = useState(false);

  useEffect(() => { fetchAll(); }, [id]);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [qRes, aRes, sRes] = await Promise.all([
        questionApi.getById(id),
        answerApi.getByQuestion(id),
        questionApi.getSimilar(id),
      ]);
      setQuestion(qRes.data);
      setAnswers(aRes.data);
      setSimilar(sRes.data);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const vote = async (type) => {
    await questionApi.vote(id, type);
    fetchAll();
  };

  const submitAnswer = async (e) => {
    e.preventDefault();
    if (!answerBody.trim()) return;
    setSubmitting(true);
    try {
      await answerApi.create({ questionId: id, body: answerBody });
      setAnswerBody('');
      fetchAll();
    } catch (e) { console.error(e); }
    finally { setSubmitting(false); }
  };

  const handleAccept = async (answerId) => {
    await answerApi.accept(answerId);
    fetchAll();
  };

  const handleAIInsert = (text) => { setAnswerBody(text); setShowAI(false); };

  if (loading) return <div className="spinner-center"><div className="spinner" /></div>;
  if (!question) return <p style={{color:'var(--text2)'}}>Question not found.</p>;

  return (
    <div className="detail-page fade-in">
      <div className="detail-main">
        {/* Question */}
        <div className="card question-block">
          <div className="question-header">
            <h1 className="question-title">{question.title}</h1>
            <div className="question-meta">
              <span>Asked by <strong>{question.author?.username}</strong></span>
              <span>{new Date(question.createdAt).toLocaleDateString()}</span>
              <span className={`badge ${question.status === 'ANSWERED' ? 'badge-green' : 'badge-blue'}`}>
                {question.status}
              </span>
            </div>
          </div>

          <div className="question-content">
            <div className="vote-col">
              <button className="vote-btn" onClick={() => vote(1)}>▲</button>
              <span className="vote-count">{question.votes ?? 0}</span>
              <button className="vote-btn" onClick={() => vote(-1)}>▼</button>
            </div>
            <div className="question-body">
              <p className="question-text">{question.body}</p>
              <div className="q-tags" style={{marginTop:'1rem'}}>
                {question.tags?.map(t => <span key={t} className="tag">{t}</span>)}
              </div>
            </div>
          </div>
        </div>

        {/* Answers */}
        <div className="answers-section">
          <h2 className="answers-title">{answers.length} Answer{answers.length !== 1 ? 's' : ''}</h2>
          {answers.map(a => (
            <AnswerCard key={a.id} answer={a} questionAuthorId={question.author?.id}
              currentUser={user} onAccept={handleAccept} onRefresh={fetchAll} />
          ))}
        </div>

        {/* Post Answer */}
        <div className="card post-answer">
          <div className="post-answer-header">
            <h3>Your Answer</h3>
            <button className="btn btn-ai btn-sm" onClick={() => setShowAI(s => !s)}>
              ✨ AI Suggest Answer
            </button>
          </div>

          {showAI && (
            <AISuggestPanel questionId={id} question={question} onInsert={handleAIInsert} />
          )}

          <form onSubmit={submitAnswer}>
            <textarea value={answerBody} onChange={e => setAnswerBody(e.target.value)}
              className="form-input" rows={7} placeholder="Write your answer here…" />
            <div style={{marginTop:'0.75rem'}}>
              <button type="submit" className="btn btn-primary" disabled={submitting || !answerBody.trim()}>
                {submitting ? 'Posting…' : '🚀 Post Answer'}
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Sidebar */}
      <aside className="detail-sidebar">
        {similar.length > 0 && (
          <div className="card">
            <h4 className="sidebar-title">🔗 Similar Questions</h4>
            <div className="similar-list">
              {similar.map(q => (
                <Link key={q.id} to={`/questions/${q.id}`} className="similar-item">
                  {q.title}
                </Link>
              ))}
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
