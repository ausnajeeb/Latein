import React, { useEffect, useRef, useState } from 'react';
import { DesignThemeId } from '../data/designThemes';
import {
  DesignAnswerEventDetail,
  DesignBurstEventDetail,
} from '../utils/designFeedback';

interface Particle {
  id: number;
  x: number;
  y: number;
  dx: number;
  dy: number;
  rot: number;
  scale: number;
  duration: number;
  variant: number;
  tone: 'accent' | 'gold' | 'correct' | 'wrong';
}

interface DesignEffectsOverlayProps {
  designTheme: DesignThemeId;
}

function renderThemedSymbol(
  design: DesignThemeId,
  variant: number,
  tone: Particle['tone']
) {
  const colorClass =
    tone === 'correct'
      ? 'text-emerald-500 dark:text-emerald-400'
      : tone === 'wrong'
        ? 'text-amber-500 dark:text-amber-400'
        : tone === 'gold'
          ? 'text-amber-400 dark:text-amber-300'
          : 'text-blue-600 dark:text-blue-400';

  if (design === 'rosen') {
    return (
      <svg viewBox="0 0 24 24" className={`w-full h-full ${colorClass}`} fill="currentColor">
        {variant % 2 === 0 ? (
          <path d="M12 3c3.5 2 6 5.5 5 9.5c-.8 3.2-3 5.5-5 8.5c-2-3-4.2-5.3-5-8.5C6 8.5 8.5 5 12 3Z" />
        ) : (
          <path d="M12 10c2.2 0 4-1.6 4-3.6C16 4.5 14.5 3.4 12 4.6C9.5 3.4 8 4.5 8 6.4C8 8.4 9.8 10 12 10Zm0 1.2c-3 .5-5 2.2-5 4.4c0 2 2 3.2 5 3.2s5-1.2 5-3.2c0-2.2-2-3.9-5-4.4Z" />
        )}
      </svg>
    );
  }

  if (design === 'kosmos') {
    return (
      <svg viewBox="0 0 24 24" className={`w-full h-full ${colorClass}`} fill="currentColor">
        {variant % 2 === 0 ? (
          <path d="M12 2l2.1 6.2L20.5 10l-6.4 1.8L12 18l-2.1-6.2L3.5 10l6.4-1.8L12 2Z" />
        ) : (
          <circle cx="12" cy="12" r="4.5" />
        )}
      </svg>
    );
  }

  if (design === 'ozean') {
    return (
      <svg viewBox="0 0 24 24" className={`w-full h-full ${colorClass}`} fill="none" stroke="currentColor" strokeWidth="2.2">
        {variant % 2 === 0 ? (
          <>
            <circle cx="12" cy="12" r="6.5" />
            <circle cx="10" cy="10" r="1.5" fill="currentColor" stroke="none" />
          </>
        ) : (
          <path d="M4 13c2.5-2.5 4.8-2.5 7.3 0s4.8 2.5 7.3 0" strokeLinecap="round" />
        )}
      </svg>
    );
  }

  if (design === 'gaming') {
    return (
      <svg viewBox="0 0 24 24" className={`w-full h-full ${colorClass}`} fill="currentColor">
        {variant % 3 === 0 ? (
          <path d="M4 7h5v2h2v2h2V9h2V7h5v5h-2v3h-2v2h-3v2h-2v-2H8v-2H6v-3H4V7z" />
        ) : variant % 3 === 1 ? (
          <path d="M10 3h4v5h5v4h-5v2h2v5h-4v-3h-4v3H6v-5h2v-2H3V8h5V3h2z" />
        ) : (
          <path d="M10 4h4v3h3v3h3v4h-3v3h-3v3h-4v-3H7v-3H4v-4h3V7h3V4z" />
        )}
      </svg>
    );
  }

  if (design === 'antike') {
    return (
      <svg viewBox="0 0 24 24" className={`w-full h-full ${colorClass}`} fill="currentColor">
        {variant % 2 === 0 ? (
          <path d="M12 3l2.4 5.2L20 9l-4.2 3.8l1.2 5.6L12 15.6L7 18.4l1.2-5.6L4 9l5.6-.8L12 3Z" />
        ) : (
          <path d="M12 4c3 3 4.5 6.5 3.5 10.5C14.8 17 13 19 12 20c-1-1-2.8-3-3.5-5.5C7.5 10.5 9 7 12 4Z" />
        )}
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 24 24" className={`w-full h-full ${colorClass}`} fill="currentColor">
      <path d="M12 3L19 12L12 21L5 12Z" />
    </svg>
  );
}

export const DesignEffectsOverlay: React.FC<DesignEffectsOverlayProps> = ({
  designTheme,
}) => {
  const [particles, setParticles] = useState<Particle[]>([]);
  const nextIdRef = useRef(1);
  const lastTypeBurstRef = useRef(0);

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const spawnBurst = (
      x: number,
      y: number,
      count: number,
      spread: number,
      liftBias: number,
      toneMode: 'mixed' | 'correct' | 'wrong'
    ) => {
      const created: Particle[] = [];
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.6;
        const dist = spread * (0.45 + Math.random() * 0.75);
        const dx = Math.cos(angle) * dist;
        const dy = Math.sin(angle) * dist + liftBias;
        const id = nextIdRef.current++;
        const tone: Particle['tone'] =
          toneMode === 'correct'
            ? i % 3 === 0
              ? 'gold'
              : i % 2 === 0
                ? 'correct'
                : 'accent'
            : toneMode === 'wrong'
              ? 'wrong'
              : i % 3 === 0
                ? 'gold'
                : 'accent';

        created.push({
          id,
          x,
          y,
          dx,
          dy,
          rot: designTheme === 'gaming' ? 0 : (Math.random() - 0.5) * 140,
          scale: toneMode === 'correct' ? 0.9 + Math.random() * 0.55 : 0.65 + Math.random() * 0.4,
          duration: toneMode === 'correct' ? 780 + Math.random() * 240 : 520 + Math.random() * 140,
          variant: i,
          tone,
        });
      }

      setParticles((prev) => [...prev.slice(-45), ...created]);
      const createdIds = new Set(created.map((p) => p.id));
      window.setTimeout(() => {
        setParticles((prev) => prev.filter((p) => !createdIds.has(p.id)));
      }, 1100);
    };

    const handleGlobalClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      const interactive = target?.closest('button, [role="button"], summary');
      if (!interactive) return;
      if (e.clientX === 0 && e.clientY === 0) return;
      const count = designTheme === 'roman' ? 4 : 6;
      const lift = designTheme === 'ozean' ? -28 : -10;
      spawnBurst(e.clientX, e.clientY, count, 48, lift, 'mixed');
    };

    const handleTypingSpark = (e: Event) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      if (
        !(target instanceof HTMLInputElement && (target.type === 'text' || target.type === 'search')) &&
        !(target instanceof HTMLTextAreaElement)
      ) {
        return;
      }
      const now = Date.now();
      if (now - lastTypeBurstRef.current < 160) return;
      lastTypeBurstRef.current = now;
      const rect = target.getBoundingClientRect();
      const x = rect.right - 26 - Math.random() * 28;
      const y = rect.top + rect.height / 2;
      spawnBurst(x, y, 2, 26, -18, 'mixed');
    };

    const handleCustomBurst = (e: Event) => {
      const detail = (e as CustomEvent<DesignBurstEventDetail>).detail;
      if (!detail) return;
      spawnBurst(detail.x, detail.y, detail.count ?? 6, 48, -14, 'mixed');
    };

    const handleAnswerEffect = (e: Event) => {
      const detail = (e as CustomEvent<DesignAnswerEventDetail>).detail;
      if (!detail) return;
      const x = detail.x ?? window.innerWidth / 2;
      const y = detail.y ?? window.innerHeight * 0.35;
      if (detail.kind === 'correct') {
        const lift = designTheme === 'ozean' ? -45 : -25;
        spawnBurst(x, y, 14, 110, lift, 'correct');
      } else {
        spawnBurst(x, y, 4, 42, -10, 'wrong');
      }
    };

    document.addEventListener('click', handleGlobalClick, true);
    document.addEventListener('input', handleTypingSpark, true);
    window.addEventListener('tabula:click-burst', handleCustomBurst);
    window.addEventListener('tabula:answer-effect', handleAnswerEffect);

    return () => {
      document.removeEventListener('click', handleGlobalClick, true);
      document.removeEventListener('input', handleTypingSpark, true);
      window.removeEventListener('tabula:click-burst', handleCustomBurst);
      window.removeEventListener('tabula:answer-effect', handleAnswerEffect);
    };
  }, [designTheme]);

  if (particles.length === 0) return null;

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-[70] pointer-events-none overflow-hidden"
    >
      {particles.map((p) => (
        <div
          key={p.id}
          className="design-particle absolute w-5 h-5"
          style={
            {
              left: `${p.x}px`,
              top: `${p.y}px`,
              '--dx': `${p.dx}px`,
              '--dy': `${p.dy}px`,
              '--rot': `${p.rot}deg`,
              '--sc': String(p.scale),
              '--dur': `${p.duration}ms`,
            } as React.CSSProperties
          }
        >
          {renderThemedSymbol(designTheme, p.variant, p.tone)}
        </div>
      ))}
    </div>
  );
};
