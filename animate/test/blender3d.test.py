"""Tests for the real-3D cartoon renderer's parts that run without Blender.

    python3 animate/test/blender3d.test.py

(The Blender side is checked by rendering: .venv-blender/bin/python blender/render.py
<project> --still 1.0)
"""
import math
import os
import random
import sys
import tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(os.path.dirname(HERE), 'blender'))

from PIL import Image  # noqa: E402

import finish  # noqa: E402
import paint2d  # noqa: E402

fails = 0


def check(name, ok):
    global fails
    print(('ok   ' if ok else 'FAIL ') + name)
    fails += 0 if ok else 1


paint2d.CACHE = tempfile.mkdtemp()

# face atlas: one row per expression, 3 columns (closed, open, blink); faces drawn, edges empty
path, rows = paint2d.face_atlas({'mustache': True, 'glasses': True})
im = Image.open(path)
check('face atlas size', im.size == (paint2d.CELL * paint2d.COLS, paint2d.CELL * len(paint2d.EXPRESSIONS)))
check('every expression has a face recipe', all(e in paint2d.FACES for e in rows))
a = im.split()[3]
cell = a.crop((0, 0, paint2d.CELL, paint2d.CELL))
check('a face cell has ink in it', cell.getbbox() is not None)
check('the cell corners stay transparent (outside the head)', cell.crop((0, 0, 40, 40)).getextrema()[1] == 0)
# open-mouth column differs from closed (lip-sync works)
c0 = im.crop((0, 0, paint2d.CELL, paint2d.CELL)).tobytes()
c1 = im.crop((paint2d.CELL, 0, 2 * paint2d.CELL, paint2d.CELL)).tobytes()
check('talking cell differs from the closed one', c0 != c1)
# same cast → same cached file
check('atlas is cached by cast', paint2d.face_atlas({'mustache': True, 'glasses': True})[0] == path)

# signs and props
p = paint2d.sign('SANDERS CAFE', sub='GOOD FOOD')
check('sign image', Image.open(p).size == (1024, 384))
p = paint2d.check('A PERSON', '$1.00')
check('check image', os.path.exists(p))
p = paint2d.outfit({'outfit': 'suit', 'tie': (20, 20, 20)})
check('outfit decal is transparent around the clothes', Image.open(p).split()[3].getpixel((0, 0)) == 0)

# captions: 1-2 words, never across a sentence end, in time order
words = [{'w': w, 'start': i * 0.3, 'end': i * 0.3 + 0.25} for i, w in enumerate('At 65, he lost his business. Then everything changed.'.split())]
g = finish.groups(words)
check('captions are 1-2 words', all(1 <= len(t.split()) <= 2 for _, _, t in g))
check('no caption runs across a full stop', not any('.' in t[:-1] for _, _, t in g))
check('captions are in order and do not overlap', all(g[i][1] <= g[i + 1][0] + 1e-9 for i in range(len(g) - 1)))
check('every word is captioned once', ' '.join(t for _, _, t in g).split() == [w['w'] for w in words])

# transitions keep the frame size
A = Image.new('RGB', (90, 160), (255, 0, 0))
B = Image.new('RGB', (90, 160), (0, 0, 255))
check('whip keeps the frame size', finish.whip(A, B, 0.5, 90).size == (90, 160))
check('whip starts on A and ends on B', finish.whip(A, B, 0.0, 90).getpixel((45, 80))[0] > 200 and finish.whip(A, B, 0.99, 90).getpixel((45, 80))[2] > 200)
check('zoom-through keeps the frame size', finish.zoomthrough(A, B, 0.3).size == (90, 160))
check('grade keeps the frame size', finish.grade(A).size == (90, 160))

# the look (study of three Rick's Clips shorts, Dec 2026): each shot gets one, picked from its own picture
night = Image.new('RGB', (90, 160), (12, 14, 30))
day = Image.new('RGB', (90, 160), (90, 150, 60))
day.paste((110, 165, 235), (0, 0, 90, 60))
room = Image.new('RGB', (90, 160), (150, 100, 60))
check('a dark shot gets the night look', finish.auto_look(night)['tint'] == 'night')
check('a shot with sky gets the day look', finish.auto_look(day)['tint'] == 'day')
check('a shot with no sky gets the interior look', finish.auto_look(room)['tint'] == 'interior')
check('every look keeps the frame size', all(finish.grade(day, {'tint': k}).size == (90, 160) for k in finish.TINTS))
sky = Image.new('RGB', (90, 160), (40, 60, 40))
sky.paste((255, 255, 255), (30, 0, 60, 30))
lit = finish.grade(sky, {'tint': 'day', 'rays': (0.5, -0.2), 'vignette': 0})
flat = finish.grade(sky, {'tint': 'day', 'rays': False, 'vignette': 0})
check('light shafts fall from the bright sky', sum(lit.getpixel((45, 60))) > sum(flat.getpixel((45, 60))) + 6)
face = Image.new('RGB', (90, 160), (30, 30, 30))
face.paste((248, 248, 248), (25, 60, 65, 100))
lamp = Image.new('RGB', (90, 160), (30, 30, 30))
lamp.paste((255, 190, 60), (25, 60, 65, 100))
glow = lambda im: sum(finish.grade(im, {'tint': 'neutral', 'vignette': 0}).getpixel((45, 108))) - sum(finish.grade(Image.new('RGB', (90, 160), (30, 30, 30)), {'tint': 'neutral', 'vignette': 0}).getpixel((45, 108)))
check('a lamp blooms more than a white face', glow(lamp) > glow(face) * 1.5)

