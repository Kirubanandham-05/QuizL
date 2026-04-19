import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];
const TIME_LIMIT = 180; // 3 minutes per quiz

export default function Quiz() {
  const { language, difficulty } = useParams();
  const { API, refreshUser } = useAuth();
  const navigate = useNavigate();

  const [questions, setQuestions] = useState([]);
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState({}); // { questionId: selected }
  const [revealed, setRevealed] = useState(false);
  const [timeLeft, setTimeLeft] = useState(TIME_LIMIT);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [startTime] = useState(Date.now());
  const timerRef = useRef(null);

  useEffect(() => {
    axios.get(`${API}/quiz/questions/${language}/${difficulty}`)
      .then(r => { setQuestions(r.data.questions); setLoading(false); })
      .catch(() => navigate('/quiz'));
  }, [API, language, difficulty, navigate]);

  // Timer
  useEffect(() => {
    if (loading) return;
    timerRef.current = setInterval(() => {
      setTimeLeft(t => {
        if (t <= 1) { clearInterval(timerRef.current); handleSubmit(); return 0; }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(timerRef.current);
  }, [loading]); // eslint-disable-line

  const handleSubmit = useCallback(async (forced = false) => {
    if (submitting) return;
    setSubmitting(true);
    clearInterval(timerRef.current);
    const timeTaken = Math.round((Date.now() - startTime) / 1000);

    const payload = questions.map(q => ({
      questionId: q.id,
      question: q.q,
      selected: answers[q.id] || '',
    }));

    try {
      const r = await axios.post(`${API}/quiz/submit`, {
        language, difficulty, answers: payload, timeTaken
      });
      await refreshUser();
      navigate(`/results/${r.data.result}`, {
        state: { ...r.data, language, difficulty, timeTaken }
      });
    } catch (err) {
      console.error(err);
      setSubmitting(false);
    }
  }, [answers, questions, language, difficulty, API, navigate, refreshUser, startTime, submitting]);

  const selectAnswer = (questionId, option) => {
    if (revealed) return;
    setAnswers(a => ({ ...a, [questionId]: option }));
    setRevealed(true);
  };

  const nextQuestion = () => {
    setRevealed(false);
    if (current < questions.length - 1) setCurrent(c => c + 1);
    else handleSubmit();
  };

  if (loading) return <div className="loading-screen"><div className="spinner" /></div>;

  const q = questions[current];
  const progress = (current / questions.length) * 100;
  const isUrgent = timeLeft <= 30;
  const mins = Math.floor(timeLeft / 60);
  const secs = timeLeft % 60;
  const selected = answers[q.id];

  return (
    <div className="quiz-container page-enter">
      {/* Header */}
      <div className="quiz-header">
        <button className="btn btn-ghost" style={{ padding: '8px', fontSize: 20 }}
          onClick={() => navigate('/quiz')}>←</button>
        <div className="quiz-progress-bar">
          <div className="quiz-progress-fill" style={{ width: `${progress}%` }} />
        </div>
        <div className={`quiz-timer${isUrgent ? ' urgent' : ''}`}>
          {mins}:{secs.toString().padStart(2, '0')}
        </div>
      </div>

      {/* Meta */}
      <div className="quiz-meta">
        <span className="quiz-badge">{language}</span>
        <span className="quiz-badge">{difficulty}</span>
        <span className="quiz-badge">{current + 1} / {questions.length}</span>
        <span className="quiz-badge">{Object.keys(answers).length} answered</span>
      </div>

      {/* Question */}
      <div className="question-card" key={q.id}>
        <div className="question-num">Question {current + 1}</div>
        <div className="question-text">{q.q}</div>
      </div>

      {/* Options */}
      <div className="options-grid" style={{ marginBottom: 20 }}>
        {q.options.map((opt, i) => {
          let cls = '';
          if (revealed && selected) {
            // We don't have the answer here (backend only) — show selected state
            // Correct/wrong revealed after submit; here just highlight selection
            cls = opt === selected ? 'selected' : '';
          }
          return (
            <button key={opt} className={`option-btn ${cls}`}
              onClick={() => selectAnswer(q.id, opt)}
              disabled={revealed || submitting}>
              <span className="option-letter">{OPTION_LETTERS[i]}</span>
              {opt}
            </button>
          );
        })}
      </div>

      {/* Navigation */}
      <div className="quiz-nav">
        {current > 0 && !revealed && (
          <button className="btn btn-secondary"
            onClick={() => { setRevealed(false); setCurrent(c => c - 1); }}>
            ← Back
          </button>
        )}
        {revealed && (
          <button className="btn btn-primary" style={{ width: 'auto' }}
            onClick={nextQuestion} disabled={submitting}>
            {submitting ? 'Submitting…' : current < questions.length - 1 ? 'Next Question →' : 'Finish Quiz ✓'}
          </button>
        )}
        {!revealed && !selected && current === questions.length - 1 && (
          <button className="btn btn-secondary"
            onClick={() => handleSubmit()} disabled={submitting}>
            {submitting ? 'Submitting…' : 'Skip & Finish'}
          </button>
        )}
      </div>

      {/* Question dots */}
      <div style={{ display: 'flex', gap: 6, justifyContent: 'center', marginTop: 28, flexWrap: 'wrap' }}>
        {questions.map((_, i) => (
          <div key={i} onClick={() => { if (!revealed) { setCurrent(i); } }}
            style={{
              width: 10, height: 10, borderRadius: '50%', cursor: 'pointer',
              background: i === current ? 'var(--accent)'
                : answers[questions[i].id] ? 'rgba(0,229,255,0.4)'
                : 'var(--border)',
              transition: 'background 0.2s',
            }} />
        ))}
      </div>
    </div>
  );
}
