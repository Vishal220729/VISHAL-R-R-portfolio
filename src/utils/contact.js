import { PROFILE } from '../data/portfolio';

const isMobileDevice = () => {
  if (typeof window === 'undefined') return false;
  return /Android|iPhone|iPad|iPod/i.test(navigator.userAgent || '');
};

export function getMailtoHref(subject = '', body = '') {
  const params = new URLSearchParams();
  if (subject) params.set('subject', subject);
  if (body) params.set('body', body);
  const qs = params.toString().replace(/\+/g, '%20');
  return `mailto:${PROFILE.email}${qs ? `?${qs}` : ''}`;
}

export function getGmailComposeHref(subject = '', body = '') {
  const params = new URLSearchParams({
    view: 'cm',
    fs: '1',
    to: PROFILE.email,
  });
  if (subject) params.set('su', subject);
  if (body) params.set('body', body);
  return `https://mail.google.com/mail/?${params.toString()}`;
}

/**
 * Reliable email URL that works everywhere:
 * - Mobile phones: native `mailto:` opens Gmail / Apple Mail app.
 * - Desktop browsers: opens Gmail Compose directly (even when no OS mail app is configured).
 */
export function getEmailHref(subject = '', body = '') {
  return isMobileDevice()
    ? getMailtoHref(subject, body)
    : getGmailComposeHref(subject, body);
}

export function openEmailComposer(subject = '', body = '') {
  const url = getEmailHref(subject, body);
  if (isMobileDevice()) {
    window.location.href = url;
  } else {
    window.open(url, '_blank', 'noopener,noreferrer');
  }
}

export function getWhatsAppHref(message = PROFILE.whatsappMessage || '') {
  const digits = (PROFILE.whatsapp || '').replace(/\D/g, '');
  if (!digits) return null;
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}