# the 2.5D score: a continuous bed (no silent holes under the voice), the old cartoon kit on request
sys.path.insert(0, os.path.join(os.path.dirname(HERE), 'lib'))
import numpy as np  # noqa: E402
import audio  # noqa: E402
cfg = {'bpm': 110, 'root': 'C', 'scale': 'major', 'sections': [{'from': 0, 'to': 5, 'mood': 'groove'}, {'from': 5, 'to': 8, 'mood': 'sad'},
                                                                 {'from': 8, 'to': 11, 'mood': 'drive'}, {'from': 11, 'to': 12, 'mood': 'end'}]}
cl, cr = audio.score_cine(cfg, 12.0)
w = audio.SR // 4
rms = [float(np.sqrt(np.mean(cl[i:i + w] ** 2))) for i in range(0, len(cl) - w, w)]
check('the cine score has no silent holes', min(rms[1:]) > 0.12 * float(np.median(rms)))
check('the cine score is stereo and as long as the film', len(cl) == len(cr) == int(12.0 * audio.SR) and not np.allclose(cl, cr))

# finish: frames are built on all cores; the encoder gets exactly what building them one by one gives
import hashlib  # noqa: E402
import json  # noqa: E402

proj = tempfile.mkdtemp()
fps, res = 30, (60, 108)
plan_shots = [dict(i=0, t0=0.0, t1=0.5, trans='cut', handle=0, sfx=[]), dict(i=1, t0=0.5, t1=1.0, trans='whip', handle=10, sfx=[]),
              dict(i=2, t0=1.0, t1=1.5, trans='dissolve', handle=0, sfx=[]), dict(i=3, t0=1.5, t1=2.0, trans='flash', handle=0, sfx=[])]
for s_ in plan_shots:
    d = os.path.join(proj, 'build3d', 'frames', f's{s_["i"]:02d}')
    os.makedirs(d)
    for g in range(int(round(s_['t0'] * fps)) + 1, int(round(s_['t1'] * fps)) + s_['handle'] + 1):
        if g not in (50, 51):  # two frames not rendered: the last one is held
            Image.new('RGB', res, ((g * 9) % 255, s_['i'] * 60, 120)).save(os.path.join(d, f'{g:04d}.png'))
json.dump(dict(meta=dict(duration=2.0, res=list(res), out=[90, 160], voice='v.mp3', words='words.json', slug='t'), shots=plan_shots, fps=fps),
          open(os.path.join(proj, 'build3d', 'plan.json'), 'w'))
json.dump({'words': [{'w': w, 'start': i * 0.3, 'end': i * 0.3 + 0.25} for i, w in enumerate('one two three. four five six'.split())]},
          open(os.path.join(proj, 'words.json'), 'w'))
sent = []


class _Enc:
    def __init__(self, *a, **k):
        self.stdin = self

    def write(self, b):
        sent.append(b)

    def close(self):
        pass

    def wait(self):
        pass


class _Stop(Exception):
    pass


def _no_audio(*a, **k):
    raise _Stop()


_popen, _run = finish.subprocess.Popen, finish.subprocess.run
finish.subprocess.Popen, finish.subprocess.run = _Enc, _no_audio
try:
    finish.main([proj])
except _Stop:
    pass
finish.subprocess.Popen, finish.subprocess.run = _popen, _run
one_by_one = [finish._final(g) for g in range(1, 61)]
check('finish sends every frame in order', len(sent) == 60 and all(len(b) == 90 * 160 * 3 for b in sent))
check('building frames on all cores gives the same video as one by one',
      hashlib.sha256(b''.join(sent)).digest() == hashlib.sha256(b''.join(one_by_one)).digest())
check('a frame not rendered yet holds the last rendered one', finish._JOB['held'][51] == 49 and sent[50] == finish._final(51))
check('the loop seam of a frame with itself is 0', finish.loop_seam(1, 1) == 0)
check('different frames have a seam above 0', (finish.loop_seam(1, 40) or 0) > 0)

# 2D cut-out actors: sprites.mjs draws the character sheet frame by frame (needs node)
import json  # noqa: E402
import shutil  # noqa: E402
import subprocess  # noqa: E402

