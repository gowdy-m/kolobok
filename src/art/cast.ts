/** How each sprite moves and what it says. Poses are in paper pixels / radians, about the sprite's pivot (its feet). */
export interface Pose { dx: number; dy: number; rot: number; sx: number; sy: number; a: number }
export type PosePart = Partial<Pose>;

export const REST: Pose = { dx: 0, dy: 0, rot: 0, sx: 1, sy: 1, a: 1 };

const TAU = Math.PI * 2;
const sin = Math.sin;
const breathe = (t: number, ph: number, amp: number, speed: number): PosePart => {
  const b = sin(t * speed + ph);
  return { sy: 1 + amp * b, sx: 1 - amp * 0.7 * b };
};

/** One hop, c in 0..1: crouch, leap, land with a squash. h is the height in paper px. */
export function hopAt(c: number, h: number): PosePart {
  if (c < 0.18) { const k = sin((c / 0.18) * Math.PI / 2); return { sy: 1 - 0.16 * k, sx: 1 + 0.1 * k }; }
  if (c < 0.82) { const k = (c - 0.18) / 0.64, s = sin(k * Math.PI); return { dy: -h * 4 * k * (1 - k), sy: 1 + 0.1 * s, sx: 1 - 0.06 * s }; }
  const k = (c - 0.82) / 0.18, s = sin(k * Math.PI);
  return { sy: 1 - 0.16 * s, sx: 1 + 0.1 * s };
}
const merge = (...p: PosePart[]): PosePart => {
  const o: Pose = { ...REST };
  for (const q of p) { o.dx += q.dx ?? 0; o.dy += q.dy ?? 0; o.rot += q.rot ?? 0; o.sx *= q.sx ?? 1; o.sy *= q.sy ?? 1; o.a *= q.a ?? 1; }
  return o;
};
const cyc = (t: number, period: number, ph: number) => (((t + ph * period) % period) + period) % period;

type Idle = (t: number, ph: number) => PosePart;

const idles: Record<string, Idle> = {
  /** Kolobok: always a little bit rocking, a hop every few seconds. */
  kolobok: (t, ph) => {
    const c = cyc(t, 6.4, ph), hop = c < 0.95 ? hopAt(c / 0.95, 44) : {};
    return merge(breathe(t, ph * 6, 0.018, 2.4), { rot: 0.045 * sin(t * 1.5 + ph * 6), dx: 5 * sin(t * 0.9 + ph) }, hop);
  },
  /** Hare: twitchy, two quick hops in a row. */
  hare: (t, ph) => {
    const c = cyc(t, 5.2, ph);
    const hop = c < 0.6 ? hopAt(c / 0.6, 30) : c < 1.2 ? hopAt((c - 0.6) / 0.6, 30) : {};
    return merge(breathe(t, ph * 6, 0.022, 4.2), { rot: 0.02 * sin(t * 2.1 + ph) }, hop);
  },
  wolf: (t, ph) => merge(breathe(t, ph * 6, 0.014, 1.7), { rot: 0.018 * sin(t * 0.8 + ph * 6), dx: 7 * sin(t * 0.6 + ph) }),
  bear: (t, ph) => merge(breathe(t, ph * 6, 0.024, 1.3), { rot: 0.014 * sin(t * 0.7 + ph * 6) }),
  fox: (t, ph) => merge(breathe(t, ph * 6, 0.013, 1.9), { rot: 0.024 * sin(t * 1.1 + ph * 6), dy: -3 * (0.5 + 0.5 * sin(t * 1.9)) }),

  sun: (t) => ({ rot: t * 0.18, sx: 1 + 0.035 * sin(t * 1.8), sy: 1 + 0.035 * sin(t * 1.8) }),
  cloud: (t, ph) => ({ dx: 24 * sin(t * 0.33 + ph * 6), dy: 4 * sin(t * 0.7 + ph * 3) }),
  bee: (t, ph) => ({ dx: 46 * sin(t * 1.9 + ph * 6) + 14 * sin(t * 4.1), dy: 30 * sin(t * 2.7 + ph * 9), rot: 0.35 * Math.cos(t * 1.9 + ph * 6) }),
  heart: (t, ph) => { const c = cyc(t * 0.3, 1, ph); return { dy: -110 * c, dx: 14 * sin(c * TAU * 2), a: sin(c * Math.PI), sx: 0.85 + 0.3 * sin(c * Math.PI), sy: 0.85 + 0.3 * sin(c * Math.PI) }; },
  steam: (t, ph) => { const c = cyc(t * 0.35, 1, ph); return { dy: -38 * c, dx: 6 * sin(c * TAU * 2), a: 0.9 * sin(c * Math.PI), sx: 1 + 0.2 * c }; },
  note: (t, ph) => ({ dy: -8 * sin(t * 2.6 + ph * 6), rot: 0.2 * sin(t * 2 + ph * 6) }),
  flower: (t, ph) => ({ rot: 0.075 * sin(t * 1.3 + ph * 6) }),
  lolly: (t, ph) => ({ rot: 0.045 * sin(t * 1.1 + ph * 6) }),
  daisy: (t, ph) => ({ rot: 0.25 * sin(t * 0.9 + ph * 6), sx: 1 + 0.04 * sin(t * 2 + ph), sy: 1 + 0.04 * sin(t * 2 + ph) }),
  still: () => ({}),
};

