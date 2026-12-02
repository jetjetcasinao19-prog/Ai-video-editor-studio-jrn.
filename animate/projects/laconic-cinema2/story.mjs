// "The One-Word Reply" — CINEMA 2 cut. The same voice-over as projects/laconic-vox
// (the first 2.5D short), re-made with the CINEMA 2 toolkit to show the difference:
// characters that ACT (poses and gestures on their words, faces, real mouth shapes,
// walks, reactions), a camera director (whip pans, snap zooms, dutch angles,
// fly-throughs, handheld), name cards, weather, film looks, 3D B-roll (a plaque in
// the hills, a route marching across the map table, an army), material transitions
// (whip pan, ink wash, Ottoman arch and cloud bands, smoke, curtains, flare),
// punched words and the sound of each place under the voice.
// u = seconds since the shot started; S.at('word') = when that word is said.
//
// Facts used on screen (checked, as in laconic-vox): Sparta was in Laconia, a region
// of the Peloponnese; Spartans were known for terse speech; as Plutarch tells it
// (Moralia, "On Talkativeness"), Philip II of Macedon — Alexander the Great's father —
// threatened "if I invade Laconia, I will destroy Sparta" and the Spartans answered
// "If"; English "laconic" comes from Laconia. The marching army and the burning
// camp are illustration (the threat was never carried out against Sparta itself).
import { clamp, lerp, ease, tween, TAU } from '../../lib/core.mjs';

export const meta = {
  title: 'The One-Word Reply',
  slug: 'laconic-cinema2-ottomanvox',
  style: 'ottomanvox',
  layout: 'cinema',
  width: 1080, height: 1920, fps: 30,
  duration: 37.0,
  voice: '../laconic-vox/voice.mp3',
  seed: 31,
  captionChars: 18,
  hook: { text: 'History\'s best comeback was *ONE* word', label: 'LACONIC' },
  brandKit: '',
  outro: { at: 35.3 },
  punch: ['one', 'destroy', { word: 'if.', after: 25 }, 'short,', 'sharp,', 'point.'],
};

const SPARTAN = (i = 0) => ({ robe: ['#a8281c', '#952418', '#b43424'][i % 3], robeP: 'stripes', robePc: '#c4371f', inner: '#c08a3a', sash: '#5a3a1a', hat: 'greekhelm', hatColor: '#c08a3a', crest: '#2a1c12', beard: 'short', beardColor: '#3a2a1a', skin: ['#d9a882', '#c99a6e', '#e2b48a'][i % 3] });
const PHILIP = { robe: '#5a2a6a', robeP: 'cintamani', robePc: '#c9a227', inner: '#ecd57a', sash: '#c9a227', hat: 'crown', hatColor: '#c9a227', beard: 'long', beardColor: '#3a2a1a', skin: '#d9a882' };
const ALEXANDER = { robe: '#ecd57a', robeP: 'dots', robePc: '#c9a227', inner: '#5a2a6a', sash: '#5a2a6a', hat: 'shorthair', hair: '#c9a24a', skin: '#e8c49a' };
const COURTIER = (i = 0) => ({ robe: ['#2f5f8a', '#3d6b4f'][i % 2], robeP: 'dots', robePc: '#ecd57a', inner: '#efe6cf', sash: '#c9a227', hat: 'shorthair', hair: '#3a2a1a', beard: 'short', skin: '#e2b48a' });
const MESSENGER = { robe: '#7a5a3a', robeP: 'stripes', robePc: '#8a6a4a', inner: '#e8dcc0', sash: '#2a1c12', hat: 'shorthair', hair: '#2a1c12', skin: '#c99a6e' };
const SPARTA = [22.43, 37.07], PELLA = [22.52, 40.76];
const MAP = { center: [22.6, 38.9], span: 5.2 };
const scroll = cc => { cc.fillStyle = '#efe0b8'; cc.fillRect(-6, -32, 28, 38); cc.fillStyle = '#c9a227'; cc.fillRect(-8, -34, 32, 5); cc.fillRect(-8, 3, 32, 5); };

