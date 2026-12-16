import React, { useEffect } from 'react';
import { Check, Moon, Palette, Sparkles, Sun, X } from 'lucide-react';
import { ThemeMode } from '../App';
import {
  ACCENT_COLORS,
  AccentColorId,
  DESIGN_THEMES,
  DesignThemeId,
  getDesignThemeMeta,
} from '../data/designThemes';
import { emitDesignClickBurst } from '../utils/designFeedback';
import { ThemeMotifIcon } from './DesignAtmosphere';

interface DesignPickerModalProps {
  isOpen: boolean;
  activeDesign: DesignThemeId;
  activeAccent: AccentColorId;
  themeMode: ThemeMode;
  onSelectDesign: (design: DesignThemeId) => void;
  onSelectAccent: (accent: AccentColorId) => void;
  onToggleThemeMode: () => void;
  onClose: () => void;
}

export const DesignPickerModal: React.FC<DesignPickerModalProps> = ({
  isOpen,
  activeDesign,
  activeAccent,
  themeMode,
  onSelectDesign,
  onSelectAccent,
  onToggleThemeMode,
  onClose,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const isDark = themeMode === 'dark';
  const activeDesignMeta = getDesignThemeMeta(activeDesign);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="design-picker-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/55 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        key={activeDesign}
        className="design-enter bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-4xl w-full p-5 sm:p-7 space-y-6 shadow-2xl relative max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 dark:text-blue-400">
              <Palette className="w-3.5 h-3.5" />
              <span>Design-Studio · 6 Stilwelten &amp; freie Farbwahl</span>
            </div>
            <h2
              id="design-picker-title"
              className="font-display text-2xl font-semibold text-slate-900 dark:text-slate-100"
            >
              Design &amp; Farbe individuell kombinieren
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
              Wähle zuerst deine Design-Art (Schrift, Leiste, Kartenform, Knöpfe &amp; Hintergründe)
              und kombiniere sie frei mit deiner Lieblingsfarbe – kompatibel mit Hell &amp; Dunkel.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onToggleThemeMode}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 rounded-lg transition-colors cursor-pointer"
            >
              {isDark ? (
                <>
                  <Sun className="w-3.5 h-3.5 text-amber-400" />
                  <span>Hell testen</span>
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5 text-slate-600" />
                  <span>Dunkel testen</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Design-Auswahl schließen"
              className="p-2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Step 1: Color Swatch Bar (Independent of Design-Art!) */}
        <div className="bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-xl p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-xs font-semibold uppercase tracking-wide text-slate-800 dark:text-slate-100">
                Farbe für „{activeDesignMeta.name}“ frei wechseln
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Passt Leiste, Knöpfe, Überschriften-Akzente, Rahmen und Partikel sofort an.
              </p>
            </div>
            {activeAccent !== 'auto' && (
              <button
                type="button"
                onClick={(e) => {
                  onSelectAccent('auto');
                  emitDesignClickBurst(e.clientX, e.clientY, 6);
                }}
                className="text-xs font-semibold text-blue-700 dark:text-blue-400 hover:underline cursor-pointer"
              >
                Auf Design-Standard zurücksetzen
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {ACCENT_COLORS.map((c) => {
              const isSelected = activeAccent === c.id;
              const previewHex =
                c.id === 'auto'
                  ? activeDesignMeta.accentHex
                  : isDark
                    ? c.darkSwatchHex
                    : c.swatchHex;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={(e) => {
                    onSelectAccent(c.id);
                    emitDesignClickBurst(e.clientX, e.clientY, 8);
                  }}
                  aria-pressed={isSelected}
                  className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium border transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-white dark:bg-slate-900 border-blue-700 dark:border-blue-400 text-blue-800 dark:text-blue-200 font-semibold shadow-xs'
                      : 'bg-white/75 dark:bg-slate-900/60 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-600'
                  }`}
                >
                  <span
                    className="w-3.5 h-3.5 rounded-full border border-black/15 dark:border-white/25 shrink-0"
                    style={{ backgroundColor: previewHex }}
                    aria-hidden="true"
                  />
                  <span>{c.name}</span>
                  {isSelected && <Check className="w-3 h-3 text-blue-700 dark:text-blue-400" />}
                </button>
              );
            })}
          </div>
        </div>

        {/* Step 2: 6 Distinct Design-Arten */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {DESIGN_THEMES.map((theme) => {
            const isSelected = activeDesign === theme.id;
            return (
              <button
                key={theme.id}
                type="button"
                onClick={(e) => {
                  onSelectDesign(theme.id);
                  emitDesignClickBurst(e.clientX, e.clientY, 10);
                }}
                aria-pressed={isSelected}
                className={`design-preview-card text-left p-4 transition-all flex items-start gap-3.5 cursor-pointer ${theme.cardPreviewClass} ${
                  isSelected
                    ? 'border-blue-700 dark:border-blue-400 bg-blue-50/70 dark:bg-blue-950/45'
                    : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                {/* Motif & Color Swatch Tile */}
                <div
                  className={`w-12 h-12 shrink-0 flex items-center justify-center text-white shadow-xs border border-black/10 dark:border-white/10 ${
                    theme.id === 'gaming'
                      ? 'rounded-none'
                      : theme.id === 'rosen'
                        ? 'rounded-full'
                        : theme.id === 'ozean'
                          ? 'rounded-tl-xl rounded-br-xl rounded-tr-sm rounded-bl-sm'
                          : 'rounded-xl'
                  }`}
                  style={{ backgroundColor: theme.accentHex }}
                >
                  <ThemeMotifIcon motifType={theme.motifType} className="w-6 h-6" />
                </div>

                <div className="flex-1 min-w-0 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`text-slate-900 dark:text-slate-100 ${theme.fontPreviewClass}`}
                    >
                      {theme.name}
                    </span>
                    {isSelected && (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 dark:text-blue-400 shrink-0">
                        <Check className="w-3.5 h-3.5" strokeWidth={2.5} />
                        <span>Aktiv</span>
                      </span>
                    )}
                  </div>

                  <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    {theme.interest}
                  </div>

                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {theme.tagline}
                  </p>

                  <div className="text-[11px] font-medium text-slate-700 dark:text-slate-200 pt-0.5">
                    {theme.uiSignature}
                  </div>

                  <div className="inline-flex items-center gap-1 text-[11px] font-medium text-blue-700 dark:text-blue-400">
                    <Sparkles className="w-3 h-3 shrink-0" />
                    <span>{theme.motionStyle}</span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between gap-4 pt-3 border-t border-slate-100 dark:border-slate-800">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Kombiniere jede Design-Art beliebig mit jeder Farbe und mit Hell &amp; Dunkel.
          </p>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 rounded-lg cursor-pointer"
          >
            Fertig
          </button>
        </div>
      </div>
    </div>
  );
};
