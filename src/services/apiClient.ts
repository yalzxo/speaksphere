import { SessionReport } from '../types';
import { getStoredToken } from './auth';

const API_BASE_URL = 'http://localhost:8000/api';

export async function uploadSessionMedia(sessionId: string, mediaBlob: Blob): Promise<string> {
  const token = getStoredToken();
  const formData = new FormData();
  formData.append('file', mediaBlob, `${sessionId}.webm`);
  formData.append('session_id', sessionId);

  const headers: Record<string, string> = {};
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE_URL}/speech/upload-media`, {
    method: 'POST',
    headers,
    body: formData,
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.detail || 'Media file upload failed');
  }
  return data.url;
}

export async function submitSpeechAnalysis(payload: {
  sessionId?: string;
  mode: string;
  environment: string;
  audienceType: string;
  audienceSize: number;
  durationSeconds: number;
  transcript: string;
  speechTitle?: string;
  rawVisionMetrics?: any;
  videoUrl?: string;
}): Promise<SessionReport> {
  const token = getStoredToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE_URL}/speech/process-recording`, {
    method: 'POST',
    headers,
    body: JSON.stringify(payload),
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.detail || 'Speech analysis processing failed');
  }

  return data.report;
}

export async function fetchUserSessions(): Promise<SessionReport[]> {
  const token = getStoredToken();
  if (!token) return [];

  const res = await fetch(`${API_BASE_URL}/sessions`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (res.ok) {
    const data = await res.json();
    return data.sessions || [];
  }
  return [];
}

export async function fetchSessionDetail(sessionId: string): Promise<SessionReport> {
  const token = getStoredToken();
  const headers: Record<string, string> = {};
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE_URL}/sessions/${sessionId}`, { headers });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.detail || 'Failed to fetch session detail');
  }
  return data;
}

export async function evaluateQAAnswer(
  questionId: string,
  question: string,
  userAnswerText: string,
  mode: string
): Promise<{ score: number; feedback: string }> {
  try {
    const res = await fetch(`${API_BASE_URL}/speech/evaluate-answer`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ questionId, question, userAnswerText, mode }),
    });
    if (res.ok) {
      const data = await res.json();
      return { score: data.score, feedback: data.feedback };
    }
  } catch (e) {
    // Fallback
  }

  const wordCount = userAnswerText.split(/\s+/).filter(Boolean).length;
  const score = Math.min(96, Math.max(60, 72 + Math.floor(wordCount / 3)));
  const feedback =
    wordCount > 12
      ? 'Good point! You addressed the question directly with clear rationale.'
      : 'Consider expanding your answer with specific examples and measurable impact.';

  return { score, feedback };
}

export async function fetchModeConfigs(): Promise<Record<string, any>> {
  try {
    const res = await fetch(`${API_BASE_URL}/modes`);
    if (res.ok) {
      return await res.json();
    }
  } catch (e) {
    console.warn('Backend modes config fetch notice:', e);
  }
  return {};
}
