'use client';

import { useEffect } from 'react';
import { useAuthStore } from '@/stores/authStore';

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const isHydrated = useAuthStore((s) => s.isHydrated);
  const token = useAuthStore((s) => s.token);
  const refreshUser = useAuthStore((s) => s.refreshUser);
  const setHydrated = useAuthStore((s) => s.setHydrated);

  useEffect(() => {
    const unsub = useAuthStore.persist.onFinishHydration(() => {
      setHydrated();
    });
    if (useAuthStore.persist.hasHydrated()) {
      setHydrated();
    }
    return unsub;
  }, [setHydrated]);

  useEffect(() => {
    if (isHydrated && token) {
      refreshUser();
    }
  }, [isHydrated, token, refreshUser]);

  return <>{children}</>;
}
