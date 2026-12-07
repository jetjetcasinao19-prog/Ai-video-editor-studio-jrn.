// 2.5D STICKMAN CARTOON — big-headed 2D stickmen acting in cel-shaded 3D sets.
// Trigger: "edit this in 2.5D stickman cartoon" (any spacing / capitals).
//
// It runs on the OTTOMAN VOX CINEMA engine (the 2.5D world, the acting rig, the camera
// director, B-roll, sound design) re-dressed by a skin:
//   - the cast: styles/toon/character.mjs (round white heads, deadpan half-lids, heavy brows,
//     stick limbs, round white hands, 36 hats, 13 hair styles, 13 outfits; the HOST from the logo)
//   - the world in the toon render: flat cel-banded light, saturated colour, thick ink edges,
//     painted cartoon skies with puffy outlined clouds (world3d → o.toon)
//   - the overlays: one or two big outlined words a beat, yellow punch words, a round logo
//     badge, a progress bar with a running stickman (styles/toon/overlays.mjs)
//   - the camera rhythm of Rick's Clips (measured, content/research/ricks-clips-style-spec.md):
//     a fast move about every 2 s, a slow drift between, a rolling horizon (styles/toon/zoom.mjs;
//     meta.zoomBeat = 'beat' brings back the snap-on-every-beat zoom, false turns it off)
//   - scene changes as camera moves: moving dissolves (glide) and speed whips (whipblur); the
//     cartoon transitions (boom, circle, smack, spin, scribble) stay for a punchline or two
//   - his sound balance: fewer whooshes, ~8 hits per 10 s, the score ~19 dB under the voice
//     (lib/audio.py → music.kit = 'toon', music.under)
//   meta.rick = false turns the Rick's Clips pacing off and keeps every story's own transitions.
// Stories use exactly the CINEMA 2 storyboard API: meta.layout = 'cinema' is implied.
// Read styles/toon/STYLE.md first.
import * as OV from '../ottomanvox/index.mjs';
import * as kit from '../ottoman/kit.mjs';
import { toon, HOST, WARDROBE, fromOttoman } from './character.mjs';
import { makeLayout, beatLines, nameCard, HOOK_THEME, registerFonts as toonFonts } from './overlays.mjs';
import { TOON_TRANSITIONS, TOON_TRANS_SFX } from './transitions.mjs';
import { zoomPlan, applyZoom, ZOOM_DEFAULTS } from './zoom.mjs';

export { toon, HOST, WARDROBE, fromOttoman, HOOK_THEME, TOON_TRANSITIONS, zoomPlan, ZOOM_DEFAULTS };
export const DEFAULT_TRANS = 'glide';
export const TRANS_SFX = { ...OV.TRANS_SFX, ...TOON_TRANS_SFX };

// the cut-on-the-word energy of the OTTOMAN VOX engine stays; the meta defaults change
const withDefaults = meta => {
  if (meta.layout == null) meta.layout = 'cinema';
  if (meta.punchAmt == null) meta.punchAmt = 0.09;
  if (meta.hookFx == null) meta.hookFx = { punch: 0.045, split: 8, leak: 0.25 };
  if (meta.hookMontage == null) meta.hookMontage = false; // toon stories cut their own hook (no archive-film B-roll)
  if (meta.hook && meta.hook.text && !meta.hook._toon) meta.hook = { ...meta.hook, text: meta.hook.text.toUpperCase(), label: meta.hook.label && meta.hook.label.toUpperCase(), _toon: true }; // the cartoon font is all capitals
  // Rick's Clips: the video stops ~0.3 s after the last word (his median 0.27 s), no hold
  if (meta.rick !== false && !meta._tail && meta._lastWord != null && meta.duration > meta._lastWord + 0.5) meta.duration = +(meta._lastWord + 0.3).toFixed(2);
  meta._tail = true;
  return meta;
};

// Rick's Clips scene changes: he almost never hard-cuts and his most common change is a short
// moving dissolve. The stories were written with pop / smack / circle on most cuts; in Rick
// mode those become glides, every third smack a speed whip, and only the first two booms
// (the punchlines) stay. meta.rick = false keeps the story's own transitions.
const KEEP_BOOMS = 2;
export function rickTransitions(scenes, meta) {
  if (meta.rick === false) return scenes;
  let smacks = 0, booms = 0;
  return scenes.map((s, i) => {
    if (!i) return s;
    const t = s.trans || DEFAULT_TRANS;
    let to = t;
    if (t === 'pop' || t === 'circle' || t === 'spin' || t === 'scribble' || t === 'dissolve') to = 'glide';
    else if (t === 'smack') to = (smacks++ % 3 === 2) ? 'whipblur' : 'glide';
    else if (t === 'boom') to = booms++ < KEEP_BOOMS ? 'boom' : 'glide';
    return to === t ? s : { ...s, trans: to, _was: t };
  });
}
export function prepare(scenes, words, meta) {
  if (words && words.length) meta._lastWord = words[words.length - 1].end;
  return rickTransitions(OV.prepare(scenes, words, withDefaults(meta)), meta);
}

export { thinSfx } from '../../lib/rick.mjs'; // Rick's Clips sound density
export function autoSfx(project, own) { withDefaults(project.meta); return OV.autoSfx(project, own); }
export function ambience(project) { withDefaults(project.meta); return OV.ambience(project); }
export const punchTimes = OV.punchTimes;

// a clean, bright finish: no paper, no line boil, very light grain
const TOON_FINISH = { boil: 0, twos: false, bleed: 0, gold: 0, grain: 0.025, flicker: 0, breathe: 0, light: 0.03, paper: { tone: [255, 255, 255], fibres: 0, clouds: 0, grit: 0, foxing: 0 } };

export function skinFor(project) {
  const { meta, words } = project;
  const toonKit = { ...kit, figure: toon };
  const cuts = ((project.story && project.story.scenes) || []).map(sc => sc.start).filter(x => x > 0);
  const zoomAt = zoomPlan(meta, words, cuts, meta.width || 1080, meta.height || 1920);
  return {
    figure: toon, kit: toonKit, fonts: toonFonts,
    render: { toon: meta.toon ?? true },
    // set defaults for every S.d3.shot: a small-town horizon and steamships instead of domes and galleys
    // (a story about Rome or the Ottomans passes skyline: 'ottoman' / ships: 'galley' itself)
    shot: { skyline: meta.skyline ?? 'town', ships: meta.ships ?? 'steamer', grass: [[118, 196, 82], [138, 206, 92], [104, 168, 86]], peaks: ['#4f7fc0', '#5f8fd0'] },
    layout: makeLayout(meta, words),
    lines: (w, m) => beatLines(w, m),
    hookTheme: HOOK_THEME, hookBox: { x: 40, y: 180, w: 1000, h: 1180 },
    camFx: zoomAt ? (ctx, t) => applyZoom(ctx, zoomAt, t) : null, // the camera rhythm (styles/toon/zoom.mjs): Rick's flight by default
    finish: TOON_FINISH, trans: DEFAULT_TRANS, transitions: TOON_TRANSITIONS, nameCard,
    // S.v.headline in the cartoon look: capitals, white with a thick ink outline, the *accent* word yellow
    headline: { font: s => `${Math.round(s * 1.05)}px Luckiest`, upper: true, color: '#ffffff', accentColor: '#ffd43b', stroke: '#1b1612', strokeW: 0.2, hi: 'rgba(0,0,0,0)' },
  };
}

export async function createRenderer(project) {
  withDefaults(project.meta);
  return OV.createRenderer(project, skinFor(project));
}
