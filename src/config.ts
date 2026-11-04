/** Internal paper resolution. Line art is authored in 800 x 1000 units and scaled by SC. */
export const W = 1000;
export const H = 1250;
export const SC = 1.25;
export const INK = '#1d1a17';

export const COLORS = [
  '#F2C14E', '#E39B3B', '#C8702A', '#8A4B22', '#FFD86B', '#FF9F43', '#E4572E', '#B83B5E', '#F28B82', '#F7C6D0',
  '#C9A7E8', '#7E57C2', '#BFE3F2', '#6FB7E0', '#3A6FB0', '#273C75', '#A8D672', '#5FAF5A', '#2E7D4F', '#1F4E3D',
  '#E8DCC8', '#9C8F80', '#4A4038', '#1E1E1E', 'rainbow', 'glitter', '#FFFFFF',
] as const;
export type Swatch = (typeof COLORS)[number];

export const BRUSH_SIZES = [10, 22, 44] as const;

export type Tool = 'fill' | 'brush' | 'play';

export const state = {
  cur: 0,
  color: COLORS[0] as Swatch,
  colorIdx: 0,
  tool: 'fill' as Tool,
  sizeI: 1,
  inside: true,
  soundOn: true,
  turning: false,
};

export const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

export const $ = <T extends Element = HTMLElement>(sel: string): T => {
  const el = document.querySelector<T>(sel);
  if (!el) throw new Error(`Missing element ${sel}`);
  return el;
};
