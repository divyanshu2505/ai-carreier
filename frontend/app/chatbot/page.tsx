'use client';
import { useState, useRef, useEffect } from 'react';
import { api } from '@/lib/api';

interface Message { role: 'user' | 'ai'; text: string; intent?: string; }

const QUICK_PROMPTS = [
  'Find Python developer jobs', 'How do I improve my ATS score?',
  'My tomato plants have yellow leaves', 'Recommend a course for machine learning',
  'Start a mock interview', 'How often should I irrigate rice on sandy soil?'
];

export default function ChatbotPage() {
  const [messages, setMessages] = useState<Message[]>([
    { role: 'ai', text: 'Hello! 👋 I\'m your AI Career & Agriculture Assistant. I can help you find jobs, analyze resumes, detect crop diseases, plan irrigation, recommend courses, and conduct mock interviews.\n\nWhat would you like help with today?', intent: 'greeting' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const userId = typeof window !== 'undefined' ? (localStorage.getItem('user_id') || undefined) : undefined;

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const send = async (msg?: string) => {
    const text = (msg || input).trim();
    if (!text || loading) return;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text }]);
    setLoading(true);
    try {
      const data = await api.chat(text, userId);
      setMessages(prev => [...prev, { role: 'ai', text: data.response, intent: data.intent }]);
    } catch {
      setMessages(prev => [...prev, { role: 'ai', text: '⚠ Sorry, I encountered an error. Please try again.' }]);
    } finally { setLoading(false); }
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">🤖 AI Assistant</h1>
        <p className="page-subtitle">Intelligent chatbot for job search, resume tips, agriculture advice, and mock interviews</p>
      </div>
      <div className="page-body" style={{ paddingBottom: 0 }}>
        <div className="card" style={{ padding: 0, overflow: 'hidden', height: 'calc(100vh - 210px)', display: 'flex', flexDirection: 'column' }}>
          {/* Messages */}
          <div style={{ flex: 1, overflowY: 'auto', padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {messages.map((m, i) => (
              <div key={i} style={{ display: 'flex', justifyContent: m.role === 'user' ? 'flex-end' : 'flex-start' }}>
                {m.role === 'ai' && (
                  <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'linear-gradient(135deg, var(--accent-green), var(--accent-blue))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.9rem', flexShrink: 0, marginRight: '0.6rem', alignSelf: 'flex-end' }}>🧠</div>
                )}
                <div className={`chat-bubble ${m.role === 'user' ? 'bubble-user' : 'bubble-ai'}`}>
                  {m.text}
                </div>
              </div>
            ))}
            {loading && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'linear-gradient(135deg, var(--accent-green), var(--accent-blue))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.9rem' }}>🧠</div>
                <div className="chat-bubble bubble-ai" style={{ display: 'flex', gap: '0.4rem', alignItems: 'center' }}>
                  <div className="spinner" style={{ width: 14, height: 14, borderWidth: 1.5 }} /> Thinking…
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Quick Prompts */}
          <div style={{ padding: '0.75rem 1rem', borderTop: '1px solid var(--border)', display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            {QUICK_PROMPTS.map((p) => (
              <button key={p} className="btn btn-secondary btn-sm" onClick={() => send(p)} disabled={loading}
                style={{ fontSize: '0.72rem' }}>{p}</button>
            ))}
          </div>

          {/* Input */}
          <div style={{ display: 'flex', gap: '0.75rem', padding: '1rem', borderTop: '1px solid var(--border)' }}>
            <textarea
              className="chat-input"
              placeholder="Ask about jobs, resume tips, crop diseases, irrigation, learning paths…"
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } }}
              rows={2}
            />
            <button className="btn btn-primary" onClick={() => send()} disabled={!input.trim() || loading}
              style={{ alignSelf: 'flex-end', padding: '0.6rem 1rem' }}>
              {loading ? <div className="spinner" /> : '↑ Send'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
