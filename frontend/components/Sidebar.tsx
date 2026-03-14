'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const navItems = [
  { href: '/', icon: '🏠', label: 'Dashboard' },
  { section: 'Career' },
  { href: '/resume', icon: '📄', label: 'Resume Analyzer' },
  { href: '/jobs', icon: '💼', label: 'Auto Job Apply' },
  { section: 'Agriculture' },
  { href: '/crop', icon: '🌿', label: 'Crop Disease' },
  { href: '/irrigation', icon: '💧', label: 'Irrigation Advisor' },
  { section: 'AI Tools' },
  { href: '/learning', icon: '📚', label: 'Learning Hub' },
  { href: '/chatbot', icon: '🤖', label: 'AI Assistant' },
];

export default function Sidebar() {
  const pathname = usePathname();
  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <div className="logo-icon">🧠</div>
        <div>
          <div className="logo-text">AgriCareer AI</div>
          <div className="logo-sub">Powered by MongoDB Atlas</div>
        </div>
      </div>
      <nav className="sidebar-section" style={{ flex: 1 }}>
        {navItems.map((item, i) =>
          item.section ? (
            <div key={i} className="sidebar-label" style={{ marginTop: '0.75rem' }}>{item.section}</div>
          ) : (
            <Link
              key={item.href}
              href={item.href!}
              className={`nav-item ${pathname === item.href ? 'active' : ''}`}
            >
              <span className="nav-icon">{item.icon}</span>
              <span>{item.label}</span>
            </Link>
          )
        )}
      </nav>
      <div style={{ padding: '1rem 1.25rem', borderTop: '1px solid var(--border)' }}>
        <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', lineHeight: 1.7 }}>
          MongoDB Atlas · FastAPI · Next.js
        </div>
      </div>
    </aside>
  );
}
