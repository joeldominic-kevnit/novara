/**
 * Page language for scripts. Pages declare it on <html lang="…">:
 * English pages at /, the Arabic edition (RTL) under /ar/.
 *
 *   import { t, LANG } from '../lib/i18n.js';
 *   t('Sending…', 'جارٍ الإرسال…')
 */
export const LANG =
  typeof document !== 'undefined' && document.documentElement.lang.toLowerCase().startsWith('ar') ? 'ar' : 'en';

export const isArabic = LANG === 'ar';

/** Pick the string for the current page language. */
export const t = (en, ar) => (isArabic ? ar : en);

/** Path prefix for internal links: '' on English pages, '/ar' on Arabic pages. */
export const base = isArabic ? '/ar' : '';
