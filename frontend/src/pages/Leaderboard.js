import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const LANG_EMOJI = {
  JavaScript: '🟨', Python: '🐍', Java: '☕', TypeScript: '🔷', Rust: '🦀'
};

const RANK_MEDALS = ['🥇', '🥈', '🥉'];

export default function Leaderboard() {
  const { user, API } = useAuth();
  const [leaders, setLeaders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get(`${API}/dashboard/leaderboard`)
      .then(r => setLeaders(r.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [API]);

  if (loading) return <div className="loading-screen"><div className="spinner" /></div>;

  return (
    <div className="page-enter" style={{ maxWidth: 680, margin: '0 auto' }}>
      <h1 className="page-title">Leaderboard</h1>
      <p className="page-subtitle">Top coders ranked by XP earned</p>

      {leaders.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: 60 }}>
          <div style={{ fontSize: 40, marginBottom: 16 }}>◉</div>
          <div style={{ fontWeight: 700 }}>No players yet</div>
          <div style={{ color: 'var(--muted)', fontSize: 14, marginTop: 8 }}>Be the first to claim the top spot!</div>
        </div>
      ) : (
        <>
          {/* Top 3 podium */}
          {leaders.length >= 3 && (
            <div style={{ display: 'flex', gap: 12, marginBottom: 24, alignItems: 'flex-end', justifyContent: 'center' }}>
              {[leaders[1], leaders[0], leaders[2]].map((l, idx) => {
                const actualRank = idx === 0 ? 2 : idx === 1 ? 1 : 3;
                const height = actualRank === 1 ? 100 : actualRank === 2 ? 80 : 70;
                const isYou = l.username === user?.username;
                return (
                  <div key={l._id} style={{ textAlign: 'center', flex: 1, maxWidth: 160 }}>
                    <div style={{ fontSize: 13, fontWeight: 700, color: isYou ? 'var(--accent)' : 'var(--text)',
                      marginBottom: 6, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {isYou ? '★ You' : l.username}
                    </div>
                    <div style={{ fontFamily: 'var(--font-mono)', fontSize: 13, color: 'var(--accent3)',
                      fontWeight: 700, marginBottom: 8 }}>{l.xp} XP</div>
                    <div style={{
                      height, borderRadius: '8px 8px 0 0',
                      background: actualRank === 1
                        ? 'linear-gradient(180deg, rgba(245,158,11,0.4), rgba(245,158,11,0.1))'
                        : 'var(--surface2)',
                      border: '1px solid var(--border)',
                      borderBottom: 'none',
                      display: 'flex', alignItems: 'flex-start', justifyContent: 'center', paddingTop: 12,
                      fontSize: 24,
                    }}>
                      {RANK_MEDALS[actualRank - 1]}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Full list */}
          <div>
            {leaders.map((l, i) => {
              const isYou = l.username === user?.username;
              const topLangs = (l.languageStats || [])
                .sort((a, b) => b.quizzesTaken - a.quizzesTaken)
                .slice(0, 3);

              return (
                <div key={l._id} className={`leaderboard-row ${isYou ? 'lb-you' : ''}`}>
                  <div className={`leaderboard-rank ${i < 3 ? 'top' : ''}`}>
                    {i < 3 ? RANK_MEDALS[i] : `#${i + 1}`}
                  </div>

                  <div style={{
                    width: 38, height: 38, borderRadius: 10, flexShrink: 0,
                    background: isYou
                      ? 'linear-gradient(135deg, var(--accent), var(--accent2))'
                      : 'var(--surface2)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontFamily: 'var(--font-mono)', fontWeight: 700, fontSize: 14,
                    color: isYou ? '#000' : 'var(--muted)',
                  }}>
                    {l.username.slice(0, 2).toUpperCase()}
                  </div>

                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div className="lb-name">
                      {isYou ? <span style={{ color: 'var(--accent)' }}>★ {l.username} (You)</span> : l.username}
                    </div>
                    <div style={{ display: 'flex', gap: 6, marginTop: 4, flexWrap: 'wrap' }}>
                      {topLangs.map(ls => (
                        <span key={ls.language} style={{ fontSize: 11, color: 'var(--muted)' }}>
                          {LANG_EMOJI[ls.language]} {ls.language}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div style={{ textAlign: 'right', flexShrink: 0 }}>
                    <div className="lb-xp">{l.xp.toLocaleString()} XP</div>
                    <div className="lb-quizzes">{l.totalQuizzes || 0} quizzes</div>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
