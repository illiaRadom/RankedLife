'use client';

import { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';
import { MobileShell } from '@/components/MobileShell';
import { authService } from '@/services/authService';
import { useI18n } from '@/contexts/I18nContext';

export default function AuthPage() {
  const { t } = useI18n();
  const router = useRouter();
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [nickname, setNickname] = useState('');
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    const response = isSignUp
      ? await authService.signUp(email, password, nickname)
      : await authService.signIn(email, password);

    if (response.error) {
      setError(response.error.message);
      return;
    }

    router.replace('/');
  };

  return (
    <MobileShell withNav={false}>
      <div className="card" style={{ marginTop: 20 }}>
        <h1 style={{ marginBottom: 14 }}>{isSignUp ? t('signUp') : t('signIn')}</h1>
        <form className="grid" onSubmit={submit}>
          {isSignUp ? <input placeholder={t('nickname')} value={nickname} onChange={(e) => setNickname(e.target.value)} /> : null}
          <input type="email" placeholder={t('email')} value={email} onChange={(e) => setEmail(e.target.value)} required />
          <input
            type="password"
            placeholder={t('password')}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={6}
          />
          {error ? <p style={{ color: 'var(--danger)' }}>{error}</p> : null}
          <button className="primary" type="submit">
            {isSignUp ? t('signUp') : t('signIn')}
          </button>
          <button className="secondary" type="button" onClick={() => setIsSignUp((prev) => !prev)}>
            {isSignUp ? t('signIn') : t('signUp')}
          </button>
        </form>
      </div>
    </MobileShell>
  );
}