/** One-shot reactions. fn gets progress 0..1. */
export const reactions: Record<string, { dur: number; fn: (k: number) => PosePart }> = {
  hop: { dur: 0.75, fn: (k) => hopAt(k, 64) },
  bighop: { dur: 0.95, fn: (k) => hopAt(k, 110) },
  wiggle: { dur: 0.85, fn: (k) => ({ rot: 0.24 * sin(k * Math.PI * 6) * (1 - k) }) },
  spin: { dur: 0.9, fn: (k) => { const e = k * k * (3 - 2 * k); return { rot: e * TAU, dy: -80 * 4 * k * (1 - k) }; } },
  boing: { dur: 0.6, fn: (k) => ({ sx: 1 + 0.2 * sin(k * Math.PI * 3) * (1 - k), sy: 1 - 0.2 * sin(k * Math.PI * 3) * (1 - k) }) },
  shiver: { dur: 0.6, fn: (k) => ({ dx: 8 * sin(k * 70) * (1 - k) }) },
  bow: { dur: 0.9, fn: (k) => ({ rot: 0.28 * sin(k * Math.PI), dy: 6 * sin(k * Math.PI) }) },
  // reveal flourishes
  sunspin: { dur: 3, fn: (k) => ({ rot: TAU * 3 * (k < 0.5 ? 2 * k * k : 1 - 2 * (1 - k) * (1 - k)) }) },
  puff: { dur: 1.8, fn: (k) => ({ sx: 1 + 1.4 * sin(k * Math.PI), sy: 1 + 1.4 * sin(k * Math.PI), dy: -70 * k, a: 1 - k * k * k }) },
  slide: { dur: 2.2, fn: (k) => ({ dx: 170 * sin(k * Math.PI) }) },
  floatup: { dur: 2.4, fn: (k) => ({ dy: -300 * k, dx: 30 * sin(k * TAU * 1.5), rot: 0.3 * sin(k * TAU * 2), a: 1 - k * k * k, sx: 1 + 0.5 * sin(k * Math.PI), sy: 1 + 0.5 * sin(k * Math.PI) }) },
  lap: { dur: 2, fn: (k) => ({ dx: 160 * sin(k * TAU), dy: -60 * (1 - Math.cos(k * TAU)), rot: 0.4 * sin(k * TAU) }) },
  burstout: { dur: 1.8, fn: (k) => ({ dy: -240 * k, dx: 40 * sin(k * TAU), a: 1 - k * k, sx: 1 + 0.6 * k, sy: 1 + 0.6 * k }) },
  dash: { dur: 0.7, fn: (k) => ({ dx: 70 * sin(k * Math.PI), rot: 0.5 * sin(k * Math.PI), sx: 1 + 0.1 * sin(k * Math.PI) }) },
};

