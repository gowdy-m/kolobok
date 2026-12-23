/** Share of the page's fillable area that has to be coloured for the page to count as finished. */
export const THRESHOLD = 0.75;

/** Parse the persisted list of finished page indexes. Invalid JSON or mixed values become a clean number list. */
export function parseDoneList(raw: string | null): number[] {
  try {
    const v: unknown = JSON.parse(raw ?? '[]');
    return Array.isArray(v) ? v.filter((n): n is number => typeof n === 'number') : [];
  } catch { return []; }
}

export const isPageComplete = (share: number): boolean => share >= THRESHOLD;
