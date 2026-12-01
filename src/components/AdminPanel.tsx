import { useState } from 'react';
import {
  ArrowLeft,
  BarChart3,
  Link2,
  Palette,
  User,
} from 'lucide-react';
import { THEMES } from '../data/themes';
import type { HubState } from '../types/hub';
import { AnalyticsAndData } from './admin/AnalyticsAndData';
import { AppearanceEditor } from './admin/AppearanceEditor';
import { LinksManager } from './admin/LinksManager';
import { ProfileEditor } from './admin/ProfileEditor';

type AdminTab = 'links' | 'profile' | 'appearance' | 'analytics';

interface AdminPanelProps {
  state: HubState;
  onExitEdit: () => void;
  onUpdateState: (updater: (prev: HubState) => HubState) => void;
  onReplaceState: (nextState: HubState) => void;
  onResetAnalytics: () => void;
  onResetToSeed: () => void;
  onNotify: (text: string, tone?: 'success' | 'error' | 'info') => void;
}

const TABS: {
  id: AdminTab;
  label: string;
  Icon: typeof Link2;
}[] = [
  { id: 'links', label: 'Havolalar', Icon: Link2 },
  { id: 'profile', label: 'Profil', Icon: User },
  { id: 'appearance', label: 'Dizayn', Icon: Palette },
  { id: 'analytics', label: 'Analitika', Icon: BarChart3 },
];

export function AdminPanel({
  state,
  onExitEdit,
  onUpdateState,
  onReplaceState,
  onResetAnalytics,
  onResetToSeed,
  onNotify,
}: AdminPanelProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>('links');
  const theme = THEMES[state.appearance.theme];
  const accent = state.appearance.accentColor;

  return (
    <div className="mx-auto w-full max-w-[740px] px-4 pt-5 pb-16 sm:px-6 sm:pt-8">
      {/* Header */}
      <header className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className={`text-lg sm:text-xl font-bold ${theme.textPrimaryClass}`}>
            Boshqaruv rejimi
          </h1>
          <p className={`text-xs ${theme.textSecondaryClass}`}>
            Barcha o‘zgarishlar avtomatik ravishda brauzerda saqlanadi
          </p>
        </div>

        <button
          type="button"
          onClick={onExitEdit}
          className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold text-white transition-opacity hover:opacity-90 cursor-pointer"
          style={{ backgroundColor: accent }}
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Ommaviy sahifa</span>
        </button>
      </header>

      {/* Navigation Tabs */}
      <nav
        aria-label="Boshqaruv bo‘limlari"
        className={`mb-5 grid grid-cols-4 gap-1.5 rounded-2xl p-1.5 ${theme.adminSurfaceClass}`}
      >
        {TABS.map(({ id, label, Icon }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTab(id)}
              style={
                isActive
                  ? {
                      backgroundColor: accent,
                      color: '#FFFFFF',
                    }
                  : undefined
              }
              className={`flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 rounded-xl px-2 py-2 text-[11px] sm:text-xs font-semibold transition-all cursor-pointer ${
                isActive
                  ? 'shadow-sm'
                  : `${theme.textSecondaryClass} hover:opacity-80`
              }`}
            >
              <Icon className="h-3.5 w-3.5 shrink-0" />
              <span>{label}</span>
            </button>
          );
        })}
      </nav>

      {/* Active Tab Content */}
      <main>
        {activeTab === 'links' && (
          <LinksManager
            links={state.links}
            theme={theme}
            accentColor={accent}
            onChange={(nextLinks) =>
              onUpdateState((prev) => ({ ...prev, links: nextLinks }))
            }
            onNotify={onNotify}
          />
        )}

        {activeTab === 'profile' && (
          <ProfileEditor
            profile={state.profile}
            theme={theme}
            accentColor={accent}
            onChange={(nextProfile) =>
              onUpdateState((prev) => ({ ...prev, profile: nextProfile }))
            }
            onNotify={onNotify}
          />
        )}

        {activeTab === 'appearance' && (
          <AppearanceEditor
            appearance={state.appearance}
            theme={theme}
            onChange={(nextAppearance) =>
              onUpdateState((prev) => ({ ...prev, appearance: nextAppearance }))
            }
          />
        )}

        {activeTab === 'analytics' && (
          <AnalyticsAndData
            state={state}
            theme={theme}
            onImportState={onReplaceState}
            onResetAnalytics={onResetAnalytics}
            onResetToSeed={onResetToSeed}
            onNotify={onNotify}
          />
        )}
      </main>
    </div>
  );
}
