import { ApiErrorDetail } from '../../types';

export const ALLOWED_UPLOAD_EXTENSIONS = ['jpg', 'jpeg', 'png', 'webp', 'pdf'] as const;
export const ALLOWED_UPLOAD_MIMES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/pdf',
] as const;
export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024; // 10 MB

export const ALLOWED_VIDEO_EMBED_HOSTS = [
  'www.youtube.com',
  'youtube.com',
  'youtu.be',
  'player.vimeo.com',
  'vimeo.com',
] as const;

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function isSafeHttpUrl(url: string): boolean {
  const trimmed = url.trim();
  if (trimmed.startsWith('/')) return !trimmed.startsWith('//');
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function isAllowedVideoEmbedUrl(url: string): boolean {
  try {
    const parsed = new URL(url.trim());
    return (
      parsed.protocol === 'https:' &&
      ALLOWED_VIDEO_EMBED_HOSTS.includes(parsed.hostname as (typeof ALLOWED_VIDEO_EMBED_HOSTS)[number])
    );
  } catch {
    return false;
  }
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function validateEnquiryInput(input: {
  name: string;
  email: string;
  subject_category: string;
  message: string;
  honeypot?: string;
}): ApiErrorDetail {
  const errors: ApiErrorDetail = {};
  if (input.honeypot && input.honeypot.trim().length > 0) {
    errors._form = ['Submission could not be accepted.'];
  }
  if (!input.name.trim() || input.name.trim().length < 2) {
    errors.name = ['Please provide your name (at least 2 characters).'];
  }
  if (!input.email.trim() || !isValidEmail(input.email)) {
    errors.email = ['Please enter a valid email address.'];
  }
  if (!input.subject_category.trim()) {
    errors.subject_category = ['Please select an enquiry category.'];
  }
  if (!input.message.trim() || input.message.trim().length < 10) {
    errors.message = ['Please provide a message of at least 10 characters.'];
  }
  return errors;
}

export function validateCheckoutInput(input: {
  customer_name: string;
  customer_email: string;
  requires_shipping: boolean;
  line1?: string;
  city?: string;
  postal_code?: string;
  country?: string;
}): ApiErrorDetail {
  const errors: ApiErrorDetail = {};
  if (!input.customer_name.trim()) {
    errors.customer_name = ['Full name is required.'];
  }
  if (!input.customer_email.trim() || !isValidEmail(input.customer_email)) {
    errors.customer_email = ['A valid email address is required for your receipt.'];
  }
  if (input.requires_shipping) {
    if (!input.line1?.trim()) errors.line1 = ['Street address is required for physical delivery.'];
    if (!input.city?.trim()) errors.city = ['City is required for physical delivery.'];
    if (!input.postal_code?.trim()) errors.postal_code = ['Postal code is required for physical delivery.'];
    if (!input.country?.trim()) errors.country = ['Country is required for physical delivery.'];
  }
  return errors;
}

export function validateUploadFile(file: { name: string; type: string; size: number }): string | null {
  const ext = file.name.split('.').pop()?.toLowerCase() ?? '';
  if (!ALLOWED_UPLOAD_EXTENSIONS.includes(ext as (typeof ALLOWED_UPLOAD_EXTENSIONS)[number])) {
    return `Unsupported file extension ".${ext}". Allowed: ${ALLOWED_UPLOAD_EXTENSIONS.join(', ')}.`;
  }
  if (file.type && !ALLOWED_UPLOAD_MIMES.includes(file.type as (typeof ALLOWED_UPLOAD_MIMES)[number])) {
    return `Unsupported file format (${file.type}). Allowed: JPEG, PNG, WebP, or PDF.`;
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    return 'File exceeds the 10 MB upload limit.';
  }
  return null;
}

export function formatMoney(cents: number, currency = 'GBP'): string {
  try {
    return new Intl.NumberFormat('en-GB', {
      style: 'currency',
      currency,
      minimumFractionDigits: 2,
    }).format(cents / 100);
  } catch {
    return `${currency} ${(cents / 100).toFixed(2)}`;
  }
}
