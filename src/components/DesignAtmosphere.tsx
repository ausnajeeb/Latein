import React from 'react';
import { DesignThemeId, getDesignThemeMeta } from '../data/designThemes';

interface DesignAtmosphereProps {
  designTheme: DesignThemeId;
}

export const ThemeMotifIcon: React.FC<{
  motifType: ReturnType<typeof getDesignThemeMeta>['motifType'];
  className?: string;
}> = ({ motifType, className = 'w-5 h-5' }) => {
  switch (motifType) {
    case 'rose':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M12 10c2.5 0 4.5-1.8 4.5-4.2C16.5 3.8 14.8 2.5 12 4c-2.8-1.5-4.5-.2-4.5 1.8C7.5 8.2 9.5 10 12 10Z" />
          <path d="M12 10c-3.2.5-5.5 2.5-5.5 5 0 2.2 2.2 3.5 5.5 3.5s5.5-1.3 5.5-3.5c0-2.5-2.3-4.5-5.5-5Z" />
          <path d="M12 18.5V22" />
          <path d="M12 20.5c-2.2 0-3.8-.8-4.5-2" />
          <path d="M12 20.5c2.2 0 3.8-.8 4.5-2" />
        </svg>
      );
    case 'cosmos':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M12 3l1.6 4.4L18 9l-4.4 1.6L12 15l-1.6-4.4L6 9l4.4-1.6L12 3Z" />
          <circle cx="18.5" cy="17.5" r="1.5" />
          <circle cx="5.5" cy="17" r="1" />
          <path d="M4 19c4.5-2.5 11.5-5.5 16-7" strokeDasharray="2 2.5" />
        </svg>
      );
    case 'ocean':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M3 9c2.2-2 4.3-2 6.5 0s4.3 2 6.5 0 3-1.5 5 0" />
          <path d="M3 15c2.2-2 4.3-2 6.5 0s4.3 2 6.5 0 3-1.5 5 0" />
        </svg>
      );
    case 'pixel':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
          <path d="M4 8h16v8h-3v-2h-2v2H9v-2H7v2H4V8zm3 2v2h2v-2H7zm8 0v2h2v-2h-2z" />
          <rect x="6" y="6" width="12" height="2" opacity="0.55" />
        </svg>
      );
    case 'sun':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <circle cx="12" cy="12" r="4.5" />
          <path d="M12 2v2.5M12 19.5V22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M2 12h2.5M19.5 12H22M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8" />
        </svg>
      );
    case 'laurel':
    default:
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M5 4h14M6 20h12M8 7v10M12 7v10M16 7v10M4 7h16M5 17h14" />
        </svg>
      );
  }
};

