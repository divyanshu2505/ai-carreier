'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { api } from '@/lib/api';

const quickLinks = [
  { href: '/resume', icon: '📄', label: 'Upload Resume', color: '#00d68f', desc: 'Extract skills & ATS score' },
  { href: '/jobs', icon: '💼', label: 'Find Jobs', color: '#4d9fff', desc: 'Match & auto-apply jobs' },
  { href: '/crop', icon: '🌿', label: 'Crop Detection', color: '#f97316', desc: 'AI disease analysis' },
  { href: '/irrigation', icon: '💧', label: 'Irrigation Plan', color: '#a855f7', desc: 'Smart water scheduling' },
  { href: '/learning', icon: '📚', label: 'Learning Hub', color: '#ec4899', desc: 'Personalized courses' },
  { href: '/chatbot', icon: '🤖', label: 'AI Assistant', color: '#00d68f', desc: 'Ask anything' },
];

const stats = [
  { icon: '👥', label: 'Users', value: '12,400+', color: '#00d68f', bg: 'rgba(0,214,143,0.1)' },
  { icon: '📄', label: 'Resumes Analyzed', value: '8,700+', color: '#4d9fff', bg: 'rgba(77,159,255,0.1)' },
  { icon: '💼', label: 'Jobs Matched', value: '34,500+', color: '#a855f7', bg: 'rgba(168,85,247,0.1)' },
  { icon: '🌿', label: 'Crop Analyses', value: '5,200+', color: '#f97316', bg: 'rgba(249,115,22,0.1)' },
];

export default function HomePage() {
  const [userId] = useState(() =>
    typeof window !== 'undefined' ? localStorage.getItem('user_id') || '' : ''
  );

  return (
    <div>
      <div className="page-header">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <h1 className="page-title">Welcome to AgriCareer AI 🧠</h1>
            <p className="page-subtitle">AI-powered career automation & agriculture intelligence — powered by MongoDB Atlas</p>
          </div>
          {!userId && (
            <Link href="/auth">
              <button className="btn btn-primary">Get Started →</button>
            </Link>
          )}
        </div>
      </div>

      <div className="page-body">
        {/* Stats */}
        <div className="grid-4" style={{ marginBottom: '2rem' }}>
          {stats.map((s) => (
            <div className="stat-card fade-in" key={s.label}>
              <div className="stat-icon" style={{ background: s.bg, color: s.color }}>{s.icon}</div>
              <div>
                <div className="stat-val">{s.value}</div>
                <div className="stat-label">{s.label}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Hero Banner */}
        <div className="card fade-in" style={{
          marginBottom: '2rem',
          background: 'linear-gradient(135deg, rgba(0,214,143,0.08) 0%, rgba(77,159,255,0.08) 50%, rgba(168,85,247,0.08) 100%)',
          border: '1px solid rgba(0,214,143,0.2)',
        }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: '2rem', alignItems: 'center' }}>
            <div>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '0.75rem' }}>
                🚀 Your All-in-One AI Platform
              </h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', lineHeight: 1.7, maxWidth: 560 }}>
                Upload your resume to instantly extract skills, find perfectly matched jobs, apply automatically,
                detect crop diseases from photos, get smart irrigation plans, and receive personalized learning paths.
                Everything powered by AI and stored in MongoDB Atlas.
              </p>
              <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.25rem', flexWrap: 'wrap' }}>
                <Link href="/resume"><button className="btn btn-primary">📄 Analyze Resume</button></Link>
                <Link href="/chatbot"><button className="btn btn-secondary">🤖 Talk to AI</button></Link>
              </div>
            </div>
            <div style={{ fontSize: '5rem', opacity: 0.6, display: 'none' }}>🌾</div>
          </div>
        </div>

        {/* Quick Links */}
        <h2 style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '1rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
          Platform Features
        </h2>
        <div className="grid-3" style={{ marginBottom: '2rem' }}>
          {quickLinks.map((link) => (
            <Link key={link.href} href={link.href} style={{ textDecoration: 'none' }}>
              <div className="card fade-in" style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <div style={{
                  width: 44, height: 44,
                  background: `${link.color}18`,
                  borderRadius: 12,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '1.25rem', flexShrink: 0
                }}>
                  {link.icon}
                </div>
                <div>
                  <div style={{ fontWeight: 600, fontSize: '0.9rem', color: link.color }}>{link.label}</div>
                  <div style={{ fontSize: '0.775rem', color: 'var(--text-muted)', marginTop: 2 }}>{link.desc}</div>
                </div>
                <div style={{ marginLeft: 'auto', color: 'var(--text-muted)' }}>→</div>
              </div>
            </Link>
          ))}
        </div>

        {/* Tech Stack */}
        <div className="card" style={{ background: 'var(--bg-secondary)' }}>
          <h3 style={{ fontSize: '0.875rem', fontWeight: 600, marginBottom: '1rem', color: 'var(--text-secondary)' }}>TECHNOLOGY STACK</h3>
          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
            {['MongoDB Atlas', 'FastAPI', 'Next.js', 'Python NLP', 'AI/ML Models', 'JWT Auth', 'Motor (Async)', 'Vercel'].map(t => (
              <span key={t} className="tag tag-blue">{t}</span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
