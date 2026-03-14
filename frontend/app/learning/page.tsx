'use client';
import { useState, useEffect } from 'react';
import { api } from '@/lib/api';

export default function LearningPage() {
  const [recs, setRecs] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [skills, setSkills] = useState('');
  const [error, setError] = useState('');
  const userId = typeof window !== 'undefined' ? (localStorage.getItem('user_id') || 'demo-user') : 'demo-user';

  useEffect(() => {
    api.getLearningRecommendations(userId).then(d => {
      if (d.recommendations?.length > 0) setRecs(d.recommendations[0]);
    });
  }, []);

  const generate = async () => {
    setLoading(true); setError('');
    try {
      const skillList = skills.split(',').map(s => s.trim()).filter(Boolean);
      const data = await api.generateLearningRecs(userId, skillList);
      setRecs(data);
    } catch (e: any) { setError(e.message); }
    finally { setLoading(false); }
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">📚 Learning Hub</h1>
        <p className="page-subtitle">Personalized YouTube tutorials, books, and courses based on your skill gaps</p>
      </div>
      <div className="page-body">
        <div className="card" style={{ marginBottom: '1.5rem' }}>
          <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-end', flexWrap: 'wrap' }}>
            <div style={{ flex: 1 }}>
              <label className="input-label">Enter skills to get recommendations (or leave blank to use resume skills)</label>
              <input className="input-field" placeholder="e.g. python, machine learning, react, aws"
                value={skills} onChange={e => setSkills(e.target.value)} />
            </div>
            <button className="btn btn-primary" disabled={loading} onClick={generate}>
              {loading ? <><div className="spinner" />Generating…</> : '🎯 Get Recommendations'}
            </button>
          </div>
          {error && <div style={{ marginTop: '0.75rem', color: '#ef4444', fontSize: '0.875rem' }}>⚠ {error}</div>}
        </div>

        {recs ? (
          <div className="fade-in">
            {/* Recommended Skills */}
            <div className="card" style={{ marginBottom: '1.5rem' }}>
              <h3 style={{ fontWeight: 600, marginBottom: '0.875rem' }}>🎯 Skills to Focus On</h3>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                {(recs.recommended_skills || []).map((s: string) => (
                  <span key={s} className="tag tag-green" style={{ fontSize: '0.8rem', padding: '0.3rem 0.75rem' }}>{s}</span>
                ))}
              </div>
            </div>

            <div className="grid-3" style={{ marginBottom: '1.5rem' }}>
              {/* YouTube Videos */}
              <div className="card">
                <h3 style={{ fontWeight: 600, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <span style={{ color: '#ff0000' }}>▶</span> YouTube Tutorials
                </h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  {(recs.youtube_videos || []).map((v: any, i: number) => (
                    <a key={i} href={v.url || '#'} target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'none' }}>
                      <div style={{ padding: '0.75rem', background: 'var(--bg-primary)', borderRadius: 8, border: '1px solid var(--border)', cursor: 'pointer', transition: 'border-color 0.15s' }}
                        onMouseEnter={e => (e.currentTarget.style.borderColor = 'var(--accent-green)')}
                        onMouseLeave={e => (e.currentTarget.style.borderColor = 'var(--border)')}>
                        <div style={{ fontSize: '0.825rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: 2 }}>{v.title}</div>
                        {v.channel && <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>📺 {v.channel}</div>}
                      </div>
                    </a>
                  ))}
                </div>
              </div>

              {/* Books */}
              <div className="card">
                <h3 style={{ fontWeight: 600, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  📖 Recommended Books
                </h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  {(recs.books || []).map((b: any, i: number) => (
                    <div key={i} style={{ padding: '0.75rem', background: 'var(--bg-primary)', borderRadius: 8, border: '1px solid var(--border)' }}>
                      <div style={{ fontSize: '0.825rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: 2 }}>{b.title}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>✍ {b.author}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Courses */}
              <div className="card">
                <h3 style={{ fontWeight: 600, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  🎓 Online Courses
                </h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  {(recs.courses || []).map((c: any, i: number) => (
                    <a key={i} href={c.url || '#'} target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'none' }}>
                      <div style={{ padding: '0.75rem', background: 'var(--bg-primary)', borderRadius: 8, border: '1px solid var(--border)', cursor: 'pointer', transition: 'border-color 0.15s' }}
                        onMouseEnter={e => (e.currentTarget.style.borderColor = 'var(--accent-purple)')}
                        onMouseLeave={e => (e.currentTarget.style.borderColor = 'var(--border)')}>
                        <div style={{ fontSize: '0.825rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: 2 }}>{c.title}</div>
                        <span className="tag tag-purple" style={{ fontSize: '0.7rem' }}>{c.platform}</span>
                      </div>
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div style={{ textAlign: 'center', padding: '4rem 2rem', color: 'var(--text-muted)' }}>
            <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>📚</div>
            <div style={{ fontWeight: 600, marginBottom: '0.5rem' }}>No recommendations yet</div>
            <div style={{ fontSize: '0.875rem' }}>Enter skills above or upload a resume first to get personalized learning paths</div>
          </div>
        )}
      </div>
    </div>
  );
}
