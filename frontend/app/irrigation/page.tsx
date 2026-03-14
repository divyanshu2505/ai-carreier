'use client';
import { useState } from 'react';
import { api } from '@/lib/api';

const SOIL_TYPES = ['Sandy', 'Clay', 'Loamy', 'Sandy Loam', 'Clay Loam', 'Silt Loam'];
const CROP_TYPES = ['Rice', 'Wheat', 'Maize', 'Tomato', 'Soybean', 'Cotton', 'Sugarcane', 'Potato'];

export default function IrrigationPage() {
  const [form, setForm] = useState({ soil_type: 'Loamy', crop_type: 'Maize', temperature: '28', humidity: '65', rainfall: '0' });
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState('');
  const userId = typeof window !== 'undefined' ? (localStorage.getItem('user_id') || 'demo-user') : 'demo-user';

  const getRecommendation = async () => {
    setLoading(true); setError(''); setResult(null);
    try {
      const data = await api.getIrrigationRecommendation({
        user_id: userId,
        soil_type: form.soil_type,
        crop_type: form.crop_type,
        weather_data: {
          temperature: parseFloat(form.temperature),
          humidity: parseFloat(form.humidity),
          rainfall: parseFloat(form.rainfall),
        },
      });
      setResult(data);
    } catch (e: any) { setError(e.message); }
    finally { setLoading(false); }
  };

  const set = (k: string, v: string) => setForm(prev => ({ ...prev, [k]: v }));

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">💧 Irrigation Advisor</h1>
        <p className="page-subtitle">Get smart irrigation recommendations based on soil type, crop, and weather conditions</p>
      </div>
      <div className="page-body">
        <div className="grid-2">
          {/* Form */}
          <div className="card">
            <h3 style={{ fontWeight: 600, marginBottom: '1.25rem' }}>Crop & Soil Information</h3>
            <div className="input-group">
              <label className="input-label">Soil Type</label>
              <select className="select-field" value={form.soil_type} onChange={e => set('soil_type', e.target.value)}>
                {SOIL_TYPES.map(s => <option key={s}>{s}</option>)}
              </select>
            </div>
            <div className="input-group">
              <label className="input-label">Crop Type</label>
              <select className="select-field" value={form.crop_type} onChange={e => set('crop_type', e.target.value)}>
                {CROP_TYPES.map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
            <h4 style={{ fontWeight: 600, marginBottom: '1rem', marginTop: '0.5rem', color: 'var(--text-secondary)', fontSize: '0.875rem' }}>🌤 Weather Data</h4>
            <div className="grid-3">
              <div className="input-group" style={{ marginBottom: 0 }}>
                <label className="input-label">Temp (°C)</label>
                <input className="input-field" type="number" value={form.temperature} onChange={e => set('temperature', e.target.value)} />
              </div>
              <div className="input-group" style={{ marginBottom: 0 }}>
                <label className="input-label">Humidity (%)</label>
                <input className="input-field" type="number" value={form.humidity} onChange={e => set('humidity', e.target.value)} />
              </div>
              <div className="input-group" style={{ marginBottom: 0 }}>
                <label className="input-label">Rainfall (mm)</label>
                <input className="input-field" type="number" value={form.rainfall} onChange={e => set('rainfall', e.target.value)} />
              </div>
            </div>
            <button className="btn btn-primary" disabled={loading} onClick={getRecommendation}
              style={{ marginTop: '1.25rem', width: '100%', justifyContent: 'center' }}>
              {loading ? <><div className="spinner" />Generating plan…</> : '💧 Get Irrigation Plan'}
            </button>
            {error && <div style={{ marginTop: '1rem', padding: '0.75rem', background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: 8, color: '#ef4444', fontSize: '0.875rem' }}>⚠ {error}</div>}
          </div>

          {/* Result */}
          <div className="card">
            <h3 style={{ fontWeight: 600, marginBottom: '1rem' }}>Irrigation Plan</h3>
            {result ? (
              <div className="fade-in">
                <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
                  <span className="tag tag-blue">{result.soil_type}</span>
                  <span className="tag tag-green">{result.crop_type}</span>
                </div>
                <div style={{
                  background: 'linear-gradient(135deg, rgba(77,159,255,0.08), rgba(168,85,247,0.06))',
                  border: '1px solid rgba(77,159,255,0.2)',
                  borderRadius: 12, padding: '1.25rem',
                  fontSize: '0.875rem', lineHeight: 1.8,
                  color: 'var(--text-secondary)', whiteSpace: 'pre-wrap'
                }}>
                  {result.advice}
                </div>
              </div>
            ) : (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', color: 'var(--text-muted)', gap: '0.75rem', padding: '3rem 0' }}>
                <span style={{ fontSize: '3rem' }}>💧</span>
                <span style={{ fontSize: '0.875rem', textAlign: 'center' }}>Fill in the form and generate your personalized irrigation plan</span>
              </div>
            )}
          </div>
        </div>

        {/* Info */}
        <div className="grid-4" style={{ marginTop: '1.5rem' }}>
          {[
            ['🌡', 'Temperature', 'Higher temps increase water evaporation needs', 'tag-orange'],
            ['💨', 'Humidity', 'Low humidity means more frequent irrigation', 'tag-blue'],
            ['🌧', 'Rainfall', 'Recent rain reduces irrigation requirement', 'tag-purple'],
            ['🌱', 'Soil Type', 'Sandy soils need more frequent irrigation', 'tag-green'],
          ].map(([icon, title, desc]) => (
            <div key={title} className="card" style={{ background: 'var(--bg-secondary)' }}>
              <div style={{ fontSize: '1.4rem', marginBottom: '0.5rem' }}>{icon}</div>
              <div style={{ fontWeight: 600, fontSize: '0.85rem', marginBottom: '0.25rem' }}>{title}</div>
              <div style={{ fontSize: '0.775rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>{desc}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
