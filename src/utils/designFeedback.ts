export interface DesignAnswerEventDetail {
  kind: 'correct' | 'wrong';
  x?: number;
  y?: number;
}

export interface DesignBurstEventDetail {
  x: number;
  y: number;
  count?: number;
}

export function emitDesignAnswerEffect(
  kind: 'correct' | 'wrong',
  targetEl?: HTMLElement | null
): void {
  if (typeof window === 'undefined') return;
  let x: number | undefined;
  let y: number | undefined;
  if (targetEl) {
    const rect = targetEl.getBoundingClientRect();
    x = rect.left + rect.width / 2;
    y = rect.top + Math.min(rect.height / 2, 120);
  }
  window.dispatchEvent(
    new CustomEvent<DesignAnswerEventDetail>('tabula:answer-effect', {
      detail: { kind, x, y },
    })
  );
}

export function emitDesignClickBurst(x: number, y: number, count = 6): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(
    new CustomEvent<DesignBurstEventDetail>('tabula:click-burst', {
      detail: { x, y, count },
    })
  );
}
