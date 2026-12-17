// "Why is every taxi in New York yellow?" — 19 shots, timed to audio/words_ref.json
window.CAPTION = { hi: '#7dff6b', emph: ['yellow', 'taxi', 'taxis', 'cab', 'cabs'], emphCol: '#ffd23a' };
const C = (base, extra) => Object.assign({}, base, extra);
const P = extra => Object.assign({ hat: 'none', belt: false }, extra);
const handheld = (t, a = 4) => shake(t * .35, a, 1, 2);
const wrap = (v, a, b) => ((v - a) % (b - a) + (b - a)) % (b - a) + a;
const walkLegs = walkLegsW, walkArms = walkArmsW;
const SEPIA = { sepia: .55, sat: .9, warm: .1, contrast: 1.08 };

// cast
const NYER_OLD = P({ outfit: 'hoodie', jacket: '#ff7a1a', hair: 'curly', hairCol: '#2a1a12', shoes: '#f4f4f4', live: 1 });
const COP = P({ outfit: 'uniform', hat: 'police', mustache: 'walrus', hairCol: '#3a2418', shoes: '#15151a', live: 2 });
const HERTZ = P({ outfit: 'suit', jacket: '#6a4a32', tie: '#c0392b', hat: 'bowler', mustache: 'handlebar', hairCol: '#3a2418', shoes: '#3a2418', live: 3 });
const PROF = P({ outfit: 'labcoat', cols: PAL.blue, hair: 'bald', beard: true, beardCol: '#d8d4cc', glasses: 'round', shoes: '#3a2418', live: 4 });
const STUDENT = P({ cols: PAL.green, hat: 'cap', hatCol: '#7a2430', capText: 'U', hair: 'spiky', hairCol: '#6a3a1a', shoes: '#fff', live: 5 });
const MAYOR = P({ outfit: 'suit', jacket: '#1f2a44', tie: '#e0392f', hair: 'slick', hairCol: '#8a8a8a', glasses: 'square', shoes: '#111', live: 6 });
const LADY = P({ outfit: 'dress', cols: ['#2fb5a0', '#2fb5a0'], hair: 'long', hairCol: '#7a3a1a', shoes: '#e0392f', live: 7 });
// period extras for the 1915 scenes (no recurring host: the story's own people carry every shot)
const GENT = P({ outfit: 'suit', jacket: '#5b6470', tie: '#2f3a52', hat: 'cap', hatCol: '#5a5048', hair: 'slick', hairCol: '#2a1a12', shoes: '#2a1e18', live: 8 });
const RIDER = P({ outfit: 'dress', cols: ['#7a4a6a', '#7a4a6a'], hair: 'bun', hairCol: '#3a2418', shoes: '#2a1e18', live: 9 });
const SHADY = P({ glasses: 'shades', mustache: 'walrus', hairCol: '#222', hat: 'cap', hatCol: '#333' });

