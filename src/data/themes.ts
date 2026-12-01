import type { ButtonShape, ThemeId } from '../types/hub';

export interface ThemeDefinition {
  id: ThemeId;
  name: string;
  description: string;
  isDark: boolean;
  pageBgClass: string;
  pageStyle?: React.CSSProperties;
  containerClass: string;
  cardClass: string;
  cardHoverClass: string;
  textPrimaryClass: string;
  textSecondaryClass: string;
  textMutedClass: string;
  badgeClass: string;
  socialButtonClass: string;
  adminSurfaceClass: string;
  inputClass: string;
  dividerClass: string;
  fontClass: string;
  previewSwatches: [string, string, string];
}

export const THEMES: Record<ThemeId, ThemeDefinition> = {
  'minimal-light': {
    id: 'minimal-light',
    name: 'Minimal Light',
    description: 'Toza oq fon, aniq chiziqlar va yengil kontrast',
    isDark: false,
    pageBgClass: 'bg-[#F7F8FA]',
    containerClass: '',
    cardClass:
      'bg-white border border-slate-200/90 shadow-[0_1px_2px_rgba(15,23,42,0.04)]',
    cardHoverClass:
      'hover:border-slate-300 hover:shadow-[0_8px_24px_rgba(15,23,42,0.07)] hover:-translate-y-0.5',
    textPrimaryClass: 'text-slate-900',
    textSecondaryClass: 'text-slate-600',
    textMutedClass: 'text-slate-400',
    badgeClass: 'bg-slate-900/5 text-slate-700 border border-slate-200',
    socialButtonClass:
      'bg-white text-slate-700 border border-slate-200 hover:border-slate-300 hover:text-slate-950 shadow-xs',
    adminSurfaceClass: 'bg-white border border-slate-200 shadow-sm',
    inputClass:
      'bg-slate-50 border-slate-200 text-slate-900 placeholder:text-slate-400 focus:bg-white',
    dividerClass: 'border-slate-200',
    fontClass: 'font-sans',
    previewSwatches: ['#F7F8FA', '#FFFFFF', '#0F172A'],
  },
  'dark-modern': {
    id: 'dark-modern',
    name: 'Dark Modern',
    description: 'Chuqur tungi fon va zamonaviy neytral kartalar',
    isDark: true,
    pageBgClass: 'bg-[#0B0F17]',
    containerClass: '',
    cardClass:
      'bg-[#131926] border border-white/10 shadow-[0_2px_12px_rgba(0,0,0,0.35)]',
    cardHoverClass:
      'hover:bg-[#192133] hover:border-white/20 hover:-translate-y-0.5',
    textPrimaryClass: 'text-slate-50',
    textSecondaryClass: 'text-slate-300',
    textMutedClass: 'text-slate-500',
    badgeClass: 'bg-white/8 text-slate-200 border border-white/12',
    socialButtonClass:
      'bg-[#131926] text-slate-200 border border-white/10 hover:bg-[#1C2436] hover:border-white/25 hover:text-white',
    adminSurfaceClass: 'bg-[#121824] border border-white/10 shadow-xl',
    inputClass:
      'bg-[#0C1019] border-white/12 text-slate-100 placeholder:text-slate-500 focus:bg-[#0F1420]',
    dividerClass: 'border-white/10',
    fontClass: 'font-sans',
    previewSwatches: ['#0B0F17', '#131926', '#F8FAFC'],
  },
  glassmorphism: {
    id: 'glassmorphism',
    name: 'Glassmorphism',
    description: 'Shaffof shisha effektli kartalar va atmosferik gradient',
    isDark: true,
    pageBgClass:
      'bg-gradient-to-br from-[#0F172A] via-[#1E1B4B] to-[#0F2942]',
    containerClass: '',
    cardClass:
      'bg-white/10 backdrop-blur-xl border border-white/20 shadow-[0_8px_32px_rgba(0,0,0,0.22)]',
    cardHoverClass:
      'hover:bg-white/16 hover:border-white/35 hover:-translate-y-0.5',
    textPrimaryClass: 'text-white',
    textSecondaryClass: 'text-indigo-100/85',
    textMutedClass: 'text-indigo-200/60',
    badgeClass: 'bg-white/15 backdrop-blur-md text-white border border-white/25',
    socialButtonClass:
      'bg-white/12 backdrop-blur-md text-white border border-white/20 hover:bg-white/22 hover:border-white/35',
    adminSurfaceClass:
      'bg-slate-950/55 backdrop-blur-2xl border border-white/20 shadow-2xl',
    inputClass:
      'bg-white/8 border-white/20 text-white placeholder:text-indigo-200/50 focus:bg-white/12',
    dividerClass: 'border-white/15',
    fontClass: 'font-sans',
    previewSwatches: ['#1E1B4B', '#4338CA', '#E0E7FF'],
  },
  'warm-editorial': {
    id: 'warm-editorial',
    name: 'Warm Editorial',
    description: 'Iliq qog‘oz rangi va klassik jurnal estetikasi',
    isDark: false,
    pageBgClass: 'bg-[#FAF6F0]',
    containerClass: '',
    cardClass:
      'bg-[#FFFDF9] border border-[#E6DDD0] shadow-[0_1px_2px_rgba(68,48,30,0.04)]',
    cardHoverClass:
      'hover:border-[#C9B9A3] hover:shadow-[0_8px_20px_rgba(68,48,30,0.08)] hover:-translate-y-0.5',
    textPrimaryClass: 'text-[#241B14]',
    textSecondaryClass: 'text-[#5C4D40]',
    textMutedClass: 'text-[#8E7D6E]',
    badgeClass: 'bg-[#F0E7DA] text-[#4E3B2B] border border-[#DFD2C0]',
    socialButtonClass:
      'bg-[#FFFDF9] text-[#4E3B2B] border border-[#E6DDD0] hover:border-[#C9B9A3] hover:text-[#241B14]',
    adminSurfaceClass: 'bg-[#FFFDF9] border border-[#E6DDD0] shadow-sm',
    inputClass:
      'bg-[#F7F1E8] border-[#DFD2C0] text-[#241B14] placeholder:text-[#9D8D7E] focus:bg-[#FFFDF9]',
    dividerClass: 'border-[#E6DDD0]',
    fontClass: 'font-editorial',
    previewSwatches: ['#FAF6F0', '#FFFDF9', '#241B14'],
  },
};

