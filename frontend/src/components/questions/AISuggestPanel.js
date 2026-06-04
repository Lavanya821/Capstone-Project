import React, { useState } from 'react';
import { answerApi } from '../../services/api';
import './AISuggestPanel.css';

export default function AISuggestPanel({ questionId, question, onInsert }) {
  const [suggestion, setSuggestion] = useState('');
  const [loading, setLoading]       = useState(false);
  const [enhanced, setEnhanced]     = useState('');
  const [enhancing, setEnhancing]   = useState(false);
  const [userDraft, setUserDraft]   = useState('');

  const getSuggestion = async () => {
    setLoading(true);
    setSuggestion('');
    try {
      const { data } = await answerApi.getAiSuggestion(questionId);
      setSuggestion(data.answer || data.suggestion || '');
    } catch {
      setSuggestion('AI suggestion unavailable. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const enhanceGrammar = async () => {
    if (!userDraft.trim()) return;
    setEnhancing(true);
    try {
      const { data } = await answerApi.enhance(userDraft);
      setEnhanced(data.enhanced || data.text || '');
    } catch {
      setEnhanced('Enhancement failed. Please try again.');
    } finally {
      setEnhancing(false);
    }
  };

  return (
    <div className="ai-panel">
      <div className="ai-panel-header">
        <span className="ai-badge">✨ AI Assistant</span>
        <span className="ai-model">Powered by Claude</span>
      </div>

      <div className="ai-tabs">
        {/* Generate */}
        <div className="ai-section">
          <div className="ai-section-title">🤖 AI-Generated Answer</div>
          <button className="btn btn-ai" onClick={getSuggestion} disabled={loading}>
            {loading ? '⏳ Generating…' : '🚀 Generate Answer'}
          </button>

          {suggestion && (
            <div className="ai-result">
              <pre className="ai-text">{suggestion}</pre>
              <button className="btn btn-primary btn-sm" onClick={() => onInsert(suggestion)}>
                ↙ Use this answer
              </button>
            </div>
          )}
        </div>

        <hr className="ai-divider" />

        {/* Enhance */}
        <div className="ai-section">
          <div className="ai-section-title">✏️ Grammar Enhancement</div>
          <textarea value={userDraft} onChange={e => setUserDraft(e.target.value)}
            className="form-input" rows={4} placeholder="Paste your draft answer to enhance…" />
          <button className="btn btn-ai btn-sm" onClick={enhanceGrammar} disabled={enhancing || !userDraft.trim()}>
            {enhancing ? '⏳ Enhancing…' : '✨ Enhance Grammar'}
          </button>

          {enhanced && (
            <div className="ai-result">
              <pre className="ai-text">{enhanced}</pre>
              <button className="btn btn-primary btn-sm" onClick={() => onInsert(enhanced)}>
                ↙ Use enhanced version
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
