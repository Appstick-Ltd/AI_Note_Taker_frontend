import { userSession } from './auth';

// Thin client for the Go backend (`/api/v1/*`).
// Backend envelope: { success, message, data?, error? }.

const LIVE_API_URL = 'http://ai-note-tracker-backend-eujbkm-1b0be0-169-58-104-129.sslip.io';
const BASE = (import.meta.env.VITE_API_URL?.trim() || LIVE_API_URL).replace(/\/+$/, '');

function resolveApiInfo(baseUrl: string): { host: string; isLocal: boolean } {
  try {
    const { host, hostname } = new URL(baseUrl);
    return { host, isLocal: hostname === 'localhost' || hostname === '127.0.0.1' };
  } catch {
    return { host: baseUrl, isLocal: false };
  }
}

export const API_INFO = resolveApiInfo(BASE);

export interface ApiUser {
  id: string;
  email: string;
  name: string;
  avatar_url?: string;
  is_active: boolean;
  ai_credits: number;
  ai_credits_used: number;
  created_at: string;
}

export interface AuthData {
  token: string;
  refresh_token?: string;
  expires_at: string;
  user: ApiUser;
  is_guest: boolean;
}

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

async function request<T>(
  path: string,
  init: { method: 'GET' | 'POST'; body?: unknown; token?: string },
): Promise<{ message: string; data: T }> {
  let res: Response;
  try {
    res = await fetch(`${BASE}/api/v1${path}`, {
      method: init.method,
      headers: {
        ...(init.body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...(init.token ? { Authorization: `Bearer ${init.token}` } : {}),
      },
      body: init.body !== undefined ? JSON.stringify(init.body) : undefined,
    });
  } catch {
    throw new ApiError('Cannot reach the server. Check your connection and try again.', 0);
  }

  let json: { success?: boolean; message?: string; data?: T; error?: string } | null = null;
  try {
    json = await res.json();
  } catch {
    /* non-JSON body (e.g. proxy error) */
  }

  if (!res.ok || json?.success === false) {
    const fallback = res.status === 429 ? 'Too many attempts. Please wait a minute and try again.' : 'Something went wrong. Please try again.';
    throw new ApiError(json?.error || json?.message || fallback, res.status);
  }
  return { message: json?.message ?? '', data: (json?.data ?? {}) as T };
}

const post = <T>(path: string, body: unknown) => request<T>(`/auth${path}`, { method: 'POST', body });

// Authenticated GET using the signed-in user's token.
function get<T>(path: string) {
  const session = userSession.get();
  if (!session) return Promise.reject(new ApiError('Please sign in again.', 401));
  return request<T>(path, { method: 'GET', token: session.token });
}

export const authApi = {
  register: (p: { name: string; email: string; password: string }) =>
    post<{ email: string; expires_in_seconds: number }>('/register', p),
  verifyOtp: (p: { email: string; otp: string }) => post<AuthData>('/verify-otp', p),
  resendOtp: (p: { email: string }) => post<{ email: string }>('/resend-otp', p),
  login: (p: { email: string; password: string }) => post<AuthData>('/login', p),
  forgotPassword: (p: { email: string }) => post<{ email: string }>('/forgot-password', p),
  verifyResetOtp: (p: { email: string; otp: string }) => post<{ valid: boolean }>('/verify-reset-otp', p),
  resetPassword: (p: { email: string; otp: string; new_password: string }) =>
    post<{ email: string }>('/reset-password', p),
};

export interface ApiNote {
  id: string;
  type: 'voice' | 'scan' | 'manual';
  title: string;
  content?: string;
  transcription?: string;
  summary?: string;
  key_points?: string[];
  action_items?: string[];
  tags?: string[];
  category?: string;
  is_pinned: boolean;
  audio_duration_seconds?: number;
  created_at: string;
  updated_at: string;
}

export interface ApiMeeting {
  id: string;
  title: string;
  platform: 'google_meet' | 'zoom' | 'teams' | 'unknown';
  meeting_url: string;
  status: string;
  scheduled_start_at?: string;
  started_at?: string;
  ended_at?: string;
  participant_count: number;
  created_at: string;
}

export interface ApiMeetingSummary {
  executive_summary: string;
  key_points?: string[] | null;
  decisions?: string[] | null;
  open_questions?: string[] | null;
  topics?: string[] | null;
  generated_at?: string;
}

export interface ApiActionItem {
  id: string;
  description: string;
  assignee?: string;
  deadline?: string;
  completed: boolean;
}

export interface ApiTranscriptEntry {
  id: string;
  speaker_name: string;
  speaker_label: string;
  text: string;
  start_ms: number;
}

export interface ApiMeetingDetail {
  meeting: ApiMeeting;
  summary?: ApiMeetingSummary | null;
  action_items?: ApiActionItem[] | null;
  transcript_preview?: ApiTranscriptEntry[] | null;
}

export const dataApi = {
  me: () => get<ApiUser>('/auth/me').then((r) => r.data),
  notes: (limit = 100) =>
    get<{ notes: ApiNote[] | null; total_count: number }>(`/notes/?limit=${limit}`).then((r) => ({
      items: r.data.notes ?? [],
      total: r.data.total_count ?? 0,
    })),
  note: (id: string) => get<ApiNote>(`/notes/${encodeURIComponent(id)}`).then((r) => r.data),
  meeting: (id: string) => get<ApiMeetingDetail>(`/meetings/${encodeURIComponent(id)}`).then((r) => r.data),
  meetings: (limit = 100) =>
    get<{ meetings: ApiMeeting[] | null; total_count: number }>(`/meetings/?limit=${limit}`).then((r) => ({
      items: r.data.meetings ?? [],
      total: r.data.total_count ?? 0,
    })),
};