export const THEME_LIST = Object.values(THEMES);

export const ACCENT_PRESETS = [
  { name: 'Indigo', value: '#4F46E5' },
  { name: 'Emerald', value: '#10B981' },
  { name: 'Terracotta', value: '#D95D39' },
  { name: 'Sky', value: '#0284C7' },
  { name: 'Rose', value: '#E11D48' },
  { name: 'Amber', value: '#D97706' },
];

export const BUTTON_SHAPE_OPTIONS: {
  id: ButtonShape;
  label: string;
  radiusClass: string;
}[] = [
  { id: 'rounded', label: 'Rounded', radiusClass: 'rounded-2xl' },
  { id: 'pill', label: 'Pill', radiusClass: 'rounded-full' },
  { id: 'outline', label: 'Outline', radiusClass: 'rounded-xl' },
];

export function getButtonShapeClasses(
  shape: ButtonShape,
  theme: ThemeDefinition,
  featured: boolean
): string {
  const radius =
    shape === 'pill'
      ? 'rounded-full'
      : shape === 'outline'
        ? 'rounded-xl'
        : 'rounded-2xl';

  if (shape === 'outline') {
    const baseOutline = theme.isDark
      ? 'bg-transparent border-2 border-white/25 hover:bg-white/5 hover:border-white/45'
      : 'bg-transparent border-2 border-slate-900/20 hover:bg-slate-900/[0.03] hover:border-slate-900/45';
    return `${radius} ${baseOutline} ${featured ? 'shadow-md' : ''}`;
  }

  return `${radius} ${theme.cardClass} ${theme.cardHoverClass}`;
}
