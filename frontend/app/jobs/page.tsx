'use client';
import { useState } from 'react';
import { api } from '@/lib/api';

const PLATFORMS: Record<string, string> = {
  LinkedIn: '#0077b5', Indeed: '#2557a7', Naukri: '#ff7555', Unstop: '#815cf5',
};

export default function JobsPage() {
  const [skills, setSkills] = useState('');
  const [jobs, setJobs] = useState<any[]>([]);
  const [applications, setApplications] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [applyingId, setApplyingId] = useState('');
  const [tab, setTab] = useState<'search' | 'applications'>('search');
  const [toast, setToast] = useState('');
  const userId = typeof window !== 'undefined' ? (localStorage.getItem('user_id') || 'demo-user') : 'demo-user';

  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(''), 3000); };

  const searchJobs = async () => {
    setLoading(true);
    try {
      const skillList = skills.split(',').map(s => s.trim()).filter(Boolean);
      const data = await api.searchJobs(skillList, userId);
      setJobs(data.jobs || []);
    } catch (e: any) { showToast('Search failed: ' + e.message); }
    finally { setLoading(false); }
  };

  const applyJob = async (jobId: string) => {
    setApplyingId(jobId);
    try {
      await api.applyJob(userId, jobId);
      showToast('✅ Application submitted!');
      setJobs(prev => prev.map(j => j.job_id === jobId ? { ...j, applied: true } : j));
    } catch (e: any) { showToast('⚠ ' + e.message); }
    finally { setApplyingId(''); }
  };

  const loadApplications = async () => {
    setTab('applications');
    try {
      const data = await api.getApplications(userId);
      setApplications(data.applications || []);
    } catch {}
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">💼 Auto Job Apply</h1>
        <p className="page-subtitle">Search jobs matching your skills and track applications across LinkedIn, Naukri, Indeed & Unstop</p>
      </div>
      <div className="page-body">
        {/* Tabs */}
        <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem' }}>
          {[['search', '🔍 Job Search'], ['applications', '📋 My Applications']].map(([key, label]) => (
            <button key={key} className={`btn ${tab === key ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => key === 'applications' ? loadApplications() : setTab('search')}>
              {label}
            </button>
          ))}
        </div>

        {tab === 'search' && (
          <>
            <div className="card" style={{ marginBottom: '1.5rem' }}>
              <h3 style={{ fontWeight: 600, marginBottom: '1rem' }}>Search by Skills</h3>
              <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-end' }}>
                <div style={{ flex: 1 }}>
                  <label className="input-label">Skills (comma-separated)</label>
                  <input className="input-field" placeholder="e.g. python, machine learning, aws, react"
                    value={skills} onChange={e => setSkills(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && searchJobs()} />
                </div>
                <button className="btn btn-primary" onClick={searchJobs} disabled={loading}>
                  {loading ? <><div className="spinner" />Searching…</> : '🔍 Search Jobs'}
                </button>
              </div>
            </div>

            {jobs.length > 0 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {jobs.map((job) => {
                  const platformColor = PLATFORMS[job.platform] || '#4d9fff';
                  return (
                    <div key={job.job_id} className="card fade-in" style={{ display: 'flex', alignItems: 'flex-start', gap: '1.25rem' }}>
                      <div style={{ width: 44, height: 44, borderRadius: 10, background: `${platformColor}22`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem', flexShrink: 0 }}>🏢</div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                          <h3 style={{ fontWeight: 600, fontSize: '0.95rem' }}>{job.position}</h3>
                          <span style={{ fontSize: '0.75rem', color: platformColor, background: `${platformColor}18`, padding: '2px 8px', borderRadius: 50 }}>{job.platform}</span>
                          <span className={`tag ${job.match_percentage >= 60 ? 'tag-green' : 'tag-orange'}`}>
                            {job.match_percentage}% match
                          </span>
                        </div>
                        <div style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', marginTop: '0.25rem' }}>{job.company}</div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.5rem', lineHeight: 1.5 }}>{job.job_description}</div>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginTop: '0.75rem' }}>
                          {(job.matched_skills || []).map((s: string) => <span key={s} className="tag tag-blue">{s}</span>)}
                        </div>
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', flexShrink: 0 }}>
                        <a href={job.job_link} target="_blank" rel="noopener noreferrer">
                          <button className="btn btn-secondary btn-sm">View Job</button>
                        </a>
                        <button className="btn btn-primary btn-sm" disabled={applyingId === job.job_id || job.applied}
                          onClick={() => applyJob(job.job_id)}>
                          {job.applied ? '✅ Applied' : applyingId === job.job_id ? 'Applying…' : '⚡ Apply'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {!loading && jobs.length === 0 && (
              <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
                <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🔍</div>
                <div>Enter your skills above and click Search Jobs to find opportunities</div>
              </div>
            )}
          </>
        )}

        {tab === 'applications' && (
          <div className="card">
            <h3 style={{ fontWeight: 600, marginBottom: '1.25rem' }}>My Applications ({applications.length})</h3>
            {applications.length > 0 ? (
              <div className="table-wrap">
                <table>
                  <thead><tr><th>Company</th><th>Position</th><th>Platform</th><th>Status</th><th>Applied</th></tr></thead>
                  <tbody>
                    {applications.map(app => (
                      <tr key={app.application_id}>
                        <td style={{ fontWeight: 500 }}>{app.job?.company || '—'}</td>
                        <td>{app.job?.position || app.job_id}</td>
                        <td><span className="tag tag-blue">{app.job?.platform || '—'}</span></td>
                        <td><span className="tag tag-green">{app.application_status}</span></td>
                        <td style={{ color: 'var(--text-muted)' }}>{new Date(app.applied_date).toLocaleDateString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>No applications yet. Start applying to jobs!</div>
            )}
          </div>
        )}
      </div>

      {toast && (
        <div className="toast">
          <span>{toast}</span>
          <button onClick={() => setToast('')} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: '1rem' }}>✕</button>
        </div>
      )}
    </div>
  );
}
