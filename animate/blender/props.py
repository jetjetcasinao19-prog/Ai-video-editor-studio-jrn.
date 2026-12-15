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


WOOD, WOOD2, BRONZE, COPPER, GOLD, STONE, CLAY, CREAM, RED, WHITE, CHROME = (.55, .36, .20), (.40, .25, .14), (.72, .52, .22), (.38, .62, .55), (.95, .72, .20), (.62, .60, .55), (.60, .54, .47), (.90, .86, .76), (.70, .16, .12), (.96, .96, .94), (.78, .80, .82)

def sphere(r, loc, rgb, scale=(1, 1, 1), seg=20):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, location=loc, segments=seg, ring_count=max(8, seg // 2)); o = bpy.context.object; o.scale = scale; o.data.materials.append(mat(rgb)); return o

def rod(a, b, r, rgb, verts=10):
    """A cylinder from point a to point b."""
    ax, ay, az = a; bx, by, bz = b; dx, dy, dz = bx - ax, by - ay, bz - az; L = math.sqrt(dx * dx + dy * dy + dz * dz)
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=L, vertices=verts, location=((ax + bx) / 2, (ay + by) / 2, (az + bz) / 2))
    o = bpy.context.object; o.rotation_mode = 'XYZ'
    o.rotation_euler = (0, math.atan2(math.hypot(dx, dy), dz), math.atan2(dy, dx)); o.data.materials.append(mat(rgb)); return o

def trireme():
    """A Greek war galley, about 16 m long: hull, bronze ram, painted eye, curled stern, mast, sail, 2 × 14 oars."""
    sphere(1, (0, 0, .95), WOOD, (8, 1.5, .95), 32)                              # hull
    cube((14, 2.6, .14), (0, 0, 1.75), WOOD2)                                    # deck
    for s in (-1, 1): cube((14, .12, .35), (0, s * 1.3, 1.95), RED)              # red side rails
    cyl(.28, 1.6, (8.6, 0, .55), BRONZE, 12, .04).rotation_euler = (0, math.radians(90), 0)   # the ram
    for s in (-1, 1):
        sphere(.22, (6.9, s * 1.08, 1.25), WHITE, (1.5, .3, 1)); sphere(.11, (7.05, s * 1.16, 1.25), DARK, (1, .3, 1))   # painted eyes
    for k in range(5): sphere(.32 - k * .03, (-7.4 - k * .35, 0, 1.6 + k * .45), WOOD2)   # curled stern
    cyl(.12, 7, (.5, 0, 5.2), WOOD2, 10)                                         # mast
    cube((.1, 5.5, 3.2), (.6, 0, 5.4), CREAM); cube((.11, 5.6, .5), (.6, 0, 5.4), RED)   # sail with a red stripe
    for s in (-1, 1):
        for i in range(14): x = -5.6 + i * .85; rod((x, s * 1.35, 1.6), (x - .5, s * 3.6, .05), .05, WOOD2, 6)

def trojan_horse():
    """The wooden horse on a wheeled platform, about 7 m tall, with a hatch in its belly."""
    cube((6, 2.6, .35), (0, 0, .75), WOOD2)
    for x in (-2.3, 2.3):
        for y in (-1.4, 1.4): cyl(.6, .25, (x, y, .6), WOOD2, 16).rotation_euler = (math.radians(90), 0, 0)
    for x in (-1.6, 1.6):
        for y in (-.55, .55): cyl(.28, 2.4, (x, y, 2.1), WOOD, 8)                # legs
    cube((4.4, 1.7, 1.7), (0, 0, 4.1), WOOD)                                     # body
    for i in range(7): cube((4.42, 1.72, .06), (0, 0, 3.35 + i * .25), WOOD2)    # plank lines
    cube((1, .05, .7), (.2, -.87, 3.8), DARK)                                    # the hatch
    cube((1, 1.1, 2.4), (2.4, 0, 5.4), WOOD, (0, math.radians(-25), 0))         # neck
    cube((1.8, 1, .9), (3.3, 0, 6.6), WOOD, (0, math.radians(15), 0))           # head
    for y in (-.3, .3): cyl(.15, .6, (2.8, y, 7.25), WOOD, 4, .02)              # ears
    sphere(.12, (3.7, -.52, 6.8), DARK)                                         # eye
    for i in range(5): cube((.5, .3, .5), (2, 0, 6.2 - i * .45), WOOD2)          # mane
    cyl(.25, 2.2, (-2.6, 0, 3.5), WOOD2, 8, .05).rotation_euler = (0, math.radians(-30), 0)   # tail

