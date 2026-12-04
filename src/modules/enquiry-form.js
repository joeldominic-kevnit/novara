/**
 * Contact enquiry form — accessible inline validation and honest states.
 */
import {
  submitEnquiry,
  enquiryMailto,
  EnquiryNotConfiguredError,
  ENQUIRY_EMAIL,
} from '../lib/enquiry.js';
import { t } from '../lib/i18n.js';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const RULES = {
  fullName: (v) => (v.trim().length < 2 ? t('Please enter your full name.', 'يرجى إدخال اسمك الكامل.') : ''),
  email: (v) => (!v.trim() ? t('Please enter your email address.', 'يرجى إدخال بريدك الإلكتروني.') : !EMAIL_RE.test(v.trim()) ? t('Please enter a valid email address, e.g. name@example.com.', 'يرجى إدخال بريد إلكتروني صحيح، مثل name@example.com.') : ''),
  phone: (v) => {
    const digits = v.replace(/\D/g, '');
    if (!v.trim()) return t('Please enter a phone or WhatsApp number.', 'يرجى إدخال رقم الهاتف أو واتساب.');
    if (!/^[+\d\s().-]+$/.test(v.trim()) || digits.length < 7 || digits.length > 15) return t('Please enter a valid number, including the country code if outside India/UAE.', 'يرجى إدخال رقم صحيح مع رمز الدولة.');
    return '';
  },
  location: (v) => (!v ? t('Please choose a preferred location.', 'يرجى اختيار الموقع المفضل.') : ''),
  requirement: (v) => (!v ? t('Please select a property requirement.', 'يرجى اختيار نوع العقار المطلوب.') : ''),
  purpose: (v) => (!v ? t('Please select the purpose of your enquiry.', 'يرجى اختيار الغرض من استفسارك.') : ''),
  message: (v) => (v.length > 2000 ? t('Please keep your message under 2,000 characters.', 'يرجى ألا تتجاوز رسالتك 2,000 حرف.') : ''),
  consent: (_, form) => (!form.elements.consent.checked ? t('Please confirm we may contact you about this enquiry.', 'يرجى تأكيد موافقتك على تواصلنا معك بشأن هذا الاستفسار.') : ''),
};

