import { W, H, SC, INK } from '../config';
import { lctx } from '../canvas';
import { kit } from '../art/kit';
import { collectEyes, type EyeSpec } from '../art/props';
import { pages } from '../art/pages';

/** 1 where ink is: the walls flood fill can't cross. */
export let wall = new Uint8Array(W * H);
/** Eyes on the current page, animated by fx/eyes. */
export let eyes: EyeSpec[] = [];

export function renderLines(n: number): void {
  lctx.setTransform(1, 0, 0, 1, 0, 0);
  lctx.clearRect(0, 0, W, H);
  lctx.setTransform(SC, 0, 0, SC, 0, 0);
  lctx.strokeStyle = INK; lctx.lineJoin = 'round'; lctx.lineCap = 'round';
  const g = kit(lctx);
  eyes = collectEyes(() => pages[n].draw(g));
  g.L(g.R(16, 16, 768, 968, 26), 7);
  lctx.setTransform(1, 0, 0, 1, 0, 0);
  const d = lctx.getImageData(0, 0, W, H).data;
  const next = new Uint8Array(W * H);
  for (let i = 0, n2 = W * H; i < n2; i++) next[i] = d[i * 4 + 3] > 110 ? 1 : 0;
  wall = next;
}
