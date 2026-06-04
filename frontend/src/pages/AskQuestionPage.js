import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { questionApi } from '../services/api';
import './AskQuestionPage.css';

export default function AskQuestionPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ title: '', body: '', tags: [] });
  const [tagInput, setTagInput] = useState('');
  const [aiTags, setAiTags]     = useState([]);
  const [predicting, setPredicting] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState({});

  const handle = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const predictTags = async () => {
    if (!form.body && !form.title) return;
    setPredicting(true);
    try {
      const { data } = await questionApi.predictTags(`${form.title} ${form.body}`);
      setAiTags(data.tags || []);
    } catch { setAiTags([]); }
    finally { setPredicting(false); }
  };

  const addTag = (tag) => {
    const t = tag.trim().toLowerCase();
    if (t && !form.tags.includes(t) && form.tags.length < 5) {
      setForm(f => ({ ...f, tags: [...f.tags, t] }));
    }
    setTagInput('');
  };

  const removeTag = (tag) => setForm(f => ({ ...f, tags: f.tags.filter(t => t !== tag) }));

  const handleTagKey = (e) => {
    if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); addTag(tagInput); }
  };

  const validate = () => {
    const e = {};
    if (!form.title || form.title.length < 10) e.title = 'Title must be at least 10 characters';
    if (!form.body  || form.body.length < 20)  e.body  = 'Body must be at least 20 characters';
    return e;
  };

  const submit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setSubmitting(true);
    try {
      const { data } = await questionApi.create(form);
      navigate(`/questions/${data.id}`);
    } catch (err) {
      setErrors({ api: err.response?.data?.message || 'Failed to post question' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="ask-page fade-in">
      <div className="ask-container">
        <div className="ask-header">
          <h1 className="page-title">Ask a Question</h1>
          <p className="page-sub">Get help from the community and AI</p>
        </div>

        <form onSubmit={submit} className="ask-form">
          {/* Title */}
          <div className="card ask-section">
            <h3 className="section-title">📌 Title</h3>
            <p className="section-hint">Be specific and imagine you're asking another person</p>
            <input name="title" value={form.title} onChange={handle}
              className="form-input" placeholder="e.g. How do I reverse a string in Java?" />
            {errors.title && <p className="error-msg">{errors.title}</p>}
          </div>

          {/* Body */}
          <div className="card ask-section">
            <h3 className="section-title">📝 Description</h3>
            <p className="section-hint">Include all details someone would need to answer your question</p>
            <textarea name="body" value={form.body} onChange={handle}
              className="form-input" rows={8}
              placeholder="Describe your problem in detail…" />
            {errors.body && <p className="error-msg">{errors.body}</p>}
          </div>

          {/* Tags */}
          <div className="card ask-section">
            <div className="section-title-row">
              <h3 className="section-title">🏷️ Tags</h3>
              <button type="button" className="btn btn-ai btn-sm" onClick={predictTags} disabled={predicting}>
                {predicting ? '⏳ Predicting…' : '✨ AI Suggest Tags'}
              </button>
            </div>
            <p className="section-hint">Add up to 5 tags (press Enter or comma to add)</p>

            <div className="tag-input-wrap">
              {form.tags.map(t => (
                <span key={t} className="tag tag-removable">
                  {t} <button type="button" onClick={() => removeTag(t)}>×</button>
                </span>
              ))}
              <input
                value={tagInput} onChange={e => setTagInput(e.target.value)} onKeyDown={handleTagKey}
                className="tag-input" placeholder={form.tags.length < 5 ? 'Add a tag…' : 'Max 5 tags'}
                disabled={form.tags.length >= 5}
              />
            </div>

            {/* AI Suggested tags */}
            {aiTags.length > 0 && (
              <div className="ai-tags">
                <span className="ai-tags-label">✨ AI Suggestions:</span>
                {aiTags.map(t => (
                  <span key={t} className="tag badge-purple"
                    onClick={() => addTag(t)}
                    style={{cursor:'pointer'}}
                  >{t}</span>
                ))}
              </div>
            )}
          </div>

          {errors.api && <p className="error-msg">{errors.api}</p>}

          <div className="ask-actions">
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Posting…' : '🚀 Post Question'}
            </button>
            <button type="button" className="btn btn-ghost" onClick={() => navigate('/')}>Cancel</button>
          </div>
        </form>
      </div>

      {/* Tips sidebar */}
      <aside className="ask-tips">
        <div className="card">
          <h4 className="tips-title">💡 Writing a good question</h4>
          <ul className="tips-list">
            <li>Summarize the problem in the title</li>
            <li>Describe what you tried</li>
            <li>Show relevant code or error messages</li>
            <li>Tag appropriately for better visibility</li>
            <li>Use AI tag suggestions for discoverability</li>
          </ul>
        </div>
      </aside>
    </div>
  );
}
