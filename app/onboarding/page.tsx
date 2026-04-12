'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { MobileShell } from '@/components/MobileShell';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/lib/supabase';
import { useI18n } from '@/contexts/I18nContext';

export default function OnboardingPage() {
  const { t } = useI18n();
  const { session, profile, refresh, loading } = useAuth();
  const router = useRouter();
  const [goalKey, setGoalKey] = useState<'physicalShape' | 'discipline' | 'productivity' | 'selfDevelopment' | 'customInput'>('discipline');
  const [customGoal, setCustomGoal] = useState('');

  useEffect(() => {
    if (loading) return;
    if (!session) router.replace('/auth');
    if (profile?.goal) router.replace('/dashboard');
  }, [loading, session, profile?.goal, router]);

  const options = useMemo(
    () => [
      { key: 'physicalShape', label: t('physicalShape') },
      { key: 'discipline', label: t('discipline') },
      { key: 'productivity', label: t('productivity') },
      { key: 'selfDevelopment', label: t('selfDevelopment') },
      { key: 'customInput', label: t('customInput') }
    ] as const,
    [t]
  );

  const saveGoal = async () => {
    if (!session?.user) return;
    const selected = options.find((option) => option.key === goalKey);
    const finalGoal = goalKey === 'customInput' ? customGoal.trim() : selected?.label;
    if (!finalGoal) return;

    await supabase.from('profiles').update({ goal: finalGoal }).eq('id', session.user.id);
    await refresh();
    router.replace('/dashboard');
  };

  return (
    <MobileShell withNav={false}>
      <div className="card grid" style={{ marginTop: 20 }}>
        <h1>{t('chooseGoal')}</h1>
        {options.map((option) => (
          <button
            key={option.key}
            className={goalKey === option.key ? 'primary' : 'secondary'}
            type="button"
            onClick={() => setGoalKey(option.key)}
          >
            {option.label}
          </button>
        ))}
        {goalKey === 'customInput' ? (
          <input
            value={customGoal}
            onChange={(e) => setCustomGoal(e.target.value)}
            placeholder={t('customGoalPlaceholder')}
          />
        ) : null}
        <button className="primary" onClick={saveGoal}>
          {t('save')}
        </button>
      </div>
    </MobileShell>
  );
}
