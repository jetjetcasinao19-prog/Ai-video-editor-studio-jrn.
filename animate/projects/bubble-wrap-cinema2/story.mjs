// "How Bubble Wrap Started" — CINEMA 2 remake (2D + 3D). Same voice, words, facts,
// chapters, sounds and score as ../bubble-wrap-vox (itself rebuilt from the 2D OTTOMAN
// short ../bubble-wrap). The two engineers now act in lit 3D sets — a workshop, a
// 1950s parlour, a rainy street, IBM's lab, a harbour — and the old short's Vox
// pictures come back as 2D B-roll inside them (on the desk, on an easel, framed).
// u = seconds since the shot started; S.at('word') = when that word is said.
//
// Facts used on screen (checked, as in bubble-wrap-vox): Alfred Fielding and Marc
// Chavannes sealed two shower curtains together in 1957 in Hawthorne, New Jersey,
// and tried to sell it as textured wallpaper, then as greenhouse insulation; they
// founded Sealed Air in 1960; IBM announced the 1401 in 1959 and became their
// first big customer (Sealed Air company history; Smithsonian Magazine).
import { clamp, lerp, ease, tween, TAU } from '../../lib/core.mjs';
import { ENG } from '../../styles/ottoman/scenes.mjs';
import * as R from '../../styles/ottomanvox/remake.mjs';
import * as OLD from '../bubble-wrap-vox/story.mjs';

export const meta = {
  title: 'How Bubble Wrap Started',
  slug: 'bubble-wrap-cinema2-ottomanvox',
  style: 'ottomanvox',
  layout: 'cinema',
  width: 1080, height: 1920, fps: 30,
  duration: 59.0,
  voice: '../bubble-wrap-vox/voice.mp3',
  seed: 23,
  captionChars: 18,
  hook: { text: 'This was meant for your *WALLS*', label: 'BUBBLE WRAP' },
  brandKit: '',
  outro: { at: 56.75 },
  punch: ['walls.', 'Nobody', 'flopped', { word: 'didn', after: 26 }, 'Sealed', 'fragile.', 'perfect.', 'world.'],
};

const OS = OLD.scenes, FIELD = ENG.fielding, CHAV = ENG.chavannes;
const MARKETER = { robe: '#3d6b4f', robeP: 'dots', robePc: '#b9c98a', inner: '#f7eed6', sash: '#26221e', hat: 'turban', hatColor: '#f7eed6', beard: 'short' };
const IBMMAN = i => ({ robe: ['#26221e', '#3a3a44'][i % 2], robeP: 'stripes', robePc: '#5a5a66', inner: '#f7eed6', sash: '#20408f', hat: 'fedora', hatColor: '#3a3430', beard: i ? 'none' : 'short' });
const BUYER = i => ({ robe: ['#8a5a9a', '#b8644a', '#2f5f8a'][i % 3], robeP: 'flowers', robePc: '#f7eed6', inner: '#ecd57a', sash: '#2a1c12', hat: ['fez', 'bowler', 'cap'][i % 3], beard: i % 2 ? 'short' : 'none' });
const HAWTHORNE = [-74.15, 40.95];
const NJ = { center: [-74.3, 40.5], span: 3.2 };
const WORLD = { center: [0, 25], span: 330 };

