import { beforeEach, describe, expect, it } from 'vitest';
import {
  CHRISTMAS_PREFERENCE_STORAGE_KEY,
  getChristmasEffectsPreference,
  isChristmasSeason,
  setChristmasEffectsPreference,
  shouldShowChristmasEffects,
} from './seasonalTheme';

describe('seasonalTheme', () => {
  beforeEach(() => {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.removeItem(CHRISTMAS_PREFERENCE_STORAGE_KEY);
    }
  });

  it('returns true automatically for December dates', () => {
    expect(isChristmasSeason(new Date(2026, 11, 1))).toBe(true);
    expect(isChristmasSeason(new Date(2026, 11, 25))).toBe(true);
    expect(isChristmasSeason(new Date(2026, 11, 31))).toBe(true);
  });

  it('returns false for non-December months', () => {
    expect(isChristmasSeason(new Date(2026, 0, 1))).toBe(false);
    expect(isChristmasSeason(new Date(2026, 5, 15))).toBe(false);
    expect(isChristmasSeason(new Date(2026, 10, 30))).toBe(false);
  });

  it('respects URL query overrides while defaulting to December check', () => {
    const november = new Date(2026, 10, 15);
    const december = new Date(2026, 11, 15);

    expect(shouldShowChristmasEffects(november, '')).toBe(false);
    expect(shouldShowChristmasEffects(december, '')).toBe(true);
    expect(shouldShowChristmasEffects(november, '?christmas=1')).toBe(true);
    expect(shouldShowChristmasEffects(december, '?christmas=0')).toBe(false);
  });

  it('defaults user Christmas preference to true and persists changes', () => {
    expect(getChristmasEffectsPreference()).toBe(true);

    if (typeof window !== 'undefined' && window.localStorage) {
      setChristmasEffectsPreference(false);
      expect(getChristmasEffectsPreference()).toBe(false);

      setChristmasEffectsPreference(true);
      expect(getChristmasEffectsPreference()).toBe(true);
    }
  });
});
