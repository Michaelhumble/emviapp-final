import { useEffect, useState } from 'react';
import { addLanguageChangeListener, getLanguagePreference } from '@/utils/languagePreference';

/**
 * Reactive read of the existing language preference (set by LanguageToggle).
 * Presentation only: it never writes the preference.
 */
export const useLanguagePreference = (): 'en' | 'vi' => {
  const [language, setLanguage] = useState<'en' | 'vi'>(getLanguagePreference());

  useEffect(() => addLanguageChangeListener(setLanguage), []);

  return language;
};