// props, painted once with the kit
const sheetTex = S => R.tex(S, 'bubble-sheet', 900, 600, (c, w, h, S) => { c.fillStyle = '#cfe0e6'; c.fillRect(0, 0, w, h); S.k.bubbleSheet(c, 10, 10, w - 20, h - 20, 34, { tint: 'rgba(205,232,242,0.75)' }); });
const wallTex = (S, frame = true) => R.live(S, 'bubble-wall' + frame, 900, 640, (c, w, h, S) => OLD.bubbleWall(c, S.k, w, h, S.t, { frame, sofa: false }));
const curtainTex = (S, key, glass, edge) => R.live(S, 'curtain-' + key, 320, 620, (c, w, h, S) => { c.clearRect(0, 0, w, h); S.k.curtain(c, 10, 10, w - 20, h - 20, S.t, glass, edge); });
const ibmTex = S => R.live(S, 'ibm-1401', 760, 560, (c, w, h, S) => { c.fillStyle = '#e8e1cc'; c.fillRect(0, 0, w, h); S.k.ibm1401(c, w / 2 + 20, h - 30, 0.9, S.t, 0); });
const boxTex = (S, k) => R.live(S, 'packed-box', 620, 560, (c, w, h, S) => { c.fillStyle = '#d9c9a6'; c.fillRect(0, 0, w, h); c.translate(w / 2, h * 0.62); OLD.packedBox(c, S.k, k, S.t); });
const greenTex = (S, wrap, slide = 0) => R.live(S, 'greenhouse', 620, 560, (c, w, h, S) => { c.fillStyle = '#bfe3ea'; c.fillRect(0, 0, w, h); c.translate(w / 2, h - 40); OLD.greenhouse(c, S.k, wrap, slide); });
const ledger = S => R.paper(S, 'ledger', 'SALES 1957–59', ['wallpaper ...... 0', 'greenhouses .... 0', 'new idea? ......'], { stamp: 'ZERO' });

