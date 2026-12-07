"""Tests for the real-3D cartoon renderer's parts that run without Blender.

    python3 animate/test/blender3d.test.py

(The Blender side is checked by rendering: .venv-blender/bin/python blender/render.py
<project> --still 1.0)
"""
import os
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
else:
    print('skip the Blender scenery kit (no bpy: bash setup.sh --blender)')

print('\n' + ('all passed' if not fails else f'{fails} failed'))
sys.exit(1 if fails else 0)
