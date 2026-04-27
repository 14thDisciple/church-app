export const API_BASE = '/api';

function getHeaders() {
  const token = localStorage.getItem('token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { 'Authorization': `Bearer ${token}` } : {})
  };
}

export async function login(email, password) {
  const response = await fetch(`${API_BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  });
  
  if (!response.ok) {
    throw new Error('Login failed');
  }
  
  const data = await response.json();
  localStorage.setItem('token', data.token);
  return data.user;
}

export function logout() {
  localStorage.removeItem('token');
  window.location.href = '/';
}

export async function fetchMe() {
  const response = await fetch(`${API_BASE}/auth/me`, {
    headers: getHeaders()
  });
  if (!response.ok) {
    throw new Error('Not authenticated');
  }
  return response.json();
}

export async function fetchDashboard() {
  const response = await fetch(`${API_BASE}/dashboard`, { headers: getHeaders() });
  return response.json();
}

export async function fetchMembers() {
  const response = await fetch(`${API_BASE}/members`, { headers: getHeaders() });
  return response.json();
}

export async function createMember(data: any) {
  const response = await fetch(`${API_BASE}/members`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify(data)
  });
  if (!response.ok) {
    throw new Error('Failed to create member');
  }
  return response.json();
}

export async function fetchFinances() {
  const response = await fetch(`${API_BASE}/finances`, { headers: getHeaders() });
  return response.json();
}

export async function createTransaction(data: { type: string; amount: number; description: string; date: string }) {
  const response = await fetch(`${API_BASE}/finances`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify(data)
  });
  if (!response.ok) {
    throw new Error('Failed to create transaction');
  }
  return response.json();
}

export async function fetchEvents() {
  const response = await fetch(`${API_BASE}/events`, { headers: getHeaders() });
  return response.json();
}

export async function createEvent(data: { title: string; date: string; type: string; description: string }) {
  const response = await fetch(`${API_BASE}/events`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify(data)
  });
  if (!response.ok) {
    throw new Error('Failed to create event');
  }
  return response.json();
}
export async function fetchNotifications() {
  const response = await fetch(`${API_BASE}/notifications`, { headers: getHeaders() });
  return response.json();
}

export async function markNotificationAsRead(id: string) {
  const response = await fetch(`${API_BASE}/notifications/${id}/read`, {
    method: 'PUT',
    headers: getHeaders()
  });
  if (!response.ok) {
    throw new Error('Failed to mark as read');
  }
  return response.json();
}