export const scenes = [
  { // 0.00 "This was supposed to go on your walls." — the hook: five fast shots, five moves
    start: 0, title: 'Bubble Wrap',
    shots: [
      { draw(ctx, u, S) { // a sheet of bubble wrap slaps onto the workbench, snap-zoomed
        S.d3.shot(ctx, { set: 'workshop', papers: [], move: 'snap', cam: { target: [0, 1.0, -1.5], dist: 2.4, height: 1.2, snapAt: 0.05, amount: 0.7 }, dof: 0.6, hits: [0.03],
          build: w => w.card([0, 0.97 + 0.4 * (1 - ease.outCubic(clamp(u / 0.18))), -1.55], [1.5, 1.0], sheetTex(S), { pitch: Math.PI / 2, yaw: -0.08 }) });
      } },
      { at: 'supposed', trans: 'whippan', draw(ctx, u, S) { // a 1950s parlour, papered with bubbles — the camera flies in
        S.d3.shot(ctx, { set: 'room', table: false, move: 'fly', cam: { target: [0, 1.6, -3.0], dist: 3.6, height: 0.1, span: 2.5, lift: 0.5 }, dof: 0.5, look: 'sepia',
          build: w => w.card([0, 2.0, -3.42], [5.6, 4.0], wallTex(S), {}) });
      } },
      { at: 'go', trans: 'zoomthrough', draw(ctx, u, S) { // the magnifier on the bubbles (the old picture, on the desk)
        R.desk(ctx, S, OS, { move: { kind: 'push', dutch: -0.05 }, cam: { dist: 1.5, amount: 0.6 } });
      } },
      { at: 'walls', trans: 'flare', draw(ctx, u, S) { // the payoff: an engineer presents his wall
        S.d3.shot(ctx, { set: 'room', table: false, move: 'arc', cam: { target: [0.2, 1.5, -2.2], dist: 4.4, height: 0.2, arc: 0.7 }, dof: 0.55, hits: [0.05],
          build: w => w.card([0, 2.0, -3.42], [5.6, 4.0], wallTex(S), {}),
          actors: [{ at: [0.9, 0, -1.6], who: { ...FIELD, face: -1 }, h: 1.8, perf: { pose: 'present', mood: 'happy' } }] });
        S.k.stamp(ctx, 'WALLPAPER?', S.W / 2, 420, 110, tween(u, 0.1, 0.35), -0.08, S.VP.red);
      } },
    ],
  },
  { // 2.64 "Hawthorne, New Jersey."
    start: 2.45, title: 'Hawthorne, N.J.', trans: 'cloudwipe', source: 'Natural Earth',
    shots: [
      { draw(ctx, u, S) { // the map table: a pin drops on Hawthorne
        const hw = S.at('Hawthorne'), [hx, hz] = S.d3.mapXZ(HAWTHORNE, NJ);
        S.d3.shot(ctx, { set: 'maproom', mapTex: R.mapTex(S, 'nj', { ...NJ, highlight: { 'United States of America': S.VP.hi }, cities: [{ at: [-74.0, 40.71], name: 'New York', k: 1, dy: 54 }] }),
          move: 'crane', cam: { target: [hx, 1.0, hz], dist: 2.6, height: 2.0, yaw: 0.25 }, dof: 0.5,
          build: w => w.title3d('1957', [hx + 0.55, 0.97, hz - 0.5], { size: 0.22 * ease.outBack(clamp((u - 0.4) / 0.4)) + 0.001, font: '900 150px Franklin' }),
          tokens: [{ at: [0.5 + hx / 4, 0.5 + hz / 2.8], color: '#c4371f', flag: true }],
          labels: [{ at: [hx, 1.05, hz], text: 'HAWTHORNE, N.J.', dy: -280, dx: -40, k: tween(u, hw - 0.1, hw + 0.3), color: S.VP.red }] });
      } },
    ],
  },
  { // 4.66 "Two engineers, Alfred Fielding and Marc Chavannes,"
    start: 4.55, title: 'Two Engineers', trans: 'whippan',
    shots: [
      { draw(ctx, u, S) { // the workshop: two engineers, named as they're said
        S.d3.shot(ctx, { set: 'workshop', move: 'push', cam: { target: [0, 1.45, -0.2], dist: 4.6, height: 0.2, yaw: -0.08 }, dof: 0.5,
          actors: [
            { at: 'left', who: FIELD, h: 1.8, talk: true, perf: { mood: 'happy', enter: 'pop', enterAt: 'Alfred', gestures: [{ at: 'Alfred', pose: 'wave', hold: 0.7 }] } },
            { at: 'right', who: { ...CHAV, face: -1 }, h: 1.85, perf: { mood: 'smug', enter: 'pop', enterAt: 'Marc', gestures: [{ at: 'Marc', pose: 'raise', hold: 0.7 }] } },
          ],
          cards: [{ at: 'left', name: 'Alfred Fielding', sub: 'engineer', from: 'Alfred', dur: 1.0, y: 1.95 }, { at: 'right', name: 'Marc Chavannes', sub: 'engineer', from: 'Marc', dur: 1.0, y: 2.0 }] });
        S.v.headline(ctx, '*2* engineers', S.W / 2, 330, 90, R.cream(S, { at: S.at('Two') }));
      } },
    ],
  },
  { // 7.92 "heat-sealed two plastic shower curtains together."
    start: 7.8, title: 'Two Curtains', trans: 'inkwash', source: 'Sealed Air company history',
    shots: [
      { draw(ctx, u, S) { // two shower curtains hang over the bench and swing together — heat, a flash, smoke
        const tg = S.at('together'), j = ease.outBack(tween(u, tg - 0.35, tg + 0.1)), hot = S.at('heat');
        S.d3.shot(ctx, { set: 'workshop', move: 'orbit', cam: { target: [0, 1.6, -1.2], dist: 3.6, height: 0.2, arc: 0.5 }, dof: 0.55, hits: [tg + 0.05], flash: [{ at: tg + 0.05, amt: 0.6, color: '255,190,120' }],
          build: w => {
            w.card([lerp(-0.9, -0.33, j), 1.85, -1.2], [0.62, 1.2], curtainTex(S, 'a', 'rgba(120,190,200,0.8)', S.P.verm), { ink: 0.1 });
            w.card([lerp(0.9, 0.33, j), 1.85, -1.18], [0.62, 1.2], curtainTex(S, 'b', 'rgba(230,180,190,0.8)', S.P.lapis), { ink: 0.1 });
            if (u > tg) w.smoke([0, 1.2, -1.1], { size: 0.4, n: 7, rate: 0.5, alpha: 0.35 });
            w.lamp([0, 1.3, -1.0], '#ff8a3a', { i: tween(u, hot, hot + 0.3) * 1.4, r: 2.2, size: 0.5, body: false, flick: 1 });
          },
          actors: [{ at: [-1.4, 0, -0.7], who: FIELD, h: 1.8, perf: { pose: { armF: [1.2, 0.5] }, mood: 'determined' } }, { at: [1.4, 0, -0.7], who: { ...CHAV, face: -1 }, h: 1.85, perf: { pose: { armF: [1.2, 0.5] }, mood: 'determined' } }] });
        S.v.headline(ctx, '*heat* + 2 curtains', S.W / 2, 330, 80, R.cream(S, { at: hot }));
      } },
    ],
  },
  { // 11.12 "Air gets trapped inside. Tiny bubbles."
    start: 11.0, title: 'Air, Trapped', trans: 'zoomthrough',
    shots: [
      { draw(ctx, u, S) { // the old close-up of the bubbles, on the desk — the camera creeps in (dolly zoom)
        R.desk(ctx, S, OS, { move: 'dollyzoom', cam: { dist: 1.6, fov: 38, amount: 0.5 }, light: 'candle', dof: 0.6 });
      } },
      { at: 'Tiny', trans: 'whippan', draw(ctx, u, S) { // Chavannes squints at one bubble through a lens
        S.d3.shot(ctx, { set: 'workshop', move: 'snap', cam: { target: [0.5, 1.75, -0.6], dist: 2.0, height: 0.0, snapAt: 0.1, amount: 0.6 }, dof: 0.7,
          build: w => w.card([0, 0.97, -1.55], [1.5, 1.0], sheetTex(S), { pitch: Math.PI / 2, yaw: -0.08 }),
          actors: [{ at: [0.5, 0, -0.7], who: { ...CHAV, face: -1 }, h: 1.85, perf: { pose: 'think', mood: 'surprised', react: [{ at: 0.2, kind: 'jump', amt: 0.3 }] } }] });
        S.v.headline(ctx, 'Tiny *bubbles*', S.W / 2, 330, 90, R.cream(S, { at: 0 }));
      } },
    ],
  },
  { // 14.78 "Their big idea? Textured wallpaper."
    start: 14.6, title: 'Idea 1: Wallpaper', trans: 'curtain', source: 'Smithsonian Magazine',
    shots: [
      { draw(ctx, u, S) { // the parlour, papered in bubbles: Fielding presents, proud
        S.d3.shot(ctx, { set: 'room', table: false, move: 'push', cam: { target: [0, 1.6, -2.0], dist: 5.2, height: 0.2, yaw: 0.1 }, dof: 0.45,
          build: w => w.card([0, 2.0, -3.42], [5.6, 4.0], wallTex(S), {}),
          actors: [{ at: [-0.8, 0, -1.4], who: FIELD, h: 1.8, talk: true, perf: { pose: 'present', mood: 'happy', gestures: [{ at: 'Textured', pose: 'raise', hold: 0.9 }] } }] });
        S.v.headline(ctx, 'Idea #1: *wallpaper*', S.W / 2, 330, 80, R.cream(S, { at: S.at('Textured') - 0.2 }));
      } },
    ],
  },
  { // 17.92 "Nobody bought it."
    start: 17.8, title: 'Nobody Bought It', trans: 'whippan',
    shots: [
      { draw(ctx, u, S) { // the street: buyers look, shrug and walk off
        const nb = S.at('bought');
        S.d3.shot(ctx, { set: 'street', move: 'handheld', cam: { target: [0, 1.4, -1.2], dist: 5.6, height: 0.3, shake: 1.0 }, dof: 0.5, look: 'teal',
          build: w => w.card([0, 1.4, -1.6], [1.6, 1.15], wallTex(S, false), {}),
          actors: [
            { at: [-1.2, 0, -0.6], who: BUYER(0), h: 1.75, perf: { pose: 'shrug', mood: 'worried', walk: { to: [-3.4, 0, 0.2], at: nb, dur: 1.2 } } },
            { at: [1.3, 0, -0.5], who: { ...BUYER(1), face: -1 }, h: 1.75, perf: { pose: 'fold', mood: 'angry', react: [{ at: 'Nobody', kind: 'shake' }] } },
            { at: [0.1, 0, 0.2], who: BUYER(2), h: 1.7, perf: { pose: 'facepalm', walk: { to: [2.8, 0, 0.6], at: nb + 0.1, dur: 1.0 } } },
          ] });
        S.v.counter(ctx, S.W / 2, 420, 3, 0, tween(u, 0.1, 0.6), { size: 120, label: 'buyers', hi: S.VP.red, color: S.VP.cream });
      } },
    ],
  },
  { // 19.24 "So they tried again. Greenhouse insulation."
    start: 19.1, title: 'Idea 2: Greenhouses', trans: 'cloudwipe',
    shots: [
      { draw(ctx, u, S) { // out in the fields: a greenhouse on an easel gets its bubble coat
        const gh = S.at('Greenhouse');
        S.d3.shot(ctx, { set: 'landscape', hills: 0.6, trees: 5, move: 'rise', cam: { target: [0, 1.3, -1], dist: 5.2, height: 0.2, amount: 0.5 }, dof: 0.45, weather: { kind: 'petals', amount: 0.3, wind: 0.5 },
          build: w => w.card([0, 1.25, -1.3], [1.7, 1.55], greenTex(S, tween(u, gh - 0.2, gh + 0.5, ease.outBounce)), { ink: 0.2 }),
          actors: [{ at: [-1.4, 0, -0.6], who: FIELD, h: 1.8, perf: { pose: 'present', mood: 'determined', gestures: [{ at: 'again', pose: 'pointUp', hold: 0.6 }] } }, { at: [1.4, 0, -0.5], who: { ...CHAV, face: -1 }, h: 1.85, perf: { pose: 'hips', mood: 'happy' } }] });
        S.v.headline(ctx, 'Idea #2: *greenhouses*', S.W / 2, 330, 76, R.cream(S, { at: gh - 0.2 }));
      } },
    ],
  },
  { // 22.70 "That flopped too."
    start: 22.55, title: 'It Flopped', trans: 'smoke',
    shots: [
      { draw(ctx, u, S) { // rain on the field; the bubble coat slides off; the engineers slump
        const fl = S.at('flopped');
        S.d3.shot(ctx, { set: 'landscape', light: 'dusk', hills: 0.6, trees: 5, move: 'pull', cam: { target: [0, 1.3, -1], dist: 4.6, height: 0.3, amount: 0.6 }, dof: 0.45, look: 'noir', weather: { kind: 'rain', amount: 0.8, wind: 0.3 }, hits: [fl + 0.1],
          build: w => w.card([0, 1.25, -1.3], [1.7, 1.55], greenTex(S, 1, tween(u, fl, fl + 0.8, ease.inCubic)), { ink: 0.2 }),
          actors: [{ at: [-1.3, 0, -0.5], who: FIELD, h: 1.8, perf: { pose: 'facepalm', mood: 'sad' } }, { at: [1.3, 0, -0.4], who: { ...CHAV, face: -1 }, h: 1.85, perf: { pose: 'shrug', mood: 'sad' } }] });
        S.k.stamp(ctx, 'FLOP', S.W / 2, 420, 150, tween(u, fl + 0.1, fl + 0.35), -0.15, S.VP.red);
      } },
    ],
  },
  { // 24.38 "Most people would quit here. They didn't."
    start: 24.25, title: 'The Crossroads', trans: 'whippan',
    shots: [
      { draw(ctx, u, S) { // the street at dusk: others walk away; the two engineers stay
        S.d3.shot(ctx, { set: 'street', move: 'track', cam: { target: [0, 1.4, -0.8], dist: 5.4, height: 0.2, span: 1.4 }, dof: 0.5,
          actors: [
            { at: [-0.6, 0, -1.6], who: BUYER(0), h: 1.75, perf: { walk: { to: [-3.4, 0, -2.5], at: 0.2, dur: 1.8 } } },
            { at: [0.7, 0, -1.8], who: BUYER(1), h: 1.75, perf: { walk: { to: [3.6, 0, -2.6], at: 0.4, dur: 1.8 } } },
            { at: [-0.5, 0, 0.3], who: FIELD, h: 1.8, perf: { pose: 'think', mood: 'worried' } },
            { at: [0.5, 0, 0.35], who: { ...CHAV, face: -1 }, h: 1.85, perf: { pose: 'fold', mood: 'worried' } },
          ] });
        S.v.headline(ctx, 'Most people would *quit*', S.W / 2, 330, 72, R.cream(S, { at: S.at('quit') - 0.2, maxW: 940 }));
      } },
      { at: 'They', lead: 0.12, trans: 'flare', draw(ctx, u, S) { // …they didn't: a low hero shot, both determined
        S.d3.shot(ctx, { set: 'street', move: { kind: 'crane', dutch: 0.05 }, cam: { target: [0, 1.5, 0.3], dist: 3.4, height: -0.5, amount: 0.6 }, dof: 0.6, bars: tween(u, 0, 0.4), flare: 1,
          actors: [{ at: [-0.5, 0, 0.3], who: FIELD, h: 1.8, perf: { pose: 'fist', mood: 'determined' } }, { at: [0.5, 0, 0.35], who: { ...CHAV, face: -1 }, h: 1.85, perf: { pose: 'hips', mood: 'determined', react: [{ at: 0.2, kind: 'nod' }] } }] });
        S.v.headline(ctx, 'They *didn’t*.', S.W / 2, 330, 96, R.cream(S, { at: 0.1 }));
      } },
    ],
  },
  { // 27.46 "They started a company. Sealed Air."
    start: 27.35, title: 'Sealed Air', source: 'Sealed Air Corporation (founded 1960)', trans: 'inkwash',
    shots: [
      { draw(ctx, u, S) { // the old picture: the company papers on the desk
        R.desk(ctx, S, OS, { move: 'crane', cam: { dist: 1.7 } });
      } },
      { at: 'Sealed', trans: 'zoomthrough', draw(ctx, u, S) { // the name stands in the workshop as a gilded plaque
        S.d3.shot(ctx, { set: 'workshop', move: 'rise', cam: { target: [0, 1.4, -1.0], dist: 3.6, height: 0.1, amount: 0.6 }, dof: 0.5, flare: 1, hits: [0.05],
          build: w => w.title3d('SEALED AIR', [0, 0.97 + 0.25 * ease.outBack(clamp(u / 0.5)), -1.5], { size: 0.42, font: '900 150px Franklin', yaw: 0.4 * (1 - ease.outCubic(clamp(u / 1.0))) }),
          actors: [{ at: [-1.3, 0, -0.6], who: FIELD, h: 1.8, perf: { pose: 'cheer', mood: 'happy' } }, { at: [1.3, 0, -0.6], who: { ...CHAV, face: -1 }, h: 1.85, perf: { pose: 'present', mood: 'happy' } }] });
        S.v.label(ctx, 'FOUNDED 1960', S.W / 2, 1180, S.W / 2, 1180, tween(u, 0.4, 0.8), { mono: true, size: 40 });
      } },
    ],
  },
  { // 30.68 "Then a marketer on their team spotted a problem."
    start: 30.55, title: 'A Problem Spotted', trans: 'whippan',
    shots: [
      { draw(ctx, u, S) { // the marketer at the study desk with an empty ledger; he looks up
        const mk = S.at('marketer');
        S.d3.shot(ctx, { set: 'study', move: 'arc', cam: { target: [0, 1.4, 0], dist: 3.4, height: 0.4, arc: 0.6 }, dof: 0.55,
          papers: [{ tex: ledger(S), at: [-0.2, 0.05], size: [0.6, 0.77], yaw: 0.15 }, { tex: ibmTex(S), at: [0.42, 0.18], size: [0.5, 0.37], yaw: -0.2 }],
          actors: [{ at: 'behind', who: MARKETER, h: 1.8, talk: true, perf: { pose: 'think', mood: 'worried', gestures: [{ at: 'spotted', pose: 'pointUp', hold: 0.8 }] } }],
          cards: [{ at: 'behind', name: 'The marketer', sub: 'Sealed Air', from: mk, dur: 1.2, y: 1.95 }] });
      } },
      { at: 'problem.', trans: 'zoomthrough', draw(ctx, u, S) { // …and the old picture: the lens on IBM
        R.desk(ctx, S, OS, { move: 'snap', cam: { dist: 1.5, snapAt: 0.1, amount: 0.5 } });
      } },
    ],
  },
  { // 33.72 "IBM was about to ship its new 1401 computer."
    start: 33.6, title: 'IBM 1401 · 1959', trans: 'archiris', source: 'IBM archives (1401 announced 1959)',
    shots: [
      { draw(ctx, u, S) { // IBM's lab: the new machine stands framed, men in fedoras around it
        const nw = S.at('1401');
        S.d3.shot(ctx, { set: 'lab', move: 'push', cam: { target: [0, 1.5, -0.4], dist: 5.0, height: 0.3, yaw: 0.12 }, dof: 0.45,
          build: w => { w.frame([0, 1.45, -1.1], ibmTex(S), { size: [2.0, 1.47] }); w.title3d('1401', [1.25, 0, -0.4], { size: 0.32 * ease.outBack(clamp((u - nw + 0.2) / 0.4)) + 0.001, font: '900 150px Franklin', yaw: -0.4 }); },
          actors: [{ at: [-1.5, 0, -0.3], who: IBMMAN(0), h: 1.8, perf: { pose: 'present', mood: 'smug' } }, { at: [-0.9, 0, 0.3], who: IBMMAN(1), h: 1.78, perf: { pose: 'hips', react: [{ at: 'ship', kind: 'nod' }] } }],
          cards: [{ at: [-1.5, 0, -0.3], name: 'IBM', sub: '1959', from: 0.2, dur: 1.4, y: 1.95 }] });
        S.v.counter(ctx, S.W / 2, 430, 0, 1401, tween(u, nw - 0.5, nw + 0.2), { size: 130, color: S.VP.cream });
      } },
    ],
  },
  { // 37.86 "And computers were fragile, very fragile."
    start: 37.75, title: 'Fragile', trans: 'flare',
    shots: [
      { draw(ctx, u, S) { // the machine shakes; a lightning-white crack; noir
        const fr = S.at('fragile,'), vf = S.at('very');
        S.d3.shot(ctx, { set: 'lab', move: 'handheld', cam: { target: [0, 1.45, -1.1], dist: 2.8, height: 0.2, shake: 2 }, dof: 0.6, look: 'noir', hits: [fr, { at: vf + 0.6, amt: 1.4 }], flash: [{ at: vf + 0.6, amt: 0.9 }],
          build: w => w.frame([0, 1.45, -1.1], ibmTex(S), { size: [2.0, 1.47], pitch: Math.sin(S.t * 30) * 0.02 * tween(u, fr, fr + 0.3) }) });
        S.v.headline(ctx, '*Fragile.*', S.W / 2, 330, 120, R.cream(S, { at: fr - 0.1 }));
        S.k.stamp(ctx, 'VERY', S.W / 2, 1180, 140, tween(u, vf + 0.5, vf + 0.75), -0.12, S.VP.red);
      } },
    ],
  },
  { // 41.94 "The bubbles were perfect."
    start: 41.45, title: 'The Perfect Fit', trans: 'zoomthrough',
    shots: [
      { draw(ctx, u, S) { // the bubbles wrap the machine (the old picture on the desk), then a cheer
        R.desk(ctx, S, OS, { move: 'push', cam: { dist: 1.65 } });
      } },
      { at: 'perfect.', trans: 'whippan', draw(ctx, u, S) {
        S.d3.shot(ctx, { set: 'workshop', move: 'snap', cam: { target: [0, 1.5, -0.6], dist: 3.6, height: 0.2, snapAt: 0.05, amount: 0.5 }, dof: 0.5, flare: 1,
          papers: [], build: w => w.card([0, 1.45, -1.55], [1.4, 1.26], boxTex(S, 1), {}),
          actors: [{ at: [-1.2, 0, -0.5], who: FIELD, h: 1.8, perf: { pose: 'cheer', mood: 'happy', react: [{ at: 0.1, kind: 'jump', amt: 0.6 }] } }, { at: [1.2, 0, -0.5], who: { ...CHAV, face: -1 }, h: 1.85, perf: { pose: 'cheer', mood: 'happy' } }] });
        S.v.headline(ctx, 'The *perfect* fit', S.W / 2, 330, 90, R.cream(S, { at: 0 }));
      } },
    ],
  },
  { // 44.06 "IBM became their first big customer."
    start: 43.95, title: 'First Big Customer', trans: 'cloudwipe',
    shots: [
      { draw(ctx, u, S) { // the harbour: crates stamped FRAGILE go aboard; a sales bar rises
        const fc = S.at('customer.');
        S.d3.shot(ctx, { set: 'harbor', move: 'crane', cam: { target: [0, 1.3, -2.5], dist: 6.0, height: 0.4, amount: 0.5 }, dof: 0.4,
          build: w => { for (let i = 0; i < 4; i++) w.card([-1.6 + i * 1.05, 0.5, -2.2 - (i % 2) * 0.4], [0.9, 0.8], boxTex(S, 1), { yaw: 0.1 * (i - 1.5) }); w.bars3d([1.5, 0, -1.0], [0.1, 0.3, 1.0], { k: tween(u, fc - 0.8, fc + 0.4), maxH: 1.4, w: 0.22, gap: 0.1 }); },
          actors: [{ at: [-0.6, 0, -0.6], who: IBMMAN(0), h: 1.8, perf: { pose: 'wave', mood: 'happy' } }, { at: [0.4, 0, -0.2], who: { ...FIELD, face: -1 }, h: 1.8, perf: { pose: 'cheer', mood: 'happy', react: [{ at: 'customer.', kind: 'jump', amt: 0.4 }] } }] });
        S.v.headline(ctx, 'First big *customer*', S.W / 2, 330, 80, R.cream(S, { at: fc - 0.3 }));
      } },
    ],
  },
  { // 46.84 "Today you know it as bubble wrap,"
    start: 46.7, title: 'Today', trans: 'flare',
    shots: [
      { draw(ctx, u, S) { // the city at dusk, BUBBLE WRAP in gold on the terrace
        const bw = S.at('bubble');
        S.d3.shot(ctx, { set: 'city', move: 'fly', cam: { target: [0, 1.2, -1.2], dist: 4.4, height: 0.3, span: 3, lift: 0.4 }, dof: 0.4, flare: 1,
          build: w => w.title3d('BUBBLE WRAP', [0, 0.25 * ease.outBack(tween(u, bw - 0.3, bw + 0.2)), -1.2], { size: 0.5, font: '900 150px Franklin', yaw: 0.3 * (1 - ease.outCubic(tween(u, bw - 0.3, bw + 0.6))) }) });
      } },
    ],
  },
  { // 49.28 "a failed wallpaper that now protects packages all over the world."
    start: 49.2, title: 'All Over the World',
    shots: [
      { draw(ctx, u, S) { // then and now (the old split picture), on an easel in the parlour
        R.easel(ctx, S, OS, { move: 'push', cam: { amount: 0.5 } });
      } },
      { at: 'packages', lead: 0.6, trans: 'zoomthrough', source: 'Natural Earth', draw(ctx, u, S) { // routes leave Hawthorne for the world
        const xz = ll => S.d3.mapXZ(ll, WORLD), k = tween(u, 0.2, 2.6), from = xz(HAWTHORNE);
        S.d3.shot(ctx, { set: 'maproom', mapTex: R.mapTex(S, 'world', { ...WORLD, detail: '110m', cities: [{ at: HAWTHORNE, name: 'Hawthorne', k: 1, dy: -40 }] }), move: 'crane', cam: { target: [0, 1.0, 0], dist: 3.6, height: 2.6, yaw: 0.1 }, dof: 0.35,
          build: w => { for (const to of [[2.35, 48.85], [139.7, 35.7], [-46.6, -23.5], [151.2, -33.9], [77.2, 28.6], [18.4, -33.9]]) w.route3d([from, [(from[0] + xz(to)[0]) / 2, (from[1] + xz(to)[1]) / 2 - 0.25], xz(to)], { y: 1.0, k, width: 0.035 }); } });
        S.v.headline(ctx, 'All over the *world*', S.W / 2, 330, 80, R.cream(S, { at: S.at('over') - 0.2 }));
      } },
    ],
  },
  R.outro({ start: 54.4, props: [{ tex: sheetTex, at: [0.75, 0.2], size: [0.5, 0.33], yaw: -0.3 }] }),
];

// the old short's sounds (its beats are the same), plus the new shots' own
export const sfx = [...OLD.sfx,
  { t: 0.45, type: 'whoosh', gain: 0.25 }, { t: 8.0, type: 'cloth', gain: 0.3 }, { t: 17.9, type: 'footsteps', gain: 0.3 }, { t: 22.6, type: 'gust', gain: 0.3 },
  { t: 26.4, type: 'braam', gain: 0.35 }, { t: 37.8, type: 'drone', gain: 0.3 }, { t: 41.0, type: 'subdrop', gain: 0.4 }, { t: 44.0, type: 'gulls', gain: 0.25 }, { t: 46.8, type: 'shimmer', gain: 0.3 },
];
export const music = OLD.music;