export function initEnquiryForm() {
  const form = document.querySelector('[data-enquiry-form]');
  if (!form) return;
  const status = form.querySelector('[data-form-status]');
  const submit = form.querySelector('[type="submit"]');
  form.noValidate = true;

  // Pre-select from links like /contact/?location=Dubai&purpose=Investment
  const params = new URLSearchParams(location.search);
  ['location', 'purpose', 'requirement', 'budget'].forEach((name) => {
    const value = params.get(name);
    if (!value) return;
    const el = form.elements[name];
    if (el instanceof RadioNodeList) [...el].forEach((r) => { if (r.value.toLowerCase() === value.toLowerCase()) r.checked = true; });
    else if (el) [...el.options].forEach((o) => { if (o.value.toLowerCase() === value.toLowerCase()) el.value = o.value; });
  });

  const valueOf = (name) => {
    const el = form.elements[name];
    if (!el) return '';
    if (el instanceof RadioNodeList) return el.value;
    if (el.type === 'checkbox') return el.checked ? 'yes' : '';
    return el.value;
  };

  const fieldOf = (name) => form.querySelector(`[data-field="${name}"]`);

  const validateField = (name) => {
    const message = RULES[name]?.(valueOf(name), form) || '';
    const field = fieldOf(name);
    if (!field) return message;
    const error = field.querySelector('.field__error');
    const controls = field.querySelectorAll('input, select, textarea');
    if (message) {
      field.setAttribute('data-invalid', '');
      controls.forEach((c) => c.setAttribute('aria-invalid', 'true'));
    } else {
      field.removeAttribute('data-invalid');
      controls.forEach((c) => c.removeAttribute('aria-invalid'));
    }
    if (error) error.textContent = message;
    return message;
  };

  // Validate on leave; re-validate live once a field has shown an error.
  Object.keys(RULES).forEach((name) => {
    const field = fieldOf(name);
    if (!field) return;
    field.addEventListener('focusout', (e) => {
      if (field.contains(e.relatedTarget)) return;
      if (valueOf(name) || field.hasAttribute('data-invalid')) validateField(name);
    });
    field.addEventListener('input', () => field.hasAttribute('data-invalid') && validateField(name));
    field.addEventListener('change', () => field.hasAttribute('data-invalid') && validateField(name));
  });

  const showStatus = (kind, html) => {
    status.className = `form__status form__status--${kind}`;
    status.innerHTML = html;
    status.hidden = false;
    status.focus({ preventScroll: true });
    status.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    status.hidden = true;

    // Honeypot: real visitors never fill this.
    if (form.elements.website?.value) return;

    const invalid = Object.keys(RULES).filter((name) => validateField(name));
    if (invalid.length) {
      const first = fieldOf(invalid[0])?.querySelector('input, select, textarea');
      first?.focus();
      showStatus('error', t(
        `<strong>Please review the highlighted ${invalid.length === 1 ? 'field' : 'fields'}.</strong>${invalid.length} ${invalid.length === 1 ? 'item needs' : 'items need'} your attention before we can continue.`,
        `<strong>يرجى مراجعة الحقول المميّزة.</strong>عدد الحقول التي تحتاج إلى مراجعة قبل المتابعة: ${invalid.length}.`,
      ));
      first?.focus();
      return;
    }

    const data = Object.fromEntries(
      ['fullName', 'email', 'phone', 'location', 'requirement', 'budget', 'purpose', 'message'].map((n) => [n, valueOf(n).trim()]),
    );

    submit.setAttribute('aria-busy', 'true');
    const label = submit.querySelector('[data-label]');
    const original = label.textContent;
    label.textContent = t('Sending…', 'جارٍ الإرسال…');

    try {
      await submitEnquiry(data);
      form.reset();
      const first = escapeHtml(data.fullName.split(' ')[0]);
      showStatus('success', t(
        `<strong>Thank you, ${first}.</strong>Your consultation request has been received. A member of the Novara team will be in touch using the details you provided.`,
        `<strong>شكرًا لك، ${first}.</strong>تم استلام طلب الاستشارة. سيتواصل معك أحد أعضاء فريق نوفارا باستخدام البيانات التي قدمتها.`,
      ));
    } catch (err) {
      if (err instanceof EnquiryNotConfiguredError) {
        showStatus('info', t(
          `<strong>Your enquiry is ready to send.</strong>Online submissions are not connected yet, so nothing has been sent. Please <a href="${enquiryMailto(data)}">open it in your email app</a> to send it to ${ENQUIRY_EMAIL}, or email us directly.`,
          `<strong>استفسارك جاهز للإرسال.</strong>الإرسال عبر الإنترنت غير مفعّل بعد، لذلك لم يُرسل شيء حتى الآن. يرجى <a href="${enquiryMailto(data)}">فتحه في تطبيق البريد الإلكتروني</a> لإرساله إلى <bdi>${ENQUIRY_EMAIL}</bdi>، أو مراسلتنا مباشرة.`,
        ));
      } else {
        console.error(err);
        showStatus('error', t(
          `<strong>We couldn’t send your enquiry.</strong>Please try again in a moment, or email us at <a href="mailto:${ENQUIRY_EMAIL}">${ENQUIRY_EMAIL}</a>.`,
          `<strong>تعذّر إرسال استفسارك.</strong>يرجى المحاولة مرة أخرى بعد قليل، أو مراسلتنا على <a href="mailto:${ENQUIRY_EMAIL}"><bdi>${ENQUIRY_EMAIL}</bdi></a>.`,
        ));
      }
    } finally {
      submit.removeAttribute('aria-busy');
      label.textContent = original;
    }
  });
}

function escapeHtml(s) {
  return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
}