export interface Cast {
  /** actors react and talk; props just react. */
  actor: boolean;
  /** How far this layer slides with the finger (parallax). Negative = far away, positive = near. */
  depth: number;
  idle: Idle;
  taps: string[];
  /** Pitch of the little voice. */
  pitch: number;
  lines: string[];
  /** Said right after you colour it in. */
  thanks: string[];
}

const C = (c: Partial<Cast> & { idle: Idle }): Cast => ({ actor: false, depth: 0.5, taps: ['boing'], pitch: 440, lines: [], thanks: [], ...c });

const table: Record<string, Cast> = {
  kolobok: C({ actor: true, depth: 1, idle: idles.kolobok, taps: ['hop', 'spin', 'wiggle', 'bighop'], pitch: 620,
    lines: ['Hee hee!', 'Catch me if you can!', 'I am a bread, not a snack!', 'Ooh, that tickles!', 'Rolling, rolling, rolling!', 'I left Grandma. I left Grandpa.', 'Look how round I am!'],
    thanks: ['Ooh, so shiny!', 'Do I look tasty? Do not answer.', 'Golden! Very fancy.', 'I love it!'] }),
  hare: C({ actor: true, depth: 1.1, idle: idles.hare, taps: ['hop', 'shiver', 'bighop'], pitch: 760,
    lines: ['I am going to eat you!', 'Hmm. You are quite round.', 'Wait, come back!', 'My ears are very good, you know.', 'I am not hungry. Okay, a little.'],
    thanks: ['Fancy fur!', 'Is that for me?'] }),
  wolf: C({ actor: true, depth: 1, idle: idles.wolf, taps: ['shiver', 'wiggle', 'bow'], pitch: 210,
    lines: ['Grrr. I mean, hello.', 'Is that a song?', 'Sing it again?', 'I am very fierce. Mostly.', 'Where did he go?'],
    thanks: ['Grrr-eat colour!', 'Hmph. I like it.'] }),
  bear: C({ actor: true, depth: 0.9, idle: idles.bear, taps: ['boing', 'wiggle', 'bow'], pitch: 150,
    lines: ['HONEY? Honey. Honey!', 'Ow! Bees!', 'I am very big and very hungry.', 'Five more minutes, then lunch.', 'Do you have any honey?'],
    thanks: ['Mmm, honey colour.', 'Roar of approval!'] }),
  fox: C({ actor: true, depth: 1, idle: idles.fox, taps: ['bow', 'wiggle', 'hop'], pitch: 540,
    lines: ['Care for some tea, darling?', 'Come a little closer, I cannot hear.', 'Foxik says I must be nice.', 'What a charming little bun.', 'Two sugars?'],
    thanks: ['Oh, how elegant.', 'Very chic!'] }),

  sun: C({ depth: -0.7, idle: idles.sun, taps: ['boing'], pitch: 880, lines: ['Good morning!'] }),
  cloud: C({ depth: -0.5, idle: idles.cloud, taps: ['boing'], pitch: 700 }),
  bee: C({ depth: 1.4, idle: idles.bee, taps: ['dash'], pitch: 900, lines: ['Bzzz!'] }),
  heart: C({ depth: 1.2, idle: idles.heart, taps: ['boing'], pitch: 780 }),
  steam: C({ depth: 0.4, idle: idles.steam, taps: ['boing'] }),
  note: C({ depth: 1, idle: idles.note, taps: ['bighop'], pitch: 988 }),
  flower: C({ depth: 0.8, idle: idles.flower, taps: ['wiggle'], pitch: 830 }),
  lolly: C({ depth: 0.6, idle: idles.lolly, taps: ['wiggle'], pitch: 740 }),
  daisy: C({ depth: 0.6, idle: idles.daisy, taps: ['spin'], pitch: 800 }),
};

const FALLBACK = C({ idle: idles.still });
/** 'cloud2' and 'bee3' share the 'cloud' and 'bee' cast. */
export function castFor(id: string): Cast { return table[id.replace(/\d+$/, '')] ?? FALLBACK; }
