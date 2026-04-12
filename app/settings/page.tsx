'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { MobileShell } from '@/components/MobileShell';
import { LanguageSwitcher } from '@/components/LanguageSwitcher';
import { useI18n } from '@/contexts/I18nContext';
import { authService } from '@/services/authService';
import { useAuth } from '@/hooks/useAuth';

export default function SettingsPage() {
  const { t } = useI18n();
  const { loading, session } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    if (!session) router.replace('/auth');
  }, [loading, session, router]);

  const logout = async () => {
    await authService.signOut();
    router.replace('/auth');
  };

  return (
    <MobileShell>
      <div className="card grid">
        <h1>{t('settings')}</h1>
        <p className="muted">{t('language')}</p>
        <LanguageSwitcher />
        <button className="secondary" onClick={() => void logout()}>
          {t('logout')}
        </button>
      </div>
    </MobileShell>
  );
}
