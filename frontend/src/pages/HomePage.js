import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { questionApi } from '../services/api';
import QuestionCard from '../components/questions/QuestionCard';
import './HomePage.css';

const FILTERS = ['Newest', 'Top Voted', 'Unanswered', 'My Questions'];
const TAGS = ['javascript','react','java','spring-boot','python','sql','css','node','docker','api'];

export default function HomePage() {
  const navigate = useNavigate();
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('Newest');
  const [activeTag, setActiveTag] = useState('');

  useEffect(() => {
    fetchQuestions();
  }, [filter, activeTag]);

  const fetchQuestions = async () => {
    setLoading(true);
    try {
      const params = { filter, tag: activeTag };
      const { data } = await questionApi.getAll(params);
      setQuestions(data);
    } catch {
      setQuestions([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!search.trim()) return fetchQuestions();
    try {
      const { data } = await questionApi.search(search);
      setQuestions(data);
    } catch {
      setQuestions([]);
    }
  };

  return (
    <div className="home-page fade-in">
      <div className="home-header">
        <div>
          <h1 className="page-title">Questions</h1>
          <p className="page-sub">Explore, learn, and share knowledge</p>
        </div>
        <button onClick={() => navigate('/ask')} className="btn btn-primary">
          ✏️ Ask Question
        </button>
      </div>

      {/* Search */}
      <form onSubmit={handleSearch} className="search-bar">
        <input
          value={search} onChange={e => setSearch(e.target.value)}
          className="form-input search-input"
          placeholder="🔍 Search questions…"
        />
        <button type="submit" className="btn btn-primary">Search</button>
      </form>

      {/* Tag filters */}
      <div className="tag-bar">
        <span
          className={`tag ${!activeTag ? 'tag-active' : ''}`}
          onClick={() => setActiveTag('')}
        >All</span>
        {TAGS.map(t => (
          <span
            key={t}
            className={`tag ${activeTag === t ? 'tag-active' : ''}`}
            onClick={() => setActiveTag(t === activeTag ? '' : t)}
          >{t}</span>
        ))}
      </div>

      {/* Filter tabs */}
      <div className="filter-tabs">
        {FILTERS.map(f => (
          <button
            key={f}
            className={`filter-tab ${filter === f ? 'active' : ''}`}
            onClick={() => setFilter(f)}
          >{f}</button>
        ))}
      </div>

      {/* Questions list */}
      {loading ? (
        <div className="spinner-center"><div className="spinner" /></div>
      ) : questions.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">🤔</div>
          <p>No questions found.</p>
          <button onClick={() => navigate('/ask')} className="btn btn-primary">Ask the first question</button>
        </div>
      ) : (
        <div className="questions-list">
          {questions.map(q => <QuestionCard key={q.id} question={q} />)}
        </div>
      )}
    </div>
  );
}
