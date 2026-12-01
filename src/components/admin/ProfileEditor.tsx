import { useRef, useState } from 'react';
import { ImagePlus, Trash2 } from 'lucide-react';
import type { ThemeDefinition } from '../../data/themes';
import type { ProfileData, SocialPlatform } from '../../types/hub';
import { SOCIAL_META, SOCIAL_PLATFORM_ORDER } from '../../utils/icons';
import { validateSafeUrl } from '../../utils/url';

interface ProfileEditorProps {
  profile: ProfileData;
  theme: ThemeDefinition;
  accentColor: string;
  onChange: (nextProfile: ProfileData) => void;
  onNotify: (text: string, tone?: 'success' | 'error' | 'info') => void;
}

const BADGE_PRESETS = [
  'Available for work',
  'Creator',
  'Open to collabs',
  'Building in public',
];

const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;

function resizeImageToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Rasmni o‘qishda xatolik yuz berdi.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () =>
        reject(new Error('Yaroqli rasm faylini tanlang (PNG, JPG, WebP).'));
      img.onload = () => {
        const maxSize = 360;
        const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Rasmni qayta ishlash imkoni bo‘lmadi.'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.85));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export function ProfileEditor({
  profile,
  theme,
  accentColor,
  onChange,
  onNotify,
}: ProfileEditorProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [avatarUrlInput, setAvatarUrlInput] = useState(
    profile.avatarUrl.startsWith('data:image/') ? '' : profile.avatarUrl
  );
  const [avatarError, setAvatarError] = useState('');
  const [socialDrafts, setSocialDrafts] = useState<Record<SocialPlatform, string>>(
    profile.socials
  );
  const [socialErrors, setSocialErrors] = useState<
    Partial<Record<SocialPlatform, string>>
  >({});

  const handleAvatarFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setAvatarError('Faqat rasm fayllari (PNG, JPG, WebP, GIF) ruxsat etilgan.');
      return;
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      setAvatarError('Rasm hajmi 5 MB dan oshmasligi kerak.');
      return;
    }

    try {
      const dataUrl = await resizeImageToDataUrl(file);
      setAvatarError('');
      setAvatarUrlInput('');
      onChange({ ...profile, avatarUrl: dataUrl });
      onNotify('Profil rasmi yangilandi');
    } catch (err) {
      setAvatarError(
        err instanceof Error ? err.message : 'Rasmni yuklab bo‘lmadi.'
      );
    }
  };

  const handleAvatarUrlChange = (value: string) => {
    setAvatarUrlInput(value);
    const trimmed = value.trim();
    if (!trimmed) {
      setAvatarError('');
      onChange({ ...profile, avatarUrl: '' });
      return;
    }
    const result = validateSafeUrl(trimmed, {
      allowEmpty: true,
      allowDataImage: true,
    });
    if (!result.valid) {
      setAvatarError(result.error ?? 'Avatar URL noto‘g‘ri.');
      return;
    }
    setAvatarError('');
    onChange({ ...profile, avatarUrl: result.normalized });
  };

  const handleSocialChange = (platform: SocialPlatform, rawValue: string) => {
    setSocialDrafts((prev) => ({ ...prev, [platform]: rawValue }));

    const trimmed = rawValue.trim();
    if (!trimmed) {
      setSocialErrors((prev) => ({ ...prev, [platform]: undefined }));
      onChange({
        ...profile,
        socials: { ...profile.socials, [platform]: '' },
      });
      return;
    }

    const result = validateSafeUrl(trimmed, {
      allowEmpty: true,
      autoMailtoForEmail: platform === 'email',
    });

    if (!result.valid) {
      setSocialErrors((prev) => ({
        ...prev,
        [platform]: result.error ?? 'URL noto‘g‘ri.',
      }));
      return;
    }

    setSocialErrors((prev) => ({ ...prev, [platform]: undefined }));
    onChange({
      ...profile,
      socials: { ...profile.socials, [platform]: result.normalized },
    });
  };

  return (
    <div className="space-y-5">
      {/* Avatar & Identity Card */}
      <section
        className={`rounded-2xl p-4 sm:p-5 space-y-4 ${theme.adminSurfaceClass}`}
      >
        <h2 className={`text-base font-semibold ${theme.textPrimaryClass}`}>
          Profil ma’lumotlari
        </h2>

        {/* Avatar controls */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            {profile.avatarUrl ? (
              <img
                src={profile.avatarUrl}
                alt={profile.name}
                className="h-16 w-16 rounded-full object-cover border border-white/15"
              />
            ) : (
              <div
                className="flex h-16 w-16 items-center justify-center rounded-full text-lg font-bold text-white"
                style={{ backgroundColor: accentColor }}
              >
                {profile.name.slice(0, 2).toUpperCase() || 'LH'}
              </div>
            )}

            <div className="flex flex-wrap gap-2">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif"
                onChange={handleAvatarFile}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-medium cursor-pointer ${theme.socialButtonClass}`}
              >
                <ImagePlus className="h-3.5 w-3.5" />
                <span>Rasm yuklash</span>
              </button>

              {profile.avatarUrl && (
                <button
                  type="button"
                  onClick={() => {
                    setAvatarUrlInput('');
                    setAvatarError('');
                    onChange({ ...profile, avatarUrl: '' });
                  }}
                  className="inline-flex items-center gap-1 rounded-xl border border-rose-500/25 bg-rose-500/10 px-2.5 py-2 text-xs font-medium text-rose-500 hover:bg-rose-500/20 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>O‘chirish</span>
                </button>
              )}
            </div>
          </div>
        </div>

        <div>
          <label
            htmlFor="profile-avatar-url"
            className={`mb-1 block text-xs font-medium ${theme.textSecondaryClass}`}
          >
            Yoki rasm URL manzili
          </label>
          <input
            id="profile-avatar-url"
            type="text"
            value={avatarUrlInput}
            onChange={(e) => handleAvatarUrlChange(e.target.value)}
            placeholder="https://images.unsplash.com/..."
            className={`w-full rounded-xl border px-3 py-2 text-sm outline-none transition-colors ${theme.inputClass}`}
          />
          {avatarError && (
            <p role="alert" className="mt-1 text-xs font-medium text-rose-500">
              {avatarError}
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          <div>
            <label
              htmlFor="profile-name"
              className={`mb-1 block text-xs font-medium ${theme.textSecondaryClass}`}
            >
              Ism yoki taxallus
            </label>
            <input
              id="profile-name"
              type="text"
              maxLength={80}
              value={profile.name}
              onChange={(e) => onChange({ ...profile, name: e.target.value })}
              placeholder="Azizbek Karimov"
              className={`w-full rounded-xl border px-3 py-2 text-sm outline-none transition-colors ${theme.inputClass}`}
            />
          </div>

          <div>
            <label
              htmlFor="profile-handle"
              className={`mb-1 block text-xs font-medium ${theme.textSecondaryClass}`}
            >
              Username / Handle
            </label>
            <input
              id="profile-handle"
              type="text"
              maxLength={48}
              value={profile.handle}
              onChange={(e) => onChange({ ...profile, handle: e.target.value })}
              placeholder="@azizbek.dev"
              className={`w-full rounded-xl border px-3 py-2 text-sm outline-none transition-colors ${theme.inputClass}`}
            />
          </div>
        </div>

        <div>
          <div className="mb-1 flex items-center justify-between">
            <label
              htmlFor="profile-bio"
              className={`text-xs font-medium ${theme.textSecondaryClass}`}
            >
              Qisqa bio (1–2 jumla)
            </label>
            <span className={`text-[11px] ${theme.textMutedClass}`}>
              {profile.bio.length}/240
            </span>
          </div>
          <textarea
            id="profile-bio"
            rows={3}
            maxLength={240}
            value={profile.bio}
            onChange={(e) => onChange({ ...profile, bio: e.target.value })}
            placeholder="O‘zingiz va faoliyatingiz haqida qisqacha..."
            className={`w-full rounded-xl border px-3 py-2 text-sm outline-none transition-colors ${theme.inputClass}`}
          />
        </div>

        {/* Status / Badge */}
        <div className={`border-t pt-4 space-y-3 ${theme.dividerClass}`}>
          <div className="flex items-center justify-between">
            <label
              htmlFor="badge-text"
              className={`text-xs font-medium ${theme.textSecondaryClass}`}
            >
              Status / Badge
            </label>
            <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer">
              <input
                type="checkbox"
                checked={profile.badgeActive}
                onChange={(e) =>
                  onChange({ ...profile, badgeActive: e.target.checked })
                }
                className="h-4 w-4 rounded accent-indigo-600"
              />
              <span className={theme.textPrimaryClass}>Ko‘rsatish</span>
            </label>
          </div>

          <input
            id="badge-text"
            type="text"
            maxLength={40}
            value={profile.badgeText}
            onChange={(e) =>
              onChange({ ...profile, badgeText: e.target.value })
            }
            placeholder="Available for work"
            className={`w-full rounded-xl border px-3 py-2 text-sm outline-none transition-colors ${theme.inputClass}`}
          />

          <div className="flex flex-wrap gap-1.5">
            {BADGE_PRESETS.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() =>
                  onChange({
                    ...profile,
                    badgeText: preset,
                    badgeActive: true,
                  })
                }
                className={`rounded-full px-2.5 py-1 text-[11px] font-medium transition-opacity hover:opacity-85 cursor-pointer ${theme.badgeClass}`}
              >
                {preset}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Social Links Section */}
      <section
        className={`rounded-2xl p-4 sm:p-5 space-y-3.5 ${theme.adminSurfaceClass}`}
      >
        <div>
          <h3 className={`text-base font-semibold ${theme.textPrimaryClass}`}>
            Ijtimoiy tarmoqlar
          </h3>
          <p className={`text-xs ${theme.textSecondaryClass}`}>
            Bo‘sh qoldirilgan maydonlar ommaviy sahifada ko‘rinmaydi.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3">
          {SOCIAL_PLATFORM_ORDER.map((platform) => {
            const { label, placeholder, Icon } = SOCIAL_META[platform];
            const error = socialErrors[platform];
            return (
              <div key={platform}>
                <label
                  htmlFor={`social-${platform}`}
                  className={`mb-1 flex items-center gap-1.5 text-xs font-medium ${theme.textSecondaryClass}`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{label}</span>
                </label>
                <input
                  id={`social-${platform}`}
                  type="text"
                  value={socialDrafts[platform]}
                  onChange={(e) => handleSocialChange(platform, e.target.value)}
                  placeholder={placeholder}
                  className={`w-full rounded-xl border px-3 py-2 text-sm outline-none transition-colors ${theme.inputClass}`}
                />
                {error && (
                  <p role="alert" className="mt-1 text-xs font-medium text-rose-500">
                    {error}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
