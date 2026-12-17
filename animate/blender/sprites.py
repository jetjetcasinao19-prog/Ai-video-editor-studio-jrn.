# Blender: draw each Brand Origins model from 8 sides, for the stick figure skill's 3D stage (web/brand.js).
#   blender -b -P animate/blender/sprites.py -- car_1920s factory conveyor ...     (no names: the eight the brand reels use)
# Reads animate/origin3d/assets/models/<name>.glb. Writes animate/blender/out/sprites/<name>_<0..7>.png (transparent,
# Cycles, soft light) and animate/blender/out/sprites/sprites.js: for each view, where the model's ground point lands in
# the picture (ax, ay) and how many pixels make a metre (ppm), so the stage can stand the picture where the model stands.
# View i is seen from yaw i*45 degrees (0 = from the model's front, three.js +z), 12 degrees above the ground.
import bpy, sys, os, math, json
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
SRC = os.path.join(ROOT, 'animate/origin3d/assets/models')
OUT = os.path.join(ROOT, 'animate/blender/out/sprites')
args = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
NAMES = args or ['car_1920s', 'factory', 'conveyor', 'stone_bridge', 'slinky', 'slinky_arch', 'staircase', 'warship']
VIEWS, RES, ELEV = 8, 512, math.radians(12)
os.makedirs(OUT, exist_ok=True)

def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.samples = 24; sc.cycles.use_denoising = True; sc.cycles.device = 'CPU'
    sc.render.film_transparent = True; sc.render.resolution_x = sc.render.resolution_y = RES; sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'
    sc.view_settings.view_transform = 'Standard'
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.85, .88, .95, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .9
    sun = bpy.data.lights.new('sun', 'SUN'); sun.energy = 3.2; sun.angle = math.radians(8); o = bpy.data.objects.new('sun', sun); sc.collection.objects.link(o); o.rotation_euler = (math.radians(50), 0, math.radians(-35))
    cam = bpy.data.cameras.new('cam'); cam.type = 'ORTHO'; c = bpy.data.objects.new('cam', cam); sc.collection.objects.link(c); sc.camera = c
    return sc, c

entries = {}
for name in NAMES:
    path = os.path.join(SRC, name + '.glb')
    if not os.path.exists(path): print('missing model', name); continue
    sc, cam = reset()
    bpy.ops.import_scene.gltf(filepath=path)
    meshes = [o for o in sc.objects if o.type == 'MESH']
    if not meshes: print('no mesh in', name); continue
    pts = [o.matrix_world @ Vector(c) for o in meshes for c in o.bound_box]
    lo = Vector((min(p.x for p in pts), min(p.y for p in pts), min(p.z for p in pts))); hi = Vector((max(p.x for p in pts), max(p.y for p in pts), max(p.z for p in pts)))
    ctr = (lo + hi) / 2; size = (hi - lo).length
    views = []
    for i in range(VIEWS):
        a = i * 2 * math.pi / VIEWS
        # three.js +z is Blender -y; the camera circles the model, looking at its middle
        d = Vector((math.sin(a) * math.cos(ELEV), -math.cos(a) * math.cos(ELEV), math.sin(ELEV)))
        cam.location = ctr + d * size * 3; cam.rotation_euler = (-d).to_track_quat('-Z', 'Y').to_euler()
        cam.data.ortho_scale = size * 1.08; cam.data.clip_end = size * 10
        bpy.context.view_layer.update()
        sc.render.filepath = os.path.join(OUT, f'{name}_{i}.png'); bpy.ops.render.render(write_still=True)
        g = world_to_camera_view(sc, cam, Vector((0, 0, 0)))   # the model's own origin: where it stands on the ground
        views.append({'ax': round(g.x * RES, 1), 'ay': round((1 - g.y) * RES, 1), 'ppm': round(RES / cam.data.ortho_scale, 3)})
    entries[name] = {'views': VIEWS, 'w': round(max(hi.x - lo.x, hi.y - lo.y), 2), 'd': round(min(hi.x - lo.x, hi.y - lo.y), 2), 'h': round(hi.z - lo.z, 2), 'view': views}
    print('sprites', name, entries[name]['w'], 'x', entries[name]['h'], 'm')

js = '// written by animate/blender/sprites.py: each Brand Origins model drawn from 8 sides (stick figure skill, web/brand.js)\n'
js += 'window.SPRITES = Object.assign(window.SPRITES || {}, ' + json.dumps(entries) + ');\n'
open(os.path.join(OUT, 'sprites.js'), 'w').write(js)
print('wrote', len(entries), 'models to', OUT)
