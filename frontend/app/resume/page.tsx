'use client';
import { useState, useCallback } from 'react';
import { api } from '@/lib/api';

export default function ResumePage() {
  const [dragging, setDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState('');
  const userId = typeof window !== 'undefined' ? (localStorage.getItem('user_id') || 'demo-user') : 'demo-user';

  const processFile = async (file: File) => {
    setLoading(true); setError(''); setResult(null);
    try {
      const data = await api.uploadResume(file, userId);
      setResult(data);
    } catch (e: any) {
      setError(e.message);
    } finally { setLoading(false); }
  };

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault(); setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) processFile(file);
  }, []);

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
  };

  const atsColor = result ? (result.ats_score >= 70 ? 'var(--accent-green)' : result.ats_score >= 40 ? 'var(--accent-orange)' : '#ef4444') : 'var(--accent-green)';

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">📄 Resume Analyzer</h1>
        <p className="page-subtitle">Upload your PDF or DOCX resume to extract skills and get your ATS score</p>
      </div>
      <div className="page-body">
        <div className="grid-2">
          {/* Upload Zone */}
          <div className="card">
            <h3 style={{ fontWeight: 600, marginBottom: '1rem' }}>Upload Resume</h3>
            <label>
              <div
                className={`upload-zone ${dragging ? 'dragging' : ''}`}
                onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
                onDragLeave={() => setDragging(false)}
                onDrop={onDrop}
              >
                <div className="upload-icon">{loading ? <div className="spinner" style={{ margin: 'auto' }} /> : '📤'}</div>
                <div style={{ fontWeight: 600, marginBottom: '0.5rem' }}>
                  {loading ? 'Analyzing your resume…' : 'Drag & drop your resume here'}
                </div>
                <div className="upload-text">Supports PDF and DOCX • Click to browse</div>
              </div>
              <input type="file" accept=".pdf,.docx" style={{ display: 'none' }} onChange={onFileChange} />
            </label>
            {error && (
              <div style={{ marginTop: '1rem', padding: '0.75rem', background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: 8, color: '#ef4444', fontSize: '0.875rem' }}>
                ⚠ {error}
              </div>
            )}
            <div style={{ marginTop: '1rem', padding: '0.875rem', background: 'var(--bg-primary)', borderRadius: 8, fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              💡 For best results, use a well-structured resume with clear sections: Skills, Education, Experience
            </div>
          </div>

          {/* ATS Score */}
          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <h3 style={{ fontWeight: 600 }}>ATS Score</h3>
            {result ? (
              <>
                <div style={{ textAlign: 'center', padding: '1rem 0' }}>
                  <div style={{ fontSize: '3.5rem', fontWeight: 800, color: atsColor }}>{result.ats_score}</div>
                  <div style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>/ 100</div>
                  <div style={{ color: atsColor, fontWeight: 600, fontSize: '0.9rem', marginTop: '0.5rem' }}>
                    {result.ats_score >= 70 ? '✅ Strong Resume' : result.ats_score >= 40 ? '⚠ Needs Improvement' : '❌ Weak Resume'}
                  </div>
                </div>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, fontSize: '0.8rem' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>Score</span>
                    <span style={{ color: atsColor }}>{result.ats_score}%</span>
                  </div>
                  <div className="progress-bar">
                    <div className="progress-fill" style={{ width: `${result.ats_score}%`, background: atsColor }} />
                  </div>
                </div>
              </>
            ) : (
              <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', color: 'var(--text-muted)', gap: '0.5rem' }}>
                <span style={{ fontSize: '2.5rem' }}>📊</span>
                <span style={{ fontSize: '0.875rem' }}>Upload a resume to see your score</span>
              </div>
            )}
          </div>
        </div>

        {/* Results */}
        {result && (
          <div className="grid-3 fade-in" style={{ marginTop: '1.5rem' }}>
            {/* Skills */}
            <div className="card">
              <h3 style={{ fontWeight: 600, marginBottom: '1rem' }}>🛠 Extracted Skills ({result.skills?.length || 0})</h3>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                {(result.skills || []).length > 0 ? result.skills.map((s: string) => (
                  <span key={s} className="tag tag-green">{s}</span>
                )) : <span style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>No skills detected</span>}
              </div>
            </div>

            {/* Education */}
            <div className="card">
              <h3 style={{ fontWeight: 600, marginBottom: '1rem' }}>🎓 Education</h3>
              {(result.education || []).length > 0 ? (
                <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  {result.education.map((e: string, i: number) => (
                    <li key={i} style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', padding: '0.5rem', background: 'var(--bg-primary)', borderRadius: 6 }}>{e}</li>
                  ))}
                </ul>
              ) : <span style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>No education info detected</span>}
            </div>

            {/* Experience */}
            <div className="card">
              <h3 style={{ fontWeight: 600, marginBottom: '1rem' }}>💼 Experience</h3>
              {(result.experience || []).length > 0 ? (
                <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  {result.experience.slice(0, 5).map((e: string, i: number) => (
                    <li key={i} style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', padding: '0.5rem', background: 'var(--bg-primary)', borderRadius: 6 }}>{e}</li>
                  ))}
                </ul>
              ) : <span style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>No experience info detected</span>}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
