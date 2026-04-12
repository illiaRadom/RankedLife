'use client';

import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { DictionaryKey, Language } from '@/translations';
import { translationService } from '@/services/translationService';
import { supabase } from '@/lib/supabase';

interface I18nContextValue {
  language: Language;
  setLanguage: (language: Language) => Promise<void>;
  t: (key: DictionaryKey) => string;
}

const I18nContext = createContext<I18nContextValue | undefined>(undefined);

function getInitialLanguage(): Language {
  if (typeof window === 'undefined') return 'en';
  const local = localStorage.getItem('language');
  return local === 'ru' || local === 'cs' || local === 'en' ? local : 'en';
}

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language>(getInitialLanguage);

  const setLanguage = useCallback(async (next: Language) => {
    setLanguageState(next);
    localStorage.setItem('language', next);
    const { data: authData } = await supabase.auth.getUser();
    if (authData.user) {
      await supabase.from('profiles').update({ language: next }).eq('id', authData.user.id);
      await supabase
        .from('ui_preferences')
        .upsert({ user_id: authData.user.id, language: next }, { onConflict: 'user_id' });
    }
  }, []);

  const value = useMemo(
    () => ({
      language,
      setLanguage,
      t: (key: DictionaryKey) => translationService.t(language, key)
    }),
    [language, setLanguage]
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18n must be used within I18nProvider');
  return ctx;
}
