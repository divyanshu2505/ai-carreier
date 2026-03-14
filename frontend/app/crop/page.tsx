'use client';
import { useState, useCallback } from 'react';
import { api } from '@/lib/api';

export default function CropPage() {
  const [dragging, setDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [preview, setPreview] = useState('');
  const [error, setError] = useState('');
  const userId = typeof window !== 'undefined' ? (localStorage.getItem('user_id') || 'demo-user') : 'demo-user';

  const processFile = async (file: File) => {
    setLoading(true); setError(''); setResult(null);
    setPreview(URL.createObjectURL(file));
    try {
      const data = await api.analyzeCrop(file, userId);
      setResult(data);
    } catch (e: any) { setError(e.message); }
    finally { setLoading(false); }
  };

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault(); setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) processFile(file);
  }, []);

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">🌿 Crop Disease Detection</h1>
        <p className="page-subtitle">Upload a photo of your crop to detect diseases using AI and get treatment recommendations</p>
      </div>
      <div className="page-body">
        <div className="grid-2">
          {/* Upload */}
          <div className="card">
            <h3 style={{ fontWeight: 600, marginBottom: '1rem' }}>Upload Crop Image</h3>
            <label>
              <div
                className={`upload-zone ${dragging ? 'dragging' : ''}`}
                style={{ minHeight: 200, position: 'relative', overflow: 'hidden' }}
                onDragOver={e => { e.preventDefault(); setDragging(true); }}
                onDragLeave={() => setDragging(false)}
                onDrop={onDrop}
              >
                {preview ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={preview} alt="crop preview" style={{ width: '100%', height: 180, objectFit: 'cover', borderRadius: 10 }} />
                ) : (
                  <>
                    <div className="upload-icon">{loading ? <div className="spinner" style={{ margin: 'auto' }} /> : '📸'}</div>
                    <div style={{ fontWeight: 600, marginBottom: '0.5rem' }}>
                      {loading ? 'Analyzing crop image…' : 'Drop a crop image here'}
                    </div>
                    <div className="upload-text">JPG, PNG, WebP supported</div>
                  </>
                )}
              </div>
              <input type="file" accept="image/*" style={{ display: 'none' }} onChange={e => e.target.files?.[0] && processFile(e.target.files[0])} />
            </label>
            {preview && !loading && (
              <button className="btn btn-secondary" style={{ marginTop: '0.75rem', width: '100%' }}
                onClick={() => { setPreview(''); setResult(null); }}>
                🔄 Analyze Another Image
              </button>
            )}
            {error && <div style={{ marginTop: '1rem', padding: '0.75rem', background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: 8, color: '#ef4444', fontSize: '0.875rem' }}>⚠ {error}</div>}
          </div>

          {/* Result */}
          <div className="card">
            <h3 style={{ fontWeight: 600, marginBottom: '1rem' }}>Analysis Result</h3>
            {result ? (
              <div className={`disease-card fade-in ${result.is_healthy ? 'healthy' : ''}`}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
                  <span style={{ fontSize: '2rem' }}>{result.is_healthy ? '✅' : '⚠️'}</span>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '1.1rem' }}>{result.disease_detected}</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: 2 }}>Detected disease</div>
                  </div>
                </div>
                {/* Confidence */}
                <div style={{ marginBottom: '1rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, fontSize: '0.8rem' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>Confidence</span>
                    <span>{Math.round(result.confidence_score * 100)}%</span>
                  </div>
                  <div className="progress-bar">
                    <div className="progress-fill" style={{ width: `${result.confidence_score * 100}%`, background: result.is_healthy ? 'var(--accent-green)' : 'var(--accent-orange)' }} />
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.5rem', fontWeight: 600 }}>Treatment Suggestion</div>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.7 }}>{result.treatment_suggestion}</p>
                </div>
              </div>
            ) : (
              <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', color: 'var(--text-muted)', gap: '0.75rem', padding: '2rem 0' }}>
                <span style={{ fontSize: '3rem' }}>🔬</span>
                <span style={{ fontSize: '0.875rem', textAlign: 'center' }}>Upload a crop image to detect diseases and get treatment recommendations</span>
              </div>
            )}
          </div>
        </div>

        {/* Info cards */}
        <div className="grid-3" style={{ marginTop: '1.5rem' }}>
          {[['🍃', 'Leaf Blight', 'Brown spots on leaves with yellow border', 'tag-orange'],
            ['🍄', 'Powdery Mildew', 'White powdery coating on leaf surface', 'tag-purple'],
            ['🦠', 'Bacterial Wilt', 'Sudden wilting and yellowing of plants', 'tag-blue']
          ].map(([icon, name, desc, tag]) => (
            <div key={name} className="card" style={{ background: 'var(--bg-secondary)' }}>
              <div style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>{icon}</div>
              <div style={{ fontWeight: 600, fontSize: '0.875rem', marginBottom: '0.25rem' }}>{name}</div>
              <div style={{ fontSize: '0.775rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>{desc}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