// ---------- sets ----------
const NOW_BLDG = [[-520, 380, 1250, { brick: '#b5523b', fireEscape: true, awning: ['#2f9a4a', '#f4f1e6'], sign: 'DELI' }], [-130, 300, 1500, { brick: '#8c5a3c', sign: 'PIZZA', signCol: '#c0392b', awning: ['#c0392b', '#fff'] }], [180, 420, 1150, { brick: '#c9714a', fireEscape: true, sign: 'BAGELS', signCol: '#2b4f9e' }], [610, 320, 1650, { brick: '#7d4a52', awning: ['#2b4f9e', '#fff'] }], [940, 380, 1300, { brick: '#b5523b', fireEscape: true, sign: 'SHOES', signCol: '#5a2a6a' }], [1330, 360, 1450, { brick: '#946048' }]];
const OLD_BLDG = [[-520, 380, 900, { brick: '#9a5a40', sign: 'HOTEL', signCol: '#3a2a20', cornice: true }], [-130, 300, 1050, { brick: '#a5694a', awning: ['#8a3a2a', '#e8dcc4'], sign: 'BANK' }], [180, 420, 820, { brick: '#8c5a3c', sign: 'GROCER', signCol: '#2a3a28' }], [610, 320, 1150, { brick: '#9a5a40', awning: ['#2a4a6a', '#e8dcc4'] }], [940, 380, 950, { brick: '#a5694a', sign: 'SALOON', signCol: '#4a2a1a' }], [1330, 360, 1000, { brick: '#8c5a3c' }]];
// a side-on street: sky, two skylines, a row of shops, sidewalks, a two-lane road with traffic
function street(ctx, t, cam, o = {}) {
  const night = o.night, old = o.old;
  applyCam(ctx, cam, .05); drawSkyStops(ctx, night ? SKIES.night : old ? SKIES.sepia : SKIES.golden, -500, 1000);
  if (night) drawStars(ctx, t, 50, 450);
  else { applyCam(ctx, cam, .08); drawSun(ctx, 880, 260, 80, t, .8); applyCam(ctx, cam, .1); drawCloud(ctx, 160 + t * 9, 230, 100, 1); drawCloud(ctx, 860 + t * 6, 400, 70, 2, .9); drawFlock(ctx, -200, 330, t, 5, 18, 60); }
  applyCam(ctx, cam, .2); drawSkyline(ctx, 1000, { col: night ? '#2c3560' : old ? '#b8b0a0' : '#9fb3d6', h: old ? 380 : 760, lit: night ? .5 : .1, win: night ? 'rgba(255,220,140,.8)' : 'rgba(255,250,230,.45)', windows: !old });
  applyCam(ctx, cam, .35); drawSkyline(ctx, 1000, { seed: 33, col: night ? '#1f2648' : old ? '#a39a88' : '#7d93ba', h: old ? 300 : 560, lit: night ? .55 : .12, win: night ? 'rgba(255,210,120,.85)' : 'rgba(255,250,230,.4)' });
  applyCam(ctx, cam, .85); for (const [x, w, h, b] of (old ? OLD_BLDG : NOW_BLDG)) drawBuilding(ctx, x, 1010, w, h, Object.assign({ night, seed: x + 900 }, b));
  applyCam(ctx, cam, 1);
  drawSidewalk(ctx, 990, 1070, -900, 2000, night ? '#5a5866' : '#cfc8bd');
  if (!old) { drawStreetLamp(ctx, 90, 1060, 560, night ? 1 : 0); drawHydrant(ctx, 470, 1062, .8); drawTrashCan(ctx, 690, 1062, .75); drawStreetLamp(ctx, 1000, 1060, 560, night ? 1 : 0); }
  else { drawStreetLamp(ctx, 160, 1060, 520, 0); drawStreetLamp(ctx, 900, 1060, 520, 0); }
  drawCurb(ctx, 1068, -900, 2000);
  drawRoad(ctx, 1092, 1480, o.scroll || 0, old ? { cols: ['#9a8466', '#87725a'], center: false } : { wet: night, crosswalk: o.crosswalk });
  drawCurb(ctx, 1478, -900, 2000);
  drawSidewalk(ctx, 1500, 2600, -900, 2000, night ? '#4a4856' : '#d6cfc3');
  if (night) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(255,200,120,.06)'; ctx.fillRect(-900, 1500, 2900, 1000); ctx.restore(); }
}
// traffic: list of { lane: 0 far (moves left) | 1 near (moves right), x0, v, ...car opts }
function traffic(ctx, t, cars, o = {}) {
  for (const lane of [0, 1]) for (const c of cars.filter(c => (c.lane || 0) === lane)) {
    const dir = lane ? 1 : -1, s = (lane ? 1.0 : .78) * (c.s || 1), y = lane ? 1450 : 1235;
    const x = wrap(c.x0 + dir * c.v * t, -700, 1800);
    drawCar(ctx, x, y, s, t, Object.assign({ dist: c.v * t, dir, speed: Math.min(1, c.v / 1100), night: o.night }, c));
    if (o.old && c.kind === 'old') exhaust(ctx, x - dir * 230 * s, y - 40, t + c.x0 * .01, dir);
    if (o.wet && c.v > 300) splash(ctx, x - dir * 150 * s, y, t + c.x0);
  }
}
function splash(ctx, x, y, t) { const R = rng((t * 10 | 0) + 3); ctx.fillStyle = 'rgba(190,215,255,.7)'; for (let i = 0; i < 10; i++) { circle(ctx, x + (R() - .5) * 120, y - R() * 90, 5 + R() * 8); ctx.fill(); } }
// gravel car lot with bunting and the HERTZ sign
function carLot(ctx, t, cam, o = {}) {
  applyCam(ctx, cam, .05); drawSkyStops(ctx, SKIES.sepia, -500, 1100);
  applyCam(ctx, cam, .1); drawSun(ctx, 820, 260, 75, t, .6); drawCloud(ctx, 200 + t * 7, 300, 100, 3); drawCloud(ctx, 900 + t * 5, 200, 80, 5, .9);
  applyCam(ctx, cam, .25); drawSkyline(ctx, 1000, { col: '#b8b0a0', h: 380, windows: false });
  applyCam(ctx, cam, .5); for (const [x, w, h, b] of OLD_BLDG.slice(0, 4)) drawBuilding(ctx, x * 1.3 - 200, 1000, w, h * .8, Object.assign({ seed: x + 300, door: false }, b, { sign: null, awning: null }));
  applyCam(ctx, cam, 1);
  const g = ctx.createLinearGradient(0, 980, 0, 2000); g.addColorStop(0, '#b9a688'); g.addColorStop(1, '#d6c4a4'); ctx.fillStyle = g; ctx.fillRect(-900, 980, 2900, 1700);
  const R = rng(14); ctx.fillStyle = 'rgba(90,70,50,.25)'; for (let i = 0; i < 260; i++) { const y = 990 + R() * R() * 1000; circle(ctx, R() * 2900 - 900, y, 2 + (y - 980) * .006); ctx.fill(); }
  // sign on posts
  rrect(ctx, 150, 560, 22, 440, 4); fillStroke(ctx, '#7a4a2c', 5); rrect(ctx, 910, 560, 22, 440, 4); fillStroke(ctx, '#7a4a2c', 5);
  rrect(ctx, 100, 470, 880, 190, 14); fillStroke(ctx, '#f3e4c0', 7);
  text(ctx, 'HERTZ', 540, 540, 92, '#a3281f', INK, 0, 'Lora', 700); text(ctx, 'USED CARS', 540, 620, 54, '#3a2a20', null, 0, 'Lora', 700);
  // bunting
  for (const [x0, x1, y0] of [[-300, 520, 700], [520, 1400, 690]]) { ctx.beginPath(); for (let i = 0; i <= 20; i++) { const k = i / 20, x = lerp(x0, x1, k), y = y0 + Math.sin(k * Math.PI) * 120; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke(); for (let i = 0; i < 10; i++) { const k = (i + .5) / 10, x = lerp(x0, x1, k), y = y0 + Math.sin(k * Math.PI) * 120, sw = Math.sin(t * 4 + i) * 6; path(ctx, [[x - 22, y], [x + 22, y], [x + sw, y + 52]]); fillStroke(ctx, ['#c0392b', '#e8c04a', '#2a63a8'][i % 3], 4); } }
}
// a stone university front
function university(ctx, t, cam) {
  applyCam(ctx, cam, .05); drawSkyStops(ctx, SKIES.sepia, -500, 1100);
  applyCam(ctx, cam, .1); drawCloud(ctx, 150 + t * 8, 260, 110, 7); drawCloud(ctx, 860 + t * 6, 180, 80, 8);
  applyCam(ctx, cam, .3); drawTree(ctx, -40, 1080, 1.4, t, { seed: 5 }); drawTree(ctx, 1130, 1080, 1.5, t, { seed: 9 });
  applyCam(ctx, cam, 1);
  rrect(ctx, 40, 360, 1000, 760, 0); fillStroke(ctx, '#e4d8c0', 7); fillBricks(ctx, 44, 364, 992, 752, '#dcccae', '#c9b894', .9);
  path(ctx, [[0, 370], [540, 150], [1080, 370]]); fillStroke(ctx, '#ece2cc', 7); path(ctx, [[110, 340], [540, 200], [970, 340]]); fillStroke(ctx, '#ddd0b4', 5);
  rrect(ctx, -20, 340, 1120, 50, 6); fillStroke(ctx, '#efe6d2', 6); text(ctx, 'UNIVERSITY', 540, 450, 70, '#5a4632', null, 0, 'Lora', 700);
  for (let i = 0; i < 6; i++) { const x = 120 + i * 168; rrect(ctx, x - 34, 500, 68, 560, 6); fillStroke(ctx, '#f4ecda', 6); ctx.fillStyle = 'rgba(60,40,20,.15)'; ctx.fillRect(x + 6, 504, 26, 552); for (let k = 0; k < 4; k++) line(ctx, x - 20 + k * 13, 520, x - 20 + k * 13, 1040, 3, 'rgba(120,100,70,.35)'); rrect(ctx, x - 46, 480, 92, 30, 4); fillStroke(ctx, '#efe6d2', 5); }
  rrect(ctx, 440, 760, 200, 300, 100); fillStroke(ctx, '#4a2e1e', 7);
  for (let i = 0; i < 4; i++) { rrect(ctx, -100 - i * 30, 1060 + i * 40, 1280 + i * 60, 44, 4); fillStroke(ctx, '#d9ccb0', 5); }
  ctx.fillStyle = '#7dba5a'; ctx.fillRect(-900, 1220, 2900, 1400); drawGrass(ctx, 1222, -400, 1500, t, { h: 50, dens: 10, flowers: true, depth: 1400 });
}

// ---------- shots ----------
const SHOTS = [];
const CARDS = [['#e0392f', -360], ['#2f63c9', -120], ['#3fa35b', 120], ['#ffd23a', 360]];
// the hook street (shared with the loop ending: S18 plays the seconds just before it)
const HOOK_CARS = [{ lane: 1, x0: -200, v: 1150, kind: 'taxi' }, { lane: 1, x0: 650, v: 1150, kind: 'taxi' }, { lane: 0, x0: 300, v: 700, kind: 'taxi' }, { lane: 0, x0: 1100, v: 700, kind: 'sedan', col: '#3a8ad8' }, { lane: 0, x0: -300, v: 700, kind: 'taxi' }];
function hookScene(ctx, lt, t) {
  const cam = camAdd({ x: 540, y: 1060, z: 1.06 + lt * .05, r: 0 }, camHand(lt, 4), camOrbit(lt, -1.2, 2.4, 90));
  street(ctx, lt, cam, { crosswalk: 1300 });
  applyCam(ctx, cam, 1); traffic(ctx, lt, HOOK_CARS);
  const fly = lt > .55;
  for (let i = 0; i < 4; i++) { const k = clamp(lt - .55), px = 760 + i * 70, py = 1620 + (i % 2) * 30; if (!fly) drawPigeon(ctx, px, py, .9, lt, { ph: i, flip: i % 2 ? -1 : 1 }); else drawPigeon(ctx, px + k * 200 * (i % 2 ? -1 : 1), py - k * k * 900 - k * 300, .9, lt, { fly: true, ph: i }); }
  const wave = Math.sin(lt * 12) * .18;
  drawStick(ctx, C(NYER_OLD, { x: 380, y: 2080, s: 1120, t: lt, arms: { L: [.35, -.3], R: [2.3 + wave, .45] }, face: { eyes: 'excited', mouth: 'shout', look: [.9, -.3] }, headTilt: -.07 }));
  popText(ctx, 'TAXI!', 600, 520, 150, lt, .18, { rot: -.08 });
  motionStreaks(ctx, lt, .3, 1);
}
SHOTS.push({ start: 0, end: 1.62, tr: 'cut', draw(ctx, lt, t) { hookScene(ctx, lt, t); } });
// S1 — "And it's the law!"  (cop, crash zoom on "law", a New Yorker reacts in the foreground)
SHOTS.push({ start: 1.62, end: 2.58, tr: 'zoom', draw(ctx, lt, t) {
  const hit = .54;
  const cam = camAdd({ x: 560, y: 980, z: 1.15, r: 0 }, camHand(t, 3), camCrash(lt, hit - .1, .18), camKick(lt, [hit], 34), camDutch(lt, hit, -.06));
  layer(ctx, c => { street(c, t, cam, {}); applyCam(c, cam, 1); traffic(c, t, HOOK_CARS); }, 'blur(6px)');
  applyCam(ctx, cam, 1);
  drawStick(ctx, C(COP, { x: 600, y: 2150, s: 1350, t, talk: true, arms: { L: [.9, -2.1], R: lt > .3 ? [1.75, -.15] : [2.6, .3] }, prop: HOLD.whistle(), face: { eyes: lt > hit ? 'angry' : 'normal', browAng: .35, look: [0, .1] }, headTilt: lt > hit ? .05 : 0 }));
  applyCam(ctx, cam, 1.25); drawStick(ctx, C(NYER_OLD, { x: 60, y: 2350, s: 1100, t, face: lt > hit ? { eyes: 'shock', mouth: 'o' } : { eyes: 'smug', mouth: 'smirk' }, arms: { L: [.3, -.2], R: [2.7, .4] } }));
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  popText(ctx, 'BY LAW', 540, 420, 160, lt, hit, { col: '#fff', box: '#d42a2a', rot: -.12, sw: 0 });
  impact(ctx, 860, 520, lt - hit, 160);
} });
// S2 — "Back in 1915,"  a 1915 passer-by hurries through 1915: tracking shot, old cars, dust from his boots
SHOTS.push({ start: 2.58, end: 4.12, tr: 'whip', grade: SEPIA, draw(ctx, lt, t) {
  const fx = -150 + lt * 720, g = sprint(t);
  const cam = camAdd(camFollow(fx, 1060, 720, { z: 1.05, lead: 160 }), camHand(t, 5), { r: -.03 });
  street(ctx, t, cam, { old: true });
  applyCam(ctx, cam, 1);
  traffic(ctx, t, [{ lane: 1, x0: 100, v: 260, kind: 'old' }, { lane: 0, x0: 700, v: 220, kind: 'old', col: '#2a2830' }, { lane: 0, x0: -100, v: 220, kind: 'old' }], { old: true });
  for (let i = 0; i < 3; i++) { const ph = (t * 3 + i / 3) % 1; puff(ctx, fx - 120 - ph * 240, 1880 - ph * 40, 30 + ph * 50, 0, '#e8dcc6', 50 + i, (1 - ph) * .8); }
  drawStick(ctx, C(GENT, { x: fx, y: 1900, s: 880, t, gait: g, face: { eyes: 'determined', mouth: 'grin' }, prop: HOLD.briefcase('L') }));
  applyCam(ctx, cam, 1.6); drawStreetLamp(ctx, 1500, 2200, 700, 0);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  popText(ctx, '1915', 540, 470, 230, lt, .3, { col: '#fff4d6', font: 'Lora', rot: -.05 });
  motionStreaks(ctx, t, .4, -1); flashFrame(ctx, (Math.sin(t * 40) * .5 + .5) * .05);
} });
// S3 — "a Chicago car salesman named John Hertz had a problem."  crane down onto Hertz, a passer-by watches from the back
SHOTS.push({ start: 4.12, end: 7.40, tr: 'whip', grade: SEPIA, draw(ctx, lt, t) {
  const prob = 2.92;
  const cam = camAdd(camKeys(lt, [[0, { x: 540, y: 820, z: .95 }], [1.2, { y: 1050, z: 1.02 }], [prob, { z: 1.06 }], [prob + .25, { z: 1.22 }, backOut]]), camHand(t, 3), camDutch(lt, prob, .05));
  carLot(ctx, t, cam);
  applyCam(ctx, cam, 1);
  drawCar(ctx, 160, 1250, .8, t, { kind: 'old', dist: 0, bounce: 0 }); drawCar(ctx, 900, 1270, .85, t, { kind: 'old', col: '#2a2830', dist: 0, bounce: 0, dir: -1 });
  drawStick(ctx, C(GENT, { x: 960, y: 1240, s: 420, flip: -1, t, lean: -.08, arms: { L: [.9, -2.2], R: [.3, -.2] }, face: lt > prob ? { eyes: 'worried', mouth: 'wavy' } : { eyes: 'smug', mouth: 'smirk', look: [-.8, .2] } }));
  const sad = lt > prob;
  drawStick(ctx, C(HERTZ, { x: 540, y: 2020, s: 1120, t, arms: sad ? { L: [.15, -.05], R: [.15, -.05] } : { L: [.9, -2.2], R: lt < 1.6 ? [.9, -2.2] : [2.3, .5] }, face: sad ? { eyes: 'wide', mouth: 'wavy', browAng: -.4, browUp: 1, flush: 'blue', flushAmt: .45 } : { eyes: 'normal', mouth: lt > 1.6 ? 'grin' : 'smile', browOne: 1 }, headTilt: sad ? .08 : -.04, lean: sad ? .04 : 0 }));
  if (sad) { sweatDrop(ctx, 760, 1020 + (lt - prob) * 80, 40, clamp((lt - prob) * 4)); sweatDrop(ctx, 330, 1060 + (lt - prob) * 60, 30, clamp((lt - prob - .15) * 4)); }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  popText(ctx, 'CHICAGO', 260, 300, 70, lt, .15, { col: '#fff', box: '#3a2a20', sw: 0, out: 1.5 });
  popText(ctx, 'JOHN HERTZ', 540, 300, 96, lt, 1.8, { col: '#fff4d6', box: '#a3281f', sw: 0, out: 2.8 });
  popText(ctx, 'PROBLEM', 540, 820, 130, lt, prob, { col: '#ff4a3a', rot: .06 });
} });
// S4 — "His lot was packed with used cars nobody wanted."  a passer-by walks the rows, the camera trucks with him
SHOTS.push({ start: 7.40, end: 9.80, tr: 'whip', grade: SEPIA, draw(ctx, lt, t) {
  const fx = 120 + lt * 260;
  const cam = camAdd({ x: 360 + lt * 230, y: 1000, z: .92 + lt * .03, r: 0 }, camHand(t, 3));
  carLot(ctx, t, cam);
  applyCam(ctx, cam, 1);
  const rows = [[1150, .55, -400, 290], [1330, .7, -500, 360], [1560, .9, -560, 470]];
  rows.forEach(([y, s, x0, dx], ri) => { for (let i = 0; i < 6; i++) { const x = x0 + i * dx + (ri % 2) * dx / 2; drawCar(ctx, x, y, s, t, { kind: 'old', col: ['#1d1c22', '#2a2830', '#232129'][i % 3], dist: 0, bounce: 0, dir: i % 2 ? -1 : 1 }); rrect(ctx, x - 50 * s, y - 330 * s, 100 * s, 50 * s, 6); fillStroke(ctx, '#fff4d6', 4); text(ctx, 'SALE', x, y - 305 * s, 30 * s, '#c0392b', null, 0, 'Poppins', 700); } });
  drawStick(ctx, C(HERTZ, { x: 1150, y: 1500, s: 520, t, flip: -1, arms: { L: [.2, -.1], R: [1.1, -1.9] }, face: { eyes: 'half', mouth: 'frown', browAng: -.3, look: [-.6, 0] }, lean: -.05 }));
  const fa = t * 7; circle(ctx, 1150 + Math.cos(fa) * 100, 1040 + Math.sin(fa * 1.3) * 30, 7); ctx.fillStyle = INK; ctx.fill();
  const tx = -200 + lt * 520, ty = 1980 - Math.abs(Math.sin(lt * 5)) * 60; ctx.save(); ctx.translate(tx, ty); ctx.rotate(lt * 6); ctx.strokeStyle = '#8a6a3a'; ctx.lineWidth = 6; for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.arc(0, 0, 40 + i * 6, i, i + 3.5); ctx.stroke(); } ctx.restore();
  drawStick(ctx, C(GENT, { x: fx, y: 1960, s: 820, t, gait: walk(t, { speed: 7.5 }), arms: { L: walk(t).arms.L, R: [1.6, -.4] }, prop: null, face: { eyes: 'think', mouth: 'flat', look: [.8, .3] } }));
} });
// S5 — "So he turned them into taxis!"  a rider pops up behind the car
SHOTS.push({ start: 9.80, end: 11.40, tr: 'whip', grade: SEPIA, draw(ctx, lt, t) {
  const land = 1.0;
  const cam = camAdd({ x: 560, y: 1180, z: 1.15, r: 0 }, camHand(t, 3), camPunch(lt, land, .14), camKick(lt, [land], 26));
  carLot(ctx, t, cam);
  applyCam(ctx, cam, 1);
  const peek = kf(lt, [[land, 0], [land + .25, 1, backOut]]);
  drawStick(ctx, C(RIDER, { x: 950, y: 1640 + (1 - peek) * 300 + jumpPose(clamp((lt - land) / .6)).bob * 400, s: 620, flip: -1, t, arms: { L: [2.6, .4], R: [2.6, .4] }, face: { eyes: 'excited', mouth: 'open' } }));
  const sq = lt > land ? kf(lt, [[land, .9], [land + .3, 1, backOut]]) : 1;
  drawCar(ctx, 690, 1700, 1.25, t, { kind: 'old', dist: 0, bounce: 0, squash: sq });
  const roofY = 1700 - 52 * 1.25 - 245 * 1.25 * sq;
  const sy = lt < land ? kf(lt, [[0, 900], [.55, 760], [land, roofY - 25, easeIn]]) : roofY - 25;
  rrect(ctx, 610, sy - 40, 160, 50, 10); fillStroke(ctx, '#fff8e0', 6); text(ctx, 'TAXI', 690, sy - 14, 36, '#1a1a1f', null, 0, 'Poppins', 700);
  drawStick(ctx, C(HERTZ, { x: 300, y: 2000, s: 980, t, arms: { L: [.35, -.15], R: lt < land ? { ik: [(690 - 300) / 980 * .9, (sy - 2000) / 980 * 1.0] } : [2.4, .5] }, armLen: 1.25, face: lt > land ? { eyes: 'happy', mouth: 'grin' } : { eyes: 'normal', mouth: 'smirk', browOne: 1, look: [.8, -.3] } }));
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  impact(ctx, 640, 520, lt - land, 190, { word: 'TAXI!' });
  sparkle(ctx, 820, 640, 70 * kf(lt, [[land + .1, 0], [land + .25, 1], [land + .6, 0]]), 1);
} });
// S6 — "But the streets were a sea of black cars."  a passer-by runs along the curb looking for it; tilted tracking shot that pulls wide
SHOTS.push({ start: 11.40, end: 13.40, tr: 'whip', grade: SEPIA, draw(ctx, lt, t) {
  const fx = 100 + lt * 420;
  const cam = camAdd(camFollow(fx, 1180, 420, { z: kf(lt, [[0, 1.3], [2, .95]]), lead: 120 }), camHand(t, 4), { r: .04 });
  street(ctx, t, cam, { old: true });
  applyCam(ctx, cam, 1);
  const cars = []; for (let i = 0; i < 6; i++) { cars.push({ lane: 0, x0: i * 390, v: 210, kind: 'old', col: i % 2 ? '#1d1c22' : '#2a2830' }); cars.push({ lane: 1, x0: i * 420 + 100, v: 240, kind: 'old', col: i % 2 ? '#232129' : '#1d1c22' }); }
  traffic(ctx, t, cars, { old: true });
  const hx = wrap(320 + 240 * t, -700, 1800); rrect(ctx, hx - 60, 1450 - 52 - 290, 120, 40, 8); fillStroke(ctx, '#fff8e0', 5); text(ctx, 'TAXI', hx, 1450 - 52 - 270, 28, '#1a1a1f', null, 0, 'Poppins', 700);
  drawCrowd(ctx, 2000, t, { n: 4, s: 520, seed: 22 });
  drawStick(ctx, C(GENT, { x: fx, y: 1960, s: 760, t, gait: run(t, { speed: 13 }), face: { eyes: 'worried', mouth: 'wavy', look: [.3, -.3] }, headTilt: Math.sin(t * 4) * .08 }));
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  popMark(ctx, '?', 720, 640, lt, .8, 170);
} });
// S7 — "How do you make yours pop?"  Hertz's thinking pose, slow push + focus pull
SHOTS.push({ start: 13.40, end: 14.76, tr: 'zoom', grade: SEPIA, draw(ctx, lt, t) {
  const cam = camAdd({ x: 540, y: 1000, z: 1.2 + lt * .14, r: -.02 + lt * .02 }, camHand(t, 3));
  rackFocus(ctx, .6, c => carLot(c, t, cam));
  applyCam(ctx, cam, 1);
  drawStick(ctx, C(HERTZ, { x: 520, y: 2180, s: 1450, t, arms: { L: [.3, -.25], R: { ik: [.03, -.68], bend: -1 } }, face: { eyes: 'think', mouth: 'o' }, headTilt: -.08 }));
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const cols = ['#e0392f', '#2f63c9', '#3fa35b', '#7a4bc4']; const ci = Math.floor(lt * 6) % 4;
  bubble(ctx, 790, 380, 220, lt - .15, c => { c.save(); c.scale(.0042, .0042); drawCar(c, 0, 90, 1, 0, { kind: 'old', col: cols[ci], dist: 0, bounce: 0 }); c.restore(); text(c, '?', .9, -.5, .7, '#ffd23a', INK, .1, 'Poppins', 700); }, [640, 720]);
} });
// S8 — "The story goes, he asked a university"  Hertz walks up the steps
SHOTS.push({ start: 14.76, end: 16.70, tr: 'whip', grade: SEPIA, draw(ctx, lt, t) {
  const cam = camAdd(camKeys(lt, [[0, { x: 420, y: 820, z: .9 }], [1.9, { x: 560, y: 960, z: 1.0 }]]), camHand(t, 3));
  university(ctx, t, cam);
  applyCam(ctx, cam, 1);
  const hx = kf(lt, [[0, -200], [1.0, 260]], x => x), walking = lt < 1.0;
  drawStick(ctx, C(PROF, { x: 800, y: 1690, s: 720, flip: -1, t, arms: { L: [.3, -.1], R: [1.1, -1.9] }, prop: HOLD.swatch('#ffd23a'), face: { eyes: 'normal', mouth: lt > 1.2 ? 'smile' : 'o', look: [.7, 0], browUp: lt > 1.2 ? 1 : 0 } }));
  drawStick(ctx, C(HERTZ, { x: hx, y: 1700, s: 700, t, gait: walking ? walk(t) : null, arms: walking ? undefined : { L: [.3, -.1], R: [1.5, -.4] }, talk: !walking, face: { eyes: 'normal', look: [.8, 0] } }));
  const fx = kf(lt, [[0, -450], [1.3, 60]], x => x), fw = lt < 1.3;
  drawStick(ctx, C(HERTZ, { x: fx, y: 1900, s: 820, t, gait: fw ? walk(t, { speed: 9 }) : null, prop: HOLD.briefcase('L'), face: fw ? { eyes: 'normal', mouth: 'smile' } : { eyes: 'smug', mouth: 'smirk', look: [.9, 0] } }));
  ctx.setTransform(1, 0, 0, 1, 0, 0); popMark(ctx, '!', 820, 760, lt, 1.25, 120);
} });
// S8b — "which color you can spot from the farthest away."  the student looks through binoculars; vertigo dolly on the cards
SHOTS.push({ start: 16.70, end: 19.05, tr: 'whip', grade: { sepia: .25, sat: 1.0, warm: .08 }, draw(ctx, lt, t) {
  const base = camAdd({ x: 540, y: 960, z: 1.0, r: 0 }, camHand(t, 3));
  const v = camVertigo(lt, .3, 2.2, base, .35);
  applyCam(ctx, v.bg, .05); drawSkyStops(ctx, SKIES.day, -500, 1000);
  applyCam(ctx, v.bg, .15); drawMountains(ctx, 880, { layers: [['#8aa0c4', 300, 1], ['#7a90b6', 220, 2]], sky: '#e9f6fb', snow: false }); drawCloud(ctx, 200 + t * 6, 300, 90, 4);
  applyCam(ctx, v.bg, .4); drawTree(ctx, 60, 900, .5, t, { seed: 2 }); drawTree(ctx, 980, 905, .55, t, { seed: 6 });
  applyCam(ctx, v.bg, 1); drawGrass(ctx, 880, -600, 1700, t, { h: 30, dens: 14, depth: 1200, wind: .6 });
  path(ctx, [[500, 880], [580, 880], [1100, 1920], [-20, 1920]]); ctx.fillStyle = '#b9a688'; ctx.fill();
  const fade = clamp((lt - .5) / 1.4);
  CARDS.forEach(([col, dx], i) => { const y = 915; const far = 1 - (i === 3 ? 0 : fade); const xx = 540 + dx * .42; line(ctx, xx, y, xx, y - 100, 6, '#7a5a3a'); rrect(ctx, xx - 55, y - 200, 110, 100, 8); ctx.fillStyle = i === 3 ? col : mix(col, '#dfe8ee', 1 - far); ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = mix('#221c22', '#dfe8ee', i === 3 ? 0 : fade * .8); ctx.stroke(); });
  if (lt > 1.5) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(540 + 360 * .42, 765, 5, 540 + 360 * .42, 765, 160); g.addColorStop(0, `rgba(255,230,90,${.6 * clamp(lt - 1.5)})`); g.addColorStop(1, 'rgba(255,230,90,0)'); ctx.fillStyle = g; ctx.fillRect(400, 600, 400, 400); ctx.restore(); }
  applyCam(ctx, v.fg, 1);
  drawStick(ctx, C(STUDENT, { x: 300, y: 2250, s: 1350, t, arms: { L: { ik: [.2, -.78], bend: -1 }, R: { ik: [.16, -.8], bend: -1 } }, prop: HOLD.binoculars(), face: { eyes: lt > 1.6 ? 'excited' : 'determined', mouth: lt > 1.6 ? 'open' : 'flat' } }));
  ctx.setTransform(1, 0, 0, 1, 0, 0); popText(ctx, 'FARTHEST?', 640, 330, 100, lt, .9, { col: '#fff', box: '#2a63a8', sw: 0, out: 2.1 });
} });
// S9 — "The winner? Yellow!"  the student jumps for joy
SHOTS.push({ start: 19.05, end: 20.10, tr: 'flash', draw(ctx, lt, t) {
  const hit = .63;
  ctx.setTransform(1, 0, 0, 1, 0, 0); const g = ctx.createRadialGradient(540, 820, 50, 540, 960, 1300); g.addColorStop(0, lt > hit ? '#fff1a8' : '#3a3550'); g.addColorStop(1, lt > hit ? '#ff9a1a' : '#121020'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  const cam = camAdd({ x: 540, y: 960, z: 1, r: 0 }, camPunch(lt, hit, .15), camKick(lt, [hit], 30), camDutch(lt, hit, -.05)); applyCam(ctx, cam, 1);
  if (lt > hit) { ctx.save(); ctx.globalAlpha = .35; ctx.translate(540, 820); ctx.rotate(t * .4); for (let i = 0; i < 16; i++) { ctx.rotate(TAU / 16); path(ctx, [[-70, 0], [70, 0], [0, 1500]]); ctx.fillStyle = '#fff'; ctx.fill(); } ctx.restore(); }
  else for (let i = 0; i < 4; i++) { const a = lt * 9 + i * TAU / 4; rrect(ctx, 540 + Math.cos(a) * 280 - 90, 820 + Math.sin(a) * 140 - 120, 180, 240, 14); fillStroke(ctx, CARDS[i][0], 8); }
  if (lt > hit) { const sc = backOut(clamp((lt - hit) / .2)); ctx.save(); ctx.translate(540, 760); ctx.scale(sc, sc); ctx.rotate(-.05); rrect(ctx, -170, -230, 340, 460, 26); fillStroke(ctx, '#ffd23a', 12); rrect(ctx, -135, -195, 270, 300, 14); fillStroke(ctx, '#ffe36a', 6); text(ctx, '#1', 0, 170, 90, INK, null, 0, 'Poppins', 700); ctx.restore(); }
  const jp = jumpPose(clamp((lt - hit + .2) / .7));
  drawStick(ctx, C(STUDENT, { x: 780, y: 2050, s: 900, t, legs: jp.legs, arms: lt > hit ? jp.arms : { L: [.4, -.5], R: [.4, -.5] }, bob: jp.bob, squash: jp.squash, face: lt > hit ? { eyes: 'excited', mouth: 'open' } : { eyes: 'determined', mouth: 'wavy' } }));
  confetti(ctx, 540, 760, lt, hit, 90);
  ctx.setTransform(1, 0, 0, 1, 0, 0); popText(ctx, 'YELLOW!', 540, 300, 170, lt, hit, { col: '#ffd23a' });
} });
// S10 — "He painted every cab,"
SHOTS.push({ start: 20.10, end: 21.30, tr: 'whip', grade: { sepia: .2, warm: .08 }, draw(ctx, lt, t) {
  const cam = camAdd(camKeys(lt, [[0, { x: 380, y: 1050, z: 1.05 }], [1.2, { x: 700, z: .98 }]], x => x), camHand(t, 3));
  applyCam(ctx, cam, .2); ctx.fillStyle = '#c9b79a'; ctx.fillRect(-900, -900, 2900, 2000); fillBricks(ctx, -900, -900, 2900, 1880, '#9a5a40', '#d8c6a4', .8);
  applyCam(ctx, cam, 1); ctx.fillStyle = '#8a7a66'; ctx.fillRect(-900, 980, 2900, 1700); ctx.fillStyle = 'rgba(0,0,0,.15)'; ctx.fillRect(-900, 980, 2900, 30);
  const edge = kf(lt, [[0, -300], [1.1, 1500]], x => x);
  const cars = [[250, 1330, .85], [820, 1330, .85], [520, 1760, 1.15]];
  for (const [x, y, s] of cars) {
    drawCar(ctx, x, y, s, t, { kind: 'old', dist: 0, bounce: 0 });
    ctx.save(); ctx.beginPath(); ctx.rect(-900, 0, edge + 900, 2500); ctx.clip(); drawCar(ctx, x, y, s, t, { kind: 'old', col: '#ffc61a', dist: 0, bounce: 0 }); ctx.restore();
  }
  for (let i = 0; i < 6; i++) { const dx = edge - 30, dy = 900 + i * 160, len = (t * 300 + i * 40) % 120; line(ctx, dx, dy, dx, dy + len, 14, '#ffc61a'); }
  drawStick(ctx, C(HERTZ, { x: edge - 60, y: 2050, s: 900, t, legs: walkLegs(t, 12), arms: { L: walkArms(t, 12).L, R: [2.0 + Math.sin(t * 14) * .3, -.4] }, prop: HOLD.roller('#ffc61a'), face: { eyes: 'happy', mouth: 'grin' }, bob: -Math.abs(Math.sin(t * 12)) * .015 }));
} });
// S10b — "and riders spotted him instantly."
SHOTS.push({ start: 21.30, end: 22.95, tr: 'cut', grade: { sepia: .3, warm: .08 }, draw(ctx, lt, t) {
  const hh = handheld(t, 3); const cam = { x: 540 + hh[0], y: 1180 + hh[1], z: kf(lt, [[0, 1.05], [1.6, 1.15]]), r: 0 };
  street(ctx, t, cam, { old: true });
  applyCam(ctx, cam, 1);
  traffic(ctx, t, [{ lane: 0, x0: 200, v: 210, kind: 'old' }, { lane: 0, x0: 900, v: 210, kind: 'old', col: '#2a2830' }], { old: true });
  const cx = kf(lt, [[0, -400], [.9, 540, easeOut]]);
  drawCar(ctx, cx, 1450, 1.0, t, { kind: 'old', col: '#ffc61a', dist: cx, bounce: lt > .9 ? 0 : null }); rrect(ctx, cx - 60, 1450 - 52 - 290, 120, 40, 8); fillStroke(ctx, '#fff8e0', 5); text(ctx, 'TAXI', cx, 1450 - 52 - 270, 28, '#1a1a1f', null, 0, 'Poppins', 700);
  if (lt < .95) exhaust(ctx, cx - 230, 1410, t, 1);
  const seen = lt > .7;
  [[120, 1950, 'L'], [800, 1960, 'L'], [1000, 2010, 'R']].forEach(([x, y], i) => { const run = seen ? clamp((lt - .7 - i * .08) * 1.5) : 0; drawStick(ctx, Object.assign({ hat: 'none', belt: false }, CROWD_LOOKS[i * 2 % 8], { x: x + (540 - x) * run * .25, y, s: 640, t, live: i + 9, legs: run > 0 ? walkLegs(t, 14) : undefined, arms: seen ? { L: [.35, -.15], R: [2.7 + Math.sin(t * 12 + i) * .2, .2] } : undefined, face: seen ? { eyes: 'star', mouth: 'grin' } : { eyes: 'normal', mouth: 'smile', look: [-.8, 0] } })); });
  { const rk = clamp((lt - .7) * 1.3); drawStick(ctx, C(RIDER, { x: 420 + rk * 60, y: 2010, s: 700, t, gait: rk > 0 && rk < 1 ? run(t) : null, arms: lt > .7 ? { L: [.35, -.2], R: [2.7 + Math.sin(t * 12) * .2, .3] } : undefined, face: lt > .7 ? { eyes: 'star', mouth: 'open' } : { eyes: 'normal', mouth: 'smile', look: [-.8, 0] } })); }
  ctx.setTransform(1, 0, 0, 1, 0, 0); for (let i = 0; i < 3; i++) popMark(ctx, '!', 220 + i * 300, 1000 - i * 30, lt, .75 + i * .07, 120);
} });
// S11 — "Ka-ching!"
SHOTS.push({ start: 22.95, end: 23.80, tr: 'whip', draw(ctx, lt, t) {
  const hit = .17, k = kick(lt, [hit], 24), hh = handheld(t, 3), spin = camOrbit(lt, 0, .85, 80);
  ctx.setTransform(1, 0, 0, 1, 0, 0); const g = ctx.createRadialGradient(540, 900, 60, 540, 960, 1200); g.addColorStop(0, '#d9ffcf'); g.addColorStop(1, '#2f9a4a'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  const cam = { x: 540 + hh[0] + k[0] + spin.x, y: 980 + hh[1] + k[1], z: 1.1 + lt * .1 + spin.z, r: spin.r }; applyCam(ctx, cam, 1);
  drawMoneyRain(ctx, lt + .4, 26, -100, 1200, -500, 700);
  drawStick(ctx, C(HERTZ, { x: 540, y: 2120, s: 1250, t, arms: { L: [2.5, .4], R: [2.5, .4] }, prop: HOLD.bill(3), face: { eyes: 'dollar', mouth: 'grin' } }));
  ctx.setTransform(1, 0, 0, 1, 0, 0); popText(ctx, 'KA-CHING!', 540, 330, 150, lt, hit, { col: '#7dff6b', rot: -.07 });
} });
// S12 — "But New York had its own problem."  rainy 1960s night; a New Yorker under an umbrella, slow push
const FIFTIES = [{ lane: 0, x0: 200, v: 420, kind: 'fin', col: '#e0566e' }, { lane: 0, x0: 1000, v: 420, kind: 'fin', col: '#5ab0e0' }, { lane: 1, x0: -100, v: 480, kind: 'fin', col: '#f2f2ea' }, { lane: 1, x0: 800, v: 480, kind: 'sedan', col: '#3fa35b' }];
SHOTS.push({ start: 23.80, end: 25.40, tr: 'cut', grade: { warm: .02, sat: 1.15, glow: .45 }, draw(ctx, lt, t) {
  const cam = camAdd(camKeys(lt, [[0, { x: 540, y: 900, z: .95 }], [1.6, { y: 1120, z: 1.12 }]]), camHand(t, 3));
  street(ctx, t, cam, { night: true });
  applyCam(ctx, cam, 1); traffic(ctx, t, FIFTIES, { night: true, wet: true });
  drawStick(ctx, C(LADY, { x: 560, y: 2080, s: 1150, t, arms: { L: [.3, -.3], R: [1.6, -1.6] }, prop: HOLD.umbrella('#e0392f'), face: { eyes: 'worried', mouth: 'wavy', look: [.8, 0] }, headTilt: .05 }));
  applyCam(ctx, cam, 1); drawRain(ctx, t, 1.1, .2); drawSplashes(ctx, t, 1500);
  ctx.setTransform(1, 0, 0, 1, 0, 0); popText(ctx, 'NEW YORK', 300, 280, 80, lt, .15, { col: '#fff', box: '#d42a8a', sw: 0 }); popText(ctx, '1960s', 720, 300, 80, lt, .3, { col: '#1a1a1f', box: '#ffd23a', sw: 0, rot: .06 });
} });
// S13 — "Fake cabs, everywhere!"  the camera orbits a dizzy New Yorker while fake cabs splash past
const FAKES = [{ lane: 1, x0: -400, v: 1000, kind: 'fin', col: '#e0392f', sign: 'TAXY', driver: C(SHADY, { face: { mouth: 'smirk' } }) }, { lane: 1, x0: 500, v: 1000, kind: 'sedan', col: '#3fa35b', sign: 'TAKSI', driver: C(SHADY, { hatCol: '#7a4bc4', face: { mouth: 'grin' } }) }, { lane: 0, x0: 200, v: 900, kind: 'fin', col: '#ff8a1a', sign: 'CAB?', driver: SHADY }, { lane: 0, x0: 1100, v: 900, kind: 'sedan', col: '#9a5ad8', sign: 'TAXl', driver: SHADY }];
SHOTS.push({ start: 25.40, end: 26.68, tr: 'whip', grade: { warm: .02, sat: 1.15, glow: .45 }, draw(ctx, lt, t) {
  const cam = camAdd({ x: 540, y: 1150, z: 1.0, r: 0 }, camHand(t, 5), camOrbit(lt, 0, 1.28, 260, -1));
  street(ctx, t, cam, { night: true });
  applyCam(ctx, cam, 1); traffic(ctx, t, FAKES, { night: true, wet: true });
  for (const c of FAKES) { const dir = c.lane ? 1 : -1, x = wrap(c.x0 + dir * c.v * t, -700, 1800), y = c.lane ? 1450 : 1235, s = c.lane ? 1 : .78; ctx.save(); ctx.translate(x + 40 * dir, y - 150 * s); ctx.rotate(-.15); text(ctx, 'FAKE', 0, 0, 70 * s, '#ff3b3b', '#fff', 10 * s, 'Poppins', 700); ctx.restore(); }
  const spin = Math.sin(t * 9) * .9;
  drawStick(ctx, C(LADY, { x: 560, y: 2080, s: 1150, t, flip: Math.sin(t * 4.5) > 0 ? 1 : -1, arms: { L: [2.6, .3], R: [1.6, -1.6] }, prop: HOLD.umbrella('#e0392f'), face: { eyes: 'spiral', mouth: 'o', look: [spin, 0] }, headTilt: spin * .12 }));
  applyCam(ctx, cam, 1); drawRain(ctx, t, 1.1, .2);
  ctx.setTransform(1, 0, 0, 1, 0, 0); popMark(ctx, '?', 300, 700, lt, .2, 150); popMark(ctx, '?', 800, 650, lt, .35, 130, '#7dff6b');
} });
// S14 — "So in the sixties, the city said: real cabs? Yellow only!"  a New Yorker watches City Hall
SHOTS.push({ start: 26.68, end: 29.80, tr: 'whip', draw(ctx, lt, t) {
  const card = 1.48, bang = 2.6;
  const cam = camAdd(camKeys(lt, [[0, { x: 640, y: 1100, z: 1.05 }], [2.2, { x: 540, y: 1000, z: 1.0 }]]), camHand(t, 3), camPunch(lt, bang, .1), camKick(lt, [bang], 30));
  applyCam(ctx, cam, .05); drawSkyStops(ctx, SKIES.day, -500, 1000);
  applyCam(ctx, cam, .3); drawSkyline(ctx, 900, { col: '#9fb3d6', h: 700, seed: 44 });
  applyCam(ctx, cam, 1);
  rrect(ctx, -100, 420, 1280, 700, 0); fillStroke(ctx, '#ece6da', 7); text(ctx, 'CITY HALL', 540, 520, 70, '#3a3a48', null, 0, 'Lora', 700);
  for (let i = 0; i < 7; i++) { rrect(ctx, 0 + i * 165, 580, 60, 540, 6); fillStroke(ctx, '#f6f2ea', 5); }
  for (const fx of [160, 920]) { line(ctx, fx, 1100, fx, 640, 8, '#8a8a90'); ctx.beginPath(); ctx.moveTo(fx, 650); for (let i = 0; i <= 6; i++) ctx.lineTo(fx + i * 26, 650 + Math.sin(t * 5 + i) * 8); ctx.lineTo(fx + 156, 760); for (let i = 6; i >= 0; i--) ctx.lineTo(fx + i * 26, 760 + Math.sin(t * 5 + i) * 8); ctx.closePath(); fillStroke(ctx, '#2a63c8', 5); ctx.save(); ctx.clip(); for (let j = 0; j < 6; j++) { ctx.fillStyle = j % 2 ? '#fff' : '#e0392f'; ctx.fillRect(fx, 650 + j * 19, 160, 19); } ctx.fillStyle = '#2a63c8'; ctx.fillRect(fx, 640, 70, 60); ctx.restore(); }
  ctx.fillStyle = '#c9c3ba'; ctx.fillRect(-900, 1110, 2900, 1500);
  drawStick(ctx, C(MAYOR, { x: 540, y: 1720, s: 900, t, talk: true, arms: { L: lt > card ? [2.0, -.3] : [.3, -.1], R: lt > bang - .25 ? (lt < bang ? [2.9, .2] : [1.5, -.2]) : [1.2, -.6] }, prop: HOLD.gavel(), face: { eyes: lt > bang ? 'angry' : 'normal', browAng: .25 } }));
  rrect(ctx, 260, 1300, 560, 420, 14); fillStroke(ctx, '#7a4a2c', 7); rrect(ctx, 300, 1340, 480, 80, 8); fillStroke(ctx, '#2a63c8', 5); star5(ctx, 540, 1380, 28, 0, '#fff');
  circle(ctx, 540, 1110, 22); fillStroke(ctx, '#2a2a30', 5); line(ctx, 540, 1130, 540, 1300, 8);
  if (lt > card) { const sc = backOut(clamp((lt - card) / .25)); ctx.save(); ctx.translate(880, 880); ctx.scale(sc, sc); ctx.rotate(.08); rrect(ctx, -150, -130, 300, 260, 18); fillStroke(ctx, '#fff', 8); ctx.save(); ctx.scale(.42, .42); drawCar(ctx, 0, 150, 1, t, { kind: 'taxi', dist: 0, bounce: 0 }); ctx.restore(); ctx.restore(); }
  for (let i = 0; i < 4; i++) { const x = 380 + i * 230; drawStick(ctx, P({ x, y: 2250, s: 700, sil: '#2a2633', shadow: false })); const fl = Math.max(0, Math.sin(t * 7 + i * 2.1)) ** 20; if (fl > .1) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; circle(ctx, x + 60, 1600, 120 * fl); ctx.fillStyle = `rgba(255,255,255,${fl})`; ctx.fill(); ctx.restore(); } }
  applyCam(ctx, cam, 1.3); drawStick(ctx, C(LADY, { x: 120, y: 2350, s: 1250, t, arms: lt > bang ? { L: [2.6, .4], R: [2.6, .4] } : { L: [.3, -.2], R: [.3, -.2] }, bob: lt > bang ? -Math.abs(Math.sin(t * 10)) * .02 : 0 }));
  ctx.setTransform(1, 0, 0, 1, 0, 0); popText(ctx, 'YELLOW ONLY', 540, 250, 120, lt, 2.28, { col: '#1a1a1f', box: '#ffd23a', sw: 0, rot: -.06 }); impact(ctx, 300, 1100, lt - bang, 140);
} });
// S15 — "And here's the crazy part."  crash zoom into the professor's excited face
SHOTS.push({ start: 29.80, end: 31.20, tr: 'zoom', draw(ctx, lt, t) {
  const hit = .52;
  ctx.setTransform(1, 0, 0, 1, 0, 0); const g = ctx.createRadialGradient(540, 900, 80, 540, 960, 1300); g.addColorStop(0, '#ffcf6a'); g.addColorStop(1, '#a3281f'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  speedLines(ctx, 540, 820, t, lt > hit ? 1 : .4);
  const cam = camAdd({ x: 540, y: 960, z: 1.0, r: 0 }, camHand(t, 4), camCrash(lt, hit, .45), camDutch(lt, hit, .07)); applyCam(ctx, cam, 1);
  drawStick(ctx, C(PROF, { x: 540, y: 2250, s: 1650, t, arms: lt > hit ? { L: [2.4, .9], R: [2.4, .9] } : { L: [.4, -.3], R: { ik: [.03, -.68], bend: -1 } }, face: lt > hit ? { eyes: 'excited', mouth: 'open', blush: true } : { eyes: 'think', mouth: 'o' } }));
  ctx.setTransform(1, 0, 0, 1, 0, 0); popText(ctx, 'WAIT...', 540, 300, 130, lt, hit, { col: '#fff' });
} });
// S16 — "In Singapore, yellow taxis crashed about 9% less than blue ones." (split screen)
function splitHalf(ctx, t, lt, top, taxiCol, crash) {
  ctx.save(); ctx.beginPath(); ctx.rect(0, top, W, 955); ctx.clip();
  const oy = top - 480;
  ctx.translate(0, oy);
  drawSkyStops(ctx, SKIES.day, 0, 900); drawSkyline(ctx, 980, { col: '#a9bfe0', h: 560, seed: 71 }); drawTree(ctx, 120, 1000, .9, t, { seed: 4, leaf: '#3fae5a' }); drawTree(ctx, 980, 1000, .8, t, { seed: 8, leaf: '#46b860' });
  drawSidewalk(ctx, 990, 1070, -100, 1200); drawCurb(ctx, 1068, -100, 1200); drawRoad(ctx, 1092, 1500, 0, { center: false, x0: -100, x1: 1200 });
  // the taxi waits at a red light; a sedan comes up behind it
  drawTrafficLight(ctx, 1000, 1080, 'red', 300);
  drawCar(ctx, 660, 1400, 1.0, t, { kind: 'taxi', col: taxiCol, dist: 0, bounce: crash ? (lt > 2.1 ? Math.sin((lt - 2.1) * 30) * 6 * Math.exp(-(lt - 2.1) * 5) : 0) : 0, driver: P({ hair: 'part', face: { eyes: crash && lt > 2.1 ? 'x' : 'normal', mouth: crash && lt > 2.1 ? 'o' : 'smile' } }) });
  const stopAt = crash ? 240 : 140; const bx = Math.min(kf(lt, [[0, -600], [2.1, stopAt], [4, stopAt]], easeIn), stopAt);
  const brake = !crash && lt > 1.5 && lt < 2.3;
  drawCar(ctx, bx, 1400, 1.0, t, { kind: 'sedan', col: '#8a8f99', dist: bx, tilt: brake ? .04 : 0, driver: P({ hair: 'spiky', glasses: crash ? null : 'round', face: crash ? { eyes: 'half', mouth: 'flat', look: [0, .8] } : { eyes: lt > 1.4 ? 'wide' : 'normal', mouth: lt > 1.4 ? 'teeth' : 'flat', look: [1, 0], browUp: 1 } }) });
  if (crash) { impact(ctx, 420, 1200, lt - 2.1, 170, { word: 'BONK!' }); if (lt > 2.2) for (let i = 0; i < 3; i++) { const a = t * 5 + i * TAU / 3; star5(ctx, 700 + Math.cos(a) * 90, 1060 + Math.sin(a) * 25, 22, t * 3); } }
  else { if (brake) { for (let i = 0; i < 2; i++) line(ctx, bx - 135 - i * 270, 1400, bx - 135 - i * 270 - (lt - 1.5) * 300, 1400, 10, 'rgba(20,20,20,.5)'); dustCloud(ctx, bx - 150, 1400, lt - 1.55, .8, '#d8d4cc'); } if (lt > 2.2) sweatDrop(ctx, bx + 40, 1150, 26, 1); }
  ctx.restore();
  popText(ctx, crash ? 'BLUE TAXI' : 'YELLOW TAXI', 300, top + (crash ? 280 : 110), 62, lt, .3, { col: '#fff', box: crash ? '#2f7ae0' : '#e0a800', sw: 0 });
}
SHOTS.push({ start: 31.20, end: 35.20, tr: 'whip', draw(ctx, lt, t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  splitHalf(ctx, t, lt, 0, '#2f7ae0', true);
  splitHalf(ctx, t, lt - .15, 965, '#ffc61a', false);
  ctx.fillStyle = INK; ctx.fillRect(0, 952, W, 16);
  popText(ctx, 'SINGAPORE', 540, 170, 80, lt, .15, { col: '#fff', box: '#d42a2a', sw: 0, out: 2.2 });
  popText(ctx, '-9% CRASHES', 540, 960, 120, lt, 2.4, { col: '#1a1a1f', box: '#7dff6b', sw: 0, rot: -.05 });
} });
// S17 — "Because yellow basically screams, look at me!"  a New Yorker stares at the taxi, it SCREAMS, they cover their ears
SHOTS.push({ start: 35.20, end: 37.55, tr: 'whip', draw(ctx, lt, t) {
  const scream = 1.12, look = 1.76;
  const cam = camAdd(camKeys(lt, [[0, { x: 620, y: 1200, z: 1.0 }], [2.3, { z: 1.28 }]]), camHand(t, 3), camPunch(lt, look, .12), camKick(lt, [scream], 18));
  street(ctx, t, cam, {});
  applyCam(ctx, cam, 1);
  traffic(ctx, t, [{ lane: 0, x0: 100, v: 600, kind: 'sedan', col: '#7a7f8a' }, { lane: 0, x0: 900, v: 600, kind: 'sedan', col: '#5a5f6a' }]);
  const cx = kf(lt, [[0, -300], [1.0, 600, easeOut]]);
  const loud = lt > scream && lt < scream + 1.0;
  if (loud) for (let i = 0; i < 4; i++) { const ph = ((lt - scream) * 2.5 + i / 4) % 1; ctx.beginPath(); ctx.arc(cx + 240, 1330, 120 + ph * 520, -.7, .7); ctx.lineWidth = 16 * (1 - ph); ctx.strokeStyle = `rgba(255,210,40,${1 - ph})`; ctx.stroke(); }
  drawCar(ctx, cx, 1460, 1.25, t, { kind: 'taxi', dist: cx, lights: loud && Math.sin(t * 30) > 0, face: { wide: loud, mouth: loud ? 'open' : null, brow: loud ? 1 : 0, look: [1, 0] }, squash: loud ? 1 + Math.sin(t * 40) * .03 : 1 });
  drawStick(ctx, Object.assign({ hat: 'none', belt: false }, CROWD_LOOKS[1], { x: 930, y: 2080, s: 820, t, live: 21, flip: -1, arms: lt > scream ? { L: [2.7, .3], R: [2.7, .3] } : undefined, face: lt > scream ? { eyes: 'wide', mouth: 'o', browUp: 1, look: [-1, -.3] } : { eyes: 'normal', mouth: 'smile', look: [-1, 0] }, headTilt: lt > scream ? .1 : 0 }));
  const ears = lt > scream;
  drawStick(ctx, C(NYER_OLD, { x: 200, y: 2100, s: 980, t, arms: ears ? { L: { ik: [-.17, -.8] }, R: { ik: [.17, -.8] } } : { L: [.4, -.3], R: [1.6, -.3] }, prop: null, face: ears ? { eyes: 'closed', mouth: 'shout' } : { eyes: 'determined', mouth: 'flat', look: [.9, .2] }, headTilt: ears ? Math.sin(t * 30) * .04 : 0 }));
  ctx.setTransform(1, 0, 0, 1, 0, 0); popText(ctx, 'LOOK AT ME!', 540, 360, 140, lt, look, { col: '#ffd23a' });
} });
// S18 — "That's why every taxi in New York..." = the seconds just before the hook, so the reel loops
SHOTS.push({ start: 37.55, end: 39.95, tr: 'cut', draw(ctx, lt, t) { hookScene(ctx, lt - (39.95 - 37.55), t); } });
