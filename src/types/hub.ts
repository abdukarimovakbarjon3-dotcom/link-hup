export type ThemeId =
  | 'minimal-light'
  | 'dark-modern'
  | 'glassmorphism'
  | 'warm-editorial';

export type ButtonShape = 'rounded' | 'pill' | 'outline';

export type SocialPlatform =
  | 'telegram'
  | 'github'
  | 'linkedin'
  | 'youtube'
  | 'instagram'
  | 'x'
  | 'email';

export type LinkIconName =
  | 'globe'
  | 'briefcase'
  | 'code'
  | 'file-text'
  | 'video'
  | 'book-open'
  | 'sparkles'
  | 'shopping-bag'
  | 'calendar'
  | 'message-circle'
  | 'music'
  | 'mic'
  | 'rocket'
  | 'heart'
  | 'mail';

export interface HubLink {
  id: string;
  title: string;
  url: string;
  description?: string;
  tag?: string;
  icon: LinkIconName;
  featured: boolean;
  active: boolean;
  clicks: number;
}

export type SocialLinks = Record<SocialPlatform, string>;

export interface ProfileData {
  name: string;
  handle: string;
  bio: string;
  avatarUrl: string;
  badgeText: string;
  badgeActive: boolean;
  socials: SocialLinks;
}

export interface AppearanceSettings {
  theme: ThemeId;
  accentColor: string;
  buttonShape: ButtonShape;
}

export interface AnalyticsData {
  pageViews: number;
  lastResetAt: string;
}

export interface HubState {
  version: 1;
  profile: ProfileData;
  links: HubLink[];
  appearance: AppearanceSettings;
  analytics: AnalyticsData;
}
