'use client';

import { useState } from 'react';
import { I18nextProvider } from 'react-i18next';
import { createI18n } from '@/i18n/client';

/** The language comes from the cookie read by the server, so the server and client renders match. */
export default function LanguageProvider({ language, children }) {
  const [i18n] = useState(() => createI18n(language));
  return <I18nextProvider i18n={i18n}>{children}</I18nextProvider>;
}