if shutil.which('node'):
    out = tempfile.mkdtemp()
    who = {'outfit': 'suit', 'coat': '#f4f4f0', 'hair': 'side', 'glasses': 'square', 'mustache': 'thick'}
    words = os.path.join(out, 'words.json')
    json.dump({'words': [{'w': 'hello', 'start': 0.0, 'end': 0.5}]}, open(words, 'w'))
    job = {'fps': 30, 'scale': 1.0, 'words': words, 'out': out, 'force': True, 'only': [1, 5, 20],
           'actors': [{'name': 'a', 'who': who, 'frames': [1, 30], 'poses': [[0, 'idle'], [0.5, 'cheer']], 'talk': [[0, 0.5]], 'holds': [[0, 'check']]}]}
    jp = os.path.join(out, 'job.json')
    json.dump(job, open(jp, 'w'))
    r = subprocess.run(['node', os.path.join(os.path.dirname(HERE), 'blender', 'sprites.mjs'), jp], capture_output=True, text=True,
                       cwd=os.path.dirname(HERE))
    check('sprites.mjs runs', r.returncode == 0)
    files = sorted(os.listdir(os.path.join(out, 'a'))) if r.returncode == 0 else []
    check('only the asked frames are drawn', files == ['0001.png', '0005.png', '0020.png'])
    if files:
        f1, f5, f20 = (Image.open(os.path.join(out, 'a', f)) for f in files)
        check('sprite canvas is 480 x 460 units', f1.size == (480, 460))
        check('sprite background is transparent', f1.split()[3].getpixel((2, 2)) == 0)
    job['actors'] = [dict(job['actors'][0], name='front', only=None), dict(job['actors'][0], name='back', who=dict(who, back=True))]
    job['only'] = [1]
    json.dump(job, open(jp, 'w'))
    r = subprocess.run(['node', os.path.join(os.path.dirname(HERE), 'blender', 'sprites.mjs'), jp], capture_output=True, text=True, cwd=os.path.dirname(HERE))
    if r.returncode == 0:
        fr, bk = (Image.open(os.path.join(out, n, '0001.png')).convert('RGBA') for n in ('front', 'back'))
        head = (180, 40, 300, 160)   # the head: the face is drawn in front, the back of the head from behind
        check('the back view hides the face (front and back heads differ)', fr.crop(head).tobytes() != bk.crop(head).tobytes())
        check('the back view keeps the same outline (same size figure)', fr.split()[3].getbbox() == bk.split()[3].getbbox())
        check('the figure is drawn', f1.split()[3].getbbox() is not None)
        check('the feet stand on the foot line', abs(f1.split()[3].getbbox()[3] - 424) < 12)
        check('lip-sync changes the face while talking', f1.tobytes() != f5.tobytes())
        check('a new pose changes the figure', f5.split()[3].getbbox() != f20.split()[3].getbbox())
else:
    print('skip sprites.mjs (no node)')

# painted window views (windows and framed pictures in the 3D rooms)
vh, vc = paint2d.view('hills', seed=1, w=200, h=140), paint2d.view('city', seed=1, w=200, h=140)
check('a window view is painted at the asked size', Image.open(vh).size == (200, 140))
check('hills and city views differ', Image.open(vh).tobytes() != Image.open(vc).tobytes())
check('a view is opaque (it fills the window)', Image.open(vh).convert('RGBA').getextrema()[3][0] == 255)

# the scenery kit (haze, clouds, grass, lot ground, ridges) — only where Blender's Python module is installed
try:
    import bpy  # noqa: F401,E402
except ImportError:
    bpy = None
