import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

export default function Dashboard() {
  const { user, API } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get(`${API}/dashboard/stats`)
      .then(r => setData(r.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [API]);

  if (loading) return <div className="loading-screen"><div className="spinner" /></div>;

  const accuracy = data?.user?.totalQuestions > 0
    ? Math.round((data.user.totalCorrect / data.user.totalQuestions) * 100)
    : 0;

  const xpLevel = Math.floor((data?.user?.xp || 0) / 500) + 1;
  const xpProgress = ((data?.user?.xp || 0) % 500) / 500 * 100;

  return (
    <div className="page-enter">
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 28, flexWrap: 'wrap', gap: 16 }}>
        <div>
          <h1 className="page-title">Hey, {user?.username} 👋</h1>
          <p className="page-subtitle">Here's your learning progress at a glance</p>
        </div>
        <Link to="/quiz" className="btn btn-primary" style={{ width: 'auto' }}>
          ◈ Start Quiz
        </Link>
      </div>

      {/* XP Level Bar */}
      <div className="card" style={{ marginBottom: 24, padding: '20px 24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
          <div style={{
            width: 52, height: 52, borderRadius: 12,
            background: 'linear-gradient(135deg, var(--accent), var(--accent2))',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontFamily: 'var(--font-mono)', fontWeight: 700, fontSize: 18, color: '#000',
            flexShrink: 0
          }}>{xpLevel}</div>
          <div style={{ flex: 1, minWidth: 200 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
              <span style={{ fontSize: 14, fontWeight: 700 }}>Level {xpLevel}</span>
              <span style={{ fontSize: 13, color: 'var(--muted)', fontFamily: 'var(--font-mono)' }}>
                {data?.user?.xp || 0} / {xpLevel * 500} XP
              </span>
            </div>
            <div style={{ height: 8, background: 'var(--surface2)', borderRadius: 4, overflow: 'hidden' }}>
              <div style={{ height: '100%', width: `${xpProgress}%`, borderRadius: 4,
                background: 'linear-gradient(90deg, var(--accent), var(--accent2))', transition: 'width 1s ease' }} />
            </div>
          </div>
          <div style={{ display: 'flex', gap: 20, flexShrink: 0 }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: 20, fontWeight: 700, color: 'var(--accent3)' }}>
                🔥 {data?.user?.streak || 0}
              </div>
              <div style={{ fontSize: 11, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.6px' }}>Streak</div>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">◈</div>
          <div className="stat-value">{data?.user?.totalQuizzes || 0}</div>
          <div className="stat-label">Quizzes Taken</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">◎</div>
          <div className="stat-value">{accuracy}%</div>
          <div className="stat-label">Accuracy</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">⬡</div>
          <div className="stat-value">{data?.user?.totalCorrect || 0}</div>
          <div className="stat-label">Correct Answers</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">◉</div>
          <div className="stat-value">{data?.user?.xp || 0}</div>
          <div className="stat-label">Total XP</div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 24 }}>
        {/* 14-day Trend */}
        <div className="card">
          <div className="section-title">14-Day Score Trend</div>
          <TrendChart data={data?.trend || []} />
        </div>

        {/* Language Breakdown */}
        <div className="card">
          <div className="section-title">Language Breakdown</div>
          {data?.langBreakdown?.length > 0 ? (
            data.langBreakdown.map(l => (
              <LangBar key={l.language} lang={l} />
            ))
          ) : (
            <EmptyState msg="No quizzes taken yet" sub="Take your first quiz to see stats" />
          )}
        </div>
      </div>

      {/* Language Levels */}
      {data?.user?.languageStats?.length > 0 && (
        <div className="card" style={{ marginBottom: 24 }}>
          <div className="section-title">Learning Levels</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 12 }}>
            {data.user.languageStats.map(ls => (
              <LevelCard key={ls.language} stat={ls} />
            ))}
          </div>
        </div>
      )}

      {/* Recent Activity */}
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <div className="section-title" style={{ marginBottom: 0 }}>Recent Activity</div>
          <Link to="/history" style={{ fontSize: 13, color: 'var(--accent)', textDecoration: 'none' }}>View all →</Link>
        </div>
        {data?.recentActivity?.length > 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {data.recentActivity.slice(0, 5).map((a, i) => (
              <ActivityRow key={i} activity={a} />
            ))}
          </div>
        ) : (
          <EmptyState msg="No activity yet" sub="Complete a quiz to see your history here" />
        )}
      </div>
    </div>
  );
}

