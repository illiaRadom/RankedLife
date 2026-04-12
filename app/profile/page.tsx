'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { MobileShell } from '@/components/MobileShell';
import { StatCard } from '@/components/StatCard';
import { useAuth } from '@/hooks/useAuth';
import { useI18n } from '@/contexts/I18nContext';

export default function ProfilePage() {
  const { t } = useI18n();
  const { loading, session, profile, userStats } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    if (!session) router.replace('/auth');
  }, [loading, session, router]);

  return (
    <MobileShell>
      <div className="card">
        <h1>{t('profile')}</h1>
        <p className="muted" style={{ marginTop: 8 }}>
          {profile?.nickname ?? '-'}
        </p>
        <p style={{ marginTop: 6 }}>{session?.user.email}</p>
        <p style={{ marginTop: 6 }}>{profile?.goal}</p>
      </div>
      <div className="grid grid-2">
        <StatCard label={t('currentStreak')} value={userStats?.current_streak ?? 0} />
        <StatCard label={t('bestStreak')} value={userStats?.best_streak ?? 0} />
        <StatCard label={t('daysActive')} value={userStats?.days_active ?? 0} />
      </div>
    </MobileShell>
  );
}
