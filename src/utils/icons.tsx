import type { LucideIcon } from 'lucide-react';
import {
  BookOpen,
  Briefcase,
  Calendar,
  Code2,
  FileText,
  Github,
  Globe,
  Heart,
  Instagram,
  Linkedin,
  Mail,
  MessageCircle,
  Mic,
  Music,
  Rocket,
  Send,
  ShoppingBag,
  Sparkles,
  Twitter,
  Video,
  Youtube,
} from 'lucide-react';
import type { LinkIconName, SocialPlatform } from '../types/hub';

export const LINK_ICON_OPTIONS: {
  name: LinkIconName;
  label: string;
  Icon: LucideIcon;
}[] = [
  { name: 'globe', label: 'Veb-sayt', Icon: Globe },
  { name: 'sparkles', label: 'Tanlangan', Icon: Sparkles },
  { name: 'briefcase', label: 'Ish / Portfolio', Icon: Briefcase },
  { name: 'code', label: 'Kod / GitHub', Icon: Code2 },
  { name: 'file-text', label: 'Hujjat / CV', Icon: FileText },
  { name: 'calendar', label: 'Uchrashuv', Icon: Calendar },
  { name: 'book-open', label: 'Blog / Maqola', Icon: BookOpen },
  { name: 'video', label: 'Video', Icon: Video },
  { name: 'message-circle', label: 'Aloqa / Chat', Icon: MessageCircle },
  { name: 'shopping-bag', label: 'Do‘kon', Icon: ShoppingBag },
  { name: 'rocket', label: 'Loyiha', Icon: Rocket },
  { name: 'mic', label: 'Podkast', Icon: Mic },
  { name: 'music', label: 'Musiqa', Icon: Music },
  { name: 'heart', label: 'Qo‘llab-quvvatlash', Icon: Heart },
  { name: 'mail', label: 'Email', Icon: Mail },
];

const ICON_MAP: Record<LinkIconName, LucideIcon> = LINK_ICON_OPTIONS.reduce(
  (acc, item) => {
    acc[item.name] = item.Icon;
    return acc;
  },
  {} as Record<LinkIconName, LucideIcon>
);

export function getLinkIcon(name: LinkIconName): LucideIcon {
  return ICON_MAP[name] ?? Globe;
}

export const SOCIAL_META: Record<
  SocialPlatform,
  {
    label: string;
    placeholder: string;
    Icon: LucideIcon;
  }
> = {
  telegram: {
    label: 'Telegram',
    placeholder: 'https://t.me/username',
    Icon: Send,
  },
  github: {
    label: 'GitHub',
    placeholder: 'https://github.com/username',
    Icon: Github,
  },
  linkedin: {
    label: 'LinkedIn',
    placeholder: 'https://linkedin.com/in/username',
    Icon: Linkedin,
  },
  youtube: {
    label: 'YouTube',
    placeholder: 'https://youtube.com/@channel',
    Icon: Youtube,
  },
  instagram: {
    label: 'Instagram',
    placeholder: 'https://instagram.com/username',
    Icon: Instagram,
  },
  x: {
    label: 'X (Twitter)',
    placeholder: 'https://x.com/username',
    Icon: Twitter,
  },
  email: {
    label: 'Email',
    placeholder: 'mailto:hello@example.com',
    Icon: Mail,
  },
};

export const SOCIAL_PLATFORM_ORDER: SocialPlatform[] = [
  'telegram',
  'github',
  'linkedin',
  'youtube',
  'instagram',
  'x',
  'email',
];