export const DesignAtmosphere: React.FC<DesignAtmosphereProps> = ({ designTheme }) => {
  const meta = getDesignThemeMeta(designTheme);
  if (designTheme === 'roman') {
    return null;
  }

  const patternId = `pattern-${designTheme}`;

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none overflow-hidden text-blue-700 dark:text-blue-400"
    >
      {/* Distinct ambient gradient / texture backdrop per Design-Art */}
      {designTheme === 'kosmos' && (
        <div
          className="absolute inset-0 opacity-60 dark:opacity-80"
          style={{
            background:
              'radial-gradient(ellipse 65% 45% at 15% 15%, color-mix(in oklch, var(--color-blue-400) 15%, transparent), transparent), radial-gradient(ellipse 55% 45% at 88% 78%, color-mix(in oklch, var(--color-blue-500) 14%, transparent), transparent)',
          }}
        />
      )}
      {designTheme === 'ozean' && (
        <div
          className="absolute inset-x-0 bottom-0 h-56 opacity-45 dark:opacity-35"
          style={{
            background:
              'linear-gradient(180deg, transparent 0%, color-mix(in oklch, var(--color-blue-200) 45%, transparent) 100%)',
          }}
        />
      )}
      {designTheme === 'rosen' && (
        <div
          className="absolute inset-0 opacity-55"
          style={{
            background:
              'radial-gradient(circle at 8% 22%, color-mix(in oklch, var(--color-blue-200) 35%, transparent), transparent 40%), radial-gradient(circle at 92% 72%, color-mix(in oklch, var(--color-blue-300) 25%, transparent), transparent 42%)',
          }}
        />
      )}
      {designTheme === 'gaming' && (
        <div
          className="absolute inset-0 opacity-[0.06] dark:opacity-[0.09]"
          style={{
            backgroundImage:
              'linear-gradient(to right, currentColor 1px, transparent 1px), linear-gradient(to bottom, currentColor 1px, transparent 1px)',
            backgroundSize: '28px 28px',
          }}
        />
      )}
      {designTheme === 'antike' && (
        <div
          className="absolute inset-0 opacity-45 dark:opacity-25"
          style={{
            background:
              'radial-gradient(ellipse at 50% 0%, color-mix(in oklch, var(--color-blue-200) 40%, transparent), transparent 65%)',
          }}
        />
      )}

      {/* Pattern overlay */}
      <svg
        className="w-full h-full opacity-[0.07] dark:opacity-[0.10]"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern
            id={patternId}
            width="136"
            height="136"
            patternUnits="userSpaceOnUse"
          >
            {designTheme === 'rosen' && (
              <g fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round">
                <circle cx="34" cy="34" r="10" />
                <path d="M34 24c4 3 4 9 0 12c-4-3-4-9 0-12Z" />
                <path d="M26 34c3-4 9-4 12 0c-3 4-9 4-12 0Z" />
                <path d="M34 44v13M34 50c-5 0-8-3-9-6M34 52c5 0 8-3 9-6" />
                <circle cx="102" cy="96" r="8.5" />
                <path d="M102 87.5c3 2.5 3 7.5 0 10c-3-2.5-3-7.5 0-10Z" />
                <path d="M102 104.5v11" />
              </g>
            )}
            {designTheme === 'kosmos' && (
              <g fill="none" stroke="currentColor" strokeWidth="1.6">
                <path d="M30 20l2 5.5L37.5 27.5L32 29.5L30 35l-2-5.5L22.5 27.5L28 25.5Z" />
                <circle cx="100" cy="40" r="10" />
                <ellipse cx="100" cy="40" rx="19" ry="5.5" transform="rotate(-20 100 40)" />
                <circle cx="44" cy="96" r="2.5" fill="currentColor" />
                <circle cx="78" cy="106" r="1.8" fill="currentColor" />
                <path d="M44 96L78 106L104 86" strokeDasharray="3 4" />
                <circle cx="104" cy="86" r="2.2" fill="currentColor" />
              </g>
            )}
            {designTheme === 'ozean' && (
              <g fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round">
                <path d="M0 32 Q 17 18 34 32 T 68 32 T 102 32 T 136 32" />
                <path d="M0 86 Q 17 72 34 86 T 68 86 T 102 86 T 136 86" />
                <circle cx="32" cy="58" r="4" />
                <circle cx="98" cy="112" r="5" />
              </g>
            )}
            {designTheme === 'gaming' && (
              <g fill="currentColor">
                <path d="M24 22h6v-6h6v6h6v6h-6v6h-6v-6h-6v-6Z" opacity="0.55" />
                <path d="M96 30h4v4h-4zm4-4h4v4h-4zm4 4h4v4h-4zm-4 4h4v4h-4z" />
                <path d="M88 86h6v4h4v-4h6v6h-2v4h-4v4h-4v-4h-4v-4h-2v-6z" opacity="0.7" />
                <rect x="28" y="96" width="8" height="8" opacity="0.5" />
              </g>
            )}
            {designTheme === 'antike' && (
              <g fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round">
                <circle cx="36" cy="36" r="9.5" />
                <path d="M36 18v5M36 49v5M18 36h5M49 36h5M24 24l3.5 3.5M44.5 44.5l3.5 3.5M24 48l3.5-3.5M44.5 27.5l3.5-3.5" />
                <path d="M84 96c6-9 16-9 22 0M84 106c6-9 16-9 22 0" />
              </g>
            )}
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#${patternId})`} />
      </svg>

      {/* Floating ambient corner emblems */}
      <div className="hidden lg:block absolute top-24 left-6 opacity-[0.13] dark:opacity-[0.17] design-float-slow">
        <ThemeMotifIcon motifType={meta.motifType} className="w-12 h-12" />
      </div>
      <div className="hidden lg:block absolute bottom-16 left-8 opacity-[0.11] dark:opacity-[0.15] design-float-alt">
        <ThemeMotifIcon motifType={meta.motifType} className="w-10 h-10" />
      </div>
      <div className="hidden lg:block absolute bottom-20 right-14 opacity-[0.13] dark:opacity-[0.17] design-float-slow">
        <ThemeMotifIcon motifType={meta.motifType} className="w-14 h-14" />
      </div>
    </div>
  );
};
