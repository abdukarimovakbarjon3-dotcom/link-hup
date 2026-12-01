import { SEED_HUB_STATE } from '../data/seed';
import { THEMES } from '../data/themes';
import type {
  ButtonShape,
  HubLink,
  HubState,
  LinkIconName,
  SocialLinks,
  SocialPlatform,
  ThemeId,
} from '../types/hub';
import { isValidHexColor, validateSafeUrl } from './url';

export const STORAGE_KEY = 'personal_link_hub_state_v1';

const VALID_LINK_ICONS = new Set<LinkIconName>([
  'globe',
  'briefcase',
  'code',
  'file-text',
  'video',
  'book-open',
  'sparkles',
  'shopping-bag',
  'calendar',
  'message-circle',
  'music',
  'mic',
  'rocket',
  'heart',
  'mail',
]);

const VALID_BUTTON_SHAPES = new Set<ButtonShape>(['rounded', 'pill', 'outline']);

const SOCIAL_PLATFORMS: SocialPlatform[] = [
  'telegram',
  'github',
  'linkedin',
  'youtube',
  'instagram',
  'x',
  'email',
];

function cloneSeed(): HubState {
  return JSON.parse(JSON.stringify(SEED_HUB_STATE)) as HubState;
}

export function loadHubState(): HubState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return cloneSeed();
    const parsed = JSON.parse(raw) as unknown;
    const sanitized = sanitizeImportedState(parsed);
    return sanitized.ok ? sanitized.state : cloneSeed();
  } catch {
    return cloneSeed();
  }
}

export function saveHubState(state: HubState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota exceeded errors gracefully; UI can still work in memory
  }
}

export function resetHubState(): HubState {
  const seed = cloneSeed();
  saveHubState(seed);
  return seed;
}

export function exportHubStateToJson(state: HubState): string {
  return JSON.stringify(state, null, 2);
}

export type ImportResult =
  | { ok: true; state: HubState; warnings: string[] }
  | { ok: false; error: string };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function asString(value: unknown, fallback = ''): string {
  return typeof value === 'string' ? value : fallback;
}

export function sanitizeImportedState(raw: unknown): ImportResult {
  if (!isRecord(raw)) {
    return {
      ok: false,
      error: 'JSON fayl tuzilmasi noto‘g‘ri (obyekt kutilgan).',
    };
  }

  if (!isRecord(raw.profile) || !Array.isArray(raw.links)) {
    return {
      ok: false,
      error: 'JSON faylda "profile" yoki "links" maydonlari topilmadi.',
    };
  }

  const warnings: string[] = [];

  // Avatar validation
  const rawAvatar = asString(raw.profile.avatarUrl).trim();
  let avatarUrl = '';
  if (rawAvatar) {
    const avatarCheck = validateSafeUrl(rawAvatar, {
      allowEmpty: true,
      allowDataImage: true,
    });
    if (avatarCheck.valid) {
      avatarUrl = avatarCheck.normalized;
    } else {
      warnings.push('Avatar URL xavfsizlik tekshiruvidan o‘tmadi va tozalandi.');
    }
  }

  // Social links validation
  const rawSocials = isRecord(raw.profile.socials) ? raw.profile.socials : {};
  const socials: SocialLinks = {
    telegram: '',
    github: '',
    linkedin: '',
    youtube: '',
    instagram: '',
    x: '',
    email: '',
  };

  for (const platform of SOCIAL_PLATFORMS) {
    const value = asString(rawSocials[platform]).trim();
    if (!value) continue;
    const check = validateSafeUrl(value, {
      allowEmpty: true,
      autoMailtoForEmail: platform === 'email',
    });
    if (check.valid) {
      socials[platform] = check.normalized;
    } else {
      warnings.push(
        `"${platform}" ijtimoiy havolasi xavfsiz emasligi sababli o‘tkazib yuborildi.`
      );
    }
  }

  // Links validation
  const links: HubLink[] = [];
  for (const item of raw.links) {
    if (!isRecord(item)) continue;
    const title = asString(item.title).trim();
    const rawUrl = asString(item.url).trim();
    if (!title || !rawUrl) continue;

    const urlCheck = validateSafeUrl(rawUrl, { allowEmpty: false });
    if (!urlCheck.valid) {
      warnings.push(
        `"${title}" havolasi xavfsiz bo‘lmagan URL tufayli import qilinmadi.`
      );
      continue;
    }

    const rawIcon = asString(item.icon, 'globe') as LinkIconName;
    const icon: LinkIconName = VALID_LINK_ICONS.has(rawIcon)
      ? rawIcon
      : 'globe';

    const clicks =
      typeof item.clicks === 'number' && Number.isFinite(item.clicks) && item.clicks >= 0
        ? Math.floor(item.clicks)
        : 0;

    links.push({
      id:
        asString(item.id).trim() ||
        `link-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      title: title.slice(0, 100),
      url: urlCheck.normalized,
      description: asString(item.description).trim().slice(0, 180) || undefined,
      tag: asString(item.tag).trim().slice(0, 32) || undefined,
      icon,
      featured: Boolean(item.featured),
      active: item.active === undefined ? true : Boolean(item.active),
      clicks,
    });
  }

  // Appearance validation
  const rawAppearance = isRecord(raw.appearance) ? raw.appearance : {};
  const rawTheme = asString(rawAppearance.theme, 'minimal-light') as ThemeId;
  const theme: ThemeId = rawTheme in THEMES ? rawTheme : 'minimal-light';

  const rawAccent = asString(rawAppearance.accentColor, '#4F46E5');
  const accentColor = isValidHexColor(rawAccent) ? rawAccent : '#4F46E5';

  const rawShape = asString(rawAppearance.buttonShape, 'rounded') as ButtonShape;
  const buttonShape: ButtonShape = VALID_BUTTON_SHAPES.has(rawShape)
    ? rawShape
    : 'rounded';

  // Analytics validation
  const rawAnalytics = isRecord(raw.analytics) ? raw.analytics : {};
  const pageViews =
    typeof rawAnalytics.pageViews === 'number' &&
    Number.isFinite(rawAnalytics.pageViews) &&
    rawAnalytics.pageViews >= 0
      ? Math.floor(rawAnalytics.pageViews)
      : 0;

  const state: HubState = {
    version: 1,
    profile: {
      name: asString(raw.profile.name, 'Mening Profilim').trim().slice(0, 80) || 'Mening Profilim',
      handle: asString(raw.profile.handle, '').trim().slice(0, 48),
      bio: asString(raw.profile.bio, '').trim().slice(0, 240),
      avatarUrl,
      badgeText: asString(raw.profile.badgeText, '').trim().slice(0, 40),
      badgeActive: Boolean(raw.profile.badgeActive),
      socials,
    },
    links,
    appearance: {
      theme,
      accentColor,
      buttonShape,
    },
    analytics: {
      pageViews,
      lastResetAt: asString(rawAnalytics.lastResetAt, new Date().toISOString()),
    },
  };

  return { ok: true, state, warnings };
}
