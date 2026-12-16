const SHOTS = [];
SHOTS.push({ start: 0, end: 30, tr: 'cut', draw(ctx, lt, t) {
  ctx.setTransform(1,0,0,1,0,0); ctx.fillStyle = '#f3e4c8'; ctx.fillRect(0,0,W,H);
  // row 1: front (excited), front smug with scroll, side, back
  drawFolio(ctx, { x: 170, y: 800, s: 620, t, face: { eyes: 'smug', mouth: 'smirk' }, arms: { L: [.9, -2.2], R: [1.1, -1.9] }, prop: FHOLD.scroll('R', -.3) });
  drawFolio(ctx, { x: 450, y: 800, s: 620, t, view: 'side', face: { eyes: 'normal', mouth: 'smile' } });
  drawFolio(ctx, { x: 700, y: 800, s: 620, t, view: 'back' });
  drawFolio(ctx, { x: 940, y: 800, s: 620, t, face: { eyes: 'think', mouth: 'o' }, arms: { L: [.3, -.1], R: { ik: [.03, -.66], bend: -1 } } });
  // row 2: walk cycle frames, run cycle frames
  for (let i = 0; i < 4; i++) drawFolio(ctx, { x: 140 + i * 135, y: 1300, s: 400, t, gait: walk(i * .185 / 4 * 4 / 1), face: { eyes: 'normal', mouth: 'smile' } });
  for (let i = 0; i < 4; i++) drawFolio(ctx, { x: 640 + i * 125, y: 1300, s: 400, t, gait: run(i * .105), face: { eyes: 'determined', mouth: 'flat' } });
  // row 3: expressions close-ups
  const ex = [['smug','smirk'],['think','o'],['excited','open'],['determined','flat'],['shock','shout'],['happy','grin']];
  ex.forEach(([e,m],i) => { ctx.save(); ctx.beginPath(); ctx.rect(i*180, 1420, 180, 500); ctx.clip(); drawFolio(ctx, { x: 90 + i*180, y: 2280, s: 860, t, face: { eyes: e, mouth: m } }); ctx.restore(); text(ctx, e, 90+i*180, 1890, 28, INK, null, 0); });
  // compare: a background stick figure walking with the fixed gait
  drawStick(ctx, { x: 980, y: 1300, s: 300, hat: 'none', belt: false, cols: PAL.blue, gait: walk(.3), t });
} });