// paper props, drawn once as textures for the 3D sets
function scrollTex(S, key, lines, title) {
  return S.d3.texture(key, 640, 900, (c, w, h) => {
    c.fillStyle = '#efe0b8'; c.fillRect(0, 0, w, h);
    for (const y of [0, h - 40]) { c.fillStyle = '#c9a227'; c.fillRect(0, y, w, 40); }
    c.fillStyle = '#2a1c12'; c.textAlign = 'center'; c.font = 'italic 400 58px Garamond'; c.fillText(title, w / 2, 130);
    c.font = '400 46px Garamond'; lines.forEach((l, i) => c.fillText(l, w / 2, 240 + i * 76));
    c.strokeStyle = 'rgba(120,90,50,0.35)'; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(80, 560 + i * 60); c.lineTo(w - 80, 560 + i * 60); c.stroke(); }
  });
}
function scrapTex(S) {
  return S.d3.texture('if-scrap', 420, 300, (c, w, h) => {
    c.fillStyle = '#ead8ae'; c.beginPath(); c.moveTo(10, 20); c.lineTo(w - 30, 6); c.lineTo(w - 6, h - 30); c.lineTo(24, h - 8); c.closePath(); c.fill();
    c.fillStyle = '#2a1c12'; c.font = 'italic 400 170px Garamond'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('If', w / 2, h / 2 + 8);
  });
}
function mapTex(S) {
  return S.d3.texture('greece-map', 1200, 840, (c, w, h) => {
    S.v.map(c, 0, 0, w, h, { style: 'vox', ...MAP, detail: '10m', highlight: { Greece: S.VP.hi }, cities: [{ at: SPARTA, name: 'Sparta', k: 1, dy: 46 }, { at: PELLA, name: 'Macedon', k: 1, dy: -46 }] });
    c.fillStyle = 'rgba(196,55,31,0.22)'; c.beginPath(); c.ellipse(w * 0.46, h * 0.83, 120, 80, 0.3, 0, TAU); c.fill();
  });
}
function dictTex(S) {
  return S.d3.texture('dict-laconic', 900, 520, (c, w, h) => {
    c.fillStyle = '#fbf7ec'; c.fillRect(0, 0, w, h); c.strokeStyle = '#2a2622'; c.lineWidth = 6; c.strokeRect(10, 10, w - 20, h - 20);
    c.fillStyle = '#2a2622'; c.textAlign = 'left'; c.font = 'italic 400 120px Garamond'; c.fillText('laconic', 60, 160);
    c.font = '400 40px Garamond'; c.fillText('(adj.) from Laconia, Sparta\'s land', 60, 240);
    c.font = '400 56px Garamond'; c.fillText('using very few words', 60, 360);
  });
}
const outroSeal = S => S.d3.texture('outro-seal', 512, 512, (c, w, h) => {
  const { k, P } = S; c.translate(w / 2, h / 2);
  k.circle(c, 0, 0, 220, P.lapis, P.gold, 12);
  for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; k.circle(c, Math.cos(a) * 236, Math.sin(a) * 236, 9, i % 2 ? P.verm : P.goldLight, P.goldDeep, 1.5); }
  if (S.logo) { c.save(); c.beginPath(); c.arc(0, 0, 206, 0, TAU); c.clip(); c.drawImage(S.logo, -206, -206, 412, 412); c.restore(); }
});
const cream = (S, extra = {}) => ({ color: S.VP.cream, accentColor: S.VP.ink, hiBlend: 'source-over', ...extra });

