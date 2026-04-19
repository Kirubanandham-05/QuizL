import React from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';

const LANG_EMOJI = {
  JavaScript: '🟨', Python: '🐍', Java: '☕', TypeScript: '🔷', Rust: '🦀'
};

export default function Results() {
  const { state } = useLocation();
  const navigate = useNavigate();

  if (!state) return (
    <div style={{ textAlign: 'center', padding: 60 }}>
      <div style={{ fontSize: 48, marginBottom: 16 }}>◎</div>
      <div style={{ fontWeight: 700, marginBottom: 8 }}>No result data</div>
      <Link to="/quiz" className="btn btn-primary" style={{ width: 'auto', display: 'inline-flex' }}>Take a Quiz</Link>
    </div>
  );

  const { score, correct, total, xpEarned, language, difficulty, timeTaken, answers } = state;
  const ringClass = score >= 80 ? 'excellent' : score >= 50 ? 'good' : 'poor';
  const emoji = score >= 80 ? '🏆' : score >= 50 ? '👍' : '💪';
  const message = score >= 80 ? 'Outstanding!' : score >= 50 ? 'Good work!' : 'Keep practicing!';
  const mins = Math.floor(timeTaken / 60);
  const secs = timeTaken % 60;

  return (
    <div className="results-container page-enter">
      {/* Score Header */}
      <div className="results-header">
        <div className={`score-ring ${ringClass}`}>
          <div className="score-pct">{score}%</div>
          <div className="score-label">Score</div>
        </div>
        <div style={{ fontSize: 32, marginBottom: 8 }}>{emoji}</div>
        <h2 style={{ fontSize: 24, fontWeight: 800, marginBottom: 4 }}>{message}</h2>
        <p style={{ color: 'var(--muted)', fontSize: 14, marginBottom: 16 }}>
          {LANG_EMOJI[language]} {language} · {difficulty}
        </p>

        {/* Stats row */}
        <div style={{ display: 'flex', gap: 24, justifyContent: 'center', flexWrap: 'wrap', marginBottom: 16 }}>
          <Stat label="Correct" value={`${correct} / ${total}`} />
          <Stat label="Accuracy" value={`${score}%`} />
          <Stat label="Time" value={`${mins}:${secs.toString().padStart(2, '0')}`} />
        </div>

        <div className="xp-earned">⚡ +{xpEarned} XP earned</div>
      </div>

      {/* Answer Review */}
      {answers?.length > 0 && (
        <div style={{ marginTop: 24 }}>
          <div className="section-title">Answer Review</div>
          <div className="answers-list">
            {answers.map((a, i) => (
              <div key={i} className={`answer-item ${a.isCorrect ? 'correct-ans' : 'wrong-ans'}`}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                  <span style={{ fontSize: 16 }}>{a.isCorrect ? '✅' : '❌'}</span>
                  <div className="answer-q">Q{i + 1}. {a.question}</div>
                </div>
                <div className="answer-row">
                  <span className="answer-yours">
                    Your answer:{' '}
                    <span className={a.isCorrect ? 'correct-text' : 'wrong-text'}>
                      {a.selected || 'Skipped'}
                    </span>
                  </span>
                  {!a.isCorrect && (
                    <span className="answer-correct-val">
                      ✓ Correct: {a.correct}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Actions */}
      <div style={{ display: 'flex', gap: 12, marginTop: 28, flexWrap: 'wrap' }}>
        <button className="btn btn-primary" style={{ flex: 1, minWidth: 160 }}
          onClick={() => navigate(`/quiz/${language}/${difficulty}`)}>
          Try Again
        </button>
        <Link to="/quiz" className="btn btn-secondary" style={{ flex: 1, minWidth: 160, textAlign: 'center' }}>
          Change Quiz
        </Link>
        <Link to="/dashboard" className="btn btn-secondary" style={{ flex: 1, minWidth: 160, textAlign: 'center' }}>
          Dashboard
        </Link>
      </div>
    </div>
  );
}

function Stat({ label, value }) {
  return (
    <div style={{ textAlign: 'center' }}>
      <div style={{ fontFamily: 'var(--font-mono)', fontSize: 20, fontWeight: 700, color: 'var(--accent)' }}>
        {value}
      </div>
      <div style={{ fontSize: 11, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.6px' }}>
        {label}
      </div>
    </div>
  );
}
