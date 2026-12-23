/** localStorage key for a page's background paint, or for one sprite layer on that page. */
export const pageKey = (n: number, id = 'bg'): string => (id === 'bg' ? `kolobok-page-${n}` : `kolobok-page-${n}-${id}`);
