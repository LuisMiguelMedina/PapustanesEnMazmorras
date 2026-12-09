import { FC, useEffect, useRef, useState } from 'react';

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
  durationMs = 460,
  className,
}) => {
  const [displayText, setDisplayText] = useState<string>(text);
  const prevTextRef = useRef<string>(text);
  const prevTriggerRef = useRef<string | undefined>(triggerKey);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    const triggerChanged =
      triggerKey !== undefined && triggerKey !== prevTriggerRef.current;
    const textChanged = text !== prevTextRef.current;

    if (!triggerChanged && !textChanged) {
      setDisplayText(text);
      return;
    }

    const fromText = prevTextRef.current;
    prevTextRef.current = text;
    prevTriggerRef.current = triggerKey;

    if (
      typeof window === 'undefined' ||
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    ) {
      setDisplayText(text);
      return;
    }

    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
    }

    const glyphPool = GLYPHS[themePreset] || GLYPHS.tech;
    const startTime = performance.now();
    const maxLen = Math.max(fromText.length, text.length);

    const step = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / durationMs);

      if (progress >= 1) {
        setDisplayText(text);
        rafRef.current = null;
        return;
      }

      const targetLen = Math.round(
        fromText.length + (text.length - fromText.length) * progress,
      );
      const revealedCount = Math.floor(progress * text.length);

      let next = '';
      for (let i = 0; i < Math.max(targetLen, revealedCount); i++) {
        const targetChar = text[i];
        if (i < revealedCount && targetChar !== undefined) {
          next += targetChar;
        } else if (targetChar === ' ' || (i >= text.length && fromText[i] === ' ')) {
          next += ' ';
        } else if (i < maxLen) {
          const glyphIdx = Math.floor(Math.random() * glyphPool.length);
          next += glyphPool[glyphIdx];
        }
      }

      setDisplayText(next);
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

  return <span className={className}>{displayText}</span>;
};
