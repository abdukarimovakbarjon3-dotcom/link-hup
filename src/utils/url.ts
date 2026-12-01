export interface UrlValidationResult {
  valid: boolean;
  normalized: string;
  error?: string;
}

const ALLOWED_PROTOCOLS = new Set(['https:', 'http:', 'mailto:', 'tel:']);
const DANGEROUS_PROTOCOLS = /^(javascript|vbscript|data|file|blob|about):/i;
const SAFE_DATA_IMAGE_REGEX =
  /^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/i;
const SIMPLE_EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const TEL_BODY_REGEX = /^\+?[\d\s\-().]{3,24}$/;

export interface ValidateUrlOptions {
  allowEmpty?: boolean;
  allowDataImage?: boolean;
  autoMailtoForEmail?: boolean;
}

/**
 * Validates and normalizes user-supplied URLs.
 * Allows only https://, http://, mailto:, tel: (plus validated base64 image data URLs for avatars when enabled).
 * Explicitly blocks dangerous schemes such as javascript:, vbscript:, data:text/html, etc.
 */
export function validateSafeUrl(
  rawUrl: string,
  options: ValidateUrlOptions = {}
): UrlValidationResult {
  const {
    allowEmpty = false,
    allowDataImage = false,
    autoMailtoForEmail = false,
  } = options;

  const trimmed = rawUrl.trim();

  if (!trimmed) {
    if (allowEmpty) {
      return { valid: true, normalized: '' };
    }
    return {
      valid: false,
      normalized: '',
      error: 'URL manzilini kiritish majburiy.',
    };
  }

  // Strip invisible control characters check
  if (/[\u0000-\u001F\u007F]/.test(trimmed)) {
    return {
      valid: false,
      normalized: '',
      error: 'URL tarkibida ruxsat etilmagan belgilar mavjud.',
    };
  }

  if (allowDataImage && SAFE_DATA_IMAGE_REGEX.test(trimmed)) {
    return { valid: true, normalized: trimmed };
  }

  if (autoMailtoForEmail && SIMPLE_EMAIL_REGEX.test(trimmed)) {
    return { valid: true, normalized: `mailto:${trimmed}` };
  }

  // Block dangerous schemes before URL parsing (including whitespace obfuscation like "java\tscript:")
  const compact = trimmed.replace(/\s+/g, '');
  if (DANGEROUS_PROTOCOLS.test(compact)) {
    return {
      valid: false,
      normalized: '',
      error:
        'Xavfli URL protokoli bloklandi. Faqat https://, http://, mailto: yoki tel: ruxsat etilgan.',
    };
  }

  // Require explicit allowed protocol prefix
  const schemeMatch = trimmed.match(/^([a-zA-Z][a-zA-Z\d+.-]*):/);
  if (!schemeMatch) {
    return {
      valid: false,
      normalized: '',
      error:
        'URL https://, http://, mailto: yoki tel: bilan boshlanishi kerak.',
    };
  }

  const protocol = `${schemeMatch[1].toLowerCase()}:`;
  if (!ALLOWED_PROTOCOLS.has(protocol)) {
    return {
      valid: false,
      normalized: '',
      error: `"${protocol}" protokoli qo‘llab-quvvatlanmaydi. Faqat https://, http://, mailto: yoki tel: ishlating.`,
    };
  }

  if (protocol === 'mailto:') {
    const emailPart = trimmed.slice('mailto:'.length).split('?')[0].trim();
    if (!SIMPLE_EMAIL_REGEX.test(emailPart)) {
      return {
        valid: false,
        normalized: '',
        error: 'To‘g‘ri email manzilini kiriting (masalan: mailto:ism@domain.uz).',
      };
    }
    return { valid: true, normalized: `mailto:${trimmed.slice('mailto:'.length).trim()}` };
  }

  if (protocol === 'tel:') {
    const telPart = trimmed.slice('tel:'.length).trim();
    if (!TEL_BODY_REGEX.test(telPart)) {
      return {
        valid: false,
        normalized: '',
        error: 'To‘g‘ri telefon raqamini kiriting (masalan: tel:+998901234567).',
      };
    }
    return { valid: true, normalized: `tel:${telPart}` };
  }

  // http: or https:
  try {
    const parsed = new URL(trimmed);
    if (!ALLOWED_PROTOCOLS.has(parsed.protocol) || !parsed.hostname) {
      return {
        valid: false,
        normalized: '',
        error: 'To‘g‘ri veb-manzil (domain) kiriting.',
      };
    }
    return { valid: true, normalized: parsed.toString() };
  } catch {
    return {
      valid: false,
      normalized: '',
      error: 'URL formati noto‘g‘ri. Masalan: https://example.com',
    };
  }
}

/**
 * Defense-in-depth guard before rendering any href attribute in DOM.
 */
export function isSafeHref(
  url: string,
  options: { allowDataImage?: boolean } = {}
): boolean {
  if (!url) return false;
  return validateSafeUrl(url, {
    allowEmpty: false,
    allowDataImage: options.allowDataImage ?? false,
  }).valid;
}

/**
 * Validates hex color strings for custom accent color picker.
 */
export function isValidHexColor(color: string): boolean {
  return /^#[0-9A-Fa-f]{6}$/.test(color);
}