export const scenes = [
  { // 0.00 "The best comeback in history was one word." — the hook: five fast shots, a different move each
    start: 0, title: 'One Word',
    shots: [
      { draw(ctx, u, S) { // a lone Spartan on a hill at golden hour — the camera flies in to him
        S.d3.shot(ctx, { set: 'landscape', hills: 0.7, trees: 6, move: 'fly', cam: { target: [0, 1.6, 0], dist: 4.2, height: 0.1, yaw: -0.25, span: 6, lift: 1.4 }, dof: 0.6, weather: { kind: 'leaves', amount: 0.5, wind: 0.6 },
          actors: [{ at: [0, 0, 0], who: SPARTAN(0), h: 1.85, perf: { pose: 'fold', mood: 'determined', look: -0.2 } }] });
      } },
      { at: 'comeback', trans: 'whippan', draw(ctx, u, S) { // King Philip, snap-zoomed, already angry
        S.d3.shot(ctx, { set: 'divan', move: 'snap', cam: { target: [0, 2.0, -2.9], dist: 4.6, height: 0.1, yaw: 0.15, snapAt: 0.3, amount: 0.8 }, dof: 0.5,
          actors: [{ at: 'throne', who: PHILIP, h: 1.9, perf: { mood: 'angry', gestures: [{ at: 0.25, pose: 'point', hold: 2 }] } }] });
      } },
      { at: 'history', trans: 'inkwash', draw(ctx, u, S) { // the threat on a scholar's desk
        S.d3.shot(ctx, { set: 'study', papers: [{ tex: scrollTex(S, 'threat', ['If I invade', 'your land,', 'I will destroy', 'your city.'], 'To Sparta'), at: [-0.2, 0], size: [0.9, 1.25], yaw: 0.12 }], move: { kind: 'crane', dutch: -0.08 }, cam: { dist: 2.2, height: 1.3 }, dof: 0.6 });
      } },
      { at: /^was$/, trans: 'whippan', draw(ctx, u, S) { // Spartans at the campfire, embers rising
        S.d3.shot(ctx, { set: 'camp', move: { kind: 'arc', dutch: 0.1 }, cam: { target: [0, 1.5, 0], dist: 5.0, height: 0.3, arc: 0.8 }, dof: 0.6, weather: { kind: 'embers', amount: 0.7, from: [0, 0.3, 0] },
          actors: [{ at: 'fireL', who: SPARTAN(1), h: 1.8, perf: { pose: 'fold', mood: 'smug' } }, { at: 'fireR', who: { ...SPARTAN(2), face: -1 }, h: 1.8, perf: { react: [{ at: 0.3, kind: 'nod' }] } }] });
      } },
      { at: 'one', trans: 'zoomthrough', draw(ctx, u, S) { // …and the one-word reply
        S.d3.shot(ctx, { set: 'study', light: 'candle', papers: [{ tex: scrapTex(S), at: [0, 0.1], size: [0.6, 0.42], yaw: -0.1 }], move: 'push', cam: { dist: 1.6, height: 1.1, amount: 1.2 }, dof: 0.8 });
        S.v.headline(ctx, 'ONE word', S.W / 2, 420, 110, { at: S.at('word.') - 0.1, color: S.VP.cream });
      } },
    ],
  },
  { // 4.56 "Sparta was in a region of Greece called Laconia."
    start: 4.3, title: 'Laconia',
    shots: [
      { trans: 'cloudwipe', source: 'Natural Earth', draw(ctx, u, S) { // the map table: a red route traces the Peloponnese
        const la = S.at('Laconia'), xz = ll => S.d3.mapXZ(ll, MAP);
        S.d3.shot(ctx, { set: 'maproom', mapTex: mapTex(S), move: 'crane', cam: { target: [0.2, 1.0, 0.6], dist: 3.0, height: 2.0, yaw: 0.2 }, dof: 0.45,
          build: w => { w.route3d([xz([21.7, 37.9]), xz([22.3, 37.6]), xz([22.6, 37.0]), xz([22.9, 36.5])], { y: 1.0, k: tween(u, 0.4, 1.8), width: 0.05 }); },
          tokens: [{ at: [0.46, 0.83], color: '#a8281c', flag: true }],
          labels: [{ at: [(0.46 - 0.5) * 4.0, 1.05, (0.83 - 0.5) * 2.8], text: 'LACONIA', dy: -260, dx: 80, k: tween(u, la - 0.4, la + 0.2), color: S.VP.red }] });
      } },
      { at: 'called', trans: 'whippan', draw(ctx, u, S) { // the name, standing in the hills as a gilded plaque
        S.d3.shot(ctx, { set: 'landscape', hills: 0.8, trees: 7, move: 'rise', cam: { target: [0, 1.0, -1], dist: 5.6, height: 0.2, amount: 0.6 }, dof: 0.4, weather: { kind: 'petals', amount: 0.4, wind: 0.5 },
          build: w => { w.title3d('LACONIA', [0, 0.5 + 0.2 * ease.outBack(clamp(u / 0.5)), -1], { size: 0.5, font: '900 150px Franklin', yaw: 0.35 * (1 - ease.outCubic(clamp(u / 1.0))) }); w.lamp([0, 0.9, -0.5], '#ffcf8a', { i: 0.6, r: 2, size: 0.8, body: false, flick: 0.2 }); } });
      } },
    ],
  },
  { // 8.04 "Spartans were famous for saying a lot with very few words."
    start: 7.8, title: 'Few Words',
    shots: [
      { trans: 'smoke', draw(ctx, u, S) { // the camp: one Spartan speaks, two listen with their arms folded
        const fa = S.at('famous');
        S.d3.shot(ctx, { set: 'camp', move: 'orbit', cam: { dist: 4.8, height: 0.4, arc: 0.5 }, dof: 0.55, weather: { kind: 'embers', amount: 0.5, from: [0, 0.3, 0] },
          actors: [
            { at: 'fireL', who: SPARTAN(0), h: 1.8, talk: true, perf: { pose: 'present', gestures: [{ at: 'lot', pose: 'shrug', hold: 0.6 }] } },
            { at: 'fireR', who: { ...SPARTAN(1), face: -1 }, h: 1.8, perf: { pose: 'fold', mood: 'smug', react: [{ at: 'few', kind: 'nod' }] } },
            { at: [0.1, 0, -1.9], who: SPARTAN(2), h: 1.8, perf: { pose: 'hips', react: [{ at: 'words.', kind: 'nod' }] } },
          ] });
        S.v.headline(ctx, 'Famous for *few* words', S.W / 2, 330, 76, cream(S, { at: fa - 0.3, maxW: 920 }));
      } },
      { at: 'very', trans: 'zoomthrough', draw(ctx, u, S) { // a long letter vs a scrap
        const fe = S.at('words.');
        S.d3.shot(ctx, { set: 'study', papers: [
          { tex: scrollTex(S, 'long1', ['Most esteemed', 'and honourable', 'Lords of the', 'city, we write…'], 'A long letter'), at: [-0.32, -0.15], size: [0.5, 0.7], yaw: 0.18 },
          { tex: scrapTex(S), at: [0.36, 0.25], size: [0.36, 0.26], yaw: -0.15 }], move: 'push', cam: { target: [0, 0.95, 0.05], dist: 2.4, height: 1.7, amount: 0.6 }, dof: 0.45,
          labels: [{ at: [-0.32, 1.0, -0.15], text: 'MOST PEOPLE', dy: -300, dx: -60, k: tween(u, 0.1, 0.5) }, { at: [0.36, 0.95, 0.25], text: 'SPARTANS', dy: 330, dx: 60, k: tween(u, fe - 0.5, fe), color: S.VP.red }] });
      } },
    ],
  },
  { // 12.70 "As the story goes, King Philip II, father of Alexander the Great, sends them a threat."
    start: 12.5, title: 'Philip’s Threat',
    shots: [
      { trans: 'archiris', source: 'Plutarch, Moralia', draw(ctx, u, S) { // the hall of Macedon: courtiers bow, the king is named
        S.d3.shot(ctx, { set: 'divan', move: 'push', cam: { target: [0, 1.6, -1.8], dist: 5.6, height: 0.3, yaw: -0.1 }, dof: 0.5,
          actors: [
            { at: 'throne', who: PHILIP, h: 1.9, perf: { pose: 'hips', mood: 'smug', gestures: [{ at: 'Philip', pose: 'raise', hold: 0.9 }] } },
            { at: [-1.5, 0, -1.6], who: COURTIER(0), h: 1.75, perf: { pose: 'bow' } },
            { at: [1.5, 0, -1.6], who: { ...COURTIER(1), face: -1 }, h: 1.75, perf: { pose: 'bow', react: [{ at: 'King', kind: 'nod' }] } },
          ],
          cards: [{ at: 'throne', name: 'Philip II', sub: 'King of Macedon', from: 'Philip', dur: 1.6, y: 2.05 }] });
        S.v.label(ctx, 'AS PLUTARCH TELLS IT', 300, 300, 300, 300, tween(u, 0.2, 0.6), { mono: true, size: 26 });
      } },
      { at: 'father', trans: 'whippan', draw(ctx, u, S) { // the father presents his son
        S.d3.shot(ctx, { set: 'divan', move: 'arc', cam: { target: [0.3, 1.6, -2.5], dist: 5.0, height: 0.2, arc: 0.6, yaw: 0.3 }, dof: 0.6,
          actors: [
            { at: 'throne', who: PHILIP, h: 1.9, perf: { gestures: [{ at: 'Alexander', pose: 'present', hold: 1.4 }], mood: 'happy' } },
            { at: [0.9, 0, -2.2], who: { ...ALEXANDER, face: -1 }, h: 1.45, perf: { enter: 'pop', enterAt: 'Alexander', mood: 'smug', react: [{ at: 'Great,', kind: 'jump', amt: 0.5 }] } },
          ],
          cards: [{ at: [0.9, 0, -2.2], name: 'Alexander', sub: 'his son · later "the Great"', from: { word: 'Alexander', delay: 0.15 }, dur: 1.5, y: 1.55 }] });
      } },
      { at: 'sends', trans: 'cloudwipe', draw(ctx, u, S) { // a messenger runs south with the letter (handheld, following him)
        S.d3.shot(ctx, { set: 'landscape', light: 'day', hills: 0.6, trees: 8, move: 'handheld', cam: { target: [lerp(-1, 1, clamp(u / 1.8)), 1.2, 0], dist: 5, height: 0.5, shake: 1.4 }, dof: 0.5,
          actors: [{ at: [-1.6, 0, 0], who: MESSENGER, h: 1.75, perf: { walk: { to: [1.8, 0, 0], at: 0, dur: 1.8 }, pose: { armF: [0.9, 1.0], hold: scroll }, mood: 'determined' } }] });
        S.v.headline(ctx, 'A *threat*', S.W / 2, 330, 100, { at: S.at('threat') - 0.3, color: S.VP.ink });
      } },
    ],
  },
  { // 19.06 "If I invade your land, I will destroy your city."
    start: 18.9, title: 'The Threat',
    shots: [
      { trans: 'curtain', draw(ctx, u, S) { // Philip, close, saying it — every word lands on his face and hands
        S.d3.shot(ctx, { set: 'divan', light: 'night', move: { kind: 'push', dutch: 0.06 }, cam: { target: [0, 2.05, -2.9], dist: 2.2, height: 0.0, yaw: 0.05, amount: 1.0 }, dof: 0.8, rays: false, look: 'teal',
          actors: [{ at: 'throne', who: PHILIP, h: 1.9, talk: true, perf: { mood: 'angry', gestures: [{ at: 'invade', pose: 'point', hold: 0.9 }, { at: 'will', pose: 'fist', hold: 1.0, shake: 1 }] } }] });
        S.v.headline(ctx, '"If I *invade* your land…"', S.W / 2, 330, 72, cream(S, { at: 0.1, maxW: 940 }));
      } },
      { at: 'destroy', trans: 'smoke', draw(ctx, u, S) { // the army he means: ranks marching through smoke and embers
        const ci = S.at('city.');
        S.d3.shot(ctx, { set: 'battlefield', move: 'crane', cam: { target: [0, 1.4, -3], dist: 7.5, height: 0.9, amount: 0.5 }, dof: 0.3, hits: [0.05], flash: [{ at: 0.05, amt: 0.7, color: '255,200,140' }], look: 'blood',
          armies: [{ center: [0, -4.2], size: [4.2, 3], n: 21, robe: '#5a2a6a', hat: 'greekhelm', crest: '#c9a227', face: 1, march: [0.2, 0.5] }] });
        S.v.headline(ctx, '"…I will *destroy* your city."', S.W / 2, 330, 70, cream(S, { at: 0.05, maxW: 940 }));
        S.k.stamp(ctx, 'THREAT', S.W / 2, 1180, 110, tween(u, ci - 0.2, ci + 0.1), -0.1, S.VP.red);
      } },
    ],
  },
  { // 23.16 "The Spartans reply with one word, if."
    start: 22.9, title: 'The Reply',
    shots: [
      { trans: 'dissolve', draw(ctx, u, S) { // the Spartans read it, and are not impressed
        S.d3.shot(ctx, { set: 'camp', light: 'golden', move: 'push', cam: { target: [0, 1.4, 0], dist: 4.4, height: 0.2, yaw: 0.1 }, dof: 0.5, stars: false,
          actors: [
            { at: 'fireL', who: SPARTAN(0), h: 1.8, perf: { pose: { armF: [1.6, 0.3], hold: scroll }, mood: 'determined', react: [{ at: 'reply', kind: 'nod' }] } },
            { at: 'fireR', who: { ...SPARTAN(1), face: -1 }, h: 1.8, talk: true, perf: { pose: 'think', mood: 'smug', gestures: [{ at: 'with', pose: 'pointUp', hold: 0.9 }] } },
          ] });
        S.v.headline(ctx, 'The *reply*', S.W / 2, 330, 100, cream(S, { at: S.at('reply') - 0.3 }));
      } },
      { at: 'one', trans: 'zoomthrough', draw(ctx, u, S) { // the scrap on the desk, candle-lit, the camera creeping in
        S.d3.shot(ctx, { set: 'study', light: 'candle', papers: [{ tex: scrapTex(S), at: [0, 0.1], size: [0.62, 0.44], yaw: 0.05 }], move: 'dollyzoom', cam: { target: [0, 0.95, 0.1], dist: 1.5, height: 1.4, fov: 38, amount: 0.5 }, dof: 0.75 });
      } },
      { at: /^if\.$/i, trans: 'flare', draw(ctx, u, S) { // IF.
        S.d3.shot(ctx, { set: 'study', light: 'candle', papers: [{ tex: scrapTex(S), at: [0, 0.1], size: [0.62, 0.44], yaw: 0.05 }], move: 'snap', cam: { target: [0, 0.94, 0.1], dist: 1.0, height: 0.9, fov: 40, snapAt: 0.02, amount: 0.6 }, dof: 0.6, hits: [0.02], bars: tween(u, 0, 0.4) });
        S.k.stamp(ctx, '"IF."', S.W / 2, 420, 200, tween(u, 0.05, 0.3), -0.08, S.VP.red);
      } },
    ],
  },
  { // 27.52 "That's where we get the word laconic. Short, sharp, and to the point."
    start: 27.3, title: 'Laconic',
    shots: [
      { trans: 'inkwash', draw(ctx, u, S) {
        S.d3.shot(ctx, { set: 'study', papers: [{ tex: dictTex(S), at: [0, 0.05], size: [1.3, 0.75], yaw: 0 }], move: 'crane', cam: { target: [0, 0.95, 0.05], dist: 2.5, height: 1.5 }, dof: 0.55 });
      } },
      { at: 'Short,', trans: 'whippan', draw(ctx, u, S) { // a Spartan on the hill: three words, three gestures
        const sh = S.at('sharp,'), po = S.at('point.');
        S.d3.shot(ctx, { set: 'landscape', hills: 0.7, trees: 6, move: 'orbit', cam: { target: [0, 1.5, 0], dist: 5.0, height: 0.1, arc: 0.7, yaw: 0.3 }, dof: 0.7, weather: { kind: 'leaves', amount: 0.4, wind: 0.7 },
          actors: [{ at: [0, 0, 0], who: SPARTAN(0), h: 1.85, perf: { mood: 'determined', gestures: [{ at: 0, pose: 'halt', hold: 0.5 }, { at: 'sharp,', pose: 'point', hold: 0.6 }, { at: 'point.', pose: 'raise', hold: 1.2 }] } }] });
        [['SHORT', 0], ['SHARP', sh], ['TO THE POINT', po]].forEach(([t, a], i) => S.v.label(ctx, t, S.W / 2, 330 + i * 110, S.W / 2, 330 + i * 110, tween(u, a - 0.15, a + 0.25), { mono: true, size: 44, color: i === 2 ? S.VP.red : S.VP.ink }));
      } },
    ],
  },
  { // 33.20 outro
    start: 32.9, title: 'The Origin of Things', trans: 'archiris', still: true,
    draw(ctx, u, S) {
      S.d3.shot(ctx, { set: 'study', papers: [{ tex: outroSeal(S), at: [0, 0.05], size: [0.8, 0.8], yaw: 0 }, { tex: scrapTex(S), at: [0.75, 0.2], size: [0.4, 0.28], yaw: -0.3 }], move: 'push', cam: { target: [0, 0.95, 0.05], dist: 1.9, height: 1.5, amount: 0.6 }, dof: 0.5, flare: 0.8 });
      S.v.headline(ctx, 'Every legend has a *beginning*', S.W / 2, 330, 74, cream(S, { at: 0.4, maxW: 900 }));
    },
  },
];

