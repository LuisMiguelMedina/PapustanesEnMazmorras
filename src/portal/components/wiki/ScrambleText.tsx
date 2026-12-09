import { FC, useEffect, useRef } from 'react';

export interface ScrambleTextProps {
  text: string;
  /** Changing this key (e.g. campaignID) triggers a rewrite animation from the previous text. */
  triggerKey?: string;
  /** Theme-appropriate glyph set used during the rewrite transition. */
  themePreset?: 'tech' | 'medieval' | 'prehistoric';
  /** Duration of the rewrite effect in milliseconds. */
  durationMs?: number;
  className?: string;
}

const GLYPHS: Record<'tech' | 'medieval' | 'prehistoric', string> = {
  tech: '01ABCDEF#$%&*+=<>~',
  medieval: 'aeiourlnstmvdcpgbhqy✦§❧',
  prehistoric: 'AEIOURLNST◆▲▼●◌◊',
};

export const ScrambleText: FC<ScrambleTextProps> = ({
  text,
  triggerKey,
  themePreset = 'tech',
  durationMs = 340,
  className,
}) => {
  const spanRef = useRef<HTMLSpanElement | null>(null);
  const prevTextRef = useRef<string>(text);
  const prevTriggerRef = useRef<string | undefined>(triggerKey);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    const el = spanRef.current;
    if (!el) return;

    const triggerChanged =
      triggerKey !== undefined && triggerKey !== prevTriggerRef.current;
    const textChanged = text !== prevTextRef.current;

    if (!triggerChanged && !textChanged) {
      el.textContent = text;
      return;
    }

    const fromText = prevTextRef.current;
    prevTextRef.current = text;
    prevTriggerRef.current = triggerKey;

    if (
      typeof window === 'undefined' ||
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    ) {
      el.textContent = text;
      return;
    }

    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
    }

    const glyphPool = GLYPHS[themePreset] || GLYPHS.tech;
    const poolLen = glyphPool.length;
    const startTime = performance.now();
    let lastFrameTime = 0;

    const step = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / durationMs);

      if (progress >= 1) {
        if (spanRef.current) {
          spanRef.current.textContent = text;
        }
        rafRef.current = null;
        return;
      }

      // Throttle DOM text updates to ~35fps to avoid layout thrashing during CSS morph
      if (now - lastFrameTime >= 28) {
        lastFrameTime = now;
        const targetLen = Math.round(
          fromText.length + (text.length - fromText.length) * progress,
        );
        const revealedCount = Math.floor(progress * text.length);
        const outLen = Math.max(targetLen, revealedCount);

        let next = '';
        for (let i = 0; i < outLen; i++) {
          const targetChar = text[i];
          if (i < revealedCount && targetChar !== undefined) {
            next += targetChar;
          } else if (targetChar === ' ') {
            next += ' ';
          } else {
            next += glyphPool[(Math.random() * poolLen) | 0];
          }
        }

        if (spanRef.current) {
          spanRef.current.textContent = next;
        }
      }

      rafRef.current = requestAnimationFrame(step);
    };

    rafRef.current = requestAnimationFrame(step);

    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [text, triggerKey, themePreset, durationMs]);

  return (
    <span ref={spanRef} className={className}>
      {text}
    </span>
  );
};