def liberty():
    """A copper-green robed statue with a torch and a tablet on a stone pedestal, about 14 m tall (a landmark, not a portrait)."""
    for k, (w, h) in enumerate([(5, 1.2), (3.6, 2.8), (4, .4)]): cube((w, w, h), (0, 0, [.6, 2.6, 4.2][k]), STONE)
    z = 4.4
    cyl(1.15, 4.8, (0, 0, z + 2.4), COPPER, 24, .55)                             # robe
    for i in range(6): cube((.08, .1, 4.6), (math.cos(i) * .8, -1 + abs(math.sin(i)) * .1, z + 2.3), (.30, .52, .46))   # folds
    sphere(.55, (0, 0, z + 5.5), COPPER)                                         # head
    for i in range(7): a = math.radians(-60 + i * 20); cyl(.08, .7, (math.sin(a) * .55, -math.cos(a) * .3, z + 6.15), COPPER, 6, .01).rotation_euler = (math.radians(-25) * math.cos(a), math.radians(25) * math.sin(a), 0)   # crown
    rod((.6, 0, z + 4.4), (.9, 0, z + 7.3), .22, COPPER)                         # raised arm
    cyl(.2, .8, (.95, 0, z + 7.7), COPPER, 12, .32); sphere(.32, (.97, 0, z + 8.3), GOLD, (1, 1, 1.4))   # torch + flame
    cube((.25, 1, 1.3), (-.95, -.2, z + 3.6), COPPER, (math.radians(10), 0, math.radians(20)))   # tablet

def terracotta():
    """A clay warrior statue on a plinth, about 2 m tall: armour plates, belt, topknot (generic, not a real person)."""
    cube((.8, .8, .15), (0, 0, .075), CLAY)
    for s in (-1, 1): cyl(.11, .8, (s * .15, 0, .55), CLAY, 10); cube((.2, .3, .1), (s * .15, -.05, .2), CLAY)   # legs, shoes
    cyl(.34, .55, (0, 0, 1.0), CLAY, 16, .28)                                    # robe skirt
    cyl(.3, .55, (0, 0, 1.5), CLAY, 16, .34)                                     # armour
    for r in range(4):
        for c in range(5): a = math.radians(-60 + c * 30); cube((.09, .04, .09), (math.sin(a) * .33, -math.cos(a) * .33, 1.3 + r * .12), (.48, .43, .38))   # plates
    cyl(.31, .06, (0, 0, 1.22), (.45, .40, .35), 16)                             # belt
    for s in (-1, 1): rod((s * .32, 0, 1.7), (s * .38, -.15, 1.25), .07, CLAY); sphere(.07, (s * .38, -.17, 1.2), CLAY)   # arms
    cyl(.07, .12, (0, 0, 1.83), CLAY, 10); sphere(.17, (0, 0, 2.0), CLAY, (1, 1, 1.15)); sphere(.08, (.06, .03, 2.2), (.48, .43, .38))   # neck, head, topknot

