import { UserProfile } from '../types';

const API_BASE_URL = 'http://localhost:8000/api';
const TOKEN_KEY = 'speaksphere_jwt_token';

export function getStoredToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setStoredToken(token: string) {
  localStorage.setItem(TOKEN_KEY, token);
}

export function removeStoredToken() {
  localStorage.removeItem(TOKEN_KEY);
}

export async function apiRegister(name: string, email: string, password: string): Promise<UserProfile> {
  const res = await fetch(`${API_BASE_URL}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, email, password }),
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.detail || 'Registration failed');
  }

  setStoredToken(data.access_token);
  return data.user;
}

export async function apiLogin(email: string, password: string): Promise<UserProfile> {
  const res = await fetch(`${API_BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.detail || 'Login failed');
  }

  setStoredToken(data.access_token);
  return data.user;
}

export async function apiFetchCurrentUser(): Promise<UserProfile | null> {
  let token = getStoredToken();

  if (!token) {
    try {
      const guestRes = await fetch(`${API_BASE_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: 'Guest Presenter',
          email: `guest_${Math.random().toString(36).substring(2, 8)}@speaksphere.ai`,
          password: 'GuestPassword123!',
        }),
      });
      if (guestRes.ok) {
        const guestData = await guestRes.json();
        token = guestData.access_token;
        if (token) setStoredToken(token);
      }
    } catch (e) {
      console.warn('Guest auto-auth notice:', e);
    }
  }

  if (!token) return null;

  try {
    const res = await fetch(`${API_BASE_URL}/auth/me`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    if (res.ok) {
      const user = await res.json();
      return user;
    }
  } catch (err) {
    console.warn('Fetch user profile notice:', err);
  }

  return null;
}

export async function apiLogout(): Promise<void> {
  const token = getStoredToken();
  if (token) {
    try {
      await fetch(`${API_BASE_URL}/auth/logout`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
    } catch (e) {
      // Ignore
    }
  }
  removeStoredToken();
}
