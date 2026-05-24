import { api } from './client';
import type { User, UserRole } from '@/types';

export async function fetchContacts(search?: string, role?: UserRole) {
  const params = new URLSearchParams();
  if (search) params.set('search', search);
  if (role) params.set('role', role);
  const qs = params.toString();

  const res = await api.get<{ users: User[] }>(`/users/contacts${qs ? `?${qs}` : ''}`);
  return res.data?.users ?? [];
}
