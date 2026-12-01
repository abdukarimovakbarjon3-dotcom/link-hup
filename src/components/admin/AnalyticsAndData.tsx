import { useRef, useState } from 'react';
import {
  BarChart3,
  Download,
  Eye,
  MousePointerClick,
  RotateCcw,
  Sparkles,
  TrendingUp,
  Upload,
} from 'lucide-react';
import type { ThemeDefinition } from '../../data/themes';
import type { HubState } from '../../types/hub';
import {
  exportHubStateToJson,
  sanitizeImportedState,
} from '../../utils/storage';

interface AnalyticsAndDataProps {
  state: HubState;
  theme: ThemeDefinition;
  onImportState: (nextState: HubState) => void;
  onResetAnalytics: () => void;
  onResetToSeed: () => void;
  onNotify: (text: string, tone?: 'success' | 'error' | 'info') => void;
}

export function AnalyticsAndData({
  state,
  theme,
  onImportState,
  onResetAnalytics,
  onResetToSeed,
  onNotify,
}: AnalyticsAndDataProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [importError, setImportError] = useState('');
  const [importWarnings, setImportWarnings] = useState<string[]>([]);

  const totalClicks = state.links.reduce((sum, link) => sum + link.clicks, 0);
  const ctr =
    state.analytics.pageViews > 0
      ? Math.round((totalClicks / state.analytics.pageViews) * 100)
      : 0;

  const sortedLinks = [...state.links].sort((a, b) => b.clicks - a.clicks);
  const topLink = sortedLinks[0];
  const maxClicks = Math.max(1, ...state.links.map((l) => l.clicks));

  const handleExport = () => {
    const json = exportHubStateToJson(state);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `personal-link-hub-${new Date().toISOString().slice(0, 10)}.json`;
    anchor.click();
    URL.revokeObjectURL(url);
    onNotify('JSON eksport fayli yuklab olindi');
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setImportError('');
    setImportWarnings([]);

    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as unknown;
      const result = sanitizeImportedState(parsed);

      if (!result.ok) {
        setImportError(result.error);
        onNotify(result.error, 'error');
        return;
      }

      onImportState(result.state);
      if (result.warnings.length > 0) {
        setImportWarnings(result.warnings);
      }
      onNotify('Ma’lumotlar JSON fayldan import qilindi');
    } catch {
      const msg = 'JSON faylni o‘qib bo‘lmadi. Yaroqli JSON fayl tanlang.';
      setImportError(msg);
      onNotify(msg, 'error');
    }
  };

  return (
    <div className="space-y-5">
      {/* Analytics KPIs */}
      <section
        className={`rounded-2xl p-4 sm:p-5 space-y-4 ${theme.adminSurfaceClass}`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className={`text-base font-semibold ${theme.textPrimaryClass}`}>
              Sahifa analitikasi
            </h2>
            <p className={`text-xs ${theme.textSecondaryClass}`}>
              Mahalliy brauzer xotirasida saqlanuvchi ko‘rishlar va bosishlar
              statistikasi.
            </p>
          </div>
          <button
            type="button"
            onClick={onResetAnalytics}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium cursor-pointer ${theme.socialButtonClass}`}
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Nolga tushirish</span>
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className={`rounded-xl border p-3 ${theme.dividerClass}`}>
            <div className={`flex items-center gap-1.5 text-xs ${theme.textMutedClass}`}>
              <Eye className="h-3.5 w-3.5" />
              <span>Ko‘rishlar</span>
            </div>
            <p className={`mt-1 text-xl font-bold ${theme.textPrimaryClass}`}>
              {state.analytics.pageViews}
            </p>
          </div>

          <div className={`rounded-xl border p-3 ${theme.dividerClass}`}>
            <div className={`flex items-center gap-1.5 text-xs ${theme.textMutedClass}`}>
              <MousePointerClick className="h-3.5 w-3.5" />
              <span>Jami bosishlar</span>
            </div>
            <p className={`mt-1 text-xl font-bold ${theme.textPrimaryClass}`}>
              {totalClicks}
            </p>
          </div>

          <div className={`rounded-xl border p-3 ${theme.dividerClass}`}>
            <div className={`flex items-center gap-1.5 text-xs ${theme.textMutedClass}`}>
              <TrendingUp className="h-3.5 w-3.5" />
              <span>CTR nisbati</span>
            </div>
            <p className={`mt-1 text-xl font-bold ${theme.textPrimaryClass}`}>
              {ctr}%
            </p>
          </div>

          <div className={`rounded-xl border p-3 ${theme.dividerClass}`}>
            <div className={`flex items-center gap-1.5 text-xs ${theme.textMutedClass}`}>
              <Sparkles className="h-3.5 w-3.5" />
              <span>Top havola</span>
            </div>
            <p
              className={`mt-1 truncate text-sm font-semibold ${theme.textPrimaryClass}`}
              title={topLink?.title ?? '—'}
            >
              {topLink ? topLink.title : '—'}
            </p>
          </div>
        </div>

        {/* Per-link clicks breakdown */}
        <div className={`border-t pt-4 space-y-2.5 ${theme.dividerClass}`}>
          <div className="flex items-center gap-1.5">
            <BarChart3 className={`h-4 w-4 ${theme.textMutedClass}`} />
            <h3 className={`text-xs font-semibold uppercase tracking-wide ${theme.textSecondaryClass}`}>
              Havolalar bo‘yicha bosishlar
            </h3>
          </div>

          {sortedLinks.length === 0 ? (
            <p className={`text-xs ${theme.textMutedClass}`}>
              Statistika ko‘rsatish uchun havolalar mavjud emas.
            </p>
          ) : (
            <div className="space-y-2.5">
              {sortedLinks.map((link) => {
                const percent = Math.round((link.clicks / maxClicks) * 100);
                return (
                  <div key={link.id} className="space-y-1">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span
                        className={`truncate font-medium ${theme.textPrimaryClass}`}
                      >
                        {link.title}
                        {!link.active && (
                          <span className={`ml-1.5 ${theme.textMutedClass}`}>
                            (nofaol)
                          </span>
                        )}
                      </span>
                      <span
                        className={`shrink-0 font-semibold ${theme.textSecondaryClass}`}
                      >
                        {link.clicks} ta
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-current/10">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{
                          width: `${Math.max(percent, link.clicks > 0 ? 6 : 0)}%`,
                          backgroundColor: state.appearance.accentColor,
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* JSON Export / Import & Reset */}
      <section
        className={`rounded-2xl p-4 sm:p-5 space-y-3.5 ${theme.adminSurfaceClass}`}
      >
        <div>
          <h3 className={`text-base font-semibold ${theme.textPrimaryClass}`}>
            Ma’lumotlarni zaxiralash (JSON Export / Import)
          </h3>
          <p className={`text-xs ${theme.textSecondaryClass}`}>
            Sozlamalar, profil va havolalarni JSON ko‘rinishida saqlang yoki
            boshqa qurilmaga ko‘chiring.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold text-white transition-opacity hover:opacity-90 cursor-pointer"
            style={{ backgroundColor: state.appearance.accentColor }}
          >
            <Download className="h-3.5 w-3.5" />
            <span>JSON Eksport</span>
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleImportFile}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold cursor-pointer ${theme.socialButtonClass}`}
          >
            <Upload className="h-3.5 w-3.5" />
            <span>JSON Import</span>
          </button>

          <button
            type="button"
            onClick={onResetToSeed}
            className="inline-flex items-center gap-2 rounded-xl border border-rose-500/25 bg-rose-500/10 px-4 py-2.5 text-xs font-semibold text-rose-500 transition-colors hover:bg-rose-500/20 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Namuna holatga qaytarish</span>
          </button>
        </div>

        {importError && (
          <p role="alert" className="text-xs font-medium text-rose-500">
            {importError}
          </p>
        )}

        {importWarnings.length > 0 && (
          <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-500 space-y-1">
            {importWarnings.map((warning, i) => (
              <p key={i}>• {warning}</p>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