if bpy:
    import sets3d as K  # noqa: E402
    import toon3d as T  # noqa: E402
    from mathutils import Vector  # noqa: E402
    T.reset((64, 96), samples=1)
    T.sky((105, 160, 230), (250, 222, 180))
    T.sun(40, -30)
    cl = T.clouds(4, 1)
    tf = T.tufts('t', 50, (-5, 5, -5, 5), seed=1)
    gr, grassy = T.lot_ground(40, center=(0, 0), r0=3, r1=5)
    K.ridge(100, 20, 30, (90, 128, 100), seed=1, steps=24)
    K.pole_line([(0, 0), (10, 0)])
    check('clouds are built and cast no shadow', len(cl.data.polygons) > 100 and not cl.visible_shadow)
    check('tufts are one mesh of blades', len(tf.data.polygons) >= 100)
    check('lot ground: grass far out, dirt in the middle', grassy(0, 20) and not grassy(0, 1))
    T.haze(10, 200, 0.7)
    n = T.apply_haze()
    m = bpy.data.materials['ground']
    check('haze reaches the materials', n > 3 and any(x.type == 'CAMERA' for x in m.node_tree.nodes))
    check('clouds are left out of the haze', not any(x.type == 'CAMERA' for x in cl.data.materials[0].node_tree.nodes))
    check('haze is applied once', T.apply_haze() == 0)

    # painted sky (Dec 2026): moon with a halo, stars, backdrops; the surface pass
    def sky_render(**kw):
        T.reset((48, 64), samples=2)
        T.sky((14, 20, 50), (56, 56, 96), 0.35, clouds=False, **kw)
        c = T.Cam(lens=50, dof=False)
        c.key(0.0, (0, 0, 1.6), (0, 30, 1.6 + 30 * math.tan(math.radians(20))))
        bpy.context.scene.frame_start = bpy.context.scene.frame_end = 1
        T.sky_finish()
        bpy.context.scene.frame_set(1)
        out = os.path.join(tempfile.mkdtemp(), 'sky.png')
        bpy.context.scene.render.filepath = out
        bpy.ops.render.render(write_still=True)
        return Image.open(out).convert('RGB')
    lum = lambda im, x, y: sum(im.getpixel((x, y)))
    lit = sky_render(moon=(0.0, 20.0, 4.0))
    dark = sky_render(moon=False, stars=False)
    check('the painted moon shines where it was put', lum(lit, 24, 32) > 600 and lum(dark, 24, 32) < 200)
    check('the moon has a halo round it', lum(lit, 24, 8) > lum(dark, 24, 8) + 15)
    T.reset((48, 64), samples=1)
    T.sky((14, 20, 50), (56, 56, 96), 0.35, clouds=False)
    c = T.Cam(lens=28, dof=False)
    c.key(0.0, (3, -2, 1.6), (3, 30, 1.6))
    T.sky_finish()
    d = Vector(T.SKY['moon_dir'])
    check('a night sky hangs its own moon in the upper part of the opening shot', d.y > 0.6 and 0.2 < d.z < 0.6
          and bpy.context.scene.world.node_tree.nodes[T.SKY['nodes']['moon_on']].outputs[0].default_value == 1.0)
    T.reset((48, 64), samples=1)
    T.sky((14, 20, 50), (56, 56, 96), 0.35, clouds=False, moon=dict(at=(10, 60, 20), r=5))
    c = T.Cam(lens=28, dof=False)
    c.key(0.0, (10, 0, 2), (10, 30, 2))
    T.sky_finish()
    d = Vector(T.SKY['moon_dir'])
    check('a moon given as a place in the set is seen from the shot\'s camera', abs(d.x) < 1e-6 and abs(d.z / d.y - 18 / 60) < 1e-6)
    n0 = len(bpy.data.worlds['sky'].node_tree.nodes)
    for kind in ('mountains', 'city', 'sea', 'hills'):
        T.reset((48, 64), samples=1)
        T.sky((105, 160, 230), (250, 222, 180), clouds=False, backdrop=kind)
        check(f'the {kind} backdrop is painted into the sky', len(bpy.context.scene.world.node_tree.nodes) > n0 + 20)
    T.reset((48, 64), samples=1)
    m = T.paint('wall', (200, 180, 150))
    T.mesh('w', T._box((2, 0.2, 2)), m)
    T.weather()
    check('the surface pass varies every wall in world space, without the slow corner shading', m.get('weathered') == 1
          and any(x.type == 'NEW_GEOMETRY' for x in m.node_tree.nodes) and not any(x.type == 'AMBIENT_OCCLUSION' for x in m.node_tree.nodes))

    # faster renders: light tree off, Fast GI after 2 bounces, few samples + denoiser
    sc = T.reset((64, 96), samples=6)
    check('reset turns on the fast render settings', sc.cycles.use_fast_gi and not sc.cycles.use_light_tree and sc.cycles.ao_bounces_render == 2 and sc.cycles.samples == 6)
    check('the denoiser runs once a frame (no guide-pass prefilter)', sc.cycles.use_denoising and sc.cycles.denoising_prefilter == 'NONE')
    check('reset forgets the last shot\'s hills', T.TERRAIN == [] and K.ground_z(50, 50) == 0.0)

    # small details: pattern paints, looping life
    for tex, node in (('siding', 'TEX_WAVE'), ('rows', 'TEX_WAVE'), ('brick', 'TEX_BRICK'), ('shingles', 'TEX_BRICK')):
        m = T.paint('p_' + tex, (200, 180, 150), tex=tex, color2=(150, 120, 90))
        check(f'paint tex={tex!r} builds its pattern', any(x.type == node for x in m.node_tree.nodes))
    for tex in T.SURFACES:  # Dec 2026: stone, cobble, plaster, carpet, asphalt, velvet
        m = T.paint('s_' + tex, (150, 40, 40), tex=tex, color2=[(150, 40, 40), (220, 170, 70), (30, 40, 80)])
        bs = next(x for x in m.node_tree.nodes if x.type == 'BSDF_PRINCIPLED')
        check(f'paint tex={tex!r} paints the colour and the bump', bs.inputs['Base Color'].is_linked and bs.inputs['Normal'].is_linked)
    check('a grey road gets the asphalt paint, a dirt road does not',
          K.road([(0, 0), (0, 10)], color=(70, 70, 75)).active_material.name.startswith('roadasphalt')
          and K.road([(5, 0), (5, 10)], color=(150, 110, 70), dashes=False).active_material.name.startswith('roadnoise'))
    h = K.hen((0, 0, 0), seed=3)
    piv = next(c for c in h.children if c.name.startswith('henpivot'))
    fcs = T.fcurves(piv)
    check('a hen is keyframed and loops forever', len(fcs) >= 3 and all(any(md.type == 'CYCLES' for md in fc.modifiers) for fc in fcs))
    fl = K.flock((-50, 60, 30), (50, 60, 30), n=5)
    check('a flock has its birds and flies on a loop', len(fl.children) == 5 and all(any(md.type == 'CYCLES' for md in fc.modifiers) for fc in T.fcurves(fl)))
    sd = T.sun_disc(yaw=-18, elev=7)
    check('the sun disc is look-only (no light sampling, no shadow)', sd.data.materials[0].cycles.emission_sampling == 'NONE' and not sd.visible_shadow)
    check('the sun disc sits where it was asked (left of straight ahead, above the horizon)', sd.location.x > 0 and sd.location.y > 0 and sd.location.z > 0)

    # big details: hills, fields draped over them, a forest that keeps out of the set
    K.hills(size=300, flat_r=30, amp=18)
    check('the hills are flat in the middle and rise far out', K.ground_z(0, 0) <= 0.0 and max(K.ground_z(x, 110) for x in range(-100, 101, 10)) > 1.0)
    fs = K.fields((40, 120, 40, 120), n=4, seed=2)
    ok = bool(fs)
    for ob in fs:
        mw = ob.matrix_world
        for v in list(ob.data.vertices)[::7]:
            p = mw @ v.co
            ok = ok and p.z >= K.ground_z(p.x, p.y) - 0.05
    check('fields lie on the hills (never under them)', ok)
    hl = bpy.data.objects['hills']
    pts = [hl.matrix_world @ v.co for v in list(hl.data.vertices)[::97]]
    check('ground_z is the height of the drawn hills', all(abs(K.ground_z(p.x, p.y) - max(p.z, 0.0)) < 1e-4 for p in pts if abs(p.x) < 149 and abs(p.y) < 149))
    spots = K.forest((-100, 100, -100, 100), n=60, seed=2, keep=lambda x, y: math.hypot(x, y) > 45)
    check('a forest keeps out of the kept area', spots and all(math.hypot(x, y) > 45 for x, y, *_ in spots))
    check('forest trees stand on the hills', all(abs(gz - (K.ground_z(x, y) - 0.1)) < 1e-6 for x, y, k, p, c, gz in spots))
    n0 = len(bpy.data.objects)
    K.town(yaw=20, radius=150, n=10)
    check('a town is built on the horizon', len(bpy.data.objects) - n0 >= 10)

    # Rick's Clips camera grammar: lens zooms, the dolly zoom, over-the-shoulder, shooting through a doorway
    cam = T.Cam(lens=24)
    cam.key(0.0, (0, -4, 1.6), (0, 0, 1.6)).zoom(0.0, 24).zoom(1.0, 48)
    sc = bpy.context.scene
    sc.frame_set(T.F(0.0)); l0 = cam.ob.data.lens
    sc.frame_set(T.F(1.0)); l1 = cam.ob.data.lens
    check('a lens zoom keys the focal length (the camera stays put)', abs(l0 - 24) < 1e-3 and abs(l1 - 48) < 1e-3)
    v = T.Cam(lens=24)
    v.vertigo(2.0, 3.0, (0.5, -3.0, 1.7), (0, 0.5, 1.7), 24, 48)
    tgt, ratios = Vector((0, 0.5, 1.7)), []
    for f in range(T.F(2.0), T.F(3.0) + 1):
        sc.frame_set(f)
        ratios.append((v.rig.location - tgt).length / v.ob.data.lens)
    check('a dolly zoom keeps the subject the same size (distance / lens stays fixed)', max(ratios) - min(ratios) < 1e-3 * max(ratios))
    check('a dolly zoom ends twice as far away at twice the lens', abs(ratios[-1] * 48 - (Vector((0.5, -3.0, 1.7)) - tgt).length * 2) < 1e-3)
    b = T.Actor('ots', {'outfit': 'suit', 'hair': 'side'}, at=(0, -1, 0), back=True)
    check('an actor can be seen from behind (for over-the-shoulder shots)', b.who.get('back') is True and b.job(1, 2)['who']['back'] is True)
    door = K.frame_through((0, 2, 0), w=3.4, h=3.0, hole=(1.2, 2.1))
    bpy.context.view_layer.update()
    pieces = [o for o in bpy.data.objects if o.type == 'MESH' and o.parent == door]

    def blocks(p):
        for o in pieces:
            q = o.matrix_world.inverted() @ Vector(p)
            xs, ys, zs = zip(*(v.co[:] for v in o.data.vertices))
            if min(xs) <= q.x <= max(xs) and min(ys) <= q.y <= max(ys) and min(zs) <= q.z <= max(zs):
                return True
        return False
    check('a doorway frame is built around an opening', len(pieces) >= 5 and not blocks((0, 2, 1.0)) and blocks((1.4, 2, 1.0)) and blocks((0, 2, 2.6)))
    win = K.frame_through((0, 6, 1.0), w=3.0, h=3.0, hole=(1.0, 1.0), sill=1.0)
    bpy.context.view_layer.update()
    pieces = [o for o in bpy.data.objects if o.type == 'MESH' and o.parent == win]
    check('a window frame has a wall under the sill', not blocks((0, 6, 1.5)) and blocks((0, 6, 0.5)))

    # round 3 (Dec 2026): vistas — cities, houses and aircraft behind the sets; the living-air pass
    import vista3d as V  # noqa: E402
    import scene3d as W  # noqa: E402
    T.reset((48, 64), samples=1)
    T.sky((105, 160, 230), (250, 222, 180))
    check('a warm-cream day sky counts as day (its city windows stay dark)', T.SKY['mode'] == 'day' and V.auto_lights() == 0.0)
    T.sky((95, 120, 190), (255, 180, 120))
    check('a sunset sky lights about half the windows', T.SKY['mode'] == 'sunset' and 0.4 < V.auto_lights() < 0.7)
    T.sky((14, 20, 50), (56, 56, 96), 0.35, clouds=False)
    cl = T.clouds(10, 2, radius=(60, 120), z=(14, 30))
    tops = V.skyline(center=(0, 0), arc=(-40, 40), radius=(60, 130), era='1920s', seed=3, name='tcity')
    city = bpy.data.objects['tcity']
    check('a skyline is built as one mesh of many buildings', len(tops) > 20 and len(city.data.polygons) > 100)
    check('every building stands inside the asked ring and arc',
          all(55 < math.hypot(x, y) < 140 and abs(math.degrees(math.atan2(-x, y))) < 48 for x, y, _ in tops))
    fac = city.data.materials[0]
    check('a night city has lit windows that are added after the haze', fac.get('lights') == 1 and 'lights' in fac.node_tree.nodes)
    check('the facade paints from the faces\' UVs and corner colours',
          all(a in city.data.attributes for a in ('Col', 'Info')) and 'UVMap' in city.data.uv_layers)
    T.haze(10, 200, 0.7)
    T.apply_haze()
    out = next(x for x in fac.node_tree.nodes if x.type == 'OUTPUT_MATERIAL')
    check('the lights are added back on top of the hazed facade', out.inputs['Surface'].links[0].from_node.type == 'ADD_SHADER')
    me = cl.data
    low = [v.co.z for v in me.vertices if math.hypot(v.co.x, v.co.y) < 140 and abs(math.degrees(math.atan2(-v.co.x, v.co.y))) < 30]
    check('clouds over a city are lifted above its roofs', not low or min(low) > min(t for _, _, t in tops))
    sn = V.skyline(center=(0, 0), arc=(150, 200), radius=(60, 90), era='1830s', seed=2, name='tsnow', snow=True, lights=0.0)
    check('a snowy town is built with white roofs', sn and bpy.data.objects['tsnowsnow'].data.materials[0].name.startswith('tsnowsnowfac'))
    V.homes([(0, 50), (12, 60, 30), (-14, 58)], style='nordic', seed=1, name='thomes', lights=1.0)
    check('houses are built as walls and roofs', 'thomes' in bpy.data.objects and 'thomesroofs' in bpy.data.objects)
    n0 = len(bpy.data.objects)
    for kind in ('biplane', 'blimp', 'airliner', 'helicopter', 'balloon'):
        V.aircraft(kind, (-50, 80, 30), (50, 80, 32), period=12.0, seed=2)
    check('every aircraft is built and flies on a loop', len(bpy.data.objects) - n0 > 15
          and all(any(md.type == 'CYCLES' for fc in T.fcurves(o) for md in fc.modifiers)
                  for o in bpy.data.objects if o.name.split('.')[0] in ('biplane', 'blimp', 'airliner', 'helicopter')))
    T.reset((48, 64), samples=1)
    T.sky((105, 160, 230), (250, 222, 180))
    c = T.Cam(lens=28, dof=False)
    c.key(0.0, (0, -4, 1.6), (0, 2, 1.4))
    a1 = T.air(False)
    check('the air pass floats specks between the camera and the action', a1 is not None and a1.name == 'air'
          and all(-6 < (a1.matrix_world @ v.co).y < 5 for v in list(a1.data.vertices)[::40]))
    check('the air pass runs once (it leaves a shot with its own particles alone)', T.air(False) is None)
    T.reset((48, 64), samples=1)
    T.sky((14, 20, 50), (56, 56, 96), 0.35, clouds=False)
    c = T.Cam(lens=28, dof=False)
    c.key(0.0, (0, -4, 1.6), (0, 2, 1.4))
    check('no specks in the night air outside', T.air(False) is None)

    # round 4 (Dec 2026): a bigger camera, busy streets, time-lapses, real windows, foreground depth, wet streets
    T.reset((48, 64), samples=1)
    T.sky((105, 160, 230), (250, 222, 180), wind=1.5)
    T.sun(40, -35, 4.0)
    sc = bpy.context.scene
    c = T.Cam(lens=28, dof=False)
    c.key(0.0, (0, -6, 1.6), (0, 0, 1.4))
    c.orbit(0.0, 2.0, (0, 0, 1.4), a1=-40.0, start=(0, -6, 1.6), radius1=4.0, height1=2.0)
    sc.frame_set(T.F(0.0)); e0 = c.rig.location.copy()
    sc.frame_set(T.F(2.0)); e1 = c.rig.location.copy(); t1 = c.tgt.location.copy()
    check('an orbit opens exactly on its start (the loop frame stays)', (e0 - Vector((0, -6, 1.6))).length < 1e-3)
    check('an orbit swings round the subject, ending at radius1 and height1, still looking at it',
          abs(Vector((e1.x, e1.y)).length - 4.0) < 1e-2 and abs(e1.z - 2.0) < 1e-3 and abs(math.degrees(math.atan2(e1.y, e1.x)) + 40.0) < 0.5
          and (t1 - Vector((0, 0, 1.4))).length < 1e-3)
    f = T.Cam(lens=24, dof=False)
    f.fly(3.0, 6.0, [(-10, -20, 18), (-2, -8, 6), (0, 0, 1.6)], look=[(0, 40, 0), (0, 10, 2)])
    sc.frame_set(T.F(3.0)); a0 = f.rig.location.copy()
    sc.frame_set(T.F(4.5)); am = f.rig.location.copy()
    sc.frame_set(T.F(6.0)); a1 = f.rig.location.copy(); lk = f.tgt.location.copy()
    check('a drone flight starts and lands on its path ends', (a0 - Vector((-10, -20, 18))).length < 1e-2 and (a1 - Vector((0, 0, 1.6))).length < 1e-2)
    check('a drone flight descends smoothly between them, its gaze travelling along', 1.6 < am.z < 18 and (lk - Vector((0, 10, 2))).length < 1e-2)
    T.live_lights()
    tops = V.skyline(center=(0, 0), arc=(-40, 40), radius=(40, 140), era='1970s', seed=3, name='busy')
    cars = [o for o in bpy.data.objects if o.name.startswith('busytrafficcar') and o.type == 'EMPTY']
    walkers = [o for o in bpy.data.objects if o.name.startswith('busytrafficwalker') and o.type == 'EMPTY']
    check('a city\'s streets fill with cars and people', len(cars) >= 6 and len(walkers) >= 10)
    check('every car and walker goes round and round its street (looped)',
          all(any(md.type == 'CYCLES' for fc in T.fcurves(o) for md in fc.modifiers) for o in cars + walkers))
    fac = bpy.data.materials['busyfac_1970s_0_live']
    check('a time-lapse city hangs its window lights on one animated value', 'lightsv' in fac.node_tree.nodes)
    check('in a time-lapse the cars carry head lights that start dark', any(m.get('live_glow') for m in bpy.data.materials if m.name.startswith('busytrafficglow')))
    sl = V.street_traffic((-30, 20, 0), (30, 20, 0), n=4, era='1830s', seed=2, name='tcarts')
    cr = V.crowd((-10, 5, 0), (10, 5, 0), n=6, era='1890s', seed=2, name='tpeople')
    check('a straight street gets its own traffic (carriages before 1900) and walkers',
          len(sl) == 4 and len(cr) == 6 and V._era_traffic('1830s')[0] == 'carriage' and V._era_traffic('1975')[0] == '1970s')
    T.direct_light()
    T.haze(20, 200, 0.6)
    T.apply_haze()
    T.timelapse(1.0, 3.0)
    sun = next(o for o in bpy.data.objects if o.type == 'LIGHT' and o.data.type == 'SUN')
    sc.frame_set(T.F(1.0)); r0, en0 = sun.rotation_euler.copy(), sun.data.energy
    sc.frame_set(T.F(3.0)); r1, en1 = sun.rotation_euler.copy(), sun.data.energy
    lv = fac.node_tree.nodes['lightsv'].outputs[0]
    sc.frame_set(T.F(1.2)); lv0 = lv.default_value
    sc.frame_set(T.F(3.0)); lv1 = lv.default_value
    check('a time-lapse sinks and swings the sun (shadows sweep and stretch) and weakens it',
          r1.x > r0.x + 0.3 and abs(r1.z - r0.z - math.radians(70)) < 1e-3 and en1 < en0 * 0.4)
    check('a time-lapse switches the city windows on (from none to all lit)', lv0 < 0.05 and lv1 > 0.95)
    check('a time-lapse turns the sky to dusk and races the painted clouds',
          'duskmix' in sc.world.node_tree.nodes and any('min(max(frame' in d.driver.expression for d in sc.world.node_tree.animation_data.drivers))
    sc = T.reset((48, 64), samples=1)
    T.sky((20, 24, 52), (64, 56, 96), 0.3)
    K.room(9, 9, 3.2, at=(0, -3, 0))
    K.wainscot(9, 9, at=(0, -3, 0))
    W.real_window((-0.75, 4.9, 1.75), w=1.15, h=1.8, view='snowtown', t=(0.0, 2.0), seed=3)
    cut = bpy.data.objects['wincut']
    holed = [o.name for o in bpy.data.objects if any(md.type == 'BOOLEAN' and md.object == cut for md in o.modifiers)]
    check('a real window cuts a hole through the wall and the panelling (the cutter never renders)',
          cut.hide_render and any(n.startswith('back') for n in holed) and any(n.startswith('wpanel') for n in holed))
    check('outside the real window stands the town: houses across the street, the city, falling snow, a lamp',
          'rwhomes' in bpy.data.objects and any(o.name.startswith('rwtown') for o in bpy.data.objects) and any(o.name.startswith('flake') for o in bpy.data.objects)
          and any(o.name.startswith('lphead') for o in bpy.data.objects))
    m = T.paint('twetroad', (90, 90, 96), rough=0.8)
    T.wet(m, amount=0.6)
    bs = next(x for x in m.node_tree.nodes if x.type == 'BSDF_PRINCIPLED')
    check('a wet street: puddles turn the ground dark and mirror-smooth', m.get('wet') == 1 and bs.inputs['Roughness'].links
          and bs.inputs['Roughness'].links[0].from_node.type == 'MAP_RANGE')
    from bpy_extras.object_utils import world_to_camera_view  # noqa: E402
    c = T.Cam(lens=28, dof=False)
    c.key(0.0, (0, -3, 1.6), (0, 3, 1.5))
    for kind, side in (('leaves', -1), ('post', 1), ('lamp', 1)):
        root = W.edge_dressing(T, c, 0.0, kind, side=side, dist=1.3, seed=2)
        sc.frame_set(T.F(0.0))
        bpy.context.view_layer.update()
        p = world_to_camera_view(sc, c.ob, root.matrix_world.translation)
        check(f'foreground {kind} stands close to the lens at the {"left" if side < 0 else "right"} edge of the frame',
              p.z < 2.0 and ((p.x < 0.35) if side < 0 else (p.x > 0.65)))
    lr = W.edge_dressing(T, c, 0.0, 'leaves', side=1, dist=1.3, seed=4, tree=2.5)
    bpy.context.view_layer.update()
    lv = [world_to_camera_view(sc, c.ob, o.matrix_world.translation) for o in lr.children if o.name.startswith('nearleafp')]
    check('foreground leaves keep to their corner of the frame (never float across the middle)',
          lv and all(q.y > 0.5 for q in lv) and sum(q.x > 0.5 for q in lv) >= len(lv) * 0.7)
    check('leaves on a moving camera hang from a real tree outside the frame (trunk, limb, crown)',
          all(any(o.name.startswith(n) for o in bpy.data.objects) for n in ('neartrunk', 'nearlimb', 'nearcrown')))
    rnd = random.Random(5)
    phs = [V._phase(rnd, 12.0, (20.0, 22.0)) for _ in range(200)]
    check('walkers and cars never jump back to the start of their street while the shot is on screen',
          all(not any(20.0 - 0.1 <= p + k * 12.0 <= 22.0 + 0.1 for k in range(-3, 4)) for p in phs))

    # many machines: --part K/N shares every frame once and evenly
    import render  # noqa: E402
    plan, t = [], 0.0
    for i, d in enumerate((1.42, 5.2, 0.8, 3.1, 2.4, 6.0, 1.9)):
        plan.append(dict(i=i, t0=t, t1=t + d, handle=10 if i == 2 else 0))
        t += d
    want = sorted(f for p in plan for f in range(render.frames_of(p)[0], render.frames_of(p)[1] + 1))
    for n in (1, 3, 8, 20, 40):
        parts = render.split(plan, n)
        got = sorted(f for part in parts for rs in part.values() for a, b in rs for f in range(a, b + 1))
        loads = [sum(b - a + 1 for rs in part.values() for a, b in rs) for part in parts]
        check(f'split into {n}: every frame rendered exactly once', got == want and len(parts) == n)
        check(f'split into {n}: no machine gets much more than its share', max(loads) <= max(24, -(-len(want) // n)) + 24)
        check(f'split into {n}: ranges stay inside their shot', all(render.frames_of(plan[i])[0] <= a <= b <= render.frames_of(plan[i])[1] for part in parts for i, rs in part.items() for a, b in rs))
else:
    print('skip the Blender scenery kit (no bpy: bash setup.sh --blender)')

print('\n' + ('all passed' if not fails else f'{fails} failed'))
sys.exit(1 if fails else 0)
