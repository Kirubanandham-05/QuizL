import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const LANG_EMOJI = {
  JavaScript: '🟨', Python: '🐍', Java: '☕', TypeScript: '🔷', Rust: '🦀'
};

export default function History() {
  const { API } = useAuth();
  const [data, setData] = useState({ results: [], total: 0, pages: 1 });
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState({ language: '', difficulty: '' });

  useEffect(() => {
    setLoading(true);
    axios.get(`${API}/dashboard/history?page=${page}`)
      .then(r => setData(r.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [API, page]);

  const filtered = data.results.filter(r =>
    (!filter.language || r.language === filter.language) &&
    (!filter.difficulty || r.difficulty === filter.difficulty)
  );

  return (
    <div className="page-enter">
      <h1 className="page-title">Quiz History</h1>
      <p className="page-subtitle">All your past quiz attempts and scores</p>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 20, flexWrap: 'wrap' }}>
        <select className="form-input" style={{ width: 'auto', padding: '8px 14px' }}
          value={filter.language} onChange={e => setFilter(f => ({ ...f, language: e.target.value }))}>
          <option value="">All Languages</option>
          {['JavaScript', 'Python', 'Java', 'TypeScript', 'Rust'].map(l => (
            <option key={l} value={l}>{l}</option>
          ))}
        </select>
        <select className="form-input" style={{ width: 'auto', padding: '8px 14px' }}
          value={filter.difficulty} onChange={e => setFilter(f => ({ ...f, difficulty: e.target.value }))}>
          <option value="">All Difficulties</option>
          {['Beginner', 'Intermediate', 'Advanced'].map(d => (
            <option key={d} value={d}>{d}</option>
          ))}
        </select>
        {(filter.language || filter.difficulty) && (
          <button className="btn btn-ghost" onClick={() => setFilter({ language: '', difficulty: '' })}>
            Clear filters
          </button>
        )}
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: 60 }}><div className="spinner" style={{ margin: '0 auto' }} /></div>
      ) : filtered.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: 60 }}>
          <div style={{ fontSize: 40, marginBottom: 16 }}>◎</div>
          <div style={{ fontWeight: 700, marginBottom: 8 }}>No quizzes found</div>
          <div style={{ color: 'var(--muted)', fontSize: 14 }}>
            {data.total === 0 ? 'Take your first quiz to see history here' : 'Try clearing your filters'}
          </div>
        </div>
      ) : (
        <>
          <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
            <table className="history-table">
              <thead>
                <tr>
                  <th>Language</th>
                  <th>Difficulty</th>
                  <th>Score</th>
                  <th>Correct</th>
                  <th>Time</th>
                  <th>XP</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((r, i) => {
                  const score = r.score;
                  const cls = score >= 80 ? 'high' : score >= 50 ? 'mid' : 'low';
                  const date = new Date(r.completedAt);
                  const mins = Math.floor(r.timeTaken / 60);
                  const secs = r.timeTaken % 60;

                  return (
                    <tr key={i}>
                      <td>
                        <span style={{ marginRight: 8 }}>{LANG_EMOJI[r.language]}</span>
                        <span style={{ fontWeight: 600 }}>{r.language}</span>
                      </td>
                      <td>
                        <span className={`level-badge level-${r.difficulty}`}>{r.difficulty}</span>
                      </td>
                      <td><span className={`score-pill ${cls}`}>{score}%</span></td>
                      <td style={{ fontFamily: 'var(--font-mono)', color: 'var(--muted)', fontSize: 13 }}>
                        {r.correct}/{r.total}
                      </td>
                      <td style={{ fontFamily: 'var(--font-mono)', fontSize: 13, color: 'var(--muted)' }}>
                        {mins}:{secs.toString().padStart(2, '0')}
                      </td>
                      <td style={{ fontFamily: 'var(--font-mono)', color: 'var(--accent3)', fontWeight: 700, fontSize: 13 }}>
                        +{r.xpEarned}
                      </td>
                      <td style={{ fontSize: 13, color: 'var(--muted)' }}>
                        {date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Summary bar */}
          {filtered.length > 0 && (
            <div style={{ display: 'flex', gap: 24, marginTop: 16, padding: '12px 0',
              borderTop: '1px solid var(--border)', flexWrap: 'wrap' }}>
              <SummaryItem label="Total Attempts" value={data.total} />
              <SummaryItem label="Avg Score"
                value={`${Math.round(filtered.reduce((a, r) => a + r.score, 0) / filtered.length)}%`} />
              <SummaryItem label="Best Score"
                value={`${Math.max(...filtered.map(r => r.score))}%`} />
              <SummaryItem label="Total XP"
                value={`+${filtered.reduce((a, r) => a + r.xpEarned, 0)}`} />
            </div>
          )}

          {/* Pagination */}
          {data.pages > 1 && (
            <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 20 }}>
              <button className="btn btn-secondary"
                disabled={page === 1} onClick={() => setPage(p => p - 1)}>← Prev</button>
              <span style={{ display: 'flex', alignItems: 'center', gap: 4, color: 'var(--muted)', fontSize: 13 }}>
                Page {page} of {data.pages}
              </span>
              <button className="btn btn-secondary"
                disabled={page === data.pages} onClick={() => setPage(p => p + 1)}>Next →</button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

function SummaryItem({ label, value }) {
  return (
    <div>
      <div style={{ fontFamily: 'var(--font-mono)', fontSize: 18, fontWeight: 700, color: 'var(--accent)' }}>
        {value}
      </div>
      <div style={{ fontSize: 11, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.6px' }}>
        {label}
      </div>
    </div>
  );
}
