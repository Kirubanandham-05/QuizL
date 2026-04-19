import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const LANG_META = {
  JavaScript: { emoji: '🟨', color: '#f7df1e', desc: 'The language of the web — async, closures, and the DOM.' },
  Python:     { emoji: '🐍', color: '#3776ab', desc: 'Readable, versatile, beloved by data scientists and beginners.' },
  Java:       { emoji: '☕', color: '#ed8b00', desc: 'Write once, run anywhere — OOP powerhouse of the enterprise.' },
  TypeScript: { emoji: '🔷', color: '#3178c6', desc: 'Typed JavaScript that scales — the developer experience upgrade.' },
  Rust:       { emoji: '🦀', color: '#ce422b', desc: 'Blazingly fast, memory-safe systems programming language.' },
};

const DIFFICULTIES = [
  { name: 'Beginner', icon: '🌱', desc: 'Core syntax, basic constructs, fundamentals', color: 'var(--green)' },
  { name: 'Intermediate', icon: '⚡', desc: 'Patterns, idioms, common advanced features', color: 'var(--accent3)' },
  { name: 'Advanced', icon: '🔥', desc: 'Deep internals, edge cases, expert concepts', color: '#a78bfa' },
];

export default function QuizSelect() {
  const [languages, setLanguages] = useState([]);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);
  const { API } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    axios.get(`${API}/quiz/languages`)
      .then(r => setLanguages(r.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [API]);

  if (loading) return <div className="loading-screen"><div className="spinner" /></div>;

  return (
    <div className="page-enter">
      <h1 className="page-title">Choose a Language</h1>
      <p className="page-subtitle">Select a programming language to start your quiz</p>

      <div className="lang-grid">
        {languages.map(lang => {
          const meta = LANG_META[lang.name] || { emoji: '◈', color: 'var(--accent)', desc: '' };
          return (
            <div key={lang.name} className="lang-card" onClick={() => setSelected(lang)}>
              <div style={{
                position: 'absolute', top: 0, right: 0, width: 80, height: 80,
                background: `radial-gradient(circle at 100% 0%, ${meta.color}20 0%, transparent 70%)`,
                borderRadius: '0 16px 0 0',
              }} />
              <span className="lang-emoji">{meta.emoji}</span>
              <div className="lang-name">{lang.name}</div>
              <div className="lang-questions" style={{ marginBottom: 8 }}>{meta.desc}</div>
              <div style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 16, fontFamily: 'var(--font-mono)' }}>
                {lang.totalQuestions} questions
              </div>
              <div className="lang-levels">
                {lang.difficulties.map(d => (
                  <span key={d} className={`level-badge level-${d}`}>{d}</span>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* Difficulty Modal */}
      {selected && (
        <div className="modal-overlay" onClick={() => setSelected(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div style={{ fontSize: 36, marginBottom: 12 }}>{LANG_META[selected.name]?.emoji}</div>
            <div className="modal-title">{selected.name}</div>
            <div className="modal-sub">Choose your difficulty level</div>

            {DIFFICULTIES.filter(d => selected.difficulties.includes(d.name)).map(d => (
              <div key={d.name} className="diff-option"
                onClick={() => navigate(`/quiz/${selected.name}/${d.name}`)}>
                <span className="diff-icon">{d.icon}</span>
                <div className="diff-info">
                  <h4 style={{ color: d.color }}>{d.name}</h4>
                  <p>{d.desc}</p>
                </div>
                <span style={{ color: 'var(--muted)', fontSize: 18 }}>→</span>
              </div>
            ))}

            <button className="btn btn-secondary" style={{ width: '100%', marginTop: 8 }}
              onClick={() => setSelected(null)}>Cancel</button>
          </div>
        </div>
      )}
    </div>
  );
}
