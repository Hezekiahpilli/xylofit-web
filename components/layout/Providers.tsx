'use client';

import { useEffect } from 'react';
import { Toaster } from 'react-hot-toast';
import { useAuthStore } from '@/lib/stores';

export function Providers({ children }: { children: React.ReactNode }) {
  const loadUser = useAuthStore((s) => s.loadUser);
  useEffect(() => { loadUser(); }, [loadUser]);

  return (
    <>
      {children}
      <Toaster
        position="top-right"
        toastOptions={{
          style: { background: '#0a0a0a', color: '#fff', fontSize: '14px' },
          duration: 3000,
        }}
      />
    </>
  );
}
