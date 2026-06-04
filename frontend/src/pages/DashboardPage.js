import React, { useState, useEffect } from 'react';
import { adminApi } from '../services/api';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import './DashboardPage.css';

const COLORS = ['#58a6ff','#3fb950','#bc8cff','#d29922','#f85149'];

export default function DashboardPage() {
  const [stats, setStats]       = useState(null);
  const [trending, setTrending] = useState([]);
  const [loading, setLoading]   = useState(true);

  useEffect(() => {
    Promise.all([adminApi.getStats(), adminApi.getTrending()])
      .then(([s, t]) => { setStats(s.data); setTrending(t.data); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="spinner-center"><div className="spinner" /></div>;

  const activityData = stats?.weeklyActivity || [];
  const sentimentData = stats?.sentiment
    ? [
        { name: 'Positive', value: stats.sentiment.positive },
        { name: 'Neutral',  value: stats.sentiment.neutral },
        { name: 'Negative', value: stats.sentiment.negative },
      ]
    : [];

  return (
    <div className="dashboard fade-in">
      <div className="dashboard-header">
        <h1 className="page-title">📊 Analytics Dashboard</h1>
        <p className="page-sub">Platform metrics & AI insights</p>
      </div>

      {/* KPI Cards */}
      <div className="kpi-grid">
        {[
          { label: 'Total Users',     value: stats?.totalUsers ?? 0,     icon: '👥', color: 'blue' },
          { label: 'Total Questions', value: stats?.totalQuestions ?? 0,  icon: '❓', color: 'purple' },
          { label: 'Total Answers',   value: stats?.totalAnswers ?? 0,    icon: '💡', color: 'green' },
          { label: 'Active Today',    value: stats?.activeToday ?? 0,     icon: '⚡', color: 'orange' },
          { label: 'Flagged Content', value: stats?.flaggedContent ?? 0,  icon: '🚩', color: 'red' },
          { label: 'Resolved Issues', value: stats?.resolvedIssues ?? 0, icon: '✅', color: 'green' },
        ].map(({ label, value, icon, color }) => (
          <div key={label} className={`kpi-card kpi-${color}`}>
            <span className="kpi-icon">{icon}</span>
            <div className="kpi-value">{value.toLocaleString()}</div>
            <div className="kpi-label">{label}</div>
          </div>
        ))}
      </div>

      {/* Charts row */}
      <div className="charts-grid">
        {/* Weekly Activity */}
        <div className="card chart-card">
          <h3 className="chart-title">Weekly Activity</h3>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={activityData}>
              <XAxis dataKey="day" stroke="#6e7681" tick={{fontSize:11}} />
              <YAxis stroke="#6e7681" tick={{fontSize:11}} />
              <Tooltip contentStyle={{background:'#161b22',border:'1px solid #30363d',borderRadius:8}} />
              <Line type="monotone" dataKey="questions" stroke="#58a6ff" strokeWidth={2} dot={false} />
              <Line type="monotone" dataKey="answers"   stroke="#3fb950" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
          <div className="chart-legend">
            <span style={{color:'var(--primary)'}}>● Questions</span>
            <span style={{color:'var(--success)'}}>● Answers</span>
          </div>
        </div>

        {/* Sentiment */}
        <div className="card chart-card">
          <h3 className="chart-title">AI Sentiment Analysis</h3>
          {sentimentData.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={sentimentData} cx="50%" cy="50%" innerRadius={55} outerRadius={85} dataKey="value" paddingAngle={3}>
                  {sentimentData.map((_, i) => <Cell key={i} fill={COLORS[i]} />)}
                </Pie>
                <Tooltip contentStyle={{background:'#161b22',border:'1px solid #30363d',borderRadius:8}} />
              </PieChart>
            </ResponsiveContainer>
          ) : <p style={{color:'var(--text3)',fontSize:'0.85rem',marginTop:'1rem'}}>No data yet</p>}
          <div className="chart-legend">
            {sentimentData.map((d, i) => (
              <span key={d.name} style={{color:COLORS[i]}}>● {d.name} {d.value}%</span>
            ))}
          </div>
        </div>

        {/* Tag activity */}
        <div className="card chart-card chart-wide">
          <h3 className="chart-title">Top Tags Activity</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={trending.slice(0,8)}>
              <XAxis dataKey="tag" stroke="#6e7681" tick={{fontSize:10}} />
              <YAxis stroke="#6e7681" tick={{fontSize:11}} />
              <Tooltip contentStyle={{background:'#161b22',border:'1px solid #30363d',borderRadius:8}} />
              <Bar dataKey="count" fill="#58a6ff" radius={[4,4,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Trending Topics */}
      <div className="card">
        <h3 className="chart-title" style={{marginBottom:'1rem'}}>🔥 Trending Topics</h3>
        <div className="trending-list">
          {trending.map((t, i) => (
            <div key={t.tag} className="trending-item">
              <span className="trending-rank">#{i + 1}</span>
              <span className="tag">{t.tag}</span>
              <div className="trending-bar-wrap">
                <div className="trending-bar" style={{width:`${Math.min(100,(t.count/(trending[0]?.count||1))*100)}%`}} />
              </div>
              <span className="trending-count">{t.count} questions</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
