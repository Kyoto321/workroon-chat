import { api } from './client';
import type { User, UserRole } from '@/types';

export type AuthPayload = { user: User; token: string };

export async function login(email: string, password: string) {
  const res = await api.post<AuthPayload>('/auth/login', { email, password });
  if (!res.data) throw new Error(res.message ?? 'Login failed');
  return res.data;
}

export async function register(data: {
  email: string;
  password: string;
  displayName: string;
  role?: UserRole;
}) {
  const res = await api.post<AuthPayload>('/auth/register', data);
  if (!res.data) throw new Error(res.message ?? 'Registration failed');
  return res.data;
}

export async function fetchMe() {
  const res = await api.get<{ user: User }>('/auth/me');
  if (!res.data) throw new Error(res.message ?? 'Failed to fetch profile');
  return res.data.user;
}
