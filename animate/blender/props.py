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
    pitch = math.radians(20.5); half = W / 2 + .2; peak = half * math.tan(pitch)
    for y0 in (-D / 2 - .15, D / 2 - .15):                                      # the two pediments: triangular gables, apex up
        v = [(-half, y0, top + 1.3), (half, y0, top + 1.3), (0, y0, top + 1.3 + peak)]; v += [(x, y + .3, z) for x, y, z in v]
        me = bpy.data.meshes.new('pediment'); me.from_pydata(v, [], [(0, 1, 2), (5, 4, 3), (0, 3, 4, 1), (1, 4, 5, 2), (2, 5, 3, 0)]); me.update()
        o = bpy.data.objects.new('pediment', me); bpy.context.collection.objects.link(o); o.data.materials.append(mat(MARBLE))
    for s in (-1, 1):                                                           # the roof slopes, high in the middle (Λ)
        cube((half / math.cos(pitch) + .3, D + .6, .18), (s * half / 2, 0, top + 1.3 + peak / 2 + .1), TERRA, (0, s * pitch, 0))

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
    """A copper-green robed statue with a torch and a tablet on a stone pedestal, about 14 m tall (a landmark, not a
    portrait). Smooth version (Dec 2026): round head and robe, crown rays that fan out, a draped robe, a real arm."""
    def smooth(o, n=2):
        m = o.modifiers.new('sub', 'SUBSURF'); m.levels = n; m.render_levels = n; bpy.ops.object.shade_smooth()
    for k, (w, h) in enumerate([(5, 1.2), (3.6, 2.8), (4, .4)]): cube((w, w, h), (0, 0, [.6, 2.6, 4.2][k]), STONE)
    for k in range(4): cube((3.8, .12, 1.6), (0, 0, 2.6), (.55, .53, .48), (0, 0, k * math.pi / 2)) if False else None
    z = 4.4
    robe = cyl(1.2, 4.9, (0, 0, z + 2.45), COPPER, 32, .5); smooth(robe, 1)
    drape = cyl(.95, 2.2, (.15, -.12, z + 3.6), COPPER, 24, .45); drape.rotation_euler = (math.radians(6), math.radians(-8), 0); smooth(drape, 1)
    neck = cyl(.22, .4, (0, 0, z + 5.05), COPPER, 16)
    head = sphere(.5, (0, 0, z + 5.55), COPPER, (1, 1, 1.12), 32); smooth(head, 1)
    band = cyl(.52, .14, (0, 0, z + 5.85), COPPER, 32)
    for i in range(7):   # crown rays fan out and up from the band
        a = math.radians(-75 + i * 25); d = (math.sin(a), -math.cos(a), 0)
        rod((d[0] * .5, d[1] * .5, z + 5.9), (d[0] * 1.15, d[1] * 1.15, z + 6.45), .05, COPPER, 6)
    rod((.45, 0, z + 4.6), (.75, -.05, z + 6.1), .2, COPPER, 16); rod((.75, -.05, z + 6.1), (.9, 0, z + 7.3), .17, COPPER, 16)   # shoulder → elbow → hand
    sphere(.2, (.9, 0, z + 7.35), COPPER)
    t = cyl(.18, .75, (.95, 0, z + 7.75), COPPER, 16, .3); flame = sphere(.3, (.97, 0, z + 8.35), GOLD, (1, 1, 1.5), 24); smooth(flame, 1)
    tab = cube((.22, .95, 1.25), (-.85, -.25, z + 3.7), COPPER, (math.radians(8), 0, math.radians(22)))
    rod((-.45, 0, z + 4.4), (-.8, -.3, z + 3.9), .17, COPPER, 12)   # the arm holding the tablet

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

OLIVE, BRICK, ROCK, NAVY, GREEN, BLACK, GLASS, EARTH = (.38, .42, .25), (.62, .26, .18), (.58, .50, .42), (.16, .22, .45), (.20, .52, .30), (.10, .10, .11), (.30, .42, .55), (.52, .40, .28)
R90 = math.radians(90)

def wheel(r, w, loc, rgb, spokes=8, tire=DARK):
    """A wheel standing up, axle along y."""
    x, y, z = loc; cyl(r, w, loc, tire, 24).rotation_euler = (R90, 0, 0); cyl(r * .8, w * 1.1, loc, rgb, 24).rotation_euler = (R90, 0, 0)
    cyl(r * .18, w * 1.6, loc, DARK, 12).rotation_euler = (R90, 0, 0)
    for k in range(spokes): a = 2 * math.pi * k / spokes; rod((x, y - w * .6, z), (x + math.cos(a) * r * .78, y - w * .6, z + math.sin(a) * r * .78), r * .05, rgb, 6)

