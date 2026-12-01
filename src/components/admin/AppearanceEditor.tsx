import { Check } from 'lucide-react';
import {
  ACCENT_PRESETS,
  BUTTON_SHAPE_OPTIONS,
  THEME_LIST,
  type ThemeDefinition,
} from '../../data/themes';
import type { AppearanceSettings } from '../../types/hub';

interface AppearanceEditorProps {
  appearance: AppearanceSettings;
  theme: ThemeDefinition;
  onChange: (next: AppearanceSettings) => void;
}

export function AppearanceEditor({
  appearance,
  theme,
  onChange,
}: AppearanceEditorProps) {
  return (
    <div className="space-y-5">
      {/* Themes */}
      <section
        className={`rounded-2xl p-4 sm:p-5 space-y-3.5 ${theme.adminSurfaceClass}`}
      >
        <div>
          <h2 className={`text-base font-semibold ${theme.textPrimaryClass}`}>
            Mavzular (Themes)
          </h2>
          <p className={`text-xs ${theme.textSecondaryClass}`}>
            Ommaviy sahifa va boshqaruv paneli uslubini tanlang.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {THEME_LIST.map((item) => {
            const active = appearance.theme === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onChange({ ...appearance, theme: item.id })}
                style={
                  active ? { borderColor: appearance.accentColor } : undefined
                }
                className={`flex items-start justify-between gap-3 rounded-2xl border-2 p-3.5 text-left transition-all cursor-pointer ${
                  active
                    ? 'shadow-md'
                    : `${theme.dividerClass} hover:opacity-90`
                } ${theme.adminSurfaceClass}`}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-sm font-semibold ${theme.textPrimaryClass}`}
                    >
                      {item.name}
                    </span>
                  </div>
                  <p className={`mt-1 text-xs ${theme.textSecondaryClass}`}>
                    {item.description}
                  </p>

                  <div className="mt-3 flex items-center gap-1.5">
                    {item.previewSwatches.map((hex, idx) => (
                      <span
                        key={idx}
                        className="h-4 w-4 rounded-full border border-black/15"
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                  </div>
                </div>

                {active && (
                  <span
                    className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-white"
                    style={{ backgroundColor: appearance.accentColor }}
                  >
                    <Check className="h-3.5 w-3.5" />
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </section>

      {/* Accent Color */}
      <section
        className={`rounded-2xl p-4 sm:p-5 space-y-3.5 ${theme.adminSurfaceClass}`}
      >
        <div>
          <h3 className={`text-base font-semibold ${theme.textPrimaryClass}`}>
            Urg‘u rangi (Accent Color)
          </h3>
          <p className={`text-xs ${theme.textSecondaryClass}`}>
            Featured havola, ikonkalar va asosiy tugmalar rangi.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {ACCENT_PRESETS.map((preset) => {
            const selected =
              appearance.accentColor.toLowerCase() ===
              preset.value.toLowerCase();
            return (
              <button
                key={preset.value}
                type="button"
                onClick={() =>
                  onChange({ ...appearance, accentColor: preset.value })
                }
                aria-label={preset.name}
                title={preset.name}
                className="relative flex h-9 w-9 items-center justify-center rounded-full border border-black/15 transition-transform hover:scale-105 cursor-pointer"
                style={{ backgroundColor: preset.value }}
              >
                {selected && <Check className="h-4 w-4 text-white" />}
              </button>
            );
          })}

          <label
            className={`ml-1 inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium cursor-pointer ${theme.socialButtonClass}`}
          >
            <input
              type="color"
              value={appearance.accentColor}
              onChange={(e) =>
                onChange({ ...appearance, accentColor: e.target.value })
              }
              className="h-5 w-5 cursor-pointer rounded-full border-0 bg-transparent p-0"
              aria-label="Maxsus rang tanlash"
            />
            <span className="uppercase">{appearance.accentColor}</span>
          </label>
        </div>
      </section>

      {/* Button Shape */}
      <section
        className={`rounded-2xl p-4 sm:p-5 space-y-3.5 ${theme.adminSurfaceClass}`}
      >
        <div>
          <h3 className={`text-base font-semibold ${theme.textPrimaryClass}`}>
            Tugma shakli (Button Shape)
          </h3>
          <p className={`text-xs ${theme.textSecondaryClass}`}>
            Havola kartalari ko‘rinishini tanlang.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-2.5">
          {BUTTON_SHAPE_OPTIONS.map((option) => {
            const selected = appearance.buttonShape === option.id;
            return (
              <button
                key={option.id}
                type="button"
                onClick={() =>
                  onChange({ ...appearance, buttonShape: option.id })
                }
                style={
                  selected ? { borderColor: appearance.accentColor } : undefined
                }
                className={`flex flex-col items-center gap-2.5 rounded-2xl border-2 p-3 text-center transition-all cursor-pointer ${
                  selected ? 'shadow-sm' : theme.dividerClass
                } ${theme.adminSurfaceClass}`}
              >
                <div
                  className={`h-7 w-full ${option.radiusClass} ${
                    option.id === 'outline'
                      ? 'border-2 border-current bg-transparent'
                      : 'border border-current/25 bg-current/10'
                  } ${theme.textPrimaryClass}`}
                />
                <span
                  className={`text-xs font-semibold ${theme.textPrimaryClass}`}
                >
                  {option.label}
                </span>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
