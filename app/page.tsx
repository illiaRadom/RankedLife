'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';

export default function HomePage() {
  const { loading, session, profile } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    if (!session) {
      router.replace('/auth');
      return;
    }
    if (!profile?.goal) {
      router.replace('/onboarding');
      return;
    }
    router.replace('/dashboard');
  }, [loading, session, profile?.goal, router]);

  return <div className="center-screen">Loading...</div>;
}