def board_game():
    """A generic property board game, 0.8 m: coloured border squares, dice, play money, little houses (not a real brand's board)."""
    cube((.8, .8, .03), (0, 0, .015), CREAM); cube((.56, .56, .032), (0, 0, .016), (.78, .88, .78))
    cols = [RED, (.95, .55, .15), GOLD, GREEN, NAVY, (.55, .30, .60), (.45, .75, .90), (.55, .35, .20)]
    for side in range(4):
        for i in range(9):
            t = -.32 + i * .08; x, y = [(t, -.36), (.36, t), (-t, .36), (-.36, -t)][side]
            cube((.07 if side % 2 == 0 else .03, .03 if side % 2 == 0 else .07, .034), (x, y + (.025 if side == 0 else -.025 if side == 2 else 0), .017), cols[(side * 2 + i // 5) % 8])
    for k, (x, y) in enumerate([(.05, -.05), (.12, .02)]):
        cube((.05, .05, .05), (x, y, .057), WHITE, (0, 0, k * .6)); sphere(.008, (x, y, .083), DARK)
    for i in range(5): cube((.16, .08, .004), (-.15, .14, .036 + i * .005), [(.6, .85, .6), (.95, .9, .6), (.9, .7, .8)][i % 3], (0, 0, i * .15))
    for i in range(4):
        cube((.025, .025, .02), (.2 + i * .035, -.2, .044), GREEN); bpy.ops.mesh.primitive_cone_add(vertices=4, radius1=.02, depth=.02, location=(.2 + i * .035, -.2, .064), rotation=(0, 0, math.radians(45))); bpy.context.object.data.materials.append(mat(GREEN))

def rivet_gun():
    """A WWII factory rivet gun with its air hose, 0.45 m."""
    cyl(.045, .3, (0, 0, .2), CHROME, 16).rotation_euler = (0, R90, 0); cyl(.015, .12, (.2, 0, .2), DARK, 10).rotation_euler = (0, R90, 0)
    cube((.05, .04, .16), (-.08, 0, .1), DARK, (0, math.radians(-15), 0)); cube((.03, .02, .04), (-.04, 0, .15), RED)
    for k in range(6): rod((-.11 - k * .1, 0, .03 + abs(math.sin(k)) * .02), (-.21 - k * .1, 0, .03 + abs(math.sin(k + 1)) * .02), .012, (.2, .2, .2), 8)

def bomber():
    """A generic WWII four-engine bomber on its wheels, about 22 m wingspan, olive drab with a white star roundel."""
    sphere(1, (0, 0, 2.2), OLIVE, (11, 1.1, 1.1), 32); sphere(.8, (9.4, 0, 2.5), GLASS, (1.4, .9, .7))
    cube((3, 22, .25), (1, 0, 2.4), OLIVE); cube((2, 8, .18), (-9.5, 0, 2.6), OLIVE); cube((2.2, .2, 3.2), (-9.8, 0, 4.0), OLIVE)
    for y in (-7, -3.4, 3.4, 7):
        cyl(.5, 2.4, (2.2, y, 2.2), OLIVE, 16).rotation_euler = (0, R90, 0); cube((.06, 2.4, .2), (3.45, y, 2.2), DARK)
    for y in (-1.11, 1.11): cyl(.55, .02, (-3, y, 2.4), WHITE, 24).rotation_euler = (R90, 0, 0); cyl(.22, .03, (-3, y, 2.4), NAVY, 24).rotation_euler = (R90, 0, 0)
    for y in (-3.4, 3.4): rod((2, y, 2.1), (2, y, .6), .1, DARK); wheel(.6, .35, (2, y, .6), (.3, .3, .3), 6)
    wheel(.3, .2, (-9, 0, .3), (.3, .3, .3), 6)

def conveyor():
    """A factory conveyor belt, 6 m long, with crates on it."""
    cube((6, 1, .12), (0, 0, 1.0), BLACK)
    for i in range(13): cyl(.08, 1.1, (-2.9 + i * .48, 0, .92), CHROME, 12).rotation_euler = (R90, 0, 0)
    for s in (-1, 1): cube((6.2, .08, .25), (0, s * .56, .98), (.95, .75, .10))
    for x in (-2.7, 0, 2.7):
        for y in (-.5, .5): cube((.1, .1, .9), (x, y, .45), (.30, .32, .34))
    for x in (-1.8, .4, 2.2): cube((.6, .6, .5), (x, 0, 1.31), WOOD)

def projector():
    """A 1920s film projector on a stand: body, two big reels, lens, crank (1.6 m)."""
    for a in (0, 120, 240): r = math.radians(a); rod((0, 0, .9), (math.cos(r) * .5, math.sin(r) * .5, 0), .03, WOOD2)
    cube((.5, .25, .35), (0, 0, 1.1), BLACK); cyl(.09, .25, (.36, 0, 1.12), CHROME, 16).rotation_euler = (0, R90, 0); cyl(.1, .03, (.5, 0, 1.12), GLASS, 16).rotation_euler = (0, R90, 0)
    for x, z in ((-.12, 1.55), (.18, 1.45)): cyl(.28 if x < 0 else .22, .04, (x, 0, z), (.25, .25, .27), 24).rotation_euler = (R90, 0, 0); cyl(.05, .05, (x, 0, z), CHROME, 12).rotation_euler = (R90, 0, 0)
    rod((-.1, -.13, 1.05), (-.1, -.25, 1.05), .015, CHROME); cube((.03, .03, .12), (-.1, -.26, 1.0), WOOD2)

def film_reel():
    """A standing film reel, 0.6 m across, with five holes and film wound on it."""
    cyl(.3, .04, (0, 0, .3), CHROME, 32).rotation_euler = (R90, 0, 0); cyl(.2, .045, (0, 0, .3), BLACK, 32).rotation_euler = (R90, 0, 0)
    for k in range(5): a = 2 * math.pi * k / 5; cyl(.04, .05, (math.cos(a) * .25, 0, .3 + math.sin(a) * .25), DARK, 12).rotation_euler = (R90, 0, 0)
    cyl(.05, .06, (0, 0, .3), CHROME, 12).rotation_euler = (R90, 0, 0); cube((.4, .035, .02), (.3, 0, .01), BLACK)

def steamboat():
    """A generic river steamboat, 14 m: hull, two decks, two smokestacks, a paddle wheel at the back."""
    sphere(1, (0, 0, .6), WHITE, (7, 1.8, .7), 32); cube((12, 3.4, .15), (0, 0, 1.25), WOOD)
    cube((7, 2.8, 1.4), (-.5, 0, 2.0), WHITE); cube((7.4, 3.2, .12), (-.5, 0, 2.76), RED); cube((3.5, 2.2, 1), (-.5, 0, 3.3), WHITE); cube((3.8, 2.5, .1), (-.5, 0, 3.85), RED)
    for i in range(10): cube((.12, 2.84, .4), (-3.6 + i * .7, 0, 2.2), GLASS) if i % 2 else None
    for y in (-.6, .6): cyl(.3, 3.2, (2.0, y, 4.4), BLACK, 16); cyl(.42, .3, (2.0, y, 6.0), BLACK, 16)
    wheel(1.6, 2.6, (-6.8, 0, 1.4), RED, 12, WOOD2)
    for s in (-1, 1): cube((12, .06, .4), (0, s * 1.7, 1.5), WHITE)

def mountain_pass():
    """A narrow rocky pass, 24 m long: two cliff walls up to 12 m high with a 5 m gap (Thermopylae-style)."""
    import random; random.seed(7)
    for s in (-1, 1):
        for i in range(12):
            for k in range(3):
                h = random.uniform(4, 12) - k * 2.5; w = random.uniform(2.5, 4)
                cube((w, 3 + k * 2, h), (-12 + i * 2.1 + random.uniform(-.5, .5), s * (3.5 + k * 2.2), h / 2), ROCK if (i + k) % 2 else (.50, .43, .36), (random.uniform(-.1, .1), random.uniform(-.1, .1), random.uniform(-.4, .4)))
    for i in range(10): sphere(random.uniform(.3, .7), (random.uniform(-11, 11), random.uniform(-2, 2), .1), (.55, .48, .40), (1, 1, .6), 10)

def legion_standard():
    """A Roman legion standard, 3 m: pole, round medals, red banner with gold fringe, golden eagle on top."""
    cyl(.04, 3, (0, 0, 1.5), WOOD2, 10)
    for k in range(4): cyl(.13, .04, (0, -.02, 1.1 + k * .32), GOLD, 20).rotation_euler = (R90, 0, 0)
    cube((.9, .03, .05), (0, 0, 2.55), GOLD); cube((.8, .03, .6), (0, 0, 2.22), RED); cube((.8, .035, .06), (0, 0, 1.92), GOLD)
    sphere(.12, (0, 0, 3.1), GOLD, (1.3, .9, 1)); sphere(.07, (.12, 0, 3.2), GOLD)
    for s in (-1, 1): cube((.08, .4, .3), (-.05, s * .2, 3.25), GOLD, (s * math.radians(-30), 0, 0))
    cube((.18, .3, .05), (0, 0, 3.0), GOLD)

def chariot():
    """A two-wheeled Roman chariot, 3.5 m with its pole (no horse — add an engine horse in front)."""
    cube((1.1, 1.2, .1), (0, 0, .75), WOOD); cube((.08, 1.2, .9), (.55, 0, 1.2), RED)
    for s in (-1, 1): cube((1.1, .08, .6), (0, s * .6, 1.05), RED); cube((1.12, .1, .08), (0, s * .6, 1.37), GOLD)
    cube((.1, 1.25, .08), (.57, 0, 1.66), GOLD); rod((0, -.95, .7), (0, .95, .7), .04, WOOD2)
    for s in (-1, 1): wheel(.7, .1, (0, s * .9, .7), WOOD, 8, WOOD2)
    rod((.5, 0, .75), (2.6, 0, 1.0), .05, WOOD2); cube((.1, 1.2, .08), (2.6, 0, 1.0), WOOD2)

def burial_pit():
    """An excavation pit seen from above ground: long earth walls with four corridors between them to stand warriors in (16 × 12 m)."""
    for y in (-6, -3, 0, 3, 6): cube((16, .9 if abs(y) < 6 else 1.4, 1.4), (0, y, .7), EARTH)
    for x in (-8.3, 8.3): cube((.8, 13.4, 1.6), (x, 0, .8), (.46, .35, .24))
    for i in range(30): cube((.5, .9, .04), (-7.5 + (i % 15) * 1.07, -6 + (i // 15) * 12, 1.42), (.44, .33, .22))   # timber roof beams on the outer walls

def tent():
    """A canvas army tent, 3 × 2.5 m, with poles and an open flap."""
    for s in (-1, 1): cube((3, 1.7, .05), (0, s * .62, .78), (.62, .60, .45), (s * math.radians(-47), 0, 0))
    for x in (-1.5, 1.5):
        bpy.ops.mesh.primitive_cone_add(vertices=3, radius1=1.28, depth=.04, location=(x, 0, .64), rotation=(0, R90, 0)); o = bpy.context.object; o.rotation_euler = (math.radians(-90), 0, R90); o.data.materials.append(mat((.55, .53, .40)))
        cyl(.03, 1.5, (x * 1.02, 0, .75), WOOD2, 8)
    cube((.04, .5, .9), (1.6, -.4, .45), DARK); cube((.6, .03, .9), (1.75, -.15, .45), (.62, .60, .45), (0, 0, math.radians(30)))

def lantern():
    """An old camp lantern, 0.4 m: base, glowing glass, cap and handle."""
    cyl(.1, .05, (0, 0, .025), BLACK, 16); cyl(.075, .2, (0, 0, .15), GOLD, 16); sphere(.04, (0, 0, .15), (1, .95, .7))
    for k in range(4): a = math.pi / 2 * k + .78; cyl(.008, .22, (math.cos(a) * .085, math.sin(a) * .085, .15), BLACK, 6)
    cyl(.1, .1, (0, 0, .3), BLACK, 16, .03)
    bpy.ops.mesh.primitive_torus_add(major_radius=.07, minor_radius=.006, location=(0, 0, .37), rotation=(R90, 0, 0)); bpy.context.object.data.materials.append(mat(BLACK))

def flag_pole():
    """A flagpole with a stars-and-stripes style flag, 7 m."""
    cyl(.06, 7, (0, 0, 3.5), CHROME, 12); sphere(.12, (0, 0, 7.05), GOLD); cyl(.35, .2, (0, 0, .1), STONE, 16)
    for i in range(13): cube((.02, 2.4, .1), (.05, 1.25, 6.85 - i * .1), RED if i % 2 == 0 else WHITE)
    cube((.025, 1.0, .7), (.06, .55, 6.55), NAVY)
    for r in range(4):
        for c in range(5): sphere(.03, (.08, .15 + c * .2, 6.3 + r * .16), WHITE, (1, 1, 1), 8)

def sailing_ship():
    """A three-masted sailing ship, 18 m: hull with gunports, masts, square sails, bowsprit."""
    sphere(1, (0, 0, 1.6), WOOD2, (9, 2.2, 1.6), 32); cube((15, 4, .15), (0, 0, 2.9), WOOD)
    cube((3.5, 4, 1.2), (-6.5, 0, 3.5), WOOD2); cube((15, .1, .3), (0, -2.05, 2.4), (.95, .8, .3))
    for i in range(8): cube((.4, .1, .3), (-5 + i * 1.4, -2.06, 1.9), BLACK)
    for x, h in ((-3.5, 11), (1, 13), (5, 10)):
        cyl(.18, h, (x, 0, 2.9 + h / 2), WOOD2, 10)
        for k in range(3): cube((.1, 5 - k * 1.2, h / 5), (x + .2, 0, 4.3 + k * h / 4.2), CREAM)
    rod((7.5, 0, 3.2), (11.5, 0, 5.2), .12, WOOD2); cube((.05, 1.5, 1.4), (6.5, 0, 6.5), CREAM, (0, math.radians(-15), 0))

def castle_tower():
    """A round stone castle tower, 12 m: crenellations, arrow slits, a door."""
    cyl(2.5, 10, (0, 0, 5), STONE, 32); cyl(2.8, 1.2, (0, 0, 10.6), (.55, .53, .48), 32)
    for k in range(12): a = 2 * math.pi * k / 12; cube((.8, .6, .8), (math.cos(a) * 2.6, math.sin(a) * 2.6, 11.6), STONE, (0, 0, a))
    for z in (4, 7): 
        for a in (-1.57, -.8, -2.3): cube((.15, .3, .9), (math.cos(a) * 2.48, math.sin(a) * 2.48, z), DARK, (0, 0, a))
    cube((1.2, .3, 2.2), (0, -2.45, 1.1), WOOD2); cyl(.6, .32, (0, -2.45, 2.2), WOOD2, 16).rotation_euler = (R90, 0, 0)

def car_1920s():
    """A generic 1920s black car, 3.6 m: tall cabin, brass radiator, round headlights, spoked wheels."""
    cube((3.2, 1.5, .5), (0, 0, .95), BLACK); cube((1.3, 1.1, .5), (1.05, 0, 1.3), BLACK)
    cube((1.6, 1.5, 1.1), (-.6, 0, 1.75), BLACK); cube((1.8, 1.6, .08), (-.6, 0, 2.33), BLACK)
    cube((.1, 1.36, .7), (.21, 0, 1.75), GLASS); for_ = [cube((.02, .7, .5), (-.6, s * .76, 1.85), GLASS) for s in (-1, 1)]
    cube((.1, .9, .7), (1.72, 0, 1.3), GOLD); for_ = [sphere(.12, (1.75, s * .5, 1.45), CHROME) for s in (-1, 1)]
    for x in (-1.1, 1.1):
        for s in (-1, 1): wheel(.42, .14, (x, s * .78, .42), (.95, .9, .8), 12, BLACK); cube((.9, .3, .06), (x, s * .78, .88), BLACK)
    cube((1.4, .22, .05), (0, .85, .6), BLACK); cube((1.4, .22, .05), (0, -.85, .6), BLACK)

def radio_mic():
    """A 1930s radio microphone on a floor stand, 1.6 m."""
    cyl(.2, .04, (0, 0, .02), BLACK, 24); cyl(.02, 1.3, (0, 0, .67), CHROME, 10)
    bpy.ops.mesh.primitive_torus_add(major_radius=.14, minor_radius=.015, location=(0, 0, 1.45), rotation=(R90, 0, 0)); bpy.context.object.data.materials.append(mat(CHROME))
    sphere(.11, (0, 0, 1.45), CHROME, (1, .7, 1.25))
    for k in range(6): cube((.005, .16, .012), (.11, 0, 1.33 + k * .045), DARK)
    cube((.25, .04, .05), (0, 0, 1.7), RED)

def factory():
    """A brick factory with a sawtooth roof and a tall chimney, 14 m wide, chimney 18 m."""
    cube((14, 8, 5), (0, 0, 2.5), BRICK)
    for i in range(5): cube((2.8, 8, .15), (-5.6 + i * 2.8, 0, 6.0), (.35, .32, .30), (0, math.radians(32), 0)); cube((.1, 8, 1.4), (-4.4 + i * 2.8, 0, 5.7), GLASS)
    for i in range(6): cube((1.2, .1, 1.6), (-5.5 + i * 2.2, -4.02, 2.8), GLASS)
    cube((2.4, .12, 3), (0, -4.03, 1.5), DARK)
    cyl(1.0, 18, (5, 2, 9), BRICK, 20, .7)
    for z in (6, 12, 17.6): cyl(.95 - z * .014, .4, (5, 2, z), (.45, .18, .12), 20)

# ---- Brand Origins props (Dec 2026). Generic designs only: no real logos, badges or brand marks. ----
GREY, GREY2, ORANGE, RUBBER, BLUEG, YELLOW = (.72, .72, .74), (.52, .52, .55), (.95, .45, .10), (.14, .15, .14), (.25, .40, .70), (.96, .80, .22)

def console():
    """A generic grey 1990s disc game console, 0.6 m wide (prop scale up in the set), with a round lid and two pads."""
    cube((.6, .42, .1), (0, 0, .05), GREY); cube((.56, .38, .02), (0, 0, .11), GREY2)
    cyl(.14, .03, (-.08, 0, .125), GREY, 32); cyl(.05, .035, (-.08, 0, .13), GREY2, 16)
    for x, c in ((.16, RED), (.22, (.2, .6, .3))): cyl(.022, .02, (x, -.1, .12), c, 12)
    cube((.08, .02, .02), (.19, .12, .115), DARK)
    for s in (-1, 1):
        px = s * .5; cube((.2, .1, .035), (px, -.32, .02), GREY)
        for k in (-1, 1): sphere(.045, (px + k * .09, -.34, .02), GREY, (1, 1.3, .55))
        rod((px, -.27, .02), (s * .18, -.2, .02), .006, DARK)

def sports_car():
    """A generic 1960s Italian sports car, 4.3 m, low and orange, no badge."""
    body = cube((4.3, 1.8, .55), (0, 0, .55), ORANGE); cube((1.4, 1.8, .2), (1.4, 0, .9), ORANGE, (0, math.radians(-6), 0))
    cube((1.7, 1.5, .45), (-.35, 0, 1.02), ORANGE); cube((.1, 1.4, .42), (.55, 0, 1.0), GLASS, (0, math.radians(-38), 0))
    for s in (-1, 1): cube((1.3, .02, .32), (-.35, s * .76, 1.04), GLASS)
    cube((.9, 1.4, .05), (-1.45, 0, .98), GLASS, (0, math.radians(18), 0))
    for x in (-1.35, 1.35):
        for s in (-1, 1): wheel(.36, .26, (x, s * .86, .36), CHROME, 10, BLACK)
    for s in (-1, 1): sphere(.12, (2.12, s * .6, .65), WHITE); cube((.15, .3, .12), (-2.15, s * .55, .6), RED)
    cube((.1, 1.2, .1), (2.17, 0, .42), CHROME); cube((.1, 1.6, .08), (-2.17, 0, .38), CHROME)

def tractor():
    """A red 1950s farm tractor, 3 m: big rear wheels, small front wheels, bonnet, seat and exhaust."""
    cube((1.8, .7, .7), (.5, 0, 1.0), RED); cube((.9, .9, .5), (-.6, 0, .95), RED)
    cube((.3, .72, .62), (1.42, 0, 1.0), DARK)
    for i in range(5): cube((.32, .02, .04), (1.42, -.37, .8 + i * .1), CHROME)
    cyl(.05, .9, (.9, .2, 1.7), DARK, 10); cube((.5, .5, .1), (-.75, 0, 1.4), BLACK); cube((.08, .5, .5), (-1.0, 0, 1.65), BLACK)
    rod((-.3, 0, 1.3), (-.1, 0, 1.75), .03, DARK); cyl(.18, .04, (-.1, 0, 1.78), BLACK, 16)
    for s in (-1, 1): wheel(.75, .4, (-.6, s * .78, .75), RED, 8, BLACK); wheel(.38, .22, (1.2, s * .55, .38), RED, 6, BLACK)

def loom():
    """A wooden hand loom, 1.8 m: frame, warp threads, the beam, the shuttle and a half-woven cloth."""
    for x in (-.8, .8):
        for y in (-.5, .5): cube((.08, .08, 1.6), (x, y, .8), WOOD2)
    for z in (.7, 1.55): cube((1.7, .08, .08), (0, -.5, z), WOOD2); cube((1.7, .08, .08), (0, .5, z), WOOD2)
    cyl(.08, 1.6, (0, -.5, .9), WOOD, 16).rotation_euler = (0, R90, 0)
    for i in range(24): cube((.008, 1.0, .008), (-.6 + i * .052, 0, .95), CREAM)
    cube((1.3, .5, .012), (0, -.25, .955), (.75, .25, .25))
    cube((.4, .06, .05), (.2, .05, 1.0), WOOD); cube((1.4, .06, .3), (0, .1, 1.3), WOOD)
    cube((.6, .4, .06), (0, -.9, .5), WOOD2); [cube((.05, .05, .5), (x, -.9 + y, .25), WOOD2) for x in (-.25, .25) for y in (-.15, .15)]

def paper_mill():
    """An 1860s wooden paper mill on a river bank, 9 m, with a turning-style water wheel and a stone base."""
    cube((7, 5, 1.2), (0, 0, .6), STONE); cube((6.6, 4.6, 3.6), (0, 0, 3.0), WOOD)
    for s in (-1, 1): cube((7.2, 2.9, .15), (0, s * 1.3, 5.6), (.35, .25, .2), (s * math.radians(35), 0, 0))
    for i in range(4): cube((.7, .1, .9), (-2.4 + i * 1.6, -2.32, 3.2), GLASS)
    cube((1.2, .12, 2), (0, -2.33, 1.9), WOOD2)
    w = 2.2; cyl(w, .6, (3.9, -1, 2.3), WOOD2, 32).rotation_euler = (0, R90, 0); cyl(w - .25, .64, (3.9, -1, 2.3), WOOD, 32).rotation_euler = (0, R90, 0)
    for k in range(12): a = k * math.pi / 6; cube((.7, .3, .08), (3.9, -1 + math.cos(a) * w, 2.3 + math.sin(a) * w), WOOD2, (a, 0, 0))
    cyl(.6, 2.5, (-2.4, 1.2, 6.6), BRICK, 12)

def brass_kettle():
    """A big 1880s brass kettle on a three-leg stand over a small fire, 1.2 m, with a wooden paddle."""
    k = sphere(.45, (0, 0, .9), GOLD, (1, 1, .8)); cyl(.42, .06, (0, 0, 1.22), GOLD, 32)
    bpy.ops.mesh.primitive_torus_add(major_radius=.42, minor_radius=.03, location=(0, 0, 1.25)); bpy.context.object.data.materials.append(mat(BRONZE))
    for a in (0, 2.1, 4.2): rod((math.cos(a) * .3, math.sin(a) * .3, .6), (math.cos(a) * .55, math.sin(a) * .55, 0), .03, DARK)
    for a in range(5): cube((.5, .07, .07), (0, 0, .12), WOOD2, (0, 0, a * .63))
    for a in range(4): cyl(.1, .3, (math.cos(a) * .1, math.sin(a) * .1, .25), ORANGE, 8, .0)
    cyl(.025, 1.1, (.2, .1, 1.45), WOOD, 10).rotation_euler = (math.radians(20), math.radians(15), 0)

def soda_fountain():
    """An 1880s pharmacy soda fountain, 2.4 m: marble counter, brass taps, a syrup jug and glasses."""
    cube((2.4, .7, 1.0), (0, 0, .5), WOOD2); cube((2.5, .8, .06), (0, 0, 1.03), MARBLE)
    cube((1.4, .3, .5), (0, .15, 1.31), MARBLE2)
    for i in range(4): x = -.5 + i * .33; cyl(.03, .25, (x, -.05, 1.5), GOLD, 10); rod((x, -.05, 1.55), (x, -.18, 1.45), .018, GOLD)
    for i in range(3): cyl(.05, .14, (-.9 + i * .14, -.15, 1.13), GLASS, 16, .04)
    cyl(.12, .3, (.95, -.05, 1.21), CLAY, 20, .08); cyl(.04, .06, (.95, -.05, 1.39), WOOD2, 10)

def chip_can():
    """A generic snack tube (no brand), 0.8 m tall at prop scale: red tube, lid, a stack of curved chips beside it."""
    cyl(.18, .8, (0, 0, .4), RED, 32); cyl(.19, .04, (0, 0, .82), (.85, .85, .8), 32); cyl(.185, .1, (0, 0, .5), YELLOW, 32)
    for i in range(6): sphere(.13, (.4, 0, .06 + i * .045), YELLOW, (1, .8, .14))

def cereal_box():
    """A generic early cereal box (no brand), 0.9 m at prop scale, and a bowl of flakes."""
    cube((.6, .22, .9), (0, 0, .45), (.92, .78, .32)); cube((.5, .01, .3), (0, -.115, .6), WHITE); cube((.5, .01, .1), (0, -.115, .3), RED)
    cyl(.22, .14, (.6, -.1, .07), WHITE, 24, .14)
    for i in range(10): sphere(.05, (.6 + math.cos(i) * .12, -.1 + math.sin(i * 1.7) * .1, .15), YELLOW, (1, 1, .25))

def running_shoe():
    """A 1930s leather running shoe with spikes, 0.9 m long at prop scale."""
    sole = cube((.9, .32, .06), (0, 0, .05), DARK)
    upper = sphere(.3, (-.1, 0, .2), (.62, .42, .26), (1.5, .55, .55)); cube((.4, .3, .25), (-.28, 0, .2), (.62, .42, .26))
    for i in range(4): cube((.02, .3, .02), (-.05 + i * .08, 0, .33), WHITE)
    for s in (-1, 1): cube((.6, .01, .04), (-.05, s * .155, .18), (.95, .92, .85))
    for i in range(6): cyl(.015, .05, (.12 + (i // 2) * .1, -.08 + (i % 2) * .16, .0), CHROME, 6, .0)

def mobile_phone():
    """A sturdy 1990s mobile phone, 0.9 m at prop scale: grey-blue body, small green screen, keypad, stub antenna."""
    cube((.42, .16, .9), (0, 0, .45), BLUEG); cube((.32, .02, .2), (0, -.085, .7), (.55, .75, .45))
    for r in range(4):
        for c in range(3): cube((.07, .02, .05), (-.1 + c * .1, -.085, .45 - r * .08), GREY)
    cyl(.025, .2, (.13, 0, 1.0), BLACK, 10)

def rubber_boots():
    """A pair of 1920s rubber boots, 0.9 m at prop scale."""
    for s in (-1, 1):
        cyl(.13, .8, (s * .2, 0, .5), RUBBER, 20); cube((.36, .26, .14), (s * .2 - .09 + .09, -.08, .07), RUBBER)
        cyl(.14, .06, (s * .2, 0, .9), (.6, .2, .15), 20)

def market_stall():
    """A 1930s trading stall, 3 m: wooden counter, a cloth awning, dried fish hung on strings and noodle bundles."""
    cube((2.8, .9, 1.0), (0, 0, .5), WOOD); for_ = [cube((.08, .08, 2.6), (x, y, 1.3), WOOD2) for x in (-1.4, 1.4) for y in (-.45, .45)]
    cube((3.1, 1.3, .05), (0, -.1, 2.6), (.75, .2, .18), (math.radians(-8), 0, 0))
    for i in range(7): x = -1.2 + i * .4; rod((x, -.45, 2.45), (x, -.45, 2.0), .005, DARK); sphere(.14, (x, -.45, 1.9), (.75, .6, .4), (.35, .1, 1))
    for i in range(5): cyl(.07, .4, (-1 + i * .5, 0, 1.08), CREAM, 12).rotation_euler = (0, R90, 0)
    cube((.6, .4, .3), (1.0, .1, 1.15), WOOD2)

PROPS = {'console': console, 'sports_car': sports_car, 'tractor': tractor, 'loom': loom, 'paper_mill': paper_mill, 'brass_kettle': brass_kettle, 'soda_fountain': soda_fountain, 'chip_can': chip_can, 'cereal_box': cereal_box, 'running_shoe': running_shoe, 'mobile_phone': mobile_phone, 'rubber_boots': rubber_boots, 'market_stall': market_stall, 'temple': temple, 'amphora': amphora, 'trireme': trireme, 'trojan_horse': trojan_horse, 'liberty': liberty,
         'terracotta': terracotta, 'radarange': radarange, 'bugle': bugle, 'stone_bridge': stone_bridge, 'hoplite_shield': hoplite_shield,
         'board_game': board_game, 'rivet_gun': rivet_gun, 'bomber': bomber, 'conveyor': conveyor, 'projector': projector,
         'film_reel': film_reel, 'steamboat': steamboat, 'mountain_pass': mountain_pass, 'legion_standard': legion_standard,
         'chariot': chariot, 'burial_pit': burial_pit, 'tent': tent, 'lantern': lantern, 'flag_pole': flag_pole,
         'sailing_ship': sailing_ship, 'castle_tower': castle_tower, 'car_1920s': car_1920s, 'radio_mic': radio_mic, 'factory': factory}
# ---------------------------------------------------------------------------------------------------------------
names = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
names = [n for n in names if n in PROPS] or list(PROPS)
for n in names: clear(); PROPS[n](); export(n)