def radarange():
    """A 1940s microwave oven, about 1.8 m tall like a fridge: cabinet, door, window, dials, vents."""
    cube((.85, .75, 1.8), (0, 0, .9), CREAM)
    cube((.7, .04, .7), (0, -.39, 1.25), CHROME); cube((.45, .05, .3), (0, -.4, 1.3), DARK)   # door, window
    cube((.06, .06, .3), (.27, -.43, 1.25), CHROME)                              # handle
    for i in range(3): cyl(.06, .05, (-.25 + i * .25, -.4, .62), DARK, 16).rotation_euler = (math.radians(90), 0, 0)   # dials
    cube((.7, .04, .14), (0, -.39, .8), RED)                                     # label strip
    for i in range(6): cube((.6, .04, .03), (0, -.39, .2 + i * .06), DARK)       # vents
    for x in (-.35, .35):
        for y in (-.3, .3): cyl(.04, .06, (x, y, .03), CHROME, 8)

def bugle():
    """A brass bugle, about 0.5 m long: two loops of tube, mouthpiece, flared bell."""
    for k in range(2):
        bpy.ops.mesh.primitive_torus_add(major_radius=.09, minor_radius=.011, location=(.03 + k * .05, 0, .12), rotation=(math.radians(90), 0, 0)); o = bpy.context.object; o.scale = (1.9, 1, 1); o.data.materials.append(mat(GOLD))
    cyl(.012, .18, (-.25, 0, .21), GOLD, 10).rotation_euler = (0, math.radians(90), 0)
    cyl(.02, .04, (-.35, 0, .21), GOLD, 10).rotation_euler = (0, math.radians(90), 0)   # mouthpiece
    cyl(.012, .1, (.27, 0, .03), GOLD, 10).rotation_euler = (0, math.radians(90), 0)
    cyl(.075, .16, (.4, 0, .03), GOLD, 24, .015).rotation_euler = (0, math.radians(-90), 0)   # bell
    bpy.ops.mesh.primitive_torus_add(major_radius=.075, minor_radius=.006, location=(.48, 0, .03), rotation=(0, math.radians(90), 0)); bpy.context.object.data.materials.append(mat(RED))   # cord ring

def stone_bridge():
    """A Roman stone bridge over a river, 12 m long: three arches, piers, deck and low walls."""
    cube((12, 3, .6), (0, 0, 3.3), STONE)
    for s in (-1, 1): cube((12, .25, .6), (0, s * 1.4, 3.9), (.55, .53, .48))
    for x in (-4, 0, 4):
        bpy.ops.mesh.primitive_torus_add(major_radius=1.55, minor_radius=.45, location=(x, 0, 1.4), rotation=(math.radians(90), 0, 0), major_segments=32)
        o = bpy.context.object; o.scale = (1, 1, 3.2); o.data.materials.append(mat(STONE))
    for x in (-6, -2, 2, 6): cube((.9, 3, 3.3), (x, 0, 1.65), (.55, .53, .48))
    for i in range(24): cube((.45, 3.02, .1), (-5.75 + i * .5, 0, 3.0), (.50, .48, .44))   # stones

def hoplite_shield():
    """A round Greek shield standing up, 1 m across: bronze rim, red face, painted lambda."""
    cyl(.5, .08, (0, 0, .5), RED, 32).rotation_euler = (math.radians(90), 0, 0)
    bpy.ops.mesh.primitive_torus_add(major_radius=.5, minor_radius=.04, location=(0, 0, .5), rotation=(math.radians(90), 0, 0), major_segments=32); bpy.context.object.data.materials.append(mat(BRONZE))
    for a in (25, -25): cube((.07, .03, .55), (math.sin(math.radians(a)) * .275, -.05, .45), BRONZE, (0, -math.radians(a), 0))   # Λ (strokes meet at the top)

PROPS = {'temple': temple, 'amphora': amphora, 'trireme': trireme, 'trojan_horse': trojan_horse, 'liberty': liberty,
         'terracotta': terracotta, 'radarange': radarange, 'bugle': bugle, 'stone_bridge': stone_bridge, 'hoplite_shield': hoplite_shield}
# ---------------------------------------------------------------------------------------------------------------
names = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
names = [n for n in names if n in PROPS] or list(PROPS)
for n in names: clear(); PROPS[n](); export(n)