function TrendChart({ data }) {
  const max = Math.max(...data.map(d => d.avgScore), 1);
  return (
    <div className="trend-chart">
      <div className="chart-bars">
        {data.map((d, i) => (
          <div key={i} className="chart-bar"
            style={{ height: `${(d.avgScore / max) * 100}%`, opacity: d.count ? 0.8 : 0.15 }}
          >
            {d.count > 0 && (
              <div className="tooltip">{d.avgScore}% ({d.count})</div>
            )}
          </div>
        ))}
      </div>
      <div className="chart-labels">
        {data.map((d, i) => (
          <div key={i} className="chart-lbl">
            {i % 3 === 0 ? d.date.slice(5) : ''}
          </div>
        ))}
      </div>
    </div>
  );
}

function LangBar({ lang }) {
  return (
    <div className="lang-stat-row">
      <div className="lang-stat-name">{LANG_EMOJI[lang.language]} {lang.language}</div>
      <div className="lang-stat-bar-bg">
        <div className="lang-stat-bar-fill" style={{ width: `${lang.avgScore}%` }} />
      </div>
      <div className="lang-stat-pct">{lang.avgScore}%</div>
    </div>
  );
}

function LevelCard({ stat }) {
  const acc = stat.totalAnswers > 0 ? Math.round((stat.correctAnswers / stat.totalAnswers) * 100) : 0;
  return (
    <div style={{
      padding: '16px', borderRadius: 12, border: '1px solid var(--border)',
      background: 'var(--surface2)'
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
        <span style={{ fontWeight: 700, fontSize: 14 }}>{LANG_EMOJI[stat.language]} {stat.language}</span>
        <span className={`lang-stat-level level-${stat.level}`}>{stat.level}</span>
      </div>
      <div style={{ fontSize: 12, color: 'var(--muted)', display: 'flex', gap: 12 }}>
        <span>{stat.quizzesTaken} quizzes</span>
        <span>{acc}% accuracy</span>
        <span>Best: {stat.bestScore}%</span>
      </div>
    </div>
  );
}

function ActivityRow({ activity }) {
  const score = activity.score;
  const cls = score >= 80 ? 'high' : score >= 50 ? 'mid' : 'low';
  const date = new Date(activity.completedAt);
  const dateStr = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 16, padding: '12px 16px',
      background: 'var(--surface2)', borderRadius: 10, flexWrap: 'wrap'
    }}>
      <span style={{ fontSize: 20 }}>{LANG_EMOJI[activity.language] || '◈'}</span>
      <div style={{ flex: 1, minWidth: 120 }}>
        <div style={{ fontWeight: 600, fontSize: 14 }}>{activity.language}</div>
        <div style={{ fontSize: 12, color: 'var(--muted)' }}>{activity.difficulty} · {activity.correct}/{activity.total} correct</div>
      </div>
      <span className={`score-pill ${cls}`}>{score}%</span>
      <span style={{ fontSize: 12, color: 'var(--muted)', fontFamily: 'var(--font-mono)' }}>+{activity.xpEarned} XP</span>
      <span style={{ fontSize: 11, color: 'var(--muted)' }}>{dateStr}</span>
    </div>
  );
}

function EmptyState({ msg, sub }) {
  return (
    <div style={{ textAlign: 'center', padding: '32px 0', color: 'var(--muted)' }}>
      <div style={{ fontSize: 32, marginBottom: 8 }}>◎</div>
      <div style={{ fontWeight: 600, marginBottom: 4 }}>{msg}</div>
      <div style={{ fontSize: 13 }}>{sub}</div>
    </div>
  );
}

const LANG_EMOJI = {
  JavaScript: '🟨', Python: '🐍', Java: '☕', TypeScript: '🔷', Rust: '🦀'
};
