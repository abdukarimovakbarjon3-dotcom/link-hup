import { useState } from 'react';
import {
  ArrowUpRight,
  Check,
  Copy,
  Link2Off,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react';
import { getButtonShapeClasses, THEMES } from '../data/themes';
import type { HubState } from '../types/hub';
import { getLinkIcon, SOCIAL_META, SOCIAL_PLATFORM_ORDER } from '../utils/icons';
import { isSafeHref } from '../utils/url';

interface PublicHubProps {
  state: HubState;
  onEnterEdit: () => void;
  onCopyLink: () => void;
  onLinkClick: (linkId: string) => void;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'LH';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

export function PublicHub({
  state,
  onEnterEdit,
  onCopyLink,
  onLinkClick,
}: PublicHubProps) {
  const [copied, setCopied] = useState(false);
  const [avatarFailed, setAvatarFailed] = useState(false);

  const theme = THEMES[state.appearance.theme];
  const { profile, links, appearance } = state;

  const activeLinks = links.filter(
    (link) => link.active && isSafeHref(link.url)
  );

  const configuredSocials = SOCIAL_PLATFORM_ORDER.filter((platform) => {
    const url = profile.socials[platform];
    return Boolean(url && isSafeHref(url));
  });

  const handleCopy = () => {
    onCopyLink();
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  const showAvatarImage =
    Boolean(profile.avatarUrl) &&
    !avatarFailed &&
    isSafeHref(profile.avatarUrl, { allowDataImage: true });

  return (
    <div className="mx-auto w-full max-w-[600px] px-4 pt-5 pb-16 sm:px-6 sm:pt-8">
      {/* Top Action Bar */}
      <header className="mb-7 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={handleCopy}
          className={`inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-xs font-medium transition-all cursor-pointer ${theme.socialButtonClass}`}
          aria-label="Sahifa havolasini nusxalash"
        >
          {copied ? (
            <Check className="h-3.5 w-3.5" style={{ color: appearance.accentColor }} />
          ) : (
            <Copy className="h-3.5 w-3.5" />
          )}
          <span>{copied ? 'Nusxalandi' : 'Copy Link'}</span>
        </button>

        <button
          type="button"
          onClick={onEnterEdit}
          className={`inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-xs font-medium transition-all cursor-pointer ${theme.socialButtonClass}`}
        >
          <SlidersHorizontal className="h-3.5 w-3.5" />
          <span>Edit / Manage</span>
        </button>
      </header>

      {/* Profile Block */}
      <section className="mb-7 flex flex-col items-center text-center">
        <div className="relative mb-4">
          <div
            className="h-24 w-24 rounded-full p-[3px] shadow-md transition-transform duration-300 hover:scale-[1.03]"
            style={{
              background: `linear-gradient(135deg, ${appearance.accentColor}, ${appearance.accentColor}55)`,
            }}
          >
            {showAvatarImage ? (
              <img
                src={profile.avatarUrl}
                alt={profile.name}
                onError={() => setAvatarFailed(true)}
                className="h-full w-full rounded-full object-cover bg-slate-200"
              />
            ) : (
              <div
                className="flex h-full w-full items-center justify-center rounded-full text-xl font-bold text-white"
                style={{ backgroundColor: appearance.accentColor }}
              >
                {getInitials(profile.name)}
              </div>
            )}
          </div>
        </div>

        {profile.badgeActive && profile.badgeText.trim() && (
          <div
            className={`mb-3 inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-medium ${theme.badgeClass}`}
          >
            <span
              className="h-2 w-2 rounded-full animate-pulse"
              style={{ backgroundColor: appearance.accentColor }}
            />
            <span>{profile.badgeText}</span>
          </div>
        )}

        <h1
          className={`editorial-heading text-2xl sm:text-3xl font-bold tracking-tight ${theme.textPrimaryClass}`}
        >
          {profile.name}
        </h1>

        {profile.handle.trim() && (
          <p className={`mt-0.5 text-sm font-medium ${theme.textMutedClass}`}>
            {profile.handle}
          </p>
        )}

        {profile.bio.trim() && (
          <p
            className={`mt-3 max-w-md text-sm sm:text-[15px] leading-relaxed ${theme.textSecondaryClass}`}
          >
            {profile.bio}
          </p>
        )}

        {/* Social Icon Row */}
        {configuredSocials.length > 0 && (
          <nav
            aria-label="Ijtimoiy tarmoqlar"
            className="mt-5 flex flex-wrap items-center justify-center gap-2.5"
          >
            {configuredSocials.map((platform) => {
              const { Icon, label } = SOCIAL_META[platform];
              const href = profile.socials[platform];
              const isExternal = href.startsWith('http');
              return (
                <a
                  key={platform}
                  href={href}
                  target={isExternal ? '_blank' : undefined}
                  rel={isExternal ? 'noopener noreferrer' : undefined}
                  aria-label={label}
                  title={label}
                  className={`flex h-10 w-10 items-center justify-center rounded-full transition-all duration-200 hover:-translate-y-0.5 ${theme.socialButtonClass}`}
                >
                  <Icon className="h-[18px] w-[18px]" />
                </a>
              );
            })}
          </nav>
        )}
      </section>

      {/* Active Links List */}
      <main aria-label="Havolalar ro‘yxati" className="space-y-3">
        {activeLinks.length === 0 ? (
          <div
            className={`rounded-2xl p-8 text-center ${theme.cardClass}`}
          >
            <div
              className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-full"
              style={{
                backgroundColor: `${appearance.accentColor}1A`,
                color: appearance.accentColor,
              }}
            >
              <Link2Off className="h-5 w-5" />
            </div>
            <h2 className={`text-base font-semibold ${theme.textPrimaryClass}`}>
              Hozircha faol havolalar yo‘q
            </h2>
            <p className={`mt-1 text-sm ${theme.textSecondaryClass}`}>
              Havola qo‘shish yoki yashirilgan havolalarni yoqish uchun boshqaruv
              rejimiga o‘ting.
            </p>
            <button
              type="button"
              onClick={onEnterEdit}
              className="mt-4 inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold text-white transition-opacity hover:opacity-90 cursor-pointer"
              style={{ backgroundColor: appearance.accentColor }}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>Havola qo‘shish</span>
            </button>
          </div>
        ) : (
          activeLinks.map((link) => {
            const Icon = getLinkIcon(link.icon);
            const shapeClasses = getButtonShapeClasses(
              appearance.buttonShape,
              theme,
              link.featured
            );
            const isExternal = link.url.startsWith('http');

            return (
              <a
                key={link.id}
                href={link.url}
                target={isExternal ? '_blank' : undefined}
                rel={isExternal ? 'noopener noreferrer' : undefined}
                onClick={() => onLinkClick(link.id)}
                style={
                  link.featured
                    ? {
                        borderColor: appearance.accentColor,
                        boxShadow: `0 10px 28px -10px ${appearance.accentColor}4D`,
                      }
                    : undefined
                }
                className={`group relative flex items-center gap-3.5 px-4 py-3.5 sm:px-5 sm:py-4 transition-all duration-200 ${shapeClasses}`}
              >
                {/* Icon */}
                <div
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-105"
                  style={
                    link.featured
                      ? {
                          backgroundColor: appearance.accentColor,
                          color: '#FFFFFF',
                        }
                      : {
                          backgroundColor: `${appearance.accentColor}18`,
                          color: appearance.accentColor,
                        }
                  }
                >
                  <Icon className="h-5 w-5" />
                </div>

                {/* Content */}
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`text-[15px] font-semibold leading-snug ${theme.textPrimaryClass}`}
                    >
                      {link.title}
                    </span>

                    {link.featured && (
                      <span
                        className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-white"
                        style={{ backgroundColor: appearance.accentColor }}
                      >
                        <Sparkles className="h-2.5 w-2.5" />
                        Featured
                      </span>
                    )}

                    {link.tag && (
                      <span
                        className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${theme.badgeClass}`}
                      >
                        {link.tag}
                      </span>
                    )}
                  </div>

                  {link.description && (
                    <p
                      className={`mt-0.5 line-clamp-2 text-xs sm:text-[13px] leading-relaxed ${theme.textSecondaryClass}`}
                    >
                      {link.description}
                    </p>
                  )}
                </div>

                {/* Arrow */}
                <ArrowUpRight
                  className={`h-4 w-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 ${theme.textMutedClass}`}
                />
              </a>
            );
          })
        )}
      </main>

      {/* Footer */}
      <footer className="mt-10 text-center">
        <p className={`text-xs ${theme.textMutedClass}`}>
          Personal Link Hub • Barcha havolalar bir joyda
        </p>
      </footer>
    </div>
  );
}
