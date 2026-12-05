/**
 * Seasonal theme helpers for Papustanes en Mazmorras.
 * Automatically activates Christmas decorations during December (month index 11).
 */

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
