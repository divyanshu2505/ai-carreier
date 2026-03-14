const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

function getHeaders(token?: string) {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = `Bearer ${token}`;
  return headers;
}

export const api = {
  // Auth
  async register(name: string, email: string, password: string) {
    const res = await fetch(`${API_URL}/api/auth/register`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ name, email, password }),
    });
    if (!res.ok) throw new Error((await res.json()).detail || 'Registration failed');
    return res.json();
  },

  async login(email: string, password: string) {
    const res = await fetch(`${API_URL}/api/auth/login`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ email, password }),
    });
    if (!res.ok) throw new Error((await res.json()).detail || 'Login failed');
    return res.json();
  },

  // Resume
  async uploadResume(file: File, userId: string) {
    const form = new FormData();
    form.append('file', file);
    form.append('user_id', userId);
    const res = await fetch(`${API_URL}/api/resume/upload`, { method: 'POST', body: form });
    if (!res.ok) throw new Error((await res.json()).detail || 'Upload failed');
    return res.json();
  },

  async getResume(userId: string) {
    const res = await fetch(`${API_URL}/api/resume/${userId}`);
    if (!res.ok) return null;
    return res.json();
  },

  // Jobs
  async searchJobs(skills: string[], userId: string) {
    const res = await fetch(`${API_URL}/api/jobs/search`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ skills, user_id: userId }),
    });
    if (!res.ok) throw new Error('Job search failed');
    return res.json();
  },

  async applyJob(userId: string, jobId: string) {
    const res = await fetch(`${API_URL}/api/jobs/apply`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ user_id: userId, job_id: jobId }),
    });
    if (!res.ok) throw new Error((await res.json()).detail || 'Apply failed');
    return res.json();
  },

  async getApplications(userId: string) {
    const res = await fetch(`${API_URL}/api/jobs/applications/${userId}`);
    if (!res.ok) return { applications: [] };
    return res.json();
  },

  // Crop
  async analyzeCrop(file: File, userId: string) {
    const form = new FormData();
    form.append('file', file);
    form.append('user_id', userId);
    const res = await fetch(`${API_URL}/api/crop/analyze`, { method: 'POST', body: form });
    if (!res.ok) throw new Error((await res.json()).detail || 'Analysis failed');
    return res.json();
  },

  async getCropHistory(userId: string) {
    const res = await fetch(`${API_URL}/api/crop/history/${userId}`);
    if (!res.ok) return { history: [] };
    return res.json();
  },

  // Irrigation
  async getIrrigationRecommendation(payload: {
    user_id: string; soil_type: string; crop_type: string; weather_data: object;
  }) {
    const res = await fetch(`${API_URL}/api/irrigation/recommend`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error('Recommendation failed');
    return res.json();
  },

  // Learning
  async getLearningRecommendations(userId: string) {
    const res = await fetch(`${API_URL}/api/learning/${userId}`);
    if (!res.ok) return { recommendations: [] };
    return res.json();
  },

  async generateLearningRecs(userId: string, skills: string[]) {
    const params = new URLSearchParams({ user_id: userId });
    skills.forEach(s => params.append('skills', s));
    const res = await fetch(`${API_URL}/api/learning/recommend?${params}`, { method: 'POST' });
    if (!res.ok) throw new Error('Failed to generate recommendations');
    return res.json();
  },

  // Chatbot
  async chat(message: string, userId?: string) {
    const res = await fetch(`${API_URL}/api/chatbot/message`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ message, user_id: userId }),
    });
    if (!res.ok) throw new Error('Chat failed');
    return res.json();
  },
};
