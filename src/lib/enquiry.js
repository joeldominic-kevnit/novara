/**
 * ─── ENQUIRY INTEGRATION POINT ─────────────────────────────────────────────
 *
 * No form backend is configured yet, so nothing is sent from the website.
 *
 * To go live, set VITE_ENQUIRY_ENDPOINT in .env to any HTTPS endpoint that
 * accepts a JSON POST (e.g. Formspree, Basin, Getform, a serverless function
 * forwarding to email/CRM) and rebuild. A 2xx response is treated as success.
 *
 * Until then the form validates normally and then offers to open the
 * visitor's email app with their enquiry pre-filled to the Novara inbox — it
 * never pretends a submission was delivered.
 * ───────────────────────────────────────────────────────────────────────────
 */
import { t, LANG } from './i18n.js';

export const ENQUIRY_EMAIL = 'novararealestateholding@gmail.com';
const ENDPOINT = (import.meta.env.VITE_ENQUIRY_ENDPOINT || '').trim();

export const isEnquiryConfigured = () => ENDPOINT.length > 0;

export class EnquiryNotConfiguredError extends Error {}

export async function submitEnquiry(data) {
  if (!isEnquiryConfigured()) throw new EnquiryNotConfiguredError('Enquiry endpoint not configured');
  const res = await fetch(ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ ...data, language: LANG, source: 'novara-website', submittedAt: new Date().toISOString() }),
  });
  if (!res.ok) throw new Error(`Enquiry endpoint responded ${res.status}`);
  return true;
}

// Field values stay in English (they come from the form options), so the team
// always receives consistent data; only the labels follow the page language.
const LABELS = {
  fullName: t('Full name', 'الاسم الكامل'),
  email: t('Email', 'البريد الإلكتروني'),
  phone: t('Phone / WhatsApp', 'الهاتف / واتساب'),
  location: t('Preferred location', 'الموقع المفضل'),
  requirement: t('Property requirement', 'نوع العقار المطلوب'),
  budget: t('Budget range', 'الميزانية'),
  purpose: t('Purpose', 'الغرض'),
  message: t('Message', 'الرسالة'),
};

export function enquiryMailto(data) {
  const lines = Object.entries(LABELS)
    .filter(([key]) => data[key])
    .map(([key, label]) => `${label}: ${data[key]}`);
  const subject = `${t('Property enquiry', 'استفسار عقاري')} — ${data.location || 'Dubai / Bangalore / South Africa'} — ${data.fullName}`;
  const body = t(
    `Hello Novara Real Estate,\n\nI would like to request a consultation.\n\n${lines.join('\n')}\n`,
    `مرحبًا نوفارا العقارية،\n\nأود طلب استشارة.\n\n${lines.join('\n')}\n`,
  );
  return `mailto:${ENQUIRY_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
