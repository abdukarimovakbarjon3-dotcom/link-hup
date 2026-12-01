import { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  GripVertical,
  MousePointerClick,
  Pencil,
  Plus,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import type { ThemeDefinition } from '../../data/themes';
import type { HubLink, LinkIconName } from '../../types/hub';
import { getLinkIcon, LINK_ICON_OPTIONS } from '../../utils/icons';
import { validateSafeUrl } from '../../utils/url';

interface LinksManagerProps {
  links: HubLink[];
  theme: ThemeDefinition;
  accentColor: string;
  onChange: (nextLinks: HubLink[]) => void;
  onNotify: (text: string, tone?: 'success' | 'error' | 'info') => void;
}

interface LinkDraft {
  id: string | null;
  title: string;
  url: string;
  description: string;
  tag: string;
  icon: LinkIconName;
  featured: boolean;
  active: boolean;
}

const EMPTY_DRAFT: LinkDraft = {
  id: null,
  title: '',
  url: '',
  description: '',
  tag: '',
  icon: 'globe',
  featured: false,
  active: true,
};

export function LinksManager({
  links,
  theme,
  accentColor,
  onChange,
  onNotify,
}: LinksManagerProps) {
  const [formOpen, setFormOpen] = useState(false);
  const [draft, setDraft] = useState<LinkDraft>(EMPTY_DRAFT);
  const [titleError, setTitleError] = useState('');
  const [urlError, setUrlError] = useState('');
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [dragOverId, setDragOverId] = useState<string | null>(null);

  const openCreateForm = () => {
    setDraft(EMPTY_DRAFT);
    setTitleError('');
    setUrlError('');
    setFormOpen(true);
  };

  const openEditForm = (link: HubLink) => {
    setDraft({
      id: link.id,
      title: link.title,
      url: link.url,
      description: link.description ?? '',
      tag: link.tag ?? '',
      icon: link.icon,
      featured: link.featured,
      active: link.active,
    });
    setTitleError('');
    setUrlError('');
    setFormOpen(true);
  };

  const closeForm = () => {
    setFormOpen(false);
    setTitleError('');
    setUrlError('');
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTitle = draft.title.trim();
    let hasError = false;

    if (!cleanTitle) {
      setTitleError('Sarlavha kiritish majburiy.');
      hasError = true;
    } else {
      setTitleError('');
    }

    const urlResult = validateSafeUrl(draft.url, { allowEmpty: false });
    if (!urlResult.valid) {
      setUrlError(urlResult.error ?? 'URL noto‘g‘ri.');
      hasError = true;
    } else {
      setUrlError('');
    }

    if (hasError) return;

    if (draft.id) {
      const updated = links.map((item) =>
        item.id === draft.id
          ? {
              ...item,
              title: cleanTitle,
              url: urlResult.normalized,
              description: draft.description.trim() || undefined,
              tag: draft.tag.trim() || undefined,
              icon: draft.icon,
              featured: draft.featured,
              active: draft.active,
            }
          : item
      );
      onChange(updated);
      onNotify('Havola yangilandi');
    } else {
      const newLink: HubLink = {
        id: `link-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        title: cleanTitle,
        url: urlResult.normalized,
        description: draft.description.trim() || undefined,
        tag: draft.tag.trim() || undefined,
        icon: draft.icon,
        featured: draft.featured,
        active: draft.active,
        clicks: 0,
      };
      onChange([newLink, ...links]);
      onNotify('Yangi havola qo‘shildi');
    }

    closeForm();
  };

  const handleDelete = (id: string) => {
    onChange(links.filter((l) => l.id !== id));
    if (draft.id === id) closeForm();
    onNotify('Havola o‘chirildi', 'info');
  };

  const toggleActive = (id: string) => {
    onChange(
      links.map((l) => (l.id === id ? { ...l, active: !l.active } : l))
    );
  };

  const toggleFeatured = (id: string) => {
    onChange(
      links.map((l) => (l.id === id ? { ...l, featured: !l.featured } : l))
    );
  };

  const moveItem = (index: number, direction: -1 | 1) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= links.length) return;
    const copy = [...links];
    const [moved] = copy.splice(index, 1);
    copy.splice(targetIndex, 0, moved);
    onChange(copy);
  };

  const handleDrop = (targetId: string) => {
    if (!draggedId || draggedId === targetId) {
      setDraggedId(null);
      setDragOverId(null);
      return;
    }
    const fromIndex = links.findIndex((l) => l.id === draggedId);
    const toIndex = links.findIndex((l) => l.id === targetId);
    if (fromIndex === -1 || toIndex === -1) return;

    const copy = [...links];
    const [moved] = copy.splice(fromIndex, 1);
    copy.splice(toIndex, 0, moved);
    onChange(copy);
    setDraggedId(null);
    setDragOverId(null);
  };

  return (
    <div className="space-y-4">
      {/* Header row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className={`text-base font-semibold ${theme.textPrimaryClass}`}>
            Havolalar boshqaruvi ({links.length})
          </h2>
          <p className={`text-xs ${theme.textSecondaryClass}`}>
            Tartibni sudrab (drag-and-drop) yoki yuqori/pastga tugmalari bilan
            o‘zgartiring.
          </p>
        </div>

        <button
          type="button"
          onClick={formOpen ? closeForm : openCreateForm}
          className="inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold text-white transition-opacity hover:opacity-90 cursor-pointer"
          style={{ backgroundColor: accentColor }}
        >
          {formOpen ? (
            <>
              <X className="h-3.5 w-3.5" />
              <span>Yopish</span>
            </>
          ) : (
            <>
              <Plus className="h-3.5 w-3.5" />
              <span>Yangi havola</span>
            </>
          )}
        </button>
      </div>

      {/* Add / Edit Form */}
      {formOpen && (
        <form
          onSubmit={handleSave}
          noValidate
          className={`rounded-2xl p-4 sm:p-5 space-y-4 ${theme.adminSurfaceClass}`}
        >
          <div className="flex items-center justify-between">
            <h3 className={`text-sm font-semibold ${theme.textPrimaryClass}`}>
              {draft.id ? 'Havolani tahrirlash' : 'Yangi havola qo‘shish'}
            </h3>
            <button
              type="button"
              onClick={closeForm}
              className={`rounded-lg p-1 ${theme.textMutedClass} hover:opacity-80 cursor-pointer`}
              aria-label="Formani yopish"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="link-title"
                className={`mb-1 block text-xs font-medium ${theme.textSecondaryClass}`}
              >
                Sarlavha *
              </label>
              <input
                id="link-title"
                type="text"
                maxLength={100}
                value={draft.title}
                onChange={(e) => {
                  setDraft({ ...draft, title: e.target.value });
                  if (titleError) setTitleError('');
                }}
                placeholder="Masalan: Shaxsiy Portfolio"
                className={`w-full rounded-xl border px-3 py-2 text-sm outline-none transition-colors ${theme.inputClass}`}
              />
              {titleError && (
                <p className="mt-1 text-xs font-medium text-rose-500">
                  {titleError}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="link-tag"
                className={`mb-1 block text-xs font-medium ${theme.textSecondaryClass}`}
              >
                Qisqa teg (ixtiyoriy)
              </label>
              <input
                id="link-tag"
                type="text"
                maxLength={32}
                value={draft.tag}
                onChange={(e) => setDraft({ ...draft, tag: e.target.value })}
                placeholder="Masalan: Portfolio, Yangi, PDF"
                className={`w-full rounded-xl border px-3 py-2 text-sm outline-none transition-colors ${theme.inputClass}`}
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="link-url"
              className={`mb-1 block text-xs font-medium ${theme.textSecondaryClass}`}
            >
              URL manzil * (https://, http://, mailto:, tel:)
            </label>
            <input
              id="link-url"
              type="text"
              value={draft.url}
              onChange={(e) => {
                const next = e.target.value;
                setDraft({ ...draft, url: next });
                if (urlError) {
                  const check = validateSafeUrl(next, { allowEmpty: false });
                  setUrlError(check.valid ? '' : (check.error ?? ''));
                }
              }}
              placeholder="https://example.com"
              className={`w-full rounded-xl border px-3 py-2 text-sm outline-none transition-colors ${theme.inputClass}`}
            />
            {urlError && (
              <p role="alert" className="mt-1 text-xs font-medium text-rose-500">
                {urlError}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="link-desc"
              className={`mb-1 block text-xs font-medium ${theme.textSecondaryClass}`}
            >
              Qisqa izoh (ixtiyoriy)
            </label>
            <input
              id="link-desc"
              type="text"
              maxLength={180}
              value={draft.description}
              onChange={(e) =>
                setDraft({ ...draft, description: e.target.value })
              }
              placeholder="Havola haqida 1 jumlalik tushuntirish"
              className={`w-full rounded-xl border px-3 py-2 text-sm outline-none transition-colors ${theme.inputClass}`}
            />
          </div>

          {/* Icon picker */}
          <div>
            <span
              className={`mb-1.5 block text-xs font-medium ${theme.textSecondaryClass}`}
            >
              Ikonka tanlash
            </span>
            <div className="grid grid-cols-5 gap-2 sm:grid-cols-8">
              {LINK_ICON_OPTIONS.map(({ name, label, Icon }) => {
                const selected = draft.icon === name;
                return (
                  <button
                    key={name}
                    type="button"
                    title={label}
                    aria-label={label}
                    onClick={() => setDraft({ ...draft, icon: name })}
                    style={
                      selected
                        ? {
                            borderColor: accentColor,
                            backgroundColor: `${accentColor}1F`,
                            color: accentColor,
                          }
                        : undefined
                    }
                    className={`flex h-10 items-center justify-center rounded-xl border transition-all cursor-pointer ${
                      selected
                        ? 'border-2'
                        : `${theme.inputClass} hover:opacity-80`
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Toggles */}
          <div className="flex flex-wrap items-center gap-4 pt-1">
            <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer">
              <input
                type="checkbox"
                checked={draft.featured}
                onChange={(e) =>
                  setDraft({ ...draft, featured: e.target.checked })
                }
                className="h-4 w-4 rounded accent-indigo-600"
              />
              <span className={theme.textPrimaryClass}>
                Featured (ajralib turuvchi)
              </span>
            </label>

            <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer">
              <input
                type="checkbox"
                checked={draft.active}
                onChange={(e) =>
                  setDraft({ ...draft, active: e.target.checked })
                }
                className="h-4 w-4 rounded accent-indigo-600"
              />
              <span className={theme.textPrimaryClass}>
                Faol (ommaviy sahifada ko‘rinsin)
              </span>
            </label>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={closeForm}
              className={`rounded-xl px-4 py-2 text-xs font-medium cursor-pointer ${theme.socialButtonClass}`}
            >
              Bekor qilish
            </button>
            <button
              type="submit"
              className="rounded-xl px-4 py-2 text-xs font-semibold text-white transition-opacity hover:opacity-90 cursor-pointer"
              style={{ backgroundColor: accentColor }}
            >
              {draft.id ? 'Saqlash' : 'Qo‘shish'}
            </button>
          </div>
        </form>
      )}

      {/* Links List */}
      {links.length === 0 ? (
        <div
          className={`rounded-2xl p-8 text-center ${theme.adminSurfaceClass}`}
        >
          <p className={`text-sm font-medium ${theme.textPrimaryClass}`}>
            Hozircha birorta ham havola yo‘q
          </p>
          <p className={`mt-1 text-xs ${theme.textSecondaryClass}`}>
            Birinchi havolangizni qo‘shish uchun yuqoridagi “Yangi havola”
            tugmasini bosing.
          </p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {links.map((link, index) => {
            const Icon = getLinkIcon(link.icon);
            const isDragOver = dragOverId === link.id && draggedId !== link.id;
            return (
              <div
                key={link.id}
                draggable
                onDragStart={() => setDraggedId(link.id)}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragOverId(link.id);
                }}
                onDragLeave={() => setDragOverId(null)}
                onDrop={() => handleDrop(link.id)}
                onDragEnd={() => {
                  setDraggedId(null);
                  setDragOverId(null);
                }}
                style={
                  isDragOver ? { borderColor: accentColor } : undefined
                }
                className={`rounded-2xl p-3.5 transition-all ${
                  theme.adminSurfaceClass
                } ${!link.active ? 'opacity-65' : ''} ${
                  isDragOver ? 'border-2 scale-[1.01]' : ''
                }`}
              >
                <div className="flex items-start gap-2.5 sm:items-center">
                  {/* Drag Handle */}
                  <div
                    className={`mt-1 sm:mt-0 cursor-grab active:cursor-grabbing ${theme.textMutedClass}`}
                    title="Tartibni o‘zgartirish uchun sudrang"
                  >
                    <GripVertical className="h-4 w-4" />
                  </div>

                  {/* Icon */}
                  <div
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl"
                    style={{
                      backgroundColor: `${accentColor}1A`,
                      color: accentColor,
                    }}
                  >
                    <Icon className="h-4 w-4" />
                  </div>

                  {/* Info */}
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={`truncate text-sm font-semibold ${theme.textPrimaryClass}`}
                      >
                        {link.title}
                      </span>
                      {link.featured && (
                        <span
                          className="inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 text-[10px] font-semibold text-white"
                          style={{ backgroundColor: accentColor }}
                        >
                          <Sparkles className="h-2.5 w-2.5" />
                          Featured
                        </span>
                      )}
                      {!link.active && (
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${theme.badgeClass}`}
                        >
                          Yashirilgan
                        </span>
                      )}
                    </div>
                    <p
                      className={`truncate text-xs ${theme.textMutedClass}`}
                    >
                      {link.url}
                    </p>
                  </div>

                  {/* Click counter */}
                  <div
                    className={`hidden sm:inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium ${theme.badgeClass}`}
                    title="Bosishlar soni"
                  >
                    <MousePointerClick className="h-3 w-3" />
                    <span>{link.clicks}</span>
                  </div>
                </div>

                {/* Controls Bar */}
                <div
                  className={`mt-3 flex flex-wrap items-center justify-between gap-2 border-t pt-2.5 ${theme.dividerClass}`}
                >
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => moveItem(index, -1)}
                      disabled={index === 0}
                      className={`rounded-lg p-1.5 text-xs transition-opacity disabled:opacity-30 cursor-pointer ${theme.socialButtonClass}`}
                      aria-label="Yuqoriga surish"
                      title="Yuqoriga"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveItem(index, 1)}
                      disabled={index === links.length - 1}
                      className={`rounded-lg p-1.5 text-xs transition-opacity disabled:opacity-30 cursor-pointer ${theme.socialButtonClass}`}
                      aria-label="Pastga surish"
                      title="Pastga"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>

                    <span
                      className={`ml-2 inline-flex sm:hidden items-center gap-1 text-xs ${theme.textMutedClass}`}
                    >
                      <MousePointerClick className="h-3 w-3" />
                      {link.clicks}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => toggleFeatured(link.id)}
                      className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${theme.socialButtonClass}`}
                      style={
                        link.featured
                          ? {
                              borderColor: accentColor,
                              color: accentColor,
                            }
                          : undefined
                      }
                      title="Featured holatini almashtirish"
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      <span className="hidden sm:inline">Featured</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => toggleActive(link.id)}
                      className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium cursor-pointer ${theme.socialButtonClass}`}
                      title={link.active ? 'Yashirish' : 'Faollashtirish'}
                    >
                      {link.active ? (
                        <>
                          <Eye className="h-3.5 w-3.5" />
                          <span>Faol</span>
                        </>
                      ) : (
                        <>
                          <EyeOff className="h-3.5 w-3.5" />
                          <span>Nofaol</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => openEditForm(link)}
                      className={`rounded-lg p-1.5 cursor-pointer ${theme.socialButtonClass}`}
                      aria-label="Tahrirlash"
                      title="Tahrirlash"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDelete(link.id)}
                      className="rounded-lg border border-rose-500/25 bg-rose-500/10 p-1.5 text-rose-500 transition-colors hover:bg-rose-500/20 cursor-pointer"
                      aria-label="O‘chirish"
                      title="O‘chirish"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
