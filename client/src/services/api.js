const BASE = '/api';

function getToken() {
  return localStorage.getItem('internsim_token');
}

async function request(path, options = {}) {
  const token = getToken();
  const headers = { 'Content-Type': 'application/json', ...options.headers };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(`${BASE}${path}`, {
    headers,
    ...options,
    body: options.body ? JSON.stringify(options.body) : undefined,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Request failed');
  return data;
}

export const api = {
  // Auth
  register: (username, email, password) =>
    request('/auth/register', { method: 'POST', body: { username, email, password } }),
  login: (email, password) =>
    request('/auth/login', { method: 'POST', body: { email, password } }),
  getMe: () => request('/auth/me'),

  // Tickets
  getTickets: () => request('/tickets'),
  getTicket: (id) => request(`/tickets/${id}`),
  submitAnswer: (id, answer) =>
    request(`/tickets/${id}/submit`, { method: 'POST', body: { answer } }),
  seedTickets: () => request('/tickets/seed', { method: 'POST' }),

  // Progress (userId comes from the JWT — no sessionId needed)
  getProgress: () => request('/progress'),
  getAttempts: () => request('/progress/attempts'),
  resetProgress: () => request('/progress/reset', { method: 'POST' }),
};
