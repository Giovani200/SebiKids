export const SUPPORTED_LANGUAGES = ['fr', 'en'];
export const DEFAULT_LANGUAGE = 'fr';
export const LANGUAGE_COOKIE = 'lang';

const ONE_YEAR_IN_SECONDS = 60 * 60 * 24 * 365;

/** Falls back to the default language for a missing or tampered cookie value. */
export function resolveLanguage(value) {
  return SUPPORTED_LANGUAGES.includes(value) ? value : DEFAULT_LANGUAGE;
}

/** Stored in a cookie, not localStorage, so the server renders the page in the right language. */
export function saveLanguagePreference(language) {
  document.cookie = `${LANGUAGE_COOKIE}=${language}; path=/; max-age=${ONE_YEAR_IN_SECONDS}; samesite=lax`;
  document.documentElement.lang = language;
}