// the story's own sounds (the transitions, the punched words and each place's ambience are added automatically)
export const sfx = [
  { t: 0.02, type: 'whoosh', gain: 0.25 }, { t: 0.45, type: 'snap', gain: 0.3 }, { t: 1.2, type: 'slam', gain: 0.3 }, { t: 2.6, type: 'paper', gain: 0.3 },
  { t: 6.4, type: 'pin', gain: 0.3 }, { t: 6.1, type: 'shimmer', gain: 0.3 },
  { t: 8.2, type: 'fire', gain: 0.3 },
  { t: 12.6, type: 'horn', gain: 0.32 }, { t: 14.1, type: 'stamp', gain: 0.35 }, { t: 15.8, type: 'chime', gain: 0.25 }, { t: 17.3, type: 'footsteps', gain: 0.35 },
  { t: 18.9, type: 'cloth', gain: 0.3 }, { t: 19.0, type: 'drone', gain: 0.35 }, { t: 20.8, type: 'braam', gain: 0.4 }, { t: 21.0, type: 'march', gain: 0.4 }, { t: 21.9, type: 'stamp', gain: 0.45 },
  { t: 24.7, type: 'drumroll', gain: 0.35 }, { t: 26.18, type: 'subdrop', gain: 0.5 }, { t: 26.2, type: 'stamp', gain: 0.5 },
  { t: 28.4, type: 'page', gain: 0.3 }, { t: 29.9, type: 'pop', gain: 0.3 }, { t: 30.5, type: 'pop', gain: 0.3 }, { t: 31.6, type: 'ding', gain: 0.35 },
  { t: 33.2, type: 'strum', gain: 0.45 },
];

export const music = {
  kit: 'vox', bpm: 92, root: 'D', maqam: 'hicaz', gain: 0.26,
  sections: [
    { from: 0, to: 4.3, mood: 'intro' }, { from: 4.3, to: 12.5, mood: 'groove' }, { from: 12.5, to: 22.9, mood: 'tense' },
    { from: 22.9, to: 27.3, mood: 'sad' }, { from: 27.3, to: 32.9, mood: 'triumph' }, { from: 32.9, to: 37, mood: 'end' },
  ],
};
