import { dictionaries, DictionaryKey, Language } from '@/translations';

export const translationService = {
  t(language: Language, key: DictionaryKey) {
    return dictionaries[language]?.[key] ?? dictionaries.en[key];
  }
};
