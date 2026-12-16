import React from 'react';
import { Moon, Sun } from 'lucide-react';
import { ThemeMode } from '../App';
import {
  ACCENT_COLORS,
  AccentColorId,
  DesignThemeId,
  getDesignThemeMeta,
} from '../data/designThemes';
import { NavSection } from '../types/grammar';
import { ThemeMotifIcon } from './DesignAtmosphere';

interface TopBarProps {
  activeSection: NavSection;
  theme: ThemeMode;
  designTheme: DesignThemeId;
  accentColor: AccentColorId;
  onToggleTheme: () => void;
  onOpenDesignPicker: () => void;
  onNavigate: (section: NavSection) => void;
  onPractice: () => void;
}

const NAV_ITEMS: { id: NavSection; label: string }[] = [
  { id: 'dashboard', label: 'Übersicht' },
  { id: 'units', label: 'Lerneinheiten' },
  { id: 'cheatsheet', label: 'Tabellenübersicht' },
  { id: 'vocab', label: 'Vokabeln' },
  { id: 'maus', label: 'MAUS-Aufgaben' },
  { id: 'arena', label: 'Übungsarena' },
];

export const TopBar: React.FC<TopBarProps> = ({
  activeSection,
  theme,
  designTheme,
  accentColor,
  onToggleTheme,
  onOpenDesignPicker,
  onNavigate,
  onPractice,
}) => {
  const isDark = theme === 'dark';
  const activeDesignMeta = getDesignThemeMeta(designTheme);
  const activeAccentMeta = ACCENT_COLORS.find((c) => c.id === accentColor);

  const headerSurfaceClass = (() => {
    switch (designTheme) {
      case 'rosen':
        return 'bg-gradient-to-r from-blue-50/90 via-white/95 to-blue-50/90 dark:from-blue-950/75 dark:via-slate-900/95 dark:to-blue-950/75 backdrop-blur-md border-b border-blue-200 dark:border-blue-800/60';
      case 'kosmos':
        return 'bg-white/85 dark:bg-slate-950/88 backdrop-blur-md border-b border-blue-300/70 dark:border-blue-500/40 shadow-[0_6px_28px_-14px_var(--color-blue-500)]';
      case 'ozean':
        return 'bg-gradient-to-r from-blue-50/90 via-white/90 to-blue-100/75 dark:from-slate-900/95 dark:via-blue-950/60 dark:to-slate-900/95 backdrop-blur-md border-b border-blue-200 dark:border-blue-800/70';
      case 'gaming':
        return 'bg-white dark:bg-slate-900 border-b-[3px] border-slate-900 dark:border-blue-500';
      case 'antike':
        return 'bg-slate-50/95 dark:bg-slate-900/95 backdrop-blur-sm border-b-2 border-blue-300 dark:border-blue-700/70';
      case 'roman':
      default:
        return 'bg-white/95 dark:bg-slate-900/95 backdrop-blur-sm border-b border-slate-200 dark:border-slate-800';
    }
  })();

  const getDesktopNavItemClass = (isActive: boolean) => {
    switch (designTheme) {
      case 'rosen':
        return isActive
          ? 'px-3.5 py-1.5 rounded-full bg-blue-100/90 dark:bg-blue-950/90 text-blue-800 dark:text-blue-200 font-semibold border border-blue-300 dark:border-blue-700 shadow-xs'
          : 'px-3 py-1.5 rounded-full text-slate-600 dark:text-slate-300 hover:bg-blue-50/80 dark:hover:bg-blue-950/40 hover:text-blue-800 dark:hover:text-blue-200';
      case 'kosmos':
        return isActive
          ? 'px-3 py-1.5 rounded-sm bg-blue-50/90 dark:bg-blue-950/80 text-blue-700 dark:text-blue-300 font-semibold border border-blue-300 dark:border-blue-500/60 shadow-[0_0_12px_var(--color-blue-400)]'
          : 'px-2.5 py-1.5 rounded-sm text-slate-600 dark:text-slate-300 hover:text-blue-700 dark:hover:text-blue-300 hover:bg-blue-50/50 dark:hover:bg-slate-800/70';
      case 'ozean':
        return isActive
          ? 'px-3.5 py-1.5 rounded-tl-xl rounded-br-xl rounded-tr-sm rounded-bl-sm bg-blue-100/90 dark:bg-blue-950/80 text-blue-800 dark:text-blue-200 font-semibold border border-blue-300 dark:border-blue-600'
          : 'px-3 py-1.5 rounded-tl-xl rounded-br-xl rounded-tr-sm rounded-bl-sm text-slate-600 dark:text-slate-300 hover:bg-blue-50 dark:hover:bg-slate-800';
      case 'gaming':
        return isActive
          ? 'px-2.5 py-1.5 font-display text-[11px] uppercase tracking-wider bg-blue-700 dark:bg-blue-600 text-white border-2 border-slate-900 dark:border-white shadow-[2px_2px_0_rgba(15,23,42,0.8)]'
          : 'px-2.5 py-1.5 font-display text-[11px] uppercase tracking-wider text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border-2 border-transparent hover:border-slate-300 dark:hover:border-slate-700';
      case 'antike':
        return isActive
          ? 'px-2 py-2 font-display text-xs uppercase tracking-widest text-blue-800 dark:text-blue-300 font-bold'
          : 'px-2 py-2 font-display text-xs uppercase tracking-wider text-slate-600 dark:text-slate-300 hover:text-blue-800 dark:hover:text-blue-300';
      case 'roman':
      default:
        return isActive
          ? 'py-2 text-blue-700 dark:text-blue-400 font-semibold'
          : 'py-2 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white';
    }
  };

  const renderCtaClass = () => {
    switch (designTheme) {
      case 'rosen':
        return 'px-5 py-2 text-sm font-semibold tracking-wide text-white bg-gradient-to-r from-blue-700 to-blue-500 hover:brightness-110 rounded-full shadow-sm';
      case 'kosmos':
        return 'px-4 py-2 text-sm font-semibold tracking-wider text-white bg-gradient-to-r from-blue-700 to-blue-500 hover:brightness-110 rounded-sm shadow-[0_0_14px_var(--color-blue-500)]';
      case 'ozean':
        return 'px-4 py-2 text-sm font-semibold tracking-wide text-white bg-gradient-to-r from-blue-700 to-blue-500 hover:brightness-110 rounded-tl-xl rounded-br-xl rounded-tr-sm rounded-bl-sm';
      case 'gaming':
        return 'px-4 py-2 font-display text-xs uppercase tracking-wider text-white bg-blue-700 hover:bg-blue-600 border-2 border-slate-900 dark:border-white shadow-[3px_3px_0_rgba(15,23,42,0.85)]';
      case 'antike':
        return 'px-4 py-2 font-display text-xs uppercase tracking-widest font-bold text-white bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 rounded-xs border border-blue-300/40';
      case 'roman':
      default:
        return 'px-4 py-2 text-sm font-semibold tracking-wide text-white bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 rounded-lg';
    }
  };

  const badgeDotColor =
    accentColor !== 'auto' && activeAccentMeta
      ? isDark
        ? activeAccentMeta.darkSwatchHex
        : activeAccentMeta.swatchHex
      : activeDesignMeta.accentHex;

  return (
    <header className={`sticky top-0 z-30 relative transition-all duration-200 ${headerSurfaceClass}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4 sm:gap-6 relative z-10">
        {/* Zone 1: Brand Wordmark with unified emblem */}
        <button
          type="button"
          onClick={() => onNavigate('dashboard')}
          className={`inline-flex items-center gap-2.5 font-display font-semibold tracking-tight text-slate-900 dark:text-slate-100 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-blue-700 dark:focus-visible:outline-blue-400 focus-visible:outline-offset-4 rounded-sm cursor-pointer ${
            designTheme === 'gaming'
              ? 'text-base sm:text-lg tracking-wide'
              : designTheme === 'antike'
                ? 'text-lg sm:text-xl uppercase tracking-wider'
                : designTheme === 'rosen'
                  ? 'text-2xl italic'
                  : 'text-xl'
          }`}
        >
          <img
            src="/favicon.svg?v=3"
            alt=""
            aria-hidden="true"
            className="w-7 h-7 shrink-0"
          />
          <span>Tabula Latina</span>
        </button>

        {/* Zone 2: Navigation links styled per Design-Art */}
        <nav
          aria-label="Hauptnavigation"
          className="hidden md:flex items-center gap-1.5 lg:gap-2.5 text-sm font-medium"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`relative inline-flex items-center gap-1.5 transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-blue-700 dark:focus-visible:outline-blue-400 focus-visible:outline-offset-2 ${getDesktopNavItemClass(
                  isActive
                )}`}
              >
                {isActive && designTheme === 'gaming' && (
                  <span aria-hidden="true" className="text-[10px]">
                    ▸
                  </span>
                )}
                {isActive && (designTheme === 'rosen' || designTheme === 'ozean') && (
                  <ThemeMotifIcon motifType={activeDesignMeta.motifType} className="w-3.5 h-3.5 shrink-0" />
                )}
                {isActive && designTheme === 'kosmos' && (
                  <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-blue-500 dark:bg-blue-300 shadow-[0_0_8px_currentColor]" />
                )}

                <span>{item.label}</span>

                {isActive && designTheme === 'roman' && (
                  <span
                    aria-hidden="true"
                    className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-700 dark:bg-blue-400"
                  />
                )}
                {isActive && designTheme === 'antike' && (
                  <span
                    aria-hidden="true"
                    className="absolute bottom-0 left-1 right-1 h-[3px] border-t border-b border-blue-700 dark:border-blue-400"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Design & Color Picker + Theme Toggle + ÜBEN */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenDesignPicker}
            aria-label={`Design & Farbe ändern (aktuell: ${activeDesignMeta.name})`}
            title={`Design & Farbe ändern (${activeDesignMeta.name})`}
            className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-blue-700 dark:focus-visible:outline-blue-400 focus-visible:outline-offset-2"
          >
            <ThemeMotifIcon
              motifType={activeDesignMeta.motifType}
              className="w-4 h-4 text-blue-700 dark:text-blue-400"
            />
            <span className="hidden lg:inline">{activeDesignMeta.name.split(' ')[0]}</span>
            <span
              className="w-2.5 h-2.5 rounded-full border border-black/15 dark:border-white/25 shrink-0"
              style={{ backgroundColor: badgeDotColor }}
              aria-hidden="true"
            />
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? 'Zu hellem Design wechseln' : 'Zu dunklem Design wechseln'}
            title={isDark ? 'Helles Design aktivieren' : 'Dunkles Design aktivieren'}
            className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-blue-700 dark:focus-visible:outline-blue-400 focus-visible:outline-offset-2"
          >
            {isDark ? (
              <>
                <Sun className="w-4 h-4 text-amber-400" />
                <span className="hidden xl:inline">Hell</span>
              </>
            ) : (
              <>
                <Moon className="w-4 h-4 text-slate-600" />
                <span className="hidden xl:inline">Dunkel</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onPractice}
            className={`transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-blue-700 dark:focus-visible:outline-blue-400 focus-visible:outline-offset-2 ${renderCtaClass()}`}
          >
            ÜBEN
          </button>
        </div>
      </div>

      {/* Bottom decorative architectural/themed frieze border for the Header Bar */}
      {designTheme === 'ozean' && (
        <div
          aria-hidden="true"
          className="pointer-events-none w-full overflow-hidden leading-none text-blue-400/55 dark:text-blue-400/45"
        >
          <svg viewBox="0 0 1200 12" preserveAspectRatio="none" className="w-full h-2.5">
            <path
              d="M0 6 Q 30 0 60 6 T 120 6 T 180 6 T 240 6 T 300 6 T 360 6 T 420 6 T 480 6 T 540 6 T 600 6 T 660 6 T 720 6 T 780 6 T 840 6 T 900 6 T 960 6 T 1020 6 T 1080 6 T 1140 6 T 1200 6"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
            />
          </svg>
        </div>
      )}

      {designTheme === 'rosen' && (
        <div
          aria-hidden="true"
          className="pointer-events-none w-full overflow-hidden leading-none text-blue-400/55 dark:text-blue-400/45"
        >
          <svg viewBox="0 0 1200 10" preserveAspectRatio="none" className="w-full h-2">
            <path
              d="M0 2 C 20 10 40 10 60 2 C 80 10 100 10 120 2 C 140 10 160 10 180 2 C 200 10 220 10 240 2 C 260 10 280 10 300 2 C 320 10 340 10 360 2 C 380 10 400 10 420 2 C 440 10 460 10 480 2 C 500 10 520 10 540 2 C 560 10 580 10 600 2 C 620 10 640 10 660 2 C 680 10 700 10 720 2 C 740 10 760 10 780 2 C 800 10 820 10 840 2 C 860 10 880 10 900 2 C 920 10 940 10 960 2 C 980 10 1000 10 1020 2 C 1040 10 1060 10 1080 2 C 1100 10 1120 10 1140 2 C 1160 10 1180 10 1200 2"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            />
          </svg>
        </div>
      )}

      {designTheme === 'antike' && (
        <div
          aria-hidden="true"
          className="pointer-events-none w-full h-[5px] opacity-65"
          style={{
            backgroundImage:
              'repeating-linear-gradient(90deg, var(--color-blue-600) 0 10px, transparent 10px 14px, var(--color-blue-400) 14px 18px, transparent 18px 22px)',
          }}
        />
      )}

      {designTheme === 'kosmos' && (
        <div
          aria-hidden="true"
          className="pointer-events-none w-full h-[2px] opacity-80"
          style={{
            background:
              'linear-gradient(90deg, transparent, var(--color-blue-400), var(--color-blue-600), var(--color-blue-400), transparent)',
          }}
        />
      )}

      {/* Compact mobile navigation row */}
      <nav
        aria-label="Mobile Navigation"
        className="flex md:hidden border-t border-slate-100 dark:border-slate-800 bg-white/90 dark:bg-slate-900/90 overflow-x-auto px-4 gap-5 text-xs font-medium"
      >
        {NAV_ITEMS.map((item) => {
          const isActive = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={`py-2.5 whitespace-nowrap shrink-0 border-b-2 transition-colors ${
                isActive
                  ? 'border-blue-700 dark:border-blue-400 text-blue-700 dark:text-blue-400 font-semibold'
                  : 'border-transparent text-slate-600 dark:text-slate-400'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
};
