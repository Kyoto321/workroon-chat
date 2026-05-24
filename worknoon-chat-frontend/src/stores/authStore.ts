'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { api } from '@/lib/api/client';
import * as authApi from '@/lib/api/auth';
import type { User, UserRole } from '@/types';
import { disconnectSocket } from '@/lib/socket/client';

interface AuthState {
  user: User | null;
  token: string | null;
  isHydrated: boolean;
  isLoading: boolean;
  setHydrated: () => void;
  login: (email: string, password: string) => Promise<void>;
  register: (data: {
    email: string;
    password: string;
    displayName: string;
    role?: UserRole;
  }) => Promise<void>;
  logout: () => void;
  refreshUser: () => Promise<void>;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isHydrated: false,
      isLoading: false,

      setHydrated: () => set({ isHydrated: true }),

      login: async (email, password) => {
        set({ isLoading: true });
        try {
          const { user, token } = await authApi.login(email, password);
          api.setToken(token);
          set({ user, token, isLoading: false });
        } catch (e) {
          set({ isLoading: false });
          throw e;
        }
      },

      register: async (data) => {
        set({ isLoading: true });
        try {
          const { user, token } = await authApi.register(data);
          api.setToken(token);
          set({ user, token, isLoading: false });
        } catch (e) {
          set({ isLoading: false });
          throw e;
        }
      },

      logout: () => {
        api.setToken(null);
        disconnectSocket();
        set({ user: null, token: null });
      },

      refreshUser: async () => {
        const { token } = get();
        if (!token) return;
        api.setToken(token);
        try {
          const user = await authApi.fetchMe();
          set({ user });
        } catch {
          get().logout();
        }
      },
    }),
    {
      name: 'worknoon-auth',
      partialize: (state) => ({ user: state.user, token: state.token }),
      onRehydrateStorage: () => (state) => {
        if (state?.token) {
          api.setToken(state.token);
        }
        state?.setHydrated();
      },
    }
  )
);
