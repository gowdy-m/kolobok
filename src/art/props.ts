import { SC } from '../config';
import type { Ink } from './kit';

export type Mood = 'happy' | 'smug' | 'oops';

/** Where a Kolobok's eyes are, in paper pixels, so the live eye layer can animate pupils there. */
export interface EyeSpec {
  cx: number; cy: number; rx: number; ry: number;
  bdx: number; bdy: number; pr: number;
  smug: boolean; group: number; ox: number; oy: number;
}

let sink: EyeSpec[] | null = null;
let group = 0;

/** Run a page's draw function and collect every Kolobok's eyes instead of inking the pupils. */
export function collectEyes(draw: () => void): EyeSpec[] {
  const out: EyeSpec[] = []; sink = out; group = 0;
  try { draw(); } finally { sink = null; }
  return out;
}

export function kolobok(g: Ink, x: number, y: number, r: number, mood: Mood): void {
  group++;
  g.S(g.C(x,y,r));
  // crust marks
  g.L(g.P(`M${x-0.42*r} ${y-0.66*r} q ${0.14*r} ${-0.1*r} ${0.28*r} ${-0.02*r}`),4);
  g.L(g.P(`M${x+0.12*r} ${y-0.78*r} q ${0.14*r} ${-0.04*r} ${0.26*r} ${0.06*r}`),4);
  g.L(g.P(`M${x+0.5*r} ${y-0.5*r} q ${0.1*r} ${0.04*r} ${0.16*r} ${0.14*r}`),4);
  const ex = 0.33*r, ey = y - 0.12*r, rx = 0.16*r, ry = 0.2*r;
  for (const s of [-1,1]){
    const cx = x + s*ex;
    g.S(g.E(cx,ey,rx,ry));
    const py = mood === 'smug' ? ey + 0.08*r : ey + 0.03*r;
    const px = cx + (mood === 'oops' ? -0.04*r : 0.03*r);
    if (sink) sink.push({ cx:cx*SC, cy:ey*SC, rx:rx*SC, ry:ry*SC, bdx:(px-cx)*SC, bdy:(py-ey)*SC, pr:0.085*r*SC, smug: mood==='smug', group, ox:0, oy:0 });
    else { g.dot(px,py,0.085*r); g.shine(px-0.03*r,py-0.035*r,0.028*r); }
    if (mood === 'smug'){
      const p = new Path2D(); p.moveTo(cx-rx,ey); p.ellipse(cx,ey,rx,ry,0,Math.PI,Math.PI*2); p.closePath(); g.S(p,5);
    }
    // brows
    if (mood === 'oops') g.L(g.P(`M${cx-0.12*r} ${ey-0.3*r + (s>0?0.04*r:-0.04*r)} l ${0.24*r} ${s>0?-0.08*r:0.08*r}`),5);
    else g.L(g.P(`M${cx-0.11*r} ${ey-0.3*r} q ${0.11*r} ${-0.08*r} ${0.22*r} 0`),5);
    g.L(g.C(x + s*0.58*r, y + 0.2*r, 0.12*r),4);
  }
  if (mood === 'oops'){
    g.S(g.E(x, y+0.38*r, 0.1*r, 0.13*r),5);
    g.S(g.P(`M${x+0.78*r} ${y-0.5*r} q ${0.1*r} ${0.16*r} 0 ${0.24*r} q ${-0.1*r} ${-0.08*r} 0 ${-0.24*r} Z`),4);
  } else {
    const w = mood === 'smug' ? 0.24 : 0.3;
    g.S(g.P(`M${x-w*r} ${y+0.26*r} Q ${x} ${y+(mood==='smug'?0.46:0.62)*r} ${x+w*r} ${y+0.26*r} Z`),5);
  }
}

/* ---------- scenery & friends ---------- */
export function heart(g: Ink, x: number, y: number, s: number): void {
  g.S(g.P(`M${x} ${y+12*s} C ${x-30*s} ${y-10*s} ${x-16*s} ${y-32*s} ${x} ${y-16*s} C ${x+16*s} ${y-32*s} ${x+30*s} ${y-10*s} ${x} ${y+12*s} Z`),5);
}
export function daisy(g: Ink, x: number, y: number, r: number): void {
  for (let i=0;i<7;i++){ const a = i/7*Math.PI*2; g.S(g.E(x+Math.cos(a)*r*0.62, y+Math.sin(a)*r*0.62, r*0.42, r*0.2, a),4); }
  g.S(g.C(x,y,r*0.3),4);
}
export function cloud(g: Ink, x: number, y: number, s: number): void {
  g.S(g.P(`M${x} ${y} a ${28*s} ${28*s} 0 0 1 ${40*s} ${-30*s} a ${38*s} ${38*s} 0 0 1 ${70*s} ${-4*s} a ${28*s} ${28*s} 0 0 1 ${36*s} ${34*s} Z`),5);
}
export function sun(g: Ink, x: number, y: number, r: number): void {
  for (let i=0;i<12;i++){ const a = i/12*Math.PI*2; g.L(g.P(`M${x+Math.cos(a)*(r+12)} ${y+Math.sin(a)*(r+12)} L ${x+Math.cos(a)*(r+36)} ${y+Math.sin(a)*(r+36)}`),5); }
  g.S(g.C(x,y,r));
}
export function tuft(g: Ink, x: number, y: number): void { g.L(g.P(`M${x} ${y} l 7 -22 l 6 22 l 7 -30 l 6 30 l 7 -20 l 5 20`),4); }
export function pine(g: Ink, x: number, base: number, s: number): void {
  g.S(g.R(x-10*s,base-34*s,20*s,34*s,3));
  for (let i=0;i<3;i++){ const b = base-34*s - i*46*s, w = (70-i*14)*s; g.S(g.P(`M${x-w} ${b} L ${x} ${b-90*s} L ${x+w} ${b} Z`),5); }
}
export function lolly(g: Ink, x: number, base: number, h: number, r: number): void { g.S(g.R(x-12,base-h,24,h,4)); g.S(g.C(x,base-h-r+18,r)); g.L(g.P(`M${x-r*0.4} ${base-h-r*0.9} q ${r*0.3} ${-r*0.2} ${r*0.6} 0`),4); }
export function bee(g: Ink, x: number, y: number): void {
  g.S(g.E(x-6,y-16,12,16,-0.4),4); g.S(g.E(x+10,y-16,12,16,0.4),4);
  g.S(g.E(x,y,22,15),5); g.L(g.P(`M${x-6} ${y-14} v 28 M${x+6} ${y-14} v 28`),4); g.dot(x+15,y-3,3);
}
export function mushroom(g: Ink, x: number, y: number, s: number): void {
  g.S(g.R(x-12*s,y-4*s,24*s,40*s,8*s));
  g.S(g.P(`M${x-44*s} ${y} Q ${x} ${y-80*s} ${x+44*s} ${y} Z`));
  g.L(g.C(x-16*s,y-22*s,7*s),4); g.L(g.C(x+14*s,y-30*s,6*s),4); g.L(g.C(x+22*s,y-10*s,5*s),4);
}
