'use client';

import { useI18n } from '@/contexts/I18nContext';

export function LanguageSwitcher() {
  const { language, setLanguage } = useI18n();

  return (
    <select value={language} onChange={(e) => void setLanguage(e.target.value as 'en' | 'ru' | 'cs')}>
      <option value="en">English</option>
      <option value="ru">Русский</option>
      <option value="cs">Čeština</option>
    </select>
  );
}
