/** HUD / result-card stars: filled for the score, empty up to three. Zero means the game has not been played. */
export const starText = (n: number): string => (n > 0 ? '★'.repeat(n) + '☆'.repeat(3 - n) : '');

/** Games always award between 1 and 3 stars. */
export const clampStars = (n: number): number => Math.max(1, Math.min(3, Math.round(n)));

/** Parse the persisted best-star map. Invalid JSON becomes an empty object. */
export function parseStarMap(raw: string | null): Record<string, number> {
  try {
    const v: unknown = JSON.parse(raw ?? '{}');
    return v && typeof v === 'object' ? (v as Record<string, number>) : {};
  } catch { return {}; }
}
