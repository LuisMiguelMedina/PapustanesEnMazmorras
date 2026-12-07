/**
 * Seasonal theme helpers for Papustanes en Mazmorras.
 * Automatically activates Christmas decorations during December (month index 11),
 * while persisting the user's enable/disable preference in localStorage.
 */

export const CHRISTMAS_PREFERENCE_STORAGE_KEY = 'pam_christmas_effects_enabled';
export const CHRISTMAS_PREFERENCE_EVENT = 'pam-christmas-preference-change';

export function isChristmasSeason(date: Date = new Date()): boolean {
  return date.getMonth() === 11;
}

export function shouldShowChristmasEffects(
  date: Date = new Date(),
  search: string = typeof window !== 'undefined' ? window.location.search : '',
): boolean {
  if (search) {
    const params = new URLSearchParams(search);
    const override = params.get('christmas');
    if (override === '1' || override === 'true') {
      return true;
    }
    if (override === '0' || override === 'false') {
      return false;
    }
  }
  return isChristmasSeason(date);
}

export function getChristmasEffectsPreference(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    const stored = window.localStorage.getItem(CHRISTMAS_PREFERENCE_STORAGE_KEY);
    if (stored === 'false') return false;
    if (stored === 'true') return true;
  } catch {
    // Ignore storage errors (e.g. private browsing restrictions)
  }
  return true;
}

export function setChristmasEffectsPreference(enabled: boolean): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(CHRISTMAS_PREFERENCE_STORAGE_KEY, String(enabled));
  } catch {
    // Ignore storage errors
  }
  window.dispatchEvent(
    new CustomEvent<boolean>(CHRISTMAS_PREFERENCE_EVENT, { detail: enabled }),
  );
}
