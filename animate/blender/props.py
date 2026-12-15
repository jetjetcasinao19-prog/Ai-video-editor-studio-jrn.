"""Detailed props for the 2.5D shorts, built in Blender and exported as .glb (Y up, metres, standing on y = 0).

  blender -b -P animate/blender/props.py -- temple amphora      (no names = all props)

Each prop is written to animate/blender/out/<name>.glb. Run with save = yes in the GitHub workflow and they are copied
to animate/origin3d/assets/models/ and listed in index.json; a set then uses ['model', [x, 0, z], { name: 'temple' }].
Colours are plain material colours: the engine redraws every part with its toon shading and ink outline.
To add a prop: write a function below that builds it from Blender primitives, and add it to PROPS.
"""
import os, sys, math, bpy

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'out'); os.makedirs(OUT, exist_ok=True)
MARBLE, MARBLE2, TERRA, DARK = (.93, .90, .84), (.86, .82, .74), (.72, .36, .20), (.18, .12, .10)

def clear():
    bpy.ops.wm.read_factory_settings(use_empty=True)

def mat(rgb):
    key = 'm_%02x%02x%02x' % tuple(int(c * 255) for c in rgb)
    m = bpy.data.materials.get(key) or bpy.data.materials.new(key); m.diffuse_color = (*rgb, 1)
    if m.node_tree and 'Principled BSDF' in m.node_tree.nodes: m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (*rgb, 1)
    return m

def cube(size, loc, rgb, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot); o = bpy.context.object; o.scale = size; o.data.materials.append(mat(rgb)); return o

def cyl(r, h, loc, rgb, verts=24, r2=None):
    if r2 is None: bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=h, location=loc, vertices=verts)
    else: bpy.ops.mesh.primitive_cone_add(radius1=r, radius2=r2, depth=h, location=loc, vertices=verts)
    o = bpy.context.object; o.data.materials.append(mat(rgb)); return o

def export(name):
    bpy.ops.object.select_all(action='SELECT')
    bpy.ops.export_scene.gltf(filepath=os.path.join(OUT, name + '.glb'), use_selection=True, export_apply=True, export_yup=True)
    print('prop →', name + '.glb')

# ---------------------------------------------------------------------------------------------------------------
def temple():
    """A Doric temple, about 10 m wide and 7.5 m tall: three steps, 6 × 9 columns, entablature, pediments, roof."""
    W, D = 10.0, 15.0
    for k in range(3): cube((W + 1.6 - k * .5, D + 1.6 - k * .5, .3), (0, 0, .15 + k * .3), MARBLE2)
    base = .9; colH = 5.0; nx, ny = 6, 9
    for i in range(nx):
        for j in range(ny):
            if 0 < i < nx - 1 and 0 < j < ny - 1: continue
            x = -W / 2 + .6 + i * (W - 1.2) / (nx - 1); y = -D / 2 + .6 + j * (D - 1.2) / (ny - 1)
            cyl(.42, colH, (x, y, base + colH / 2), MARBLE, 20, .36)              # a tapering column
            cube((.95, .95, .14), (x, y, base + colH + .07), MARBLE2)           # its capital
    cube((W - 1, D - 3, colH), (0, 0, base + colH / 2), MARBLE2)                # the inner room (cella)
    top = base + colH + .14
    cube((W + .2, D + .2, .55), (0, 0, top + .27), MARBLE)                       # architrave
    for i in range(16): cube((.35, .1, .5), (-W / 2 + .4 + i * (W - .8) / 15, -D / 2 - .06, top + .85), DARK if i % 2 else MARBLE2)   # triglyph frieze
    cube((W + .3, D + .3, .2), (0, 0, top + 1.2), MARBLE)                        # cornice
    for y in (-D / 2 - .1, D / 2 + .1):                                         # the two pediments (triangles)
        bpy.ops.mesh.primitive_cone_add(vertices=3, radius1=W / 2 + .2, depth=.3, location=(0, y, top + 1.3), rotation=(math.radians(90), 0, 0))
        o = bpy.context.object; o.scale = (1, .38, 1); o.rotation_euler[1] = math.radians(90); o.data.materials.append(mat(MARBLE))
    for s in (-1, 1):                                                           # the roof slopes
        cube((W / 2 + .5, D + .5, .18), (s * W / 4, 0, top + 2.05), TERRA, (0, s * -math.radians(20.5), 0))

def amphora():
    """A painted clay jar, 1 m tall: body, neck, lip and two handles."""
    bpy.ops.mesh.primitive_uv_sphere_add(radius=.32, location=(0, 0, .45), segments=24, ring_count=16); b = bpy.context.object; b.scale = (1, 1, 1.25); b.data.materials.append(mat(TERRA))
    cyl(.12, .3, (0, 0, .92), TERRA, 20); cyl(.17, .05, (0, 0, 1.08), TERRA, 20); cyl(.1, .14, (0, 0, .07), TERRA, 20, .16)
    cyl(.325, .1, (0, 0, .52), DARK, 24)                                       # a black band
    for s in (-1, 1):
        bpy.ops.mesh.primitive_torus_add(major_radius=.12, minor_radius=.025, location=(s * .17, 0, .9), rotation=(math.radians(90), 0, 0)); bpy.context.object.data.materials.append(mat(TERRA))

PROPS = {'temple': temple, 'amphora': amphora}
# ---------------------------------------------------------------------------------------------------------------
names = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
names = [n for n in names if n in PROPS] or list(PROPS)
for n in names: clear(); PROPS[n](); export(n)
