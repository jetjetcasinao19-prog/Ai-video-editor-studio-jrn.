"""Shared worlds for the 2.5D shorts: light and sky, the far horizon, meadows, and whole sets
(a 1950s living room, a garage workshop, a main street, a shop, a greenhouse, an office, a
computer room, a warehouse) plus the props they need (bubble wrap, cartons, a box truck, sofas…).

    import scene3d as W
    W.day(T); W.street(T, signs=['HARDWARE', 'DINER'])          # an outdoor set
    W.home(T, wallpaper=W.bubble_wall)                           # an interior

Interiors follow sets3d.room(): the back wall at +Y, the -Y side open for the camera; each set
says where its back wall is. Sets are built for close, moving cameras: there is always
something in front, something behind, and light from a window or a lamp.
"""
import math
import random

import bpy  # noqa: F401  (bpy before bmesh)
import bmesh  # noqa: F401
from mathutils import Vector

import paint2d
import sets3d as K
import toon3d as T
import vista3d as V  # noqa: E402  (the far backgrounds: cities, homes on the hills, life in the sky)


# ---------------------------------------------------------------------------
# light, sky, horizon
# ---------------------------------------------------------------------------

def day(T, evening=False, seed=3, clouds=True, night=False, backdrop=None, wind=0.0):
    """Sky, sun, puffy clouds and the distance haze that layers the far hills. backdrop: a painted panorama
    in the sky behind everything (toon3d.sky: 'mountains', 'city', 'sea', 'hills'). wind: the painted clouds
    drift (and race in a time-lapse, T.timelapse)."""
    if night:
        T.sky((18, 24, 52), (60, 60, 96), 0.35, backdrop=backdrop, wind=wind)
        T.sun(30, -50, 0.5, (150, 170, 255), angle=1)
    elif evening:
        T.sky((95, 120, 190), (255, 180, 120), 0.9, backdrop=backdrop, wind=wind)
        T.sun(14, -55, 3.4, (255, 190, 130), angle=3)
        if clouds:
            T.clouds(22, seed, color=(255, 214, 196), glow=0.55, radius=(60, 150), z=(16, 46), size=(9, 18), shade=(196, 150, 170))
            T.clouds(16, seed + 50, color=(255, 226, 212), glow=0.5, radius=(55, 120), z=(40, 90), size=(9, 20), shade=(200, 160, 180))
    else:
        T.sky((105, 160, 230), (250, 222, 180), 1.0, backdrop=backdrop, wind=wind)
        T.sun(42, -38, 4.2, (255, 238, 210))
        if clouds:
            T.clouds(24, seed, color=(255, 255, 252), glow=0.45, radius=(60, 150), z=(16, 46), size=(9, 18), shade=(196, 212, 236))
            T.clouds(18, seed + 50, color=(255, 255, 252), glow=0.42, radius=(55, 120), z=(40, 90), size=(9, 20), shade=(200, 214, 238))
    T.haze(16, 300, 0.7)


def far(T, seed=1, evening=False, town_yaw=24, keep=None, woods=170, foliage=None):
    """The big picture behind an outdoor set: woods on the hills, a little town on the horizon, two ridgelines.
    foliage: the woods' colours (e.g. AUTUMN)."""
    if evening:
        K.ridge(230, 30, 70, (120, 120, 120), seed=seed)
        K.ridge(330, 52, 90, (150, 130, 150), seed=seed + 1)
    else:
        K.ridge(230, 30, 70, (90, 128, 100), seed=seed)
        K.ridge(330, 52, 90, (120, 148, 165), seed=seed + 1)
    if town_yaw is not None:
        K.town(yaw=town_yaw, radius=165, seed=seed)
    if woods:
        def ok(x, y):
            r = math.hypot(x, y)
            return 46 < r < 110 and (keep is None or keep(x, y))
        K.forest((-110, 110, -110, 110), woods, seed=seed + 3, keep=ok, s=(1.3, 2.4), **({'colors': foliage} if foliage else {}))


def meadow(T, keep, n=2600, area=(-38, 38, -24, 38), seed=1, evening=False, flowers=True, center=(0, 6), radius=40):
    """Grass tufts and a scatter of flowers wherever keep(x, y) says the grass is."""
    def ok(x, y):
        return keep(x, y) and math.hypot(x - center[0], y - center[1]) < radius
    T.tufts('tufts', n, area, color=(150, 180, 80) if not evening else (165, 165, 80), color2=(60, 95, 40), seed=seed, keep=ok)
    if flowers:
        T.flowers('flowers', n // 8, area, seed=seed + 1, keep=ok)


def noise_patch(x, y):
    """True in clumpy patches (so dry grass grows in clusters, not evenly)."""
    return math.sin(x * 0.9 + math.cos(y * 0.7) * 2) + math.cos(y * 1.1 + x * 0.3) > 0.4


def ruts(T, pts, gap=1.5, color=(140, 112, 82)):
    """Two tyre tracks worn into the dirt along pts."""
    for side in (-1, 1):
        off = []
        for i, (x, y) in enumerate(pts):
            ax, ay = pts[max(i - 1, 0)]
            bx, by = pts[min(i + 1, len(pts) - 1)]
            dx, dy = bx - ax, by - ay
            L = math.hypot(dx, dy) or 1
            off.append((x - dy / L * gap / 2 * side, y + dx / L * gap / 2 * side))
        K.road(off, width=0.34, color=color, dashes=False, z=0.004)


def restyle_room(wall=None, floor=None, tex='stripes', stripe=None, scale=9, tiles=1.7, floor_tex='checker', mat=None):
    """Re-paint the walls (wallpaper) and floor of the room() just built. mat: a ready wall material."""
    wm = mat or (T.paint('paper', wall, rough=0.85, tex=tex, color2=stripe, scale=scale) if wall else None)
    if floor:
        fm = T.paint('tiles', floor[0], rough=0.35 if floor_tex == 'checker' else 0.6, tex=floor_tex, color2=floor[1],
                     scale=tiles if floor_tex == 'checker' else 5)
    else:
        fm = None
    for ob in bpy.data.objects:
        if ob.type != 'MESH' or not ob.parent or not ob.parent.name.startswith('room'):
            continue
        if ob.name.startswith(('back', 'side')) and wm:
            ob.data.materials.clear()
            ob.data.materials.append(wm)
        elif ob.name.startswith('floor') and fm:
            ob.data.materials.clear()
            ob.data.materials.append(fm)


def soft_light(T, back_y, h=3.4, warm=(255, 220, 170), fill=1.0):
    """Interior light: a big warm key from above the action, a side light and a soft fill from the camera."""
    T.lamp((0, back_y - 5.5, h - 0.15), 220 * fill, warm, 2.0, kind='AREA')
    T.lamp((-3.4, back_y - 7, h - 0.9), 130 * fill, (255, 228, 190), 1.0, kind='AREA')
    T.lamp((0, back_y - 11, 1.8), 85 * fill, (255, 236, 212), 3.0, kind='AREA')


# ---------------------------------------------------------------------------
# materials and small props
# ---------------------------------------------------------------------------

def shared(name, color, **kw):
    """One material per name in the current shot (hundreds of cartons share a handful of paints)."""
    m = bpy.data.materials.get(name)
    return m if m is not None else T.paint(name, color, **kw)


def bubble_mat(tint=(222, 240, 252), alpha=0.42):
    """Clear plastic: glossy, see-through, with a bright rim of reflected light."""
    m, nt, out = T._nodes('bubbles')
    bs = nt.nodes.new('ShaderNodeBsdfPrincipled')
    bs.inputs['Base Color'].default_value = T._rgba(tint)
    bs.inputs['Roughness'].default_value = 0.06
    for k, v in (('Specular IOR Level', 0.9), ('Coat Weight', 1.0), ('Alpha', alpha)):
        try:
            bs.inputs[k].default_value = v
        except KeyError:
            pass
    # the dome edges (facing away from the camera) read whiter, like real bubble wrap
    lw = nt.nodes.new('ShaderNodeLayerWeight')
    lw.inputs['Blend'].default_value = 0.35
    mix = nt.nodes.new('ShaderNodeMath')
    mix.operation = 'MULTIPLY_ADD'
    mix.inputs[1].default_value = 0.5
    mix.inputs[2].default_value = alpha
    nt.links.new(lw.outputs['Facing'], mix.inputs[0])
    nt.links.new(mix.outputs[0], bs.inputs['Alpha'])
    nt.links.new(bs.outputs[0], out.inputs[0])
    return m


def bubble_sheet(loc, w=1.0, h=0.7, r=0.022, gap=0.055, rot=(0, 0, 0), parent=None, backing=None, seed=1, name='bubblewrap', mat=None):
    """Bubble wrap: a clear sheet with domes on its +Z side (lay it flat, or rot it onto a wall).
    backing: a colour for an opaque layer under it (wallpaper, cardboard). Returns the root (scale its Z to
    inflate the bubbles: 0.05 → 1)."""
    root = T._link(bpy.data.objects.new(name, None), parent)
    root.location = loc
    root.rotation_euler = rot
    m = mat or bubble_mat()
    rnd = random.Random(seed)

    # one dome made once, then copied vertex by vertex (a bmesh operator per dome walks the whole growing
    # mesh each time: thousands of domes took minutes)
    tb = bmesh.new()
    bmesh.ops.create_uvsphere(tb, u_segments=10, v_segments=6, radius=1.0)
    bmesh.ops.remove_doubles(tb, verts=tb.verts, dist=1e-6)
    tb.verts.index_update()
    tv = [(v.co.x, v.co.y, max(v.co.z, 0.0) * 0.85) for v in tb.verts]
    tf = [[v.index for v in f.verts] for f in tb.faces]
    tb.free()

    def domes(bm):
        nx, ny = max(1, int(w / gap)), max(1, int(h / gap))
        for j in range(ny):
            for i in range(nx):
                x = -w / 2 + (i + 0.5 + (0.5 if j % 2 else 0)) * w / (nx + 0.5)
                y = -h / 2 + (j + 0.5) * h / ny
                rr = r * rnd.uniform(0.93, 1.05)
                vs = [bm.verts.new((x + a * rr, y + b * rr, c * rr)) for a, b, c in tv]
                for f in tf:
                    try:
                        bm.faces.new([vs[k] for k in f])
                    except ValueError:  # the squashed bottom ring: skip a degenerate face
                        pass
    T.mesh(name + '.domes', domes, m, parent=root)
    T.mesh(name + '.film', T._box((w, h, 0.002), off=(0, 0, 0.0)), m, parent=root, smooth=False)
    if backing:
        T.mesh(name + '.back', T._box((w, h, 0.006), off=(0, 0, -0.005)), T.paint(name + '.bk', backing, rough=0.8), parent=root, smooth=False)
    return root


def carton(loc, size=(0.5, 0.4, 0.35), yaw=0.0, parent=None, label=None, color=(196, 150, 98), tape=True, fragile=False):
    """A cardboard box: brown board, a tape strip over the top, an optional label or FRAGILE stamp."""
    sx, sy, sz = size
    root = T._link(bpy.data.objects.new('carton', None), parent)
    root.location = loc
    root.rotation_euler = (0, 0, yaw)
    board = shared('carton|%d,%d,%d' % tuple(color), color, rough=0.8, tex='noise', color2=tuple(c * 0.86 for c in color), scale=6)
    T.prop('cartonbox', T._box((sx, sy, sz), off=(0, 0, sz / 2)), color, parent=root, ol=0.006, mat=board)
    if tape:
        tm = shared('cartontape', (222, 190, 130), rough=0.3)
        T.prop('tape', T._box((0.07, sy + 0.004, 0.004), off=(0, 0, sz + 0.001)), (222, 190, 130), parent=root, ol=0.0, mat=tm)
        T.prop('tapef', T._box((0.07, 0.004, sz * 0.3), off=(0, -sy / 2 - 0.001, sz * 0.85)), (222, 190, 130), parent=root, ol=0.0, mat=tm)
    if fragile or label:
        txt = 'FRAGILE' if fragile else label
        p = paint2d.sign(txt, 800, 300, bg=(196, 150, 98), fg=(190, 35, 30) if fragile else (40, 30, 25), border=(190, 35, 30) if fragile else None)
        T.picture('cartonlabel', p, sx * 0.8, sx * 0.3, loc=(0, -sy / 2 - 0.004, sz * 0.45), parent=root)
    return root


def carton_stack(loc, cols=3, rows=2, layers=3, size=(0.5, 0.4, 0.35), seed=1, yaw=0.0, labels=(), fragile=0.2):
    """A pallet-free pile of cartons, slightly askew."""
    rnd = random.Random(seed)
    root = T._link(bpy.data.objects.new('cartons', None))
    root.location = loc
    root.rotation_euler = (0, 0, yaw)
    k = 0
    for z in range(layers):
        for j in range(rows):
            for i in range(cols - (z % 2 and rnd.random() < 0.4)):
                s = (size[0] * rnd.uniform(0.92, 1.0), size[1] * rnd.uniform(0.92, 1.0), size[2])
                carton(((i - (cols - 1) / 2) * size[0] * 1.03, (j - (rows - 1) / 2) * size[1] * 1.03, z * size[2]), s, yaw=rnd.uniform(-0.06, 0.06),
                       parent=root, label=labels[k % len(labels)] if labels and rnd.random() < 0.3 else None, fragile=rnd.random() < fragile)
                k += 1
    return root


def roll(loc, r=0.12, length=0.9, color=(242, 218, 168), stripe=(226, 196, 140), yaw=0.0, upright=False, parent=None, bubbles=False):
    """A roll of wallpaper (or of bubble wrap: bubbles=True) lying down, or standing up."""
    root = T._link(bpy.data.objects.new('roll', None), parent)
    root.location = loc
    root.rotation_euler = (0, 0, yaw)
    if bubbles:
        m = bubble_mat(alpha=0.6)
        T.mesh('rollb', T._cyl(r, length, 32, axis='Z' if upright else 'X', off=(0, 0, length / 2 if upright else r)), m, parent=root)
        T.prop('rollcore', T._cyl(r * 0.35, length + 0.02, 16, axis='Z' if upright else 'X', off=(0, 0, length / 2 if upright else r)), (190, 150, 100), parent=root, ol=0.004)
    else:
        T.prop('rollp', T._cyl(r, length, 32, axis='Z' if upright else 'X', off=(0, 0, length / 2 if upright else r)), color, parent=root, ol=0.008,
               tex='stripes', color2=stripe, scale=30)
    return root


def sofa(loc, yaw=0.0, color=(70, 130, 140), w=2.2, legs=(60, 45, 35)):
    """A 1950s sofa: a low seat, a back, round arms, tapered legs, two cushions."""
    root = T._link(bpy.data.objects.new('sofa', None))
    root.location = loc
    root.rotation_euler = (0, 0, yaw)
    T.prop('sofaseat', T._box((w, 0.85, 0.22), off=(0, 0, 0.42), bevel=0.06), color, parent=root, ol=0.012, tex='brush', scale=10)
    T.prop('sofaback', T._box((w, 0.22, 0.55), off=(0, 0.36, 0.78), bevel=0.08), color, parent=root, ol=0.012, tex='brush', scale=10)
    for sx in (-1, 1):
        T.prop('sofaarm', T._box((0.2, 0.85, 0.32), off=(sx * (w / 2 + 0.06), 0, 0.6), bevel=0.08), color, parent=root, ol=0.012, tex='brush', scale=10)
        for sy in (-0.3, 0.3):
            T.prop('sofaleg', T._cyl(0.03, 0.3, 10, r2=0.018, off=(sx * (w / 2 - 0.05), sy, 0.15)), legs, parent=root, ol=0.004)
    for i, x in enumerate((-w / 4, w / 4)):
        T.prop('cushion', T._box((w / 2 - 0.1, 0.7, 0.12), off=(x, -0.02, 0.58), bevel=0.05), tuple(min(255, c * 1.08) for c in color), parent=root, ol=0.008)
    T.prop('pillow', T._box((0.4, 0.14, 0.36), off=(-w / 2 + 0.3, 0.2, 0.78), bevel=0.06), (235, 190, 80), parent=root, ol=0.006, rot=(0, 0, 0.2))
    return root


def armchair(loc, yaw=0.0, color=(200, 90, 60)):
    root = T._link(bpy.data.objects.new('chair', None))
    root.location = loc
    root.rotation_euler = (0, 0, yaw)
    T.prop('chseat', T._box((0.8, 0.8, 0.2), off=(0, 0, 0.42), bevel=0.06), color, parent=root, ol=0.01, tex='velvet', scale=9)
    T.prop('chback', T._box((0.8, 0.2, 0.65), off=(0, 0.32, 0.82), bevel=0.08), color, parent=root, ol=0.01, tex='velvet', scale=9)
    for sx in (-1, 1):
        T.prop('charm', T._box((0.14, 0.78, 0.26), off=(sx * 0.45, 0, 0.6), bevel=0.06), color, parent=root, ol=0.01)
        for sy in (-0.3, 0.3):
            T.prop('chleg', T._cyl(0.025, 0.3, 10, r2=0.015, off=(sx * 0.33, sy, 0.15)), (60, 45, 35), parent=root, ol=0.004)
    return root


def floor_lamp(loc, h=1.6, shade=(245, 225, 170), energy=40, on=True):
    T.prop('flbase', T._cyl(0.16, 0.04, 20, off=(0, 0, 0.02)), (50, 45, 40), loc=loc, ol=0.004)
    T.prop('flpole', T._cyl(0.015, h, 8, off=(0, 0, h / 2)), (180, 150, 80), loc=loc, ol=0.003, rough=0.3)
    T.mesh('flshade', T._cyl(0.24, 0.3, 24, r2=0.14, off=(0, 0, h)), T.flat('flshade', shade, 1.1 if on else 0.3), loc=loc)
    if on:
        T.lamp((loc[0], loc[1], loc[2] + h - 0.05), energy, (255, 210, 150), 0.25)


def coffee_table(loc, yaw=0.0, w=1.1, color=(120, 80, 50)):
    root = T._link(bpy.data.objects.new('ctable', None))
    root.location = loc
    root.rotation_euler = (0, 0, yaw)
    T.prop('cttop', T._box((w, 0.55, 0.05), off=(0, 0, 0.42), bevel=0.02), color, parent=root, ol=0.008, tex='wood', scale=8)
    for sx in (-1, 1):
        for sy in (-1, 1):
            T.prop('ctleg', T._cyl(0.022, 0.42, 8, r2=0.014, off=(sx * (w / 2 - 0.08), sy * 0.2, 0.21)), (60, 45, 35), parent=root, ol=0.003)
    T.prop('ctvase', T._cyl(0.05, 0.16, 16, r2=0.035, off=(0, 0, 0.53)), (230, 90, 70), parent=root, ol=0.004, rough=0.3)
    T.prop('ctbook', T._box((0.22, 0.16, 0.04), off=(0.25, 0.05, 0.47)), (60, 90, 150), parent=root, ol=0.003)
    return root


def tv_set(loc, yaw=0.0, screen=(150, 175, 170)):
    """A 1950s console television on legs."""
    root = T._link(bpy.data.objects.new('tv', None))
    root.location = loc
    root.rotation_euler = (0, 0, yaw)
    T.prop('tvbody', T._box((0.8, 0.5, 0.7), off=(0, 0, 0.75), bevel=0.04), (110, 70, 45), parent=root, ol=0.01, tex='wood', scale=6)
    T.mesh('tvscreen', T._box((0.5, 0.02, 0.4), off=(-0.08, -0.25, 0.8)), T.flat('tvglow', screen, 0.9), parent=root, smooth=False)
    for i in range(2):
        T.prop('tvknob', T._cyl(0.03, 0.03, 12, axis='Y', off=(0.29, -0.26, 0.9 - i * 0.12)), (220, 200, 150), parent=root, ol=0.002)
    for sx in (-1, 1):
        T.prop('tvleg', T._cyl(0.02, 0.4, 8, r2=0.012, off=(sx * 0.33, 0, 0.2)), (60, 45, 35), parent=root, ol=0.003)
    for a in (-0.4, 0.4):
        T.prop('tvant', T._cyl(0.006, 0.5, 6, off=(0, 0, 0.25)), (180, 180, 185), loc=(0, 0, 1.1), rot=(0, a, 0), parent=root, ol=0.0)
    return root


def workbench(loc, w=2.4, yaw=0.0, color=(150, 105, 65), seed=1):
    """A heavy wooden workbench with a vice, a lower shelf and some clutter."""
    rnd = random.Random(seed)
    root = T._link(bpy.data.objects.new('bench', None))
    root.location = loc
    root.rotation_euler = (0, 0, yaw)
    T.prop('wbtop', T._box((w, 0.8, 0.08), off=(0, 0, 0.92)), color, parent=root, ol=0.012, tex='wood', scale=6)
    for sx in (-1, 1):
        for sy in (-1, 1):
            T.prop('wbleg', T._box((0.09, 0.09, 0.9), off=(sx * (w / 2 - 0.1), sy * 0.32, 0.45)), tuple(c * 0.85 for c in color), parent=root, ol=0.006)
    T.prop('wbshelf', T._box((w - 0.2, 0.7, 0.04), off=(0, 0, 0.25)), tuple(c * 0.85 for c in color), parent=root, ol=0.006, tex='wood', scale=6)
    T.prop('vice', T._box((0.18, 0.2, 0.14), off=(w / 2 - 0.2, -0.38, 1.02)), (60, 90, 120), parent=root, ol=0.005, rough=0.4)
    T.prop('vicebar', T._cyl(0.012, 0.3, 8, axis='X', off=(w / 2 - 0.2, -0.5, 1.0)), (190, 190, 195), parent=root, ol=0.0)
    for i in range(3):  # cans and a box on the low shelf
        x = -w / 2 + 0.3 + i * 0.35
        T.prop('wbcan', T._cyl(0.08, 0.18, 14, off=(x, 0.1, 0.36)), rnd.choice([(200, 60, 45), (70, 110, 160), (230, 190, 70)]), parent=root, ol=0.004, rough=0.35)
    carton((w / 2 - 0.5, 0.05, 0.27), (0.45, 0.35, 0.3), parent=root, tape=False)
    return root


def pegboard(loc, w=2.0, h=1.0, yaw=0.0, seed=2):
    """A pegboard of hung tools (hammers, saws, wrenches, a coil of rope) facing -Y."""
    rnd = random.Random(seed)
    root = T._link(bpy.data.objects.new('peg', None))
    root.location = loc
    root.rotation_euler = (0, 0, yaw)
    T.prop('pegb', T._box((w, 0.03, h), off=(0, 0, 0)), (200, 165, 115), parent=root, ol=0.006, tex='noise', scale=20)
    steel, wood = (175, 178, 182), (150, 100, 60)
    x = -w / 2 + 0.18
    while x < w / 2 - 0.15:
        kind = rnd.choice(('hammer', 'saw', 'wrench', 'rope', 'shears'))
        z = rnd.uniform(-h / 2 + 0.25, h / 2 - 0.25)
        if kind == 'hammer':
            T.prop('hhandle', T._box((0.03, 0.03, 0.3)), wood, loc=(x, -0.03, z), parent=root, ol=0.003)
            T.prop('hhead', T._box((0.14, 0.04, 0.045)), steel, loc=(x, -0.04, z + 0.16), parent=root, ol=0.003, rough=0.3)
        elif kind == 'saw':
            T.prop('sblade', T._box((0.12, 0.01, 0.42)), steel, loc=(x, -0.03, z), parent=root, ol=0.003, rough=0.25)
            T.prop('shandle', T._box((0.1, 0.03, 0.1)), (180, 60, 40), loc=(x, -0.035, z + 0.24), parent=root, ol=0.003)
        elif kind == 'wrench':
            for k in range(3):
                T.prop('wr', T._box((0.025, 0.012, 0.18 + k * 0.05)), steel, loc=(x - 0.05 + k * 0.05, -0.03, z), parent=root, ol=0.002, rough=0.3)
        elif kind == 'rope':
            T.prop('rope', T._cyl(0.11, 0.05, 20, axis='Y'), (210, 180, 120), loc=(x, -0.05, z), parent=root, ol=0.004, tex='noise', scale=30)
        else:
            T.prop('shear', T._box((0.05, 0.015, 0.26)), (60, 90, 140), loc=(x, -0.03, z), rot=(0, 0.2, 0), parent=root, ol=0.003)
        x += rnd.uniform(0.2, 0.32)
    return root


def bulb(loc, drop=0.6, energy=55, ceiling=None):
    """A bare hanging bulb on a cord (garages, sheds, basements)."""
    top = ceiling if ceiling is not None else loc[2] + drop
    T.prop('cord', T._cyl(0.006, top - loc[2], 6, off=(0, 0, (top - loc[2]) / 2)), (30, 30, 30), loc=loc, ol=0.0)
    T.prop('socket', T._cyl(0.03, 0.06, 10, off=(0, 0, 0.0)), (60, 60, 60), loc=loc, ol=0.002)
    T.mesh('bulb', T._sphere(0.045), T.flat('bulbglow', (255, 225, 160), 3.0), loc=(loc[0], loc[1], loc[2] - 0.06))
    T.lamp((loc[0], loc[1], loc[2] - 0.12), energy, (255, 205, 140), 0.12)


def box_truck(loc, yaw=0.0, color=(235, 232, 222), cab=(200, 50, 40), text=None, s=1.0, open_back=False):
    """A 1950s delivery truck: a rounded cab and a box body with a painted name. Faces +X when yaw = 0."""
    root = T._link(bpy.data.objects.new('truck', None))
    root.location = loc
    root.rotation_euler = (0, 0, yaw)
    root.scale = (s, s, s)
    T.prop('tbox', T._box((3.6, 2.1, 2.2), off=(-0.8, 0, 1.55), bevel=0.04), color, parent=root, ol=0.02)
    T.prop('tcab', T._box((1.5, 2.0, 1.5), off=(1.85, 0, 1.2), bevel=0.18), cab, parent=root, ol=0.02, rough=0.35)
    T.prop('thood', T._box((0.9, 1.9, 0.75), off=(2.9, 0, 0.85), bevel=0.2), cab, parent=root, ol=0.02, rough=0.35)
    glass = T.paint('tglass', (60, 90, 120), rough=0.05, spec=0.9)
    T.mesh('twind', T._box((0.05, 1.7, 0.6), off=(2.58, 0, 1.6)), glass, parent=root, smooth=False)
    for sy in (-1, 1):
        T.mesh('tside', T._box((0.7, 0.05, 0.55), off=(1.9, sy * 1.0, 1.55)), glass, parent=root, smooth=False)
    for x in (-1.9, -0.4, 2.6):
        for sy in (-1, 1):
            T.prop('twheel', T._cyl(0.42, 0.3, 24, axis='Y', off=(x, sy * 0.95, 0.42)), (30, 30, 32), parent=root, ol=0.01)
            T.prop('thub', T._cyl(0.18, 0.32, 16, axis='Y', off=(x, sy * 0.95, 0.42)), (200, 200, 205), parent=root, ol=0.004, rough=0.3)
    T.prop('tbumper', T._box((0.12, 2.1, 0.18), off=(3.38, 0, 0.5)), (210, 210, 215), parent=root, ol=0.006, rough=0.2)
    for sy in (-0.7, 0.7):
        T.mesh('thead', T._cyl(0.12, 0.06, 16, axis='X', off=(3.36, sy, 0.95)), T.flat('theadl', (255, 245, 220), 1.2), parent=root)
    if text:
        p = paint2d.sign(text, 1200, 420, bg=color, fg=cab, border=None)
        for sy, rz in ((-1.06, 0), (1.06, math.pi)):
            T.picture('ttext', p, 3.0, 1.05, loc=(-0.8, sy, 1.75), rot=(0, 0, rz), parent=root)
    return root


# ---------------------------------------------------------------------------
# whole sets
# ---------------------------------------------------------------------------

def home(T, wallpaper=None, wall=(242, 218, 168), stripe=(226, 196, 140), floor=(140, 95, 60), lamp_on=True, evening=False, seed=1):
    """A 1950s living room; back wall at y = 6 (room 10 × 10 from y = -4). wallpaper: a function
    (T, x0, x1, z0, z1, y) that dresses the back wall (e.g. bubble_wall), else striped paper."""
    T.sky((120, 170, 230), (250, 225, 190), 0.7)
    T.sun(28 if not evening else 10, -130, 3.0, (255, 230, 195) if not evening else (255, 180, 120))
    K.room(10, 10, 3.2, wall=wall, floor=floor, floor_tex='wood', at=(0, -3, 0))
    restyle_room(wall, stripe=stripe, scale=9)
    K.wainscot(10, 10, at=(0, -3, 0), color=(120, 85, 55), height=0.9)
    soft_light(T, 6, 3.2, fill=1.0 if lamp_on else 0.6)
    if wallpaper:
        wallpaper(T, -4.85, 4.85, 0.0, 3.2, 5.88)
    sofa((-0.4, 4.9, 0), color=(70, 130, 140))
    armchair((2.9, 3.6, 0), yaw=math.radians(-35), color=(200, 90, 60))
    coffee_table((-0.4, 3.5, 0))
    floor_lamp((-2.2, 5.2, 0), on=lamp_on)
    tv_set((-3.9, 3.8, 0), yaw=math.radians(60))
    K.rug((-0.2, 3.6, 0), 3.4, 2.4, seed=seed)
    K.window((4.88, 1.4, 1.75), 2.0, 1.4, 'hills' if not evening else 'sunset', yaw=math.radians(-90), seed=seed + 4)
    K.blinds((4.88, 1.4, 1.75), 2.0, 1.4, down=0.3, yaw=math.radians(-90))
    K.plant((4.2, 5.2, 0), 1.2, seed=seed + 2)
    K.radiator((-4.7, 1.5, 0), w=1.1, yaw=math.radians(90))
    K.wall_clock((-4.86, 3.0, 2.4), parent=None)
    K.motes((-3.6, 3.6, 0.0, 5.0, 0.8, 2.8), n=40, seed=seed)


def bubble_wall(T, x0, x1, z0, z1, y, r=0.03, gap=0.075, paper=(242, 214, 160), stripe=(228, 190, 130)):
    """1957's idea: bubble wrap glued over striped wallpaper, floor to picture rail."""
    w, h = x1 - x0, (z1 - z0) - 0.95
    wm = T.paint('bwpaper', paper, rough=0.85, tex='stripes', color2=stripe, scale=9)
    T.mesh('bwback', T._box((w, 0.02, h), off=(0, 0, 0)), wm, loc=((x0 + x1) / 2, y - 0.02, z0 + 0.95 + h / 2), smooth=False)
    return bubble_sheet(((x0 + x1) / 2, y - 0.04, z0 + 0.95 + h / 2), w, h, r=r, gap=gap, rot=(math.radians(90), 0, 0), name='bwall')


def workshop(T, seed=1, lamp=True, door_light=True):
    """A brick garage workshop; back wall at y = 6 (room 10 × 10 from y = -4): two benches, a pegboard,
    shelves of tins, bare bulbs, a window and a roll-up door glowing with daylight."""
    T.sky((120, 170, 230), (250, 225, 190), 0.7)
    T.sun(30, -140, 3.2, (255, 232, 200))
    K.room(10, 10, 3.4, wall=(176, 96, 70), floor=(150, 148, 142), floor_tex='noise', at=(0, -3, 0))
    restyle_room(mat=T.paint('wsbrick', (176, 96, 70), rough=0.9, tex='brick', color2=(140, 70, 52)),
                 floor=((150, 148, 142), (128, 126, 120)), floor_tex='noise')
    soft_light(T, 6, 3.4, warm=(255, 214, 160), fill=0.9)
    workbench((0, 4.6, 0), w=3.2, seed=seed)
    pegboard((0, 5.85, 1.75), w=3.0, h=1.1, seed=seed + 1)
    workbench((-4.2, 1.8, 0), w=2.0, yaw=math.radians(90), seed=seed + 2)
    K.shelf((3.6, 5.88, 0), w=2.0, levels=(0.6, 1.2, 1.8, 2.4), seed=seed + 3)
    K.window((-2.9, 5.88, 2.0), 1.6, 1.1, 'hills', seed=seed + 5)
    if lamp:
        for x in (-1.6, 1.6):
            bulb((x, 3.8, 2.7), ceiling=3.35)
    if door_light:  # daylight spilling in from the open roll-up door on the right
        T.lamp((4.6, 2.2, 1.8), 260, (255, 240, 215), 2.5, kind='AREA')
    K.barrel((3.9, 2.0, 0))
    K.crate((3.8, 3.4, 0), s=0.7)
    K.crate((4.2, 3.6, 0.7), s=0.55, yaw=0.3)
    carton_stack((-3.6, 4.9, 0), 2, 1, 2, seed=seed)
    T.prop('bucket', T._cyl(0.16, 0.3, 18, r2=0.13, off=(0, 0, 0.15)), (150, 155, 160), loc=(2.5, 4.1, 0), ol=0.006, rough=0.3)
    K.motes((-3.0, 3.0, 1.0, 5.0, 0.9, 2.9), n=50, seed=seed)


def street(T, signs=('HARDWARE', 'DINER', 'BAKERY', 'BANK', 'DRUGS', 'BARBER', 'CINEMA', 'GROCERY'), seed=1, evening=False,
           length=110, half=7.0, sign_at=None, town=None, cars=True):
    """A 1950s main street running away from the camera along +Y (a deep vanishing point):
    shops both sides facing the road, sidewalks, lamp posts, parked cars, trees, hydrants."""
    rnd = random.Random(seed)
    T.ground(400, (120, 160, 80), (90, 130, 60), 'ground', 0.06)
    K.road([(0, -30), (0, length)], width=half * 1.25, color=(70, 70, 75))
    for sx in (-1, 1):
        K.sidewalk(sx * half * 0.68 - 1.2, sx * half * 0.68 + 1.2, -30, length)
    K.hills(700, 60, 26, 0.008, (120, 165, 80), (80, 125, 55), center=(0, 40))
    far(T, seed, evening, town_yaw=None, woods=0)
    walls = [(235, 225, 200), (215, 225, 235), (240, 220, 205), (225, 205, 175), (205, 215, 195), (190, 120, 90)]
    trims = [(150, 60, 50), (60, 100, 140), (90, 110, 80), (160, 120, 50), (120, 60, 90)]
    y, k = -4.0, 0
    while y < length - 8:
        for sx in (-1, 1):
            wd = rnd.choice((6.0, 7.0, 8.0))
            name = signs[k % len(signs)]
            k += 1
            K.building((sx * (half * 0.68 + 1.4), y + wd / 2, 0), w=wd, d=5.5, h=rnd.choice((3.2, 3.6, 4.2, 5.2)), wall=rnd.choice(walls),
                       trim=rnd.choice(trims), roof=(95, 70, 60), windows=2, sign=name, walls=rnd.choice(('siding', 'brick', 'plain')),
                       awning=rnd.choice(((200, 60, 50), (60, 120, 160), (230, 200, 90), None)), yaw=-sx * math.pi / 2, signs=1,
                       glow=evening, seed=seed * 31 + k)
        y += 8.5
    for sy in range(0, int(length), 14):
        for sx in (-1, 1):
            K.lamp_post((sx * (half * 0.68 + 0.9), sy, 0), glow=evening)
            if rnd.random() < 0.6:
                K.tree((sx * (half * 0.68 + 0.7), sy + 6, 0), 0.9, color=(90, 145, 65), seed=sy + sx)
    if cars:
        cols = [(60, 110, 160), (200, 60, 50), (240, 200, 80), (90, 150, 110), (235, 235, 228), (120, 80, 130)]
        for i, sy in enumerate(range(4, int(length) - 10, 9)):
            for sx in (-1, 1):
                if rnd.random() < 0.55:
                    K.car((sx * half * 0.42, sy + rnd.uniform(-1, 1), 0), color=rnd.choice(cols), yaw=math.pi / 2 + (0 if sx > 0 else math.pi))
    for sy in (2, 30, 58):
        K.hydrant((half * 0.68 - 0.9, sy, 0))
    if sign_at:
        txt, (x, sy) = sign_at
        K.signpost((x, sy, 0), txt, yaw=math.radians(-20))


def shop(T, seed=1, sign='WALLPAPER', window_view='city', lamp=True):
    """A small shop: a counter on the right, display tables and wall racks, a sign on the back wall
    (back wall at y = 6, room 10 × 10 from y = -4), the street window on the left."""
    T.sky((120, 170, 230), (250, 225, 190), 0.7)
    T.sun(30, -60, 3.0, (255, 235, 205))
    K.room(10, 10, 3.4, wall=(232, 226, 210), floor=(120, 80, 50), floor_tex='wood', at=(0, -3, 0))
    restyle_room((232, 226, 210), stripe=(214, 206, 186), scale=12)
    K.wainscot(10, 10, at=(0, -3, 0), color=(90, 110, 90), height=1.0)
    soft_light(T, 6, 3.4, fill=1.0 if lamp else 0.55)
    K.counter((3.2, 2.6, 0), w=3.2, color=(120, 70, 45))
    K.cash_register((3.2, 2.6, 1.12))
    for x in (-3.8, -1.2, 1.4, 3.6):
        K.shelf((x, 5.88, 0), w=2.2, levels=(0.7, 1.35, 2.0), seed=seed + int(x * 3))
    T.picture('shopsign', paint2d.sign(sign, 1400, 360, bg=(40, 70, 60), fg=(250, 240, 210), border=(220, 190, 110)), 3.2, 0.82,
              loc=(-0.5, 5.86, 2.85), frame=(80, 55, 35))
    K.window((-4.88, 2.0, 1.7), 2.6, 1.8, window_view, yaw=math.radians(90), seed=seed + 3)
    K.pendant((-1.0, 2.6, 2.75), color=(60, 110, 90), energy=45, ceiling=3.35)
    K.pendant((1.6, 2.6, 2.75), color=(60, 110, 90), energy=45, ceiling=3.35)
    K.plant((-4.2, 5.2, 0), 1.1, seed=seed)
    K.motes((-3.6, 3.6, 0.0, 5.0, 0.8, 2.8), n=30, seed=seed)


def display_table(loc, w=1.6, color=(110, 75, 50), parent=None):
    root = T._link(bpy.data.objects.new('dtable', None), parent)
    root.location = loc
    T.prop('dttop', T._box((w, 0.8, 0.06), off=(0, 0, 0.82)), color, parent=root, ol=0.008, tex='wood', scale=8)
    for sx in (-1, 1):
        for sy in (-1, 1):
            T.prop('dtleg', T._box((0.06, 0.06, 0.82), off=(sx * (w / 2 - 0.08), sy * 0.32, 0.41)), tuple(c * 0.8 for c in color), parent=root, ol=0.004)
    return root


def greenhouse(T, at=(0, 4, 0), w=6.0, d=12.0, h=2.4, ridge=1.2, seed=1, lined=False):
    """A glasshouse: white frame, glass panes (lined=True: bubble wrap taped inside them), benches of
    potted seedlings down both sides, a path in the middle. Its door end faces -Y."""
    root = T._link(bpy.data.objects.new('greenhouse', None))
    root.location = at
    frame = T.paint('ghframe', (245, 245, 240), rough=0.4)
    glass = bubble_mat((228, 245, 240), alpha=0.18) if not lined else bubble_mat((235, 245, 250), alpha=0.4)
    for y in [i * d / 6 for i in range(7)]:
        for sx in (-1, 1):
            T.mesh('ghpost', T._box((0.07, 0.07, h), off=(sx * w / 2, y, h / 2)), frame, parent=root, smooth=False)
            rl = math.hypot(w / 2, ridge)
            ob = T.mesh('ghrafter', T._box((rl, 0.07, 0.07), off=(0, 0, 0)), frame, parent=root, smooth=False)
            ob.location = (sx * w / 4, y, h + ridge / 2)
            ob.rotation_euler = (0, sx * math.atan2(ridge, w / 2), 0)
    T.mesh('ghridge', T._box((0.08, d, 0.08), off=(0, d / 2, h + ridge)), frame, parent=root, smooth=False)
    for sx in (-1, 1):
        T.mesh('ghside', T._box((0.01, d, h), off=(sx * w / 2, d / 2, h / 2)), glass, parent=root, smooth=False)
        rl = math.hypot(w / 2, ridge)
        ob = T.mesh('ghroof', T._box((rl, d, 0.01), off=(0, d / 2, 0)), glass, parent=root, smooth=False)
        ob.location = (sx * w / 4, 0, h + ridge / 2)
        ob.rotation_euler = (0, sx * math.atan2(ridge, w / 2), 0)
        T.mesh('ghsill', T._box((0.1, d, 0.5), off=(sx * w / 2, d / 2, 0.25)), T.paint('ghbrick', (170, 90, 65), tex='brick'), parent=root, smooth=False)
    T.mesh('ghend', T._box((w, 0.01, h), off=(0, d, h / 2)), glass, parent=root, smooth=False)
    rnd = random.Random(seed)
    soil = (95, 70, 50)
    for sx in (-1, 1):
        T.prop('ghbench', T._box((1.3, d - 0.6, 0.06), off=(sx * (w / 2 - 0.85), d / 2, 0.8)), (150, 110, 70), parent=root, ol=0.008, tex='wood', scale=6)
        for y in [0.6 + i * 0.42 for i in range(int((d - 1.2) / 0.42))]:
            for xx in (-0.35, 0.0, 0.35):
                x = sx * (w / 2 - 0.85) + xx
                T.prop('ghpot', T._cyl(0.1, 0.16, 12, r2=0.07, off=(0, 0, 0.91)), (190, 95, 60), loc=(x, y, 0), parent=root, ol=0.004)
                T.prop('ghsoil', T._cyl(0.09, 0.01, 12, off=(0, 0, 0.99)), soil, loc=(x, y, 0), parent=root, ol=0.0)
                T.prop('ghleaf', T._ico(rnd.uniform(0.08, 0.13), 1, 0.3, seed=rnd.randrange(99)), rnd.choice([(80, 150, 60), (110, 170, 70), (60, 130, 55)]),
                       loc=(x, y, 1.07), parent=root, ol=0.004)
    T.prop('ghpath', T._box((1.2, d, 0.02), off=(0, d / 2, 0.01)), (170, 150, 120), parent=root, ol=0.0, tex='noise', scale=8)
    return root


def office(T, calendar=('MARCH', '1960'), window='city', seed=1, sign=None):
    """A 1950s–60s office; back wall at y = 7 (room 10 × 11 from y = -4): a desk with a lamp and phone,
    a window with blinds, a bookcase, a filing cabinet, a coat rack, a wall clock."""
    T.sky((120, 170, 230), (250, 225, 190), 0.7)
    T.sun(30, -140, 3.0, (255, 230, 200))
    K.room(10, 11, 3.4, wall=(200, 215, 205), floor=(120, 80, 50), floor_tex='wood', at=(0, -3, 0))
    restyle_room((206, 220, 208), stripe=(186, 204, 190))
    K.wainscot(10, 11, at=(0, -3, 0), color=(110, 70, 45))
    K.beams(10, 11, 3.4, at=(0, -3, 0), color=(95, 62, 40))
    T.lamp((0, 2.0, 3.25), 200, (255, 225, 180), 2.0, kind='AREA')
    T.lamp((0, -2.5, 1.8), 80, (255, 235, 210), 3.0, kind='AREA')
    K.desk((0, 1.6, 0), w=2.8)
    K.desk_lamp((-1.05, 1.95, 1.05))
    if calendar:
        K.calendar((2.2, 6.84, 2.1), calendar[0], calendar[1], year=calendar[1])
    K.window((-2.3, 6.88, 2.0), 2.4, 1.6, window, seed=seed + 4)
    K.blinds((-2.3, 6.88, 2.0), 2.4, 1.6, down=0.4)
    K.shelf((3.9, 6.88, 0), w=1.6, levels=(0.5, 1.0, 1.5, 2.0, 2.5), seed=seed + 8, items='books')
    K.plant((-4.3, 6.2, 0), 1.3, seed=seed + 3)
    K.framed((-4.88, 3.4, 2.1), 1.0, 0.75, 'sunset', seed=seed + 6, yaw=math.radians(90))
    K.rug((0, 2.2, 0), 4.2, 3.0, seed=seed + 2)
    K.filing_cabinet((-4.5, 4.6, 0), yaw=math.radians(90))
    K.coat_rack((4.3, 5.3, 0))
    K.desk_things((0, 1.6, 1.05))
    K.radiator((-2.3, 6.72, 0), w=1.4)
    K.wall_clock((0.5, 6.86, 2.75))
    if sign:
        T.picture('officesign', paint2d.sign(sign, 1200, 300, bg=(30, 40, 60), fg=(240, 220, 150), border=(200, 170, 90)), 1.6, 0.4,
                  loc=(0.5, 6.86, 2.25), frame=(70, 50, 35))
    K.motes((-3.6, -1.0, 4.0, 6.6, 1.2, 2.8), n=30, seed=seed)


def cabinet_front(kind='lights', seed=1, label=None):
    """The painted front of a 1950s–60s computer cabinet: 'tape' (two reels), 'lights' (a panel of
    lamps and switches), 'printer' (paper feed) or 'console' (keys and dials). Returns an image path."""
    from PIL import Image, ImageDraw
    import os
    key = paint2d._key(['cab', kind, seed, label, 2])
    os.makedirs(paint2d.CACHE, exist_ok=True)
    path = os.path.join(paint2d.CACHE, f'cab-{key}.png')
    if os.path.exists(path):
        return path
    rnd = random.Random(seed)
    W, H = 512, 1024
    im = Image.new('RGBA', (W, H), (122, 146, 168, 255))
    d = ImageDraw.Draw(im)
    ink = (27, 22, 18, 255)
    d.rectangle([6, 6, W - 7, H - 7], outline=ink, width=12)
    d.rectangle([30, H - 140, W - 30, H - 40], fill=(100, 122, 142, 255), outline=ink, width=6)  # kick panel
    for x in range(50, W - 50, 22):
        d.line([(x, H - 130), (x, H - 50)], fill=(80, 98, 116, 255), width=6)
    if kind == 'tape':
        d.rectangle([60, 80, W - 60, 700], fill=(40, 52, 64, 255), outline=ink, width=8)
        for cy in (250, 540):
            d.ellipse([W / 2 - 150, cy - 150, W / 2 + 150, cy + 150], fill=(232, 236, 240, 255), outline=ink, width=8)
            d.ellipse([W / 2 - 110, cy - 110, W / 2 + 110, cy + 110], fill=(90, 70, 50, 255))
            d.ellipse([W / 2 - 40, cy - 40, W / 2 + 40, cy + 40], fill=(232, 236, 240, 255), outline=ink, width=6)
            for a in range(0, 360, 120):
                x1, y1 = W / 2 + 70 * math.cos(math.radians(a)), cy + 70 * math.sin(math.radians(a))
                d.ellipse([x1 - 18, y1 - 18, x1 + 18, y1 + 18], fill=(40, 52, 64, 255))
    elif kind == 'printer':
        d.rectangle([60, 80, W - 60, 420], fill=(232, 228, 214, 255), outline=ink, width=8)
        for y in range(110, 400, 26):
            d.line([(90, y), (W - 90, y)], fill=(140, 180, 150, 255), width=8)
        d.rectangle([60, 460, W - 60, 760], fill=(40, 52, 64, 255), outline=ink, width=8)
    else:
        d.rectangle([50, 70, W - 50, 520], fill=(40, 52, 64, 255), outline=ink, width=8)
        cols = [(255, 212, 59, 255), (255, 106, 90, 255), (122, 216, 122, 255), (232, 236, 239, 255)]
        for j in range(9):
            for i in range(7):
                d.ellipse([80 + i * 54, 100 + j * 46, 104 + i * 54, 124 + j * 46], fill=rnd.choice(cols) if rnd.random() < 0.7 else (60, 70, 80, 255))
        for i in range(8):
            d.rectangle([70 + i * 48, 580, 100 + i * 48, 650], fill=(232, 236, 239, 255), outline=ink, width=4)
        if kind == 'console':
            for i in range(3):
                d.ellipse([90 + i * 120, 700, 170 + i * 120, 780], fill=(232, 236, 239, 255), outline=ink, width=6)
    if label:
        f = paint2d._font(paint2d.FONT_SIGN, 70)
        d.text((W / 2, H - 200), label, font=f, fill=(240, 240, 235, 255), anchor='mm')
    im.save(path)
    return path


def cabinet(loc, kind='lights', yaw=0.0, w=0.9, h=1.8, d=0.7, seed=1, label=None, color=(122, 146, 168)):
    """A computer cabinet (painted front facing -Y)."""
    root = T._link(bpy.data.objects.new('cabinet', None))
    root.location = loc
    root.rotation_euler = (0, 0, yaw)
    T.prop('cabbody', T._box((w, d, h), off=(0, d / 2, h / 2), bevel=0.02), color, parent=root, ol=0.012, rough=0.45)
    T.picture('cabfront', cabinet_front(kind, seed, label), w * 0.98, h * 0.98, loc=(0, -0.005, h / 2), parent=root)
    return root


def computer_room(T, label='1401', seed=1):
    """A late-1950s computer room: rows of cabinets down both sides (tape drives, processor, printer, console),
    a raised white floor, strip lights; back wall at y = 10 (room 10 × 14 from y = -4)."""
    T.sky((120, 170, 230), (250, 225, 190), 0.6)
    T.sun(30, -140, 2.0, (255, 240, 220))
    K.room(10, 14, 3.2, wall=(225, 228, 222), floor=(236, 236, 230), floor_tex='checker', at=(0, -3, 0))
    restyle_room((225, 228, 222), stripe=(212, 216, 210), floor=((236, 236, 230), (214, 216, 210)), tiles=3.0)
    for y in (0.0, 3.5, 7.0):
        T.mesh('strip', T._box((3.0, 0.3, 0.05), off=(0, y, 3.12)), T.flat('striplight', (255, 250, 240), 2.5))
        T.lamp((0, y, 3.0), 150, (245, 248, 255), 2.4, kind='AREA')
    T.lamp((0, -3.0, 1.8), 70, (255, 240, 225), 3.0, kind='AREA')
    kinds = ['tape', 'tape', 'lights', 'printer', 'tape', 'lights', 'tape']
    for sx, yaw in ((-1, math.radians(90)), (1, math.radians(-90))):
        for i, y in enumerate([0.5 + 1.15 * k for k in range(7)]):
            cabinet((sx * 3.6, y, 0), kinds[(i + (sx > 0)) % len(kinds)], yaw=yaw, seed=seed + i * 3 + (sx > 0), label=label if i == 2 else None)
    cabinet((-0.55, 9.3, 0), 'console', seed=seed + 40, label=label)
    cabinet((0.55, 9.3, 0), 'lights', seed=seed + 41)
    T.prop('consoledesk', T._box((2.2, 0.8, 0.08), off=(0, 0, 0.78)), (122, 146, 168), loc=(0, 8.3, 0), ol=0.01)
    T.prop('consolelegs', T._box((2.0, 0.6, 0.76), off=(0, 0, 0.38)), (100, 122, 142), loc=(0, 8.3, 0), ol=0.01)
    K.motes((-2.6, 2.6, 0.0, 9.0, 0.8, 2.8), n=30, seed=seed)


def warehouse(T, seed=1, length=40, aisles=3):
    """A big shipping warehouse: steel racks stacked with cartons in deep aisles along +Y, skylights,
    hanging lamps, a few loose stacks on the floor."""
    T.sky((140, 180, 230), (240, 230, 210), 0.7)
    T.sun(50, -30, 3.5, (255, 240, 220))
    W_ = 6.0 * aisles + 4
    K.room(W_, length, 8.0, wall=(200, 196, 186), floor=(160, 158, 150), floor_tex='noise', at=(0, -3, 0))
    restyle_room(mat=T.paint('whwall', (200, 196, 186), rough=0.9, tex='noise', color2=(180, 176, 166), scale=2),
                 floor=((160, 158, 150), (140, 138, 132)), floor_tex='noise')
    steel = (60, 110, 170)
    rnd = random.Random(seed)
    xs = [(-W_ / 2 + 3 + 6 * i) for i in range(aisles + 1)]
    for x in xs:
        for y0 in range(0, length - 8, 4):
            for zz in (0.0, 1.8, 3.6, 5.4):
                T.prop('rackbeam', T._box((1.4, 4.0, 0.08), off=(0, 2, zz + 0.15)), (230, 120, 40), loc=(x, y0, 0), ol=0.006,
                       mat=shared('rackbeam', (230, 120, 40), rough=0.5))
                for k in range(3):
                    if rnd.random() < 0.85:
                        s = rnd.uniform(0.75, 1.0)
                        carton((x + rnd.uniform(-0.2, 0.2), y0 + 0.7 + k * 1.3, zz + 0.2), (0.9 * s, 0.8 * s, 0.7 * s), yaw=rnd.uniform(-0.1, 0.1),
                               fragile=rnd.random() < 0.15, tape=True)
            for sx in (-0.65, 0.65):
                T.prop('rackpost', T._box((0.08, 0.08, 7.2), off=(sx, 0, 3.6)), steel, loc=(x, y0, 0), ol=0.004, mat=shared('rackpost', steel, rough=0.4))
    for y in range(0, length - 6, 6):
        T.mesh('skylight', T._box((3.0, 2.0, 0.05), off=(0, y, 7.98)), T.flat('skylight', (235, 245, 255), 2.2))
        T.lamp((0, y, 7.4), 240, (240, 245, 255), 2.6, kind='AREA')
    T.lamp((0, -3.0, 2.2), 110, (255, 238, 215), 3.5, kind='AREA')
    for i in range(4):
        carton_stack((rnd.uniform(-1.5, 1.5) + (xs[0] + xs[1]) / 2, 4 + i * 7, 0), 2, 2, rnd.choice((1, 2, 3)), seed=seed + i, fragile=0.3)


# ---------------------------------------------------------------- sticky notes, lab, church, open office
NOTE_COLORS = ((255, 228, 92), (255, 228, 92), (255, 228, 92), (255, 158, 196), (143, 211, 255), (182, 240, 138), (255, 179, 92))


def note_img(color=(255, 228, 92), seed=1, text=None, lines=3):
    """One sticky note painted flat: a sticky strip, a few pen scribbles (or a word), a lit corner."""
    from PIL import Image, ImageDraw
    import os
    key = paint2d._key(['note', list(color), seed, text, lines, 1])
    os.makedirs(paint2d.CACHE, exist_ok=True)
    path = os.path.join(paint2d.CACHE, f'note-{key}.png')
    if os.path.exists(path):
        return path
    rnd = random.Random(seed)
    S = 256
    im = Image.new('RGBA', (S, S), tuple(color) + (255,))
    d = ImageDraw.Draw(im)
    d.rectangle([0, 0, S, 34], fill=tuple(int(c * 0.9) for c in color) + (255,))
    d.polygon([(S, S - 56), (S - 56, S), (S, S)], fill=tuple(min(255, int(c * 1.12)) for c in color) + (255,))
    ink = (40, 34, 60, 255)
    if text:
        f = paint2d._font(paint2d.FONT_SIGN, 64 if len(text) < 7 else 46)
        d.text((S / 2, S / 2 + 10), text, font=f, fill=ink, anchor='mm')
    else:
        for i in range(lines):
            y, x0, ln = 80 + i * 50, 30, rnd.randint(110, 190)
            pts = [(x0 + ln * k / 8, y + rnd.uniform(-6, 6)) for k in range(9)]
            d.line(pts, fill=ink, width=7, joint='curve')
    d.rectangle([1, 1, S - 2, S - 2], outline=(60, 50, 40, 120), width=3)
    im.save(path)
    return path


def note_mats(n=6, colors=NOTE_COLORS):
    out = []
    for i in range(n):
        name = f'note{i}'
        m = bpy.data.materials.get(name)
        out.append(m if m is not None else T.image_mat(name, note_img(colors[i % len(colors)], seed=i + 1), rough=0.8))
    return out


def notes(spots, size=0.076, plane='XZ', name='notes', seed=1, parent=None, curl=0.25):
    """Many sticky notes in ONE mesh (fast): spots = [(x, y, z), ...]. plane 'XZ' = stuck on a wall facing -Y,
    'XY' = lying flat face up. Each note gets a little twist and a lifted bottom corner."""
    rnd = random.Random(seed)
    mats = note_mats()

    def build(bm):
        uv = bm.loops.layers.uv.new()
        for (x, y, z) in spots:
            a, h, k = rnd.uniform(-0.12, 0.12), size / 2, rnd.randrange(len(mats))
            c, s = math.cos(a), math.sin(a)
            lift = size * curl * rnd.uniform(0.3, 1.0)
            corners = ((-h, -h, lift * 0.3), (h, -h, lift), (h, h, 0), (-h, h, 0))
            vs = []
            for (u, v, l) in corners:
                ru, rv = u * c - v * s, u * s + v * c
                vs.append(bm.verts.new((x + ru, y - l, z + rv) if plane == 'XZ' else (x + ru, y + rv, z + l)))
            f = bm.faces.new(vs)
            f.material_index = k
            for lp, (u, v) in zip(f.loops, ((0, 0), (1, 0), (1, 1), (0, 1))):
                lp[uv].uv = (u, v)
    ob = T.mesh(name, build, None, parent=parent, smooth=False)
    for m in mats:
        ob.data.materials.append(m)
    return ob


def note_wall(T, x0, x1, z0, z1, y, size=0.076, gap=0.085, seed=1, fill=0.9):
    """A wall covered in sticky notes (a cork board under them)."""
    rnd = random.Random(seed)
    T.prop('cork', T._box((x1 - x0 + 0.2, 0.03, z1 - z0 + 0.2)), (176, 132, 86), loc=((x0 + x1) / 2, y + 0.012, (z0 + z1) / 2),
           ol=0.01, tex='noise', color2=(150, 108, 66), scale=40)
    spots = []
    z = z0 + size / 2
    while z < z1 - size / 2:
        x = x0 + size / 2 + rnd.uniform(0, 0.02)
        while x < x1 - size / 2:
            if rnd.random() < fill:
                spots.append((x + rnd.uniform(-0.008, 0.008), y - 0.004 - rnd.uniform(0, 0.003), z + rnd.uniform(-0.008, 0.008)))
            x += gap
        z += gap
    return notes(spots, size, 'XZ', 'notewall', seed)


def pad(loc, color=(255, 228, 92), n=40, size=0.076, yaw=0.0, parent=None, text=None, name='pad'):
    """A pad of sticky notes: a stack of sheets, the top one printed."""
    root = T._link(bpy.data.objects.new(name, None), parent)
    root.location = loc
    root.rotation_euler = (0, 0, yaw)
    hgt = n * 0.0002 + 0.004
    T.prop(name + 'stack', T._box((size, size, hgt), off=(0, 0, hgt / 2)), tuple(int(c * 0.92) for c in color), parent=root, ol=0.002, tex='stripes', color2=color, scale=60)
    T.mesh(name + 'top', T._plane(size, size, off=(0, 0, hgt + 0.0004)), T.image_mat(name + 'img', note_img(color, seed=7, text=text), rough=0.8), parent=root, smooth=False)
    return root


def glue_bottle(loc, s=1.0, label='ADHESIVE', parent=None, color=(244, 244, 238), cap=(216, 56, 42)):
    root = T._link(bpy.data.objects.new('glue', None), parent)
    root.location = loc
    T.prop('gluebody', T._cyl(0.045 * s, 0.13 * s, 20, off=(0, 0, 0.065 * s)), color, parent=root, ol=0.004, rough=0.35)
    T.prop('gluecap', T._cyl(0.03 * s, 0.07 * s, 16, r2=0.006 * s, off=(0, 0, 0.165 * s)), cap, parent=root, ol=0.003, rough=0.3)
    T.picture('gluelabel', paint2d.sign(label, 600, 420, bg=(255, 212, 59), fg=(196, 39, 31), border=(196, 39, 31)), 0.08 * s, 0.056 * s,
              loc=(0, -0.0455 * s, 0.065 * s), parent=root)
    return root


def glass_mat(tint=(225, 240, 245)):
    m = bpy.data.materials.get('labglass')
    if m:
        return m
    m, nt, out = T._nodes('labglass')
    bs = nt.nodes.new('ShaderNodeBsdfPrincipled')
    bs.inputs['Base Color'].default_value = T._rgba(tint)
    bs.inputs['Roughness'].default_value = 0.04
    for k, v in (('Transmission Weight', 1.0), ('IOR', 1.45), ('Coat Weight', 0.6)):
        try:
            bs.inputs[k].default_value = v
        except KeyError:
            pass
    nt.links.new(bs.outputs[0], out.inputs[0])
    return m


def beaker(loc, r=0.045, h=0.12, liquid=(90, 200, 120), fill=0.5, flask=False, parent=None):
    g = glass_mat()
    if flask:
        T.mesh('flask', T._cyl(r, h * 0.6, 20, r2=r * 0.35, off=(0, 0, h * 0.3)), g, loc=loc, parent=parent)
        T.mesh('flaskneck', T._cyl(r * 0.3, h * 0.45, 14, off=(0, 0, h * 0.82)), g, loc=loc, parent=parent)
        T.prop('flaskliq', T._cyl(r * 0.92, h * 0.6 * fill, 20, r2=r * (0.92 - 0.55 * fill), off=(0, 0, h * 0.3 * fill)), liquid, loc=loc, parent=parent, ol=0.0, rough=0.2)
    else:
        T.mesh('beaker', T._cyl(r, h, 20, off=(0, 0, h / 2)), g, loc=loc, parent=parent)
        T.prop('beakliq', T._cyl(r * 0.93, h * fill, 20, off=(0, 0, h * fill / 2)), liquid, loc=loc, parent=parent, ol=0.0, rough=0.2)


def lab(T, seed=1, year='1968', door='ADHESIVES LAB', lamp=True):
    """A 1960s chemistry lab; back wall at y = 6 (room 10 × 10 from y = -4): a long black-topped bench across the
    middle (top z 0.95, y 2.6 … 3.4), glassware, shelves of bottles, a fume hood, a window, a door sign."""
    T.sky((120, 170, 230), (250, 225, 190), 0.7)
    T.sun(32, -130, 3.0, (255, 235, 210))
    K.room(10, 10, 3.4, wall=(222, 232, 226), floor=(170, 172, 168), floor_tex='wood', at=(0, -3, 0))
    restyle_room(mat=T.paint('labtile', (226, 236, 230), rough=0.5, tex='brick', color2=(204, 216, 210), scale=12),
                 floor=((190, 192, 188), (110, 116, 120)), floor_tex='checker', tiles=1.2)
    soft_light(T, 6, 3.4, warm=(240, 245, 255), fill=1.0 if lamp else 0.6)
    T.lamp((0, 3.0, 3.3), 220, (240, 248, 255), 3.0, kind='AREA')
    T.prop('benchbody', T._box((5.2, 0.8, 0.9), off=(0, 0, 0.45), bevel=0.01), (150, 168, 162), loc=(0, 3.0, 0), ol=0.012, rough=0.5)
    for x in (-1.95, -0.65, 0.65, 1.95):  # cupboard doors and handles on the bench front
        T.prop('benchdoor', T._box((1.2, 0.02, 0.72)), (164, 182, 176), loc=(x, 2.59, 0.45), ol=0.006, rough=0.5)
        T.prop('benchknob', T._box((0.1, 0.03, 0.02)), (60, 64, 70), loc=(x, 2.57, 0.72), ol=0.002)
    T.prop('benchtop', T._box((5.4, 0.92, 0.05), off=(0, 0, 0.925)), (34, 36, 38), loc=(0, 3.0, 0), ol=0.008, rough=0.25)
    rnd = random.Random(seed)
    liquids = ((90, 200, 120), (250, 200, 60), (120, 170, 240), (240, 110, 120), (200, 140, 230))
    for i, x in enumerate((-2.3, -2.0, -1.75, -0.9, 1.0, 1.35, 1.9, 2.25)):
        beaker((x, 3.15 + rnd.uniform(-0.1, 0.15), 0.95), r=rnd.uniform(0.035, 0.06), h=rnd.uniform(0.09, 0.16), liquid=liquids[i % 5],
               fill=rnd.uniform(0.3, 0.7), flask=i % 3 == 1)
    T.prop('rack', T._box((0.5, 0.12, 0.05), off=(0, 0, 0.06)), (200, 170, 120), loc=(-1.4, 3.35, 0.95), ol=0.004, tex='wood')
    for k in range(5):
        T.mesh('tube', T._cyl(0.012, 0.15, 12, off=(0, 0, 0.075)), glass_mat(), loc=(-1.6 + k * 0.1, 3.35, 0.97))
        T.prop('tubeliq', T._cyl(0.01, 0.06, 10, off=(0, 0, 0.03)), liquids[k], loc=(-1.6 + k * 0.1, 3.35, 0.975), ol=0.0)
    T.prop('burner', T._cyl(0.04, 0.12, 14, r2=0.015, off=(0, 0, 0.06)), (60, 64, 70), loc=(2.0, 2.85, 0.95), ol=0.004, rough=0.3)
    T.prop('stand', T._cyl(0.008, 0.5, 8, off=(0, 0, 0.25)), (60, 64, 70), loc=(0.4, 3.3, 0.95), ol=0.003)
    for x in (-3.4, -1.0, 1.4, 3.6):
        K.shelf((x, 5.88, 0), w=2.0, levels=(1.2, 1.7, 2.2), seed=seed + int(x * 5), items='jars')
    T.prop('hoodbox', T._box((1.6, 0.8, 1.2), off=(0, 0, 0.6)), (200, 205, 200), loc=(-3.8, 5.4, 1.1), ol=0.01, rough=0.4)
    T.prop('hoodglass', T._box((1.4, 0.02, 0.8), off=(0, 0, 0.5)), (180, 210, 220), loc=(-3.8, 4.98, 1.15), ol=0.004, rough=0.05)
    T.prop('hoodbase', T._box((1.7, 0.85, 1.1), off=(0, 0, 0.55)), (190, 185, 172), loc=(-3.8, 5.4, 0), ol=0.01, tex='wood')
    K.window((2.4, 5.88, 1.9), 2.2, 1.5, 'city', seed=seed + 3)
    K.calendar((4.2, 5.86, 2.0), 'MAY', year, year=year)
    K.wall_clock((0.0, 5.86, 2.75))
    T.prop('door', T._box((1.0, 0.06, 2.2), off=(0, 0, 1.1)), (120, 140, 150), loc=(-4.9, 1.0, 0), rot=(0, 0, math.radians(90)), ol=0.01)
    T.picture('doorsign', paint2d.sign(door, 900, 260, bg=(30, 40, 60), fg=(240, 230, 200), border=(200, 190, 160)), 0.7, 0.2,
              loc=(-4.86, 1.0, 1.75), rot=(0, 0, math.radians(90)))
    K.motes((-3.6, 3.6, 0.0, 5.0, 0.8, 2.8), n=30, seed=seed)


def stained_glass(seed=1, w=360, h=900):
    """A tall arched church window: bright panes in lead lines (image path)."""
    from PIL import Image, ImageDraw
    import os
    key = paint2d._key(['glass', seed, w, h, 1])
    os.makedirs(paint2d.CACHE, exist_ok=True)
    path = os.path.join(paint2d.CACHE, f'glass-{key}.png')
    if os.path.exists(path):
        return path
    rnd = random.Random(seed)
    im = Image.new('RGBA', (w, h), (40, 30, 30, 255))
    d = ImageDraw.Draw(im)
    cols = [(224, 64, 90), (63, 143, 216), (255, 212, 59), (76, 170, 90), (154, 90, 200), (255, 138, 58), (240, 240, 230)]
    p = 60
    for y in range(0, h, p):
        for x in range(0, w, p):
            d.rectangle([x, y, x + p, y + p], fill=rnd.choice(cols) + (255,))
    d.ellipse([w * 0.2, h * 0.18, w * 0.8, h * 0.18 + w * 0.6], fill=(255, 230, 140, 255), outline=(30, 24, 20, 255), width=10)
    for y in range(0, h, p):
        d.line([(0, y), (w, y)], fill=(30, 24, 20, 255), width=7)
    for x in range(0, w, p):
        d.line([(x, 0), (x, h)], fill=(30, 24, 20, 255), width=7)
    mask = Image.new('L', (w, h), 0)
    md = ImageDraw.Draw(mask)
    md.rectangle([0, w / 2, w, h], fill=255)
    md.ellipse([0, 0, w, w], fill=255)
    im.putalpha(mask)
    im.save(path)
    return path


def hymn_board(loc, nums=('19', '74'), yaw=0.0):
    """The wooden board of hymn numbers on the church wall (here it shows the year)."""
    root = T._link(bpy.data.objects.new('hymnboard', None))
    root.location = loc
    root.rotation_euler = (0, 0, yaw)
    T.prop('hbboard', T._box((0.6, 0.04, 0.4 + 0.3 * len(nums)), off=(0, 0.02, 0)), (110, 66, 40), parent=root, ol=0.008, tex='wood')
    T.picture('hbtitle', paint2d.sign('HYMNS', 500, 140, bg=(110, 66, 40), fg=(240, 220, 160), border=(110, 66, 40)), 0.5, 0.14,
              loc=(0, -0.005, 0.14 + 0.15 * len(nums)), parent=root)
    for i, n in enumerate(nums):
        T.picture(f'hbnum{i}', paint2d.sign(n, 500, 260, bg=(30, 26, 22), fg=(250, 245, 230), border=(200, 170, 110)), 0.48, 0.25,
                  loc=(0, -0.006, 0.15 * len(nums) - 0.15 - i * 0.3), parent=root)
    return root


def pew(loc, w=3.0, color=(120, 72, 42)):
    T.prop('pewseat', T._box((w, 0.45, 0.06), off=(0, 0, 0.45)), color, loc=loc, ol=0.008, tex='wood', scale=6)
    T.prop('pewback', T._box((w, 0.06, 0.55), off=(0, 0.22, 0.75)), color, loc=loc, ol=0.008, tex='wood', scale=6)
    for sx in (-1, 1):
        T.prop('pewend', T._box((0.07, 0.5, 1.0), off=(sx * w / 2, 0, 0.5), bevel=0.02), tuple(int(c * 0.85) for c in color), loc=loc, ol=0.008, tex='wood')


def church(T, seed=1, hymns=('19', '74'), evening=False):
    """A small stone church; altar end (back wall) at y = 9 (room 10 × 13 from y = -3.9): three stained-glass windows
    on the back wall glowing with light, choir risers in front of them (y 6.4 / 7.0 / 7.6, heights 0 / 0.25 / 0.5),
    pews in rows facing +Y from y = 4.4 back, a hymn board on the left wall."""
    T.sky((120, 170, 230), (250, 225, 190), 0.6)
    T.sun(26, -150, 2.6 if not evening else 1.2, (255, 228, 190))
    K.room(10, 13, 4.6, wall=(214, 202, 178), floor=(150, 110, 80), floor_tex='wood', at=(0, -2.9, 0))  # wall face y = 9.0
    restyle_room(mat=T.paint('stone', (214, 202, 178), rough=0.95, tex='brick', color2=(188, 174, 150), scale=5),
                 floor=((150, 110, 80), (120, 86, 60)), floor_tex='wood')
    for i, x in enumerate((-2.8, 0.0, 2.8)):
        T.picture(f'sglass{i}', stained_glass(seed + i), 1.2, 3.0, loc=(x, 8.86, 2.6), emit=2.2)
        T.lamp((x, 8.2, 2.6), 90, (255, 220, 190), 1.0, kind='AREA').rotation_euler = (math.radians(-90), 0, 0)
    for j, (y, z) in enumerate(((6.4, 0.0), (7.0, 0.25), (7.6, 0.5))):
        if z:
            T.prop(f'riser{j}', T._box((6.0, 0.6, z), off=(0, 0, z / 2)), (130, 86, 56), loc=(0, y, 0), ol=0.008, tex='wood')
    for row in range(5):
        for sx in (-1, 1):
            pew((sx * 2.2, 4.4 - row * 1.2, 0), w=3.2)
    hymn_board((-4.86, 5.0, 2.3), hymns, yaw=math.radians(90))
    T.prop('organ', T._box((1.6, 0.6, 1.3), off=(0, 0, 0.65)), (100, 60, 36), loc=(3.9, 6.6, 0), ol=0.01, tex='wood')
    for k in range(8):
        T.prop('pipe', T._cyl(0.06, 1.2 + (k % 4) * 0.35, 12, off=(0, 0, 0.6 + (k % 4) * 0.17)), (210, 190, 120), loc=(3.35 + k * 0.16, 6.9, 1.3), ol=0.004, rough=0.25)
    for x in (-4.0, 4.0):
        T.prop('candle', T._cyl(0.03, 0.4, 10, off=(0, 0, 0.2)), (245, 240, 225), loc=(x * 0.55, 8.6, 1.0), ol=0.003)
        T.lamp((x * 0.55, 8.55, 1.48), 4, (255, 190, 120), 0.04)
    T.prop('altar', T._box((2.0, 0.8, 1.0), off=(0, 0, 0.5)), (240, 236, 224), loc=(0, 8.3, 0), ol=0.01)
    T.lamp((0, 4.0, 4.2), 180, (255, 236, 210), 3.0, kind='AREA')
    K.motes((-3.6, 3.6, 2.0, 8.5, 1.0, 3.8), n=60, seed=seed)


def monitor(loc, yaw=0.0, notes_on=True, seed=1, screen=(40, 60, 90), parent=None):
    """A desk computer screen with sticky notes round its frame (faces -Y)."""
    root = T._link(bpy.data.objects.new('monitor', None), parent)
    root.location = loc
    root.rotation_euler = (0, 0, yaw)
    T.prop('monstand', T._box((0.08, 0.08, 0.2), off=(0, 0.05, 0.1)), (50, 52, 58), parent=root, ol=0.004)
    T.prop('monbody', T._box((0.62, 0.05, 0.4), off=(0, 0, 0.42), bevel=0.01), (50, 52, 58), parent=root, ol=0.006, rough=0.35)
    T.mesh('monscreen', T._plane(0.56, 0.34, vertical=True, off=(0, 0, 0)), T.flat('screen', screen, 1.2), loc=(0, -0.026, 0.42), parent=root, smooth=False)
    if notes_on:
        rnd = random.Random(seed)
        spots = [(-0.31 - rnd.uniform(0, 0.03), -0.03, 0.3 + i * 0.09) for i in range(3)] + [(0.31 + rnd.uniform(0, 0.03), -0.03, 0.35 + i * 0.1) for i in range(2)]
        spots += [(-0.12 + i * 0.13, -0.03, 0.63) for i in range(rnd.randint(1, 3))]
        notes(spots, 0.07, 'XZ', 'monnotes', seed, parent=root)
    return root


def open_office(T, rows=3, cols=4, seed=1, sign=None):
    """Today's open-plan office (room 16 × 16 from y = -4, back wall at y = 12): rows of white desks along X at
    y = 1.5 + 2.6 r and x = -4.5 + 3 c (desk top z 0.75), each with a screen covered in notes, a pad and a mug."""
    T.sky((140, 185, 235), (240, 235, 225), 0.8)
    T.sun(40, -120, 3.0, (255, 245, 230))
    K.room(16, 16, 3.2, wall=(236, 238, 240), floor=(150, 156, 166), floor_tex='noise', at=(0, -4, 0))
    restyle_room((238, 240, 242), stripe=(226, 230, 234), scale=6, floor=((150, 156, 166), (136, 142, 152)), floor_tex='noise')
    T.lamp((0, 4, 3.15), 600, (250, 250, 255), 8.0, kind='AREA')
    rnd = random.Random(seed)
    for r in range(rows):
        for c in range(cols):
            x, y = -4.5 + 3 * c, 1.5 + 2.6 * r
            T.prop('odesk', T._box((1.6, 0.8, 0.04), off=(0, 0, 0.73)), (246, 246, 244), loc=(x, y, 0), ol=0.006, rough=0.4)
            for sx in (-1, 1):
                T.prop('odleg', T._box((0.04, 0.7, 0.71), off=(sx * 0.76, 0, 0.355)), (60, 62, 68), loc=(x, y, 0), ol=0.003)
            monitor((x, y + 0.2, 0.75), seed=seed + r * 7 + c)
            pad((x + 0.5, y - 0.15, 0.75), NOTE_COLORS[(r + c) % len(NOTE_COLORS)], yaw=rnd.uniform(-0.4, 0.4), name=f'opad{r}{c}')
            T.prop('omug', T._cyl(0.04, 0.1, 14, off=(0, 0, 0.05)), rnd.choice(((220, 60, 50), (60, 120, 200), (240, 240, 235))), loc=(x - 0.55, y - 0.1, 0.75), ol=0.003)
            T.prop('ochair', T._box((0.5, 0.5, 0.5), off=(0, 0, 0.25), bevel=0.05), (40, 44, 50), loc=(x, y - 0.75, 0), ol=0.006)
    for i, x in enumerate((-6.0, -2.0, 2.0, 6.0)):
        K.window((x, 11.88, 1.8), 3.0, 1.8, 'city', seed=seed + i)
    if sign:
        T.picture('osign', paint2d.sign(sign, 1400, 300, bg=(30, 40, 60), fg=(250, 245, 230), border=(250, 245, 230)), 3.0, 0.65, loc=(0, 11.86, 2.75))
    for x in (-7.5, 7.5):
        K.plant((x, 10.8, 0), 1.4, seed=seed + 5)


def idea_bulb(T, t, loc, energy=60):
    """A bare bulb hanging from a cord that lights up at t (the idea)."""
    m = T.flat('ideabulb', (255, 225, 160), 0.05)
    em = m.node_tree.nodes['Emission'].inputs[1]
    for tt, v in ((t - 0.02, 0.05), (t, 4.0)):
        em.default_value = v
        em.keyframe_insert('default_value', frame=T.F(tt))
    T.prop('ideacord', T._cyl(0.006, 0.7, 6, off=(0, 0, 0.35)), (30, 30, 30), loc=loc, ol=0.0)
    T.mesh('ideaglass', T._sphere(0.05), m, loc=(loc[0], loc[1], loc[2] - 0.06))
    L = T.lamp((loc[0], loc[1], loc[2] - 0.15), 0.0, (255, 210, 150), 0.1)
    for tt, v in ((t - 0.02, 0.0), (t, energy)):
        L.data.energy = v
        L.data.keyframe_insert('energy', frame=T.F(tt))


def falling(T, t0, t1, area, n=12, size=(0.05, 0.12), seed=1, colors=((244, 239, 228),), z0=2.2, z1=0.0, name='slip', spin=4.0):
    """Paper slips (or sticky notes) tumbling down between t0 and t1 over area (x0, x1, y0, y1)."""
    rnd = random.Random(seed)
    for i in range(n):
        x, y = rnd.uniform(area[0], area[1]), rnd.uniform(area[2], area[3])
        ta = t0 + (t1 - t0) * rnd.uniform(0, 0.5)
        tb = ta + (t1 - t0) * rnd.uniform(0.5, 0.9)
        col = colors[i % len(colors)]
        ob = T.prop(name, T._box((size[0], size[1], 0.002)), col, ol=0.002, mat=shared(name + str(i % len(colors)), col, rough=0.8))
        steps = 6
        for k in range(steps + 1):
            u = k / steps
            tt = ta + (tb - ta) * u
            T.key(ob, 'location', tt, (x + math.sin(u * 5 + i) * 0.25, y + math.cos(u * 4 + i) * 0.15, z0 + (z1 - z0) * u), 'LINEAR')
            T.key(ob, 'rotation_euler', tt, (math.sin(u * spin + i) * 1.2, math.cos(u * spin * 0.7 + i) * 0.9, u * spin + i), 'LINEAR')
        if ta > t0:
            T.key(ob, 'location', t0, (x + math.sin(i) * 0.25, y + math.cos(i) * 0.15, z0), 'CONSTANT')


# ---------------------------------------------------------------- tulips, Ottoman garden, old Europe, canal, tavern
def tulips(spots, colors=((216, 56, 42),), name='tulips', h=(0.32, 0.45), r=0.035, seed=1, parent=None, stripes=False, droop=0.0):
    """Many tulips in ONE mesh: spots = [(x, y, z)]; each gets a green stem, two leaves and a six-petal cup
    in one of `colors` (a list of rgb). stripes: red-and-white 'broken' petals. droop: wilted (0..1)."""
    rnd = random.Random(seed)
    green = shared('tulipgreen', (52, 128, 62), rough=0.6)
    pmats = [shared(f'tulippetal|{c}|{stripes}', c, rough=0.35, tex='stripes' if stripes else None, color2=(250, 244, 236), scale=40) for c in colors]

    def build(bm):
        for (x, y, z) in spots:
            hh, rr, k = rnd.uniform(*h), r * rnd.uniform(0.85, 1.15), rnd.randrange(len(pmats))
            lean = rnd.uniform(-0.06, 0.06) + droop * 0.5
            ax, ay = math.cos(rnd.uniform(0, 6.28)) * lean, math.sin(rnd.uniform(0, 6.28)) * lean
            top = Vector((x + ax * hh, y + ay * hh, z + hh * (1 - droop * 0.35)))
            sv = [bm.verts.new((x + 0.006 * math.cos(a), y + 0.006 * math.sin(a), z)) for a in (0, 2.1, 4.2)]
            tv = [bm.verts.new((top.x + 0.005 * math.cos(a), top.y + 0.005 * math.sin(a), top.z)) for a in (0, 2.1, 4.2)]
            for i in range(3):
                f = bm.faces.new((sv[i], sv[(i + 1) % 3], tv[(i + 1) % 3], tv[i]))
                f.material_index = 0
            for side in (-1, 1):
                a = rnd.uniform(0, 6.28)
                ca, sa = math.cos(a), math.sin(a)
                lv = [bm.verts.new((x - 0.014 * sa * side, y + 0.014 * ca * side, z + 0.01)),
                      bm.verts.new((x + 0.06 * ca + 0.018 * sa * side, y + 0.06 * sa - 0.018 * ca * side, z + hh * 0.35)),
                      bm.verts.new((x + 0.11 * ca, y + 0.11 * sa, z + hh * 0.6)),
                      bm.verts.new((x + 0.04 * ca - 0.016 * sa * side, y + 0.04 * sa + 0.016 * ca * side, z + hh * 0.3))]
                bm.faces.new(lv).material_index = 0
            c0 = bm.verts.new(top)
            r1 = [bm.verts.new((top.x + rr * 0.8 * math.cos(i * math.pi / 3), top.y + rr * 0.8 * math.sin(i * math.pi / 3), top.z + rr * 0.35)) for i in range(6)]
            r2 = [bm.verts.new((top.x + rr * math.cos(i * math.pi / 3), top.y + rr * math.sin(i * math.pi / 3), top.z + rr * 1.1)) for i in range(6)]
            tips = [bm.verts.new((top.x + rr * 0.82 * math.cos(i * math.pi / 3), top.y + rr * 0.82 * math.sin(i * math.pi / 3), top.z + rr * (1.85 - droop * 0.6))) for i in range(6)]
            nt = [bm.verts.new((top.x + rr * 0.9 * math.cos((i + 0.5) * math.pi / 3), top.y + rr * 0.9 * math.sin((i + 0.5) * math.pi / 3), top.z + rr * 1.35)) for i in range(6)]
            for i in range(6):
                j = (i + 1) % 6
                for vs in ((c0, r1[i], r1[j]), (r1[i], r1[j], r2[j], r2[i]), (r2[i], r2[j], nt[i]), (r2[i], nt[i], tips[i]), (r2[j], tips[j], nt[i])):
                    bm.faces.new(vs).material_index = 1 + k
    ob = T.mesh(name, build, None, parent=parent)
    ob.data.materials.append(green)
    for m in pmats:
        ob.data.materials.append(m)
    T.outline(ob, 0.004)
    return ob


def tulip_bed(loc, w=2.0, d=1.0, colors=((216, 56, 42), (240, 196, 50)), gap=0.13, seed=1, edge=(180, 90, 60), stripes=False, name='bed'):
    """A raised flower bed (brick or stone edge, dark soil) packed with tulips."""
    T.prop(name + 'edge', T._box((w + 0.12, d + 0.12, 0.22), off=(0, 0, 0.11)), edge, loc=loc, ol=0.008, tex='brick', color2=tuple(int(c * 0.8) for c in edge), scale=10)
    T.prop(name + 'soil', T._box((w, d, 0.02), off=(0, 0, 0.225)), (70, 50, 36), loc=loc, ol=0.0, tex='noise', color2=(52, 38, 28), scale=30)
    rnd = random.Random(seed)
    spots = []
    y = -d / 2 + gap / 2
    while y < d / 2 - gap / 3:
        x = -w / 2 + gap / 2 + rnd.uniform(0, 0.03)
        while x < w / 2 - gap / 3:
            spots.append((loc[0] + x + rnd.uniform(-0.02, 0.02), loc[1] + y + rnd.uniform(-0.02, 0.02), loc[2] + 0.235))
            x += gap
        y += gap
    return tulips(spots, colors, name, seed=seed, stripes=stripes)


def iznik_img(seed=1, cols=6, rows=4, px=220):
    """A wall of Iznik tiles: cobalt and turquoise borders, a red tulip and green leaves on each white tile."""
    from PIL import Image, ImageDraw
    import os
    key = paint2d._key(['iznik', seed, cols, rows, px, 1])
    os.makedirs(paint2d.CACHE, exist_ok=True)
    path = os.path.join(paint2d.CACHE, f'iznik-{key}.png')
    if os.path.exists(path):
        return path
    im = Image.new('RGB', (cols * px, rows * px), (246, 244, 236))
    d = ImageDraw.Draw(im)
    blue, turq, red, green, ink = (28, 64, 160), (40, 160, 170), (200, 40, 36), (40, 130, 70), (24, 30, 60)
    for j in range(rows):
        for i in range(cols):
            x, y = i * px, j * px
            cx, cy = x + px / 2, y + px / 2
            for (ax, ay) in ((x, y), (x + px, y), (x, y + px), (x + px, y + px)):
                d.pieslice([ax - px * 0.3, ay - px * 0.3, ax + px * 0.3, ay + px * 0.3], 0, 360, fill=turq)
                d.pieslice([ax - px * 0.18, ay - px * 0.18, ax + px * 0.18, ay + px * 0.18], 0, 360, fill=blue)
            d.line([(cx, cy + px * 0.38), (cx, cy - px * 0.05)], fill=green, width=8)
            for s in (-1, 1):
                d.polygon([(cx, cy + px * 0.3), (cx + s * px * 0.28, cy + px * 0.02), (cx + s * px * 0.05, cy + px * 0.22)], fill=green)
            d.polygon([(cx - px * 0.16, cy - px * 0.3), (cx - px * 0.08, cy - px * 0.12), (cx, cy - px * 0.34), (cx + px * 0.08, cy - px * 0.12),
                       (cx + px * 0.16, cy - px * 0.3), (cx + px * 0.15, cy), (cx, cy + px * 0.06), (cx - px * 0.15, cy)], fill=red, outline=ink)
            d.rectangle([x, y, x + px, y + px], outline=(170, 170, 170), width=3)
    im.save(path)
    return path


def cypress(loc, h=5.0, seed=0):
    m = shared('cypress', (40, 82, 48), rough=0.9, tex='noise', color2=(30, 64, 38), scale=12)
    T.prop('cypress', T._ico(1.0, 2, jitter=0.12, scale=(0.55, 0.55, h / 2), seed=seed), (40, 82, 48), loc=(loc[0], loc[1], loc[2] + h / 2), ol=0.02, mat=m)
    T.prop('cytrunk', T._cyl(0.08, 0.6, 8, off=(0, 0, 0.3)), (90, 60, 40), loc=loc, ol=0.006)


def kiosk(loc, r=1.6, h=2.6, color=(240, 232, 214), dome=(70, 110, 150), yaw=0.0):
    """An Ottoman garden pavilion: an octagonal floor, eight thin columns, wide eaves and a lead dome."""
    root = T._link(bpy.data.objects.new('kiosk', None))
    root.location = loc
    root.rotation_euler = (0, 0, yaw)
    T.prop('kbase', T._cyl(r * 1.1, 0.35, 8, off=(0, 0, 0.175)), (210, 200, 180), parent=root, ol=0.01, tex='brick', color2=(186, 176, 156), scale=6)
    for i in range(8):
        a = i * math.pi / 4 + math.pi / 8
        T.prop('kcol', T._cyl(0.06, h, 10, off=(0, 0, h / 2)), color, loc=(r * math.cos(a), r * math.sin(a), 0.35), parent=root, ol=0.006)
    T.prop('keave', T._cyl(r * 1.35, 0.12, 8, r2=r * 1.05, off=(0, 0, 0.06)), (120, 70, 40), loc=(0, 0, 0.35 + h), parent=root, ol=0.01, tex='wood')
    T.prop('kdrum', T._cyl(r * 0.95, 0.4, 8, off=(0, 0, 0.2)), color, loc=(0, 0, 0.47 + h), parent=root, ol=0.01)
    T.prop('kdome', T._sphere(r * 0.95, scale=(1, 1, 0.8)), dome, loc=(0, 0, 0.87 + h), parent=root, ol=0.012, rough=0.35)
    T.prop('kfinial', T._cyl(0.03, 0.6, 8, off=(0, 0, 0.3)), (230, 190, 70), loc=(0, 0, 0.87 + h + r * 0.75), parent=root, ol=0.004, rough=0.2)
    T.prop('kball', T._sphere(0.09), (230, 190, 70), loc=(0, 0, 1.5 + h + r * 0.75), parent=root, ol=0.004, rough=0.2)
    return root


def fountain(loc, r=0.8):
    T.prop('fbasin', T._cyl(r, 0.45, 24, off=(0, 0, 0.225)), (220, 214, 200), loc=loc, ol=0.01, tex='brick', color2=(196, 190, 176), scale=8)
    w = T.prop('fwater', T._cyl(r * 0.9, 0.02, 24, off=(0, 0, 0.42)), (70, 150, 170), loc=loc, ol=0.0, rough=0.05)
    T.prop('fspout', T._cyl(0.06, 0.6, 10, off=(0, 0, 0.3)), (220, 214, 200), loc=loc, ol=0.004)
    T.prop('fbowl', T._cyl(0.25, 0.08, 16, r2=0.12, off=(0, 0, 0.0)), (220, 214, 200), loc=(loc[0], loc[1], loc[2] + 0.62), ol=0.004)
    return w


def ottoman_garden(T, seed=1, evening=False):
    """A palace garden (Topkapı-like): stone paving, raised beds of tulips in rows (x -4…4, y 1…6), an Iznik tile
    wall across the back at y = 9 (z 0…3.4) with a domed kiosk in front of its right half, cypresses, a fountain."""
    T.sky((110, 160, 225) if not evening else (90, 90, 150), (250, 222, 180) if not evening else (255, 170, 120), 0.8)
    T.sun(34 if not evening else 9, -140, 3.4 if not evening else 2.0, (255, 236, 205) if not evening else (255, 170, 110))
    T.ground(80, (214, 200, 176), (196, 182, 158), tex='checker', scale=12)
    T.picture('iznikwall', iznik_img(seed, 18, 5), 13.0, 3.6, loc=(0, 8.98, 1.8))
    T.prop('wallbody', T._box((13.4, 0.4, 3.9), off=(0, 0.2, 1.95)), (226, 216, 196), loc=(0, 9.0, 0), ol=0.012)
    T.prop('wallcap', T._box((13.6, 0.55, 0.18), off=(0, 0.2, 0.09)), (180, 90, 60), loc=(0, 8.98, 3.9), ol=0.008, tex='shingles', color2=(150, 70, 46), scale=8)
    palette = ((216, 56, 42), (240, 196, 50), (216, 56, 42), (230, 120, 170), (250, 246, 236))
    for i, x in enumerate((-3.2, 0.0, 3.2)):
        for j, y in enumerate((1.6, 4.0)):
            tulip_bed((x, y, 0), 2.4, 1.1, colors=(palette[(i + j) % 5], palette[(i + j + 1) % 5]), seed=seed + i * 3 + j, edge=(200, 120, 80), name=f'gbed{i}{j}')
    kiosk((4.6, 7.0, 0), r=1.3)
    fountain((-4.6, 6.8, 0))
    for x in (-6.2, -5.6, 6.3, 2.0, -2.0):
        cypress((x, 8.2 if abs(x) < 3 else 7.4, 0), h=4.8 + (abs(x) % 1.0), seed=int(x * 10))
    K.motes((-4, 4, 0, 7, 0.4, 2.6), n=40, seed=seed)


def horse(loc, yaw=0.0, color=(120, 80, 50), mane=(40, 30, 24), name='horse'):
    """A toy-like cartoon horse (faces +X before yaw), 1.6 m to the top of its head."""
    root = T._link(bpy.data.objects.new(name, None))
    root.location = loc
    root.rotation_euler = (0, 0, yaw)
    T.prop('hbody', T._sphere(0.5, scale=(1.3, 0.55, 0.55)), color, loc=(0, 0, 1.0), parent=root, ol=0.012)
    T.prop('hneck', T._cyl(0.17, 0.75, 12, r2=0.13, off=(0, 0, 0.37)), color, loc=(0.55, 0, 1.1), rot=(0, math.radians(35), 0), parent=root, ol=0.01)
    T.prop('hhead', T._sphere(0.2, scale=(1.6, 0.8, 0.8)), color, loc=(0.98, 0, 1.68), rot=(0, math.radians(30), 0), parent=root, ol=0.01)
    T.prop('hmane', T._box((0.5, 0.06, 0.14)), mane, loc=(0.62, 0, 1.52), rot=(0, math.radians(-55), 0), parent=root, ol=0.006)
    T.prop('htail', T._cyl(0.06, 0.6, 8, r2=0.02, off=(0, 0, -0.3)), mane, loc=(-0.66, 0, 1.12), rot=(0, math.radians(-25), 0), parent=root, ol=0.006)
    for sx in (-1, 1):
        for sy in (-1, 1):
            T.prop('hleg', T._cyl(0.07, 0.8, 8, off=(0, 0, 0.4)), color, loc=(sx * 0.42, sy * 0.16, 0), parent=root, ol=0.006)
            T.prop('hhoof', T._cyl(0.08, 0.08, 8, off=(0, 0, 0.04)), (40, 34, 30), loc=(sx * 0.42, sy * 0.16, 0), parent=root, ol=0.004)
        T.prop('hear', T._cyl(0.04, 0.14, 6, r2=0.0, off=(0, 0, 0.07)), color, loc=(0.9, sx * 0.08, 1.86), parent=root, ol=0.004)
        T.prop('heye', T._sphere(0.025), (20, 18, 22), loc=(1.06, sx * 0.15, 1.75), parent=root, ol=0.0)
    return root


def carriage(loc, yaw=0.0, color=(120, 40, 40), name='carriage', horses=1):
    """A 16th-century travelling coach with a horse in front (faces +X before yaw)."""
    root = T._link(bpy.data.objects.new(name, None))
    root.location = loc
    root.rotation_euler = (0, 0, yaw)
    T.prop('cbody', T._box((1.8, 1.2, 1.1), off=(0, 0, 1.2), bevel=0.05), color, parent=root, ol=0.012, tex='wood', scale=5)
    T.prop('croof', T._box((2.0, 1.3, 0.12), off=(0, 0, 1.82), bevel=0.04), (50, 36, 28), parent=root, ol=0.01)
    for sy in (-1, 1):
        T.prop('cwin', T._box((0.6, 0.02, 0.45)), (170, 200, 210), loc=(0.2, sy * 0.61, 1.35), parent=root, ol=0.006)
        for sx, rr in ((-0.65, 0.5), (0.65, 0.38)):
            T.prop('cwheel', T._cyl(rr, 0.08, 18, axis='Y'), (110, 70, 40), loc=(sx, sy * 0.66, rr), parent=root, ol=0.008, tex='wood')
            T.prop('chub', T._cyl(0.08, 0.12, 10, axis='Y'), (40, 34, 30), loc=(sx, sy * 0.7, rr), parent=root, ol=0.004)
    T.prop('cpole', T._box((1.6, 0.06, 0.06)), (90, 60, 40), loc=(1.6, 0, 0.75), parent=root, ol=0.004)
    T.prop('ctrunk', T._box((0.5, 1.0, 0.4), off=(0, 0, 0.2), bevel=0.03), (150, 100, 60), loc=(-1.1, 0, 0.8), parent=root, ol=0.008, tex='wood')
    for i in range(horses):
        horse((2.7, (i - (horses - 1) / 2) * 0.7, 0), name=f'{name}h{i}').parent = root
    return root


def facade_img(kind='step', w=360, h=900, color=(150, 60, 40), seed=1, sign=None):
    """A painted house front with an alpha top: 'step' (Dutch stepped gable), 'bell' (Dutch bell gable), 'point'
    (a steep pointed gable, plaster and timber). Floors of white-framed windows, a door at the bottom."""
    from PIL import Image, ImageDraw
    import os
    key = paint2d._key(['facade', kind, w, h, list(color), seed, sign, 2])
    os.makedirs(paint2d.CACHE, exist_ok=True)
    path = os.path.join(paint2d.CACHE, f'facade-{key}.png')
    if os.path.exists(path):
        return path
    rnd = random.Random(seed)
    im = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    g = int(w * 0.62)  # gable height
    if kind == 'step':
        s = w / 7
        top = [(0, g), (0, g * 0.75), (s, g * 0.75), (s, g * 0.5), (2 * s, g * 0.5), (2 * s, g * 0.25), (3 * s, g * 0.25), (3 * s, 0),
               (4 * s, 0), (4 * s, g * 0.25), (5 * s, g * 0.25), (5 * s, g * 0.5), (6 * s, g * 0.5), (6 * s, g * 0.75), (w, g * 0.75), (w, g)]
    elif kind == 'bell':
        top = [(0, g)] + [(w * (0.5 + 0.5 * math.sin(a)), g * (0.08 + 0.92 * abs(math.sin(a)) ** 1.6)) for a in [i / 24 * math.pi - math.pi / 2 for i in range(25)]] + [(w, g)]
    else:
        top = [(0, g), (w / 2, 0), (w, g)]
    d.polygon(top + [(w, h), (0, h)], fill=tuple(color) + (255,))
    d.line(top + [top[0]], fill=(30, 24, 20, 255), width=6)
    lite = tuple(min(255, int(c * 1.25)) for c in color)
    if kind == 'point':
        for x in range(0, w, int(w / 4)):
            d.line([(x, g), (x, h)], fill=(70, 46, 30, 255), width=10)
        for y in range(g, h, int((h - g) / 4)):
            d.line([(0, y), (w, y)], fill=(70, 46, 30, 255), width=10)
    else:
        for y in range(g, h, 18):
            d.line([(0, y), (w, y)], fill=tuple(int(c * 0.85) for c in color) + (255,), width=2)
    floors = 3
    fh = (h - g) / (floors + 0.6)
    for fl in range(floors):
        y0 = g + 20 + fl * fh
        for k in range(3 if w > 300 else 2):
            n = 3 if w > 300 else 2
            ww = w / n * 0.55
            x0 = (k + 0.5) * w / n - ww / 2
            d.rectangle([x0, y0, x0 + ww, y0 + fh * 0.7], fill=(250, 246, 236, 255))
            d.rectangle([x0 + 8, y0 + 8, x0 + ww - 8, y0 + fh * 0.7 - 8], fill=(70, 100, 120, 255) if rnd.random() < 0.8 else (255, 214, 140, 255))
            d.line([(x0 + ww / 2, y0), (x0 + ww / 2, y0 + fh * 0.7)], fill=(250, 246, 236, 255), width=6)
            d.line([(x0, y0 + fh * 0.35), (x0 + ww, y0 + fh * 0.35)], fill=(250, 246, 236, 255), width=6)
    if kind != 'point':
        d.ellipse([w / 2 - 22, g * 0.55, w / 2 + 22, g * 0.55 + 44], fill=(250, 246, 236, 255), outline=(30, 24, 20, 255), width=4)
    dw = w * 0.26
    d.rectangle([w / 2 - dw / 2, h - fh * 0.9, w / 2 + dw / 2, h], fill=(50, 70, 50, 255) if seed % 2 else (110, 40, 30, 255), outline=(30, 24, 20, 255), width=5)
    if sign:
        f = paint2d._font(paint2d.FONT_SIGN, int(w * 0.11))
        d.rectangle([w * 0.08, h - fh * 1.25, w * 0.92, h - fh * 0.95], fill=(30, 24, 20, 255))
        d.text((w / 2, h - fh * 1.1), sign, font=f, fill=(250, 230, 160, 255), anchor='mm')
    d.rectangle([0, g, w - 1, h - 1], outline=(30, 24, 20, 255), width=6)
    im.save(path)
    return path


def gabled_house(loc, w=3.6, d=8.0, h=7.0, kind='step', color=(150, 60, 40), yaw=0.0, seed=1, roof=(70, 50, 44), sign=None):
    """A tall narrow town house whose painted gable front faces -Y (before yaw); loc = middle of the front's base."""
    root = T._link(bpy.data.objects.new('house', None))
    root.location = loc
    root.rotation_euler = (0, 0, yaw)
    img_h = h + w * 0.62  # facade_img draws the gable 0.62 × its width tall
    path = facade_img(kind, 360, int(360 * img_h / w), color, seed, sign)
    m = T.image_mat(f'facade|{path}', path, rough=0.8, alpha=True)
    T.mesh('hfront', T._plane(w, img_h, vertical=True, off=(0, 0, img_h / 2)), m, loc=(0, -0.01, 0), parent=root, smooth=False)
    T.prop('hbody', T._box((w * 0.99, d, h), off=(0, d / 2, h / 2)), color, parent=root, ol=0.012, tex='brick', color2=tuple(int(c * 0.82) for c in color), scale=6)
    gh = w * 0.62

    def prism(bm):
        a = [bm.verts.new((sx * w / 2 * 0.98, y, h)) for y in (0.05, d) for sx in (-1, 1)]
        b = [bm.verts.new((0, y, h + gh * 0.95)) for y in (0.05, d)]
        bm.faces.new((a[0], a[1], b[0]))
        bm.faces.new((a[2], b[1], a[3]))
        bm.faces.new((a[0], b[0], b[1], a[2]))
        bm.faces.new((a[1], a[3], b[1], b[0]))
    T.prop('hroof', prism, roof, parent=root, ol=0.01, tex='shingles', color2=tuple(int(c * 0.8) for c in roof), scale=8)
    return root


def canal(T, seed=1, length=60, evening=False, boats=2):
    """An Amsterdam canal along +Y: water 7 m wide (x -3.5…3.5), stone quays, a row of gabled houses on each side
    facing the water (fronts at x = ±7.2), trees on the quays, a humped bridge at y = 14, boats."""
    T.sky((120, 160, 220) if not evening else (100, 90, 150), (240, 222, 196) if not evening else (255, 160, 110), 0.8)
    T.sun(30 if not evening else 7, -60, 3.2 if not evening else 2.0, (255, 236, 210) if not evening else (255, 160, 100))
    street = shared('canalstreet', (176, 170, 160), rough=0.9, tex='checker', color2=(150, 146, 138), scale=20)
    for sx in (-1, 1):  # cobbled streets on both banks; the canal between them stays open down to the water
        T.prop('bank', T._box((60, length + 80, 0.2), off=(0, 0, -0.11)), (176, 170, 160), loc=(sx * 33.9, length / 2 - 8, 0), ol=0.0, mat=street)
    T.prop('farbank', T._box((128, 60, 0.2), off=(0, 0, -0.11)), (176, 170, 160), loc=(0, length + 60, 0), ol=0.0, mat=street)
    wm = shared('canalwater', (40, 80, 90), rough=0.08)
    T.prop('water', T._box((7.0, length + 30, 0.02)), (40, 80, 90), loc=(0, length / 2 + 7, -0.6), ol=0.0, mat=wm)
    for sx in (-1, 1):
        T.prop('quay', T._box((0.4, length, 0.62), off=(0, 0, -0.3)), (130, 120, 108), loc=(sx * 3.7, length / 2 - 8, 0), ol=0.008, tex='brick', color2=(110, 100, 90), scale=6)
    rnd = random.Random(seed)
    kinds, cols = ('step', 'bell', 'step', 'point', 'bell'), ((150, 60, 40), (120, 50, 36), (90, 60, 50), (170, 110, 70), (60, 60, 64), (140, 90, 60))
    for sx in (-1, 1):
        y = -6.0
        while y < length - 10:
            w = rnd.uniform(3.2, 4.4)
            gabled_house((sx * 7.2, y + w / 2, 0), w=w, d=8, h=rnd.uniform(6.0, 8.5), kind=rnd.choice(kinds), color=rnd.choice(cols),
                         yaw=math.radians(90 if sx < 0 else -90), seed=rnd.randrange(999))
            y += w + 0.02
        for k in range(int(length / 7)):
            K.tree((sx * 4.6, -4 + k * 7 + rnd.uniform(-1, 1), 0), s=0.8, seed=k + (sx > 0) * 50)
    T.prop('bridge', T._box((8.4, 3.0, 0.4), off=(0, 0, 0.4), bevel=0.4), (150, 120, 100), loc=(0, 14, 0), ol=0.012, tex='brick', color2=(120, 96, 80), scale=6)
    for k in range(boats):
        y = 4 + k * 18
        T.prop('boat', T._sphere(1.0, scale=(0.9, 2.6, 0.35)), (110, 70, 40), loc=(rnd.choice((-1.8, 1.8)), y, -0.55), ol=0.01, tex='wood')
    K.motes((-3, 3, -2, 20, 0.5, 4), n=30, seed=seed)


def chalkboard(loc, lines=('SEMPER AUGUSTUS', '10,000'), w=1.6, h=1.1, rot=(0, 0, 0), name='board', crossed=False):
    """A blackboard of prices, chalk letters; crossed=True strikes them out (the crash)."""
    from PIL import Image, ImageDraw
    import os
    key = paint2d._key(['chalk', list(lines), crossed, 1])
    os.makedirs(paint2d.CACHE, exist_ok=True)
    path = os.path.join(paint2d.CACHE, f'chalk-{key}.png')
    if not os.path.exists(path):
        im = Image.new('RGB', (900, int(900 * h / w)), (34, 50, 44))
        dr = ImageDraw.Draw(im)
        n = len(lines)
        for i, t in enumerate(lines):
            f = paint2d._font(paint2d.FONT_SIGN, 90 if len(t) < 10 else 64)
            y = im.height * (i + 0.5) / n
            dr.text((450, y), t, font=f, fill=(236, 234, 222), anchor='mm')
            if crossed:
                dr.line([(120, y + 20), (780, y - 20)], fill=(230, 80, 70), width=14)
        dr.rectangle([0, 0, im.width - 1, im.height - 1], outline=(120, 80, 50), width=30)
        im.save(path)
    return T.picture(name, path, w, h, loc=loc, rot=rot)


def tavern(T, seed=1, board=('SEMPER AUGUSTUS', '10,000'), crossed=False, evening=False, calendar=('FEBRUARY', '1637')):
    """A 1630s Dutch tavern where bulbs were traded; back wall at y = 6 (room 10 × 10 from y = -4): a long table
    across the middle (top z 0.85, y 2.2…3.0), a chalkboard of prices on the back wall, leaded windows on the left,
    barrels and a bar on the right, lanterns."""
    T.sky((120, 160, 220), (240, 222, 196), 0.6)
    T.sun(24 if not evening else 6, -120, 2.6 if not evening else 1.2, (255, 228, 190))
    K.room(10, 10, 3.2, wall=(214, 196, 160), floor=(110, 74, 46), floor_tex='wood', at=(0, -3, 0))
    restyle_room((214, 196, 160), stripe=(200, 182, 146), scale=14, floor=((110, 74, 46), (88, 58, 36)), floor_tex='wood')
    K.wainscot(10, 10, at=(0, -3, 0), color=(80, 50, 32), height=1.2)
    K.beams(10, 10, 3.2, at=(0, -3, 0), color=(70, 46, 30))
    soft_light(T, 6, 3.2, fill=1.0 if not evening else 0.45)
    T.prop('ttable', T._box((4.0, 0.9, 0.08), off=(0, 0, 0.81)), (120, 76, 44), loc=(0, 2.6, 0), ol=0.01, tex='wood', scale=6)
    for sx in (-1, 1):
        T.prop('tleg', T._box((0.1, 0.7, 0.78), off=(sx * 1.8, 0, 0.39)), (100, 64, 38), loc=(0, 2.6, 0), ol=0.006, tex='wood')
        T.prop('tbench', T._box((3.6, 0.35, 0.06), off=(0, 0, 0.45)), (110, 70, 42), loc=(0, 2.6 + sx * 0.75, 0), ol=0.008, tex='wood')
    chalkboard((0, 5.86, 1.9), board, w=2.2, h=1.3, crossed=crossed)
    K.calendar((2.6, 5.86, 2.0), calendar[0], calendar[1], year=calendar[1])
    for y in (0.5, 3.0):
        K.window((-4.88, y, 1.9), 1.4, 1.5, 'city', yaw=math.radians(90), seed=seed + int(y))
    T.prop('bar', T._box((0.8, 3.2, 1.1), off=(0, 0, 0.55)), (90, 56, 34), loc=(4.2, 3.0, 0), ol=0.01, tex='wood')
    for i in range(3):
        K.barrel((4.3, 5.2 - i * 0.0, 0) if i == 0 else (3.6 + i * 0.5, 5.3, 0))
    for x in (-1.5, 1.5):
        K.pendant((x, 2.6, 2.6), color=(60, 50, 40), energy=40 if not evening else 25, ceiling=3.15)
    K.motes((-3.6, 3.6, 0.0, 5.0, 0.8, 2.8), n=40, seed=seed)


def hortus(T, seed=1, sign='HORTUS BOTANICUS  LEIDEN  1593'):
    """Leiden's botanical garden in 1593: square brick-edged beds in a grid (x -4…4, y 0…6) on gravel paths,
    a brick wall across the back at y = 8.5 with a gate and a painted sign, a small gallery building on the left."""
    T.sky((120, 165, 225), (245, 228, 200), 0.8)
    T.sun(36, -120, 3.2, (255, 238, 210))
    T.ground(80, (200, 186, 160), (176, 162, 136), tex='noise', scale=2)
    rnd = random.Random(seed)
    cols = ((216, 56, 42), (240, 196, 50), (230, 120, 170), (250, 246, 236), (150, 80, 160))
    for i, x in enumerate((-3.6, -1.2, 1.2, 3.6)):
        for j, y in enumerate((0.6, 2.8, 5.0)):
            if (i + j) % 3 == 0:
                tulip_bed((x, y, 0), 1.7, 1.5, colors=(cols[(i + j) % 5], cols[(i * 2 + j) % 5]), seed=seed + i * 5 + j, edge=(170, 80, 56), name=f'hb{i}{j}')
            else:
                T.prop('hbedge', T._box((1.8, 1.6, 0.18), off=(0, 0, 0.09)), (170, 80, 56), loc=(x, y, 0), ol=0.008, tex='brick', color2=(140, 64, 44), scale=10)
                T.prop('hbsoil', T._box((1.7, 1.5, 0.02), off=(0, 0, 0.18)), (70, 50, 36), loc=(x, y, 0), ol=0.0, tex='noise', color2=(52, 38, 28), scale=30)
                T.tufts(f'herbs{i}{j}', 60, (x - 0.8, x + 0.8, y - 0.7, y + 0.7), color=(90, 150, 70), color2=(50, 100, 46), h=(0.08, 0.2), seed=i * 7 + j, z=0.19)
    T.prop('hwall', T._box((14, 0.4, 2.6), off=(0, 0.2, 1.3)), (170, 80, 56), loc=(0, 8.5, 0), ol=0.012, tex='brick', color2=(140, 64, 44), scale=6)
    T.prop('hgate', T._box((1.4, 0.45, 2.9), off=(0, 0.2, 1.45)), (230, 220, 200), loc=(0, 8.45, 0), ol=0.01)
    T.prop('hgatedoor', T._box((1.0, 0.05, 2.0), off=(0, 0, 1.0)), (60, 80, 60), loc=(0, 8.4, 0), ol=0.006, tex='wood')
    T.picture('hsign', paint2d.sign(sign, 1600, 300, bg=(30, 50, 40), fg=(245, 230, 180), border=(200, 170, 100)), 3.4, 0.62, loc=(0, 8.27, 3.1))
    gabled_house((-6.0, 3.0, 0), w=4.0, d=6.0, h=4.0, kind='step', color=(160, 70, 50), yaw=math.radians(90), seed=4)
    for x in (-5.5, 5.5):
        K.tree((x, 7.4, 0), s=1.1, seed=int(x + 9))
    T.prop('trowel', T._box((0.05, 0.14, 0.01)), (170, 170, 175), loc=(0.6, 0.1, 0.2), ol=0.002)
    K.motes((-4, 4, 0, 6, 0.4, 2.6), n=30, seed=seed)


def ots(T, name, who, eye, target, side=1, dist=1.15, off=0.42, h=2.2):
    """The blurred back-of-head foreground of an over-the-shoulder shot, placed from the camera: `dist` metres
    along the eye → target line and `off` metres to its right (side=1) or left (side=-1), so the head sits on
    one side of the frame and never covers what the shot is looking at."""
    ex, ey = eye[0], eye[1]
    dx, dy = target[0] - ex, target[1] - ey
    n = math.hypot(dx, dy) or 1.0
    dx, dy = dx / n, dy / n
    px, py = dy * side, -dx * side
    return T.Actor(name, who, at=(ex + dx * dist + px * off, ey + dy * dist + py * off, 0), back=True, h=h)


# ---- Super Soaker: a bathroom, a water blast, a rocket pad, a heat pump, toy boxes, a backyard ----
def fish_border_img(w=2400, h=120):
    """The bathroom's tile border: a blue band of little yellow fish."""
    from PIL import Image, ImageDraw
    import os
    key = paint2d._key(['fishband', w, h, 1])
    os.makedirs(paint2d.CACHE, exist_ok=True)
    path = os.path.join(paint2d.CACHE, f'fish-{key}.png')
    if os.path.exists(path):
        return path
    im = Image.new('RGB', (w, h), (63, 143, 216))
    d = ImageDraw.Draw(im)
    for x in range(60, w, 200):
        y = h // 2
        d.ellipse((x - 34, y - 20, x + 34, y + 20), fill=(255, 212, 59), outline=(27, 22, 18), width=4)
        d.polygon([(x + 28, y), (x + 58, y - 22), (x + 58, y + 22)], fill=(255, 212, 59), outline=(27, 22, 18))
        d.ellipse((x - 20, y - 8, x - 10, y + 2), fill=(27, 22, 18))
    d.line((0, 6, w, 6), fill=(244, 250, 255), width=8)
    d.line((0, h - 6, w, h - 6), fill=(244, 250, 255), width=8)
    im.save(path)
    return path


def water_mat():
    return shared('jetwater', (150, 214, 255), rough=0.04)


def faucet(loc, nozzle=False, parent=None, yaw=0.0):
    """A chrome faucet (spout toward -Y); nozzle=True: Lonnie's homemade orange nozzle screwed onto the spout."""
    root = T._link(bpy.data.objects.new('faucet', None), parent)
    root.location = loc
    root.rotation_euler = (0, 0, yaw)
    chrome = shared('chrome', (210, 216, 222), rough=0.12)
    T.prop('fbase', T._cyl(0.035, 0.18, 14, off=(0, 0, 0.09)), (210, 216, 222), parent=root, ol=0.004, mat=chrome)
    T.prop('fspout', T._cyl(0.022, 0.2, 12, axis='Y', off=(0, -0.1, 0.17)), (210, 216, 222), parent=root, ol=0.004, mat=chrome)
    for sx in (-1, 1):
        T.prop('ftap', T._cyl(0.025, 0.05, 10, off=(sx * 0.11, 0, 0.03)), (210, 216, 222), parent=root, ol=0.003, mat=chrome)
        T.prop('ftapcap', T._sphere(0.018), (216, 56, 42) if sx < 0 else (63, 143, 216), loc=(sx * 0.11, 0, 0.075), parent=root, ol=0.002)
    if nozzle:
        T.prop('nozzle', T._cyl(0.032, 0.08, 14, r2=0.012, off=(0, 0, -0.04)), (255, 138, 42), loc=(0, -0.19, 0.17), parent=root, ol=0.004)
        T.prop('nozband', T._cyl(0.036, 0.022, 14, off=(0, 0, 0)), (255, 212, 59), loc=(0, -0.19, 0.17), parent=root, ol=0.003)
        T.prop('noztip', T._cyl(0.014, 0.03, 10, off=(0, 0, -0.015)), (255, 212, 59), loc=(0, -0.19, 0.09), parent=root, ol=0.002)
    return root


def bathroom(T, seed=1, nozzle=False, wet=False, evening=False):
    """A 1980s bathroom; back wall at y = 4 (room 7 × 8 from y = -4): pastel tiles with a fish border, a pedestal sink
    and mirror (x -1.2), a bathtub with a striped curtain (x 1.7), towels, a toolbox on the floor.
    The sink rim is at z 0.86, its faucet at (-1.2, 3.72); nozzle=True fits Lonnie's nozzle; wet: puddles."""
    T.sky((120, 170, 230), (250, 225, 190), 0.7)
    T.sun(32, -130, 2.6, (255, 235, 210))
    K.room(7, 8, 2.9, wall=(214, 239, 248), floor=(240, 244, 246), floor_tex='wood', at=(0, -3, 0))
    restyle_room(mat=shared('bathtile', (206, 234, 246), rough=0.25, tex='checker', color2=(222, 243, 250), scale=26),
                 floor=((242, 246, 248), (150, 196, 222)), floor_tex='checker', tiles=3.0)
    soft_light(T, 4, 2.9, warm=(250, 248, 240), fill=0.9)
    T.lamp((0, 2.2, 2.8), 120, (255, 244, 225), 1.5, kind='AREA')
    band = fish_border_img()
    T.picture('fishband', band, 7.0, 0.32, loc=(0, 3.88, 1.32), thick=0.005)
    for sx in (-1, 1):
        T.picture('fishside', band, 8.0, 0.32, loc=(sx * 3.38, 0, 1.32), rot=(0, 0, math.radians(-90 * sx)), thick=0.005)
    # the sink and mirror
    white = shared('porcelain', (246, 246, 242), rough=0.2)
    T.prop('pedestal', T._cyl(0.11, 0.78, 16, r2=0.15, off=(0, 0, 0.39)), (246, 246, 242), loc=(-1.2, 3.6, 0), ol=0.008, mat=white)
    T.prop('basin', T._box((0.82, 0.52, 0.16), off=(0, 0, 0.78), bevel=0.04), (246, 246, 242), loc=(-1.2, 3.6, 0), ol=0.008, mat=white)
    T.prop('bowl', T._sphere(0.27, scale=(1.2, 0.8, 0.35)), (214, 236, 246), loc=(-1.2, 3.55, 0.94), ol=0.0, rough=0.15)
    faucet((-1.2, 3.8, 0.94), nozzle=nozzle)
    T.prop('mirrorframe', T._box((0.8, 0.04, 0.95), off=(0, 0, 0)), (201, 162, 39), loc=(-1.2, 3.97, 1.75), ol=0.008, rough=0.3)
    T.prop('mirror', T._box((0.68, 0.02, 0.83)), (170, 205, 225), loc=(-1.2, 3.94, 1.75), ol=0.0, mat=shared('mirror', (190, 215, 230), rough=0.02))
    T.prop('shelfglass', T._box((0.7, 0.14, 0.02)), (220, 236, 240), loc=(-1.2, 3.9, 1.22), ol=0.003, rough=0.1)
    rnd = random.Random(seed)
    for i, x in enumerate((-1.45, -1.3, -1.12, -0.95)):
        T.prop('bottle', T._cyl(0.025, rnd.uniform(0.08, 0.15), 10, off=(0, 0, 0.06)), ((240, 110, 120), (90, 200, 140), (120, 170, 240), (250, 200, 60))[i],
               loc=(x, 3.9, 1.23), ol=0.003)
    T.prop('cup', T._cyl(0.035, 0.09, 12, off=(0, 0, 0.045)), (255, 212, 59), loc=(-0.85, 3.7, 0.94), ol=0.003)
    for k in range(2):
        T.prop('brush', T._box((0.008, 0.008, 0.15)), ((216, 56, 42), (63, 143, 216))[k], loc=(-0.86 + k * 0.02, 3.7, 1.03), rot=(0.2 - k * 0.4, 0, 0), ol=0.002)
    # the tub and its curtain
    T.prop('tub', T._box((1.8, 0.82, 0.56), off=(0, 0, 0.28), bevel=0.06), (246, 246, 242), loc=(1.75, 3.55, 0), ol=0.01, mat=white)
    T.prop('tubwater', T._box((1.6, 0.66, 0.02)), (150, 214, 255), loc=(1.75, 3.55, 0.5), ol=0.0, mat=water_mat())
    T.prop('rod', T._cyl(0.012, 1.9, 8, axis='X'), (210, 216, 222), loc=(1.75, 3.1, 2.15), ol=0.003, mat=shared('chrome', (210, 216, 222), rough=0.12))
    T.prop('curtain', T._box((0.6, 0.02, 1.6), off=(0, 0, -0.8)), (240, 240, 236), loc=(2.35, 3.1, 2.12), ol=0.006, tex='stripes', color2=(63, 143, 216), scale=14)
    for k in range(3):
        T.prop('duck', T._sphere(0.06, scale=(1.2, 1, 0.8)), (255, 212, 59), loc=(1.1 + k * 0.5, 3.4, 0.6), ol=0.004)
        T.prop('duckhead', T._sphere(0.035), (255, 212, 59), loc=(1.04 + k * 0.5, 3.4, 0.67), ol=0.003)
        T.prop('duckbill', T._box((0.03, 0.02, 0.012)), (255, 138, 42), loc=(1.0 + k * 0.5, 3.4, 0.665), ol=0.002)
    # towels, a toolbox, a mat
    T.prop('towelrail', T._cyl(0.012, 1.0, 8, axis='Y'), (210, 216, 222), loc=(3.38, 1.6, 1.3), ol=0.003, mat=shared('chrome', (210, 216, 222), rough=0.12))
    for k, (c, y) in enumerate((((240, 120, 150), 1.35), ((255, 212, 59), 1.85))):
        T.prop('towel', T._box((0.06, 0.42, 0.7), off=(0, 0, -0.32), bevel=0.02), c, loc=(3.36, y, 1.32), ol=0.006, tex='stripes', color2=tuple(int(v * 0.85) for v in c), scale=10)
    T.prop('toolbox', T._box((0.5, 0.26, 0.24), off=(0, 0, 0.12), bevel=0.01), (200, 40, 35), loc=(-2.4, 2.4, 0), rot=(0, 0, 0.3), ol=0.006, rough=0.4)
    T.prop('toolhandle', T._box((0.3, 0.03, 0.06)), (40, 40, 44), loc=(-2.4, 2.4, 0.28), rot=(0, 0, 0.3), ol=0.003)
    T.prop('wrench', T._box((0.28, 0.035, 0.012)), (180, 186, 192), loc=(-1.9, 2.0, 0.006), rot=(0, 0, 1.1), ol=0.003, rough=0.2)
    T.prop('pvc', T._cyl(0.025, 0.6, 10, axis='X'), (244, 244, 240), loc=(-2.2, 1.6, 0.025), rot=(0, 0, 0.5), ol=0.003)
    T.prop('bathmat', T._box((1.2, 0.6, 0.012)), (63, 143, 216), loc=(1.6, 2.6, 0.006), ol=0.003, tex='stripes', color2=(90, 170, 230), scale=12)
    T.prop('toilet', T._box((0.42, 0.6, 0.42), off=(0, 0, 0.21), bevel=0.08), (246, 246, 242), loc=(-2.75, 3.4, 0), ol=0.008, mat=white)
    T.prop('cistern', T._box((0.5, 0.2, 0.5), off=(0, 0, 0.25), bevel=0.03), (246, 246, 242), loc=(-2.75, 3.85, 0.4), ol=0.008, mat=white)
    T.prop('lid', T._box((0.44, 0.5, 0.04), bevel=0.02), (246, 246, 242), loc=(-2.75, 3.35, 0.44), ol=0.006, mat=white)
    K.window((3.38, 0.0, 1.9), 1.0, 0.9, 'sky', yaw=math.radians(-90), seed=seed + 3)
    if wet:
        for k in range(7):
            T.prop('puddle', T._cyl(rnd.uniform(0.15, 0.4), 0.004, 20, off=(0, 0, 0.002)), (150, 214, 255), loc=(rnd.uniform(-2.5, 2.5), rnd.uniform(0.5, 3.0), 0),
                   ol=0.0, mat=water_mat())
    K.motes((-2.6, 2.6, 0.0, 3.6, 0.8, 2.4), n=20, seed=seed)


def water_jet(T, t0, t1, a, b, r=0.03, sag=0.25, n=14, grow=0.3, name='jet'):
    """A jet of water from a to b, shooting out over `grow` seconds from t0 and gone at t1 (a sagging chain of
    glossy segments, so the front of the water travels)."""
    a, b = Vector(a), Vector(b)
    wm = water_mat()
    pts = [a.lerp(b, i / n) + Vector((0, 0, -4 * sag * (i / n) * (1 - i / n))) for i in range(n + 1)]
    for i in range(n):
        p, q = pts[i], pts[i + 1]
        d = q - p
        ob = T.mesh(f'{name}{i}', T._cyl(r * (1 + 0.5 * i / n), d.length * 1.1, 12, axis='Z', off=(0, 0, d.length * 0.55)), wm, loc=p)
        ob.rotation_mode = 'QUATERNION'
        ob.rotation_quaternion = d.to_track_quat('Z', 'Y')
        ts = t0 + grow * i / n
        T.key(ob, 'scale', min(ts, t0) - 0.04 if i == 0 else ts - 0.04, (0.001, 0.001, 0.001), 'CONSTANT')
        T.key(ob, 'scale', ts, (1, 1, 1), 'CONSTANT')
        T.key(ob, 'scale', t1, (1, 1, 1), 'CONSTANT')
        T.key(ob, 'scale', t1 + 0.04, (0.001, 0.001, 0.001), 'CONSTANT')
    splash(T, t0 + grow, b, n=18, name=name + 'sp')


def splash(T, t, loc, n=16, speed=1.6, size=0.03, seed=3, name='splash', dur=0.7):
    """Droplets bursting out of loc at t and falling (a splash on a wall, a face, the floor)."""
    rnd = random.Random(seed)
    wm = water_mat()
    loc = Vector(loc)
    for i in range(n):
        v = Vector((rnd.uniform(-1, 1), rnd.uniform(-1, 0.4), rnd.uniform(0.2, 1.2))).normalized() * speed * rnd.uniform(0.5, 1.0)
        ob = T.mesh(f'{name}{i}', T._sphere(size * rnd.uniform(0.6, 1.4), seg=10, rings=6), wm, loc=loc)
        T.key(ob, 'scale', t - 0.02, (0.001,) * 3, 'CONSTANT')
        T.key(ob, 'scale', t, (1, 1, 1), 'CONSTANT')
        for k in range(5):
            u = dur * k / 4
            T.key(ob, 'location', t + u, loc + v * u + Vector((0, 0, -4.9 * u * u)), 'LINEAR')
        T.key(ob, 'scale', t + dur, (0.001,) * 3, 'CONSTANT')


def soaker3d(loc, s=1.0, yaw=0.0, parent=None, name='soaker'):
    """The pump-action water gun in 3D: a neon-green body, an orange tank on top, a yellow pump under the barrel.
    The muzzle points along +X; s = 1 is life-size (about 0.6 m long)."""
    root = T._link(bpy.data.objects.new(name, None), parent)
    root.location = loc
    root.rotation_euler = (0, 0, yaw)
    root.scale = (s, s, s)
    T.prop('sbody', T._box((0.5, 0.07, 0.09), bevel=0.03), (90, 216, 74), parent=root, ol=0.006, rough=0.3)
    T.prop('sbarrel', T._cyl(0.026, 0.22, 14, axis='X', off=(0.33, 0, 0.01)), (90, 216, 74), parent=root, ol=0.005, rough=0.3)
    T.prop('smuzzle', T._cyl(0.02, 0.03, 12, axis='X', off=(0.455, 0, 0.01)), (255, 212, 59), parent=root, ol=0.003)
    T.prop('stank', T._sphere(0.1, scale=(1.5, 0.75, 0.75)), (255, 138, 42), loc=(-0.02, 0, 0.11), parent=root, ol=0.006, rough=0.25)
    T.prop('scap', T._cyl(0.025, 0.03, 12, off=(0, 0, 0.015)), (255, 212, 59), loc=(-0.08, 0, 0.18), parent=root, ol=0.003)
    T.prop('spump', T._box((0.16, 0.06, 0.05), bevel=0.015), (255, 212, 59), loc=(0.27, 0, -0.06), parent=root, ol=0.004, rough=0.3)
    T.prop('sgrip', T._box((0.06, 0.06, 0.16), bevel=0.02), (90, 216, 74), loc=(-0.13, 0, -0.1), rot=(0, 0.35, 0), parent=root, ol=0.005, rough=0.3)
    T.prop('strig', T._box((0.012, 0.02, 0.05)), (255, 212, 59), loc=(-0.07, 0, -0.07), parent=root, ol=0.002)
    T.prop('sstock', T._box((0.14, 0.06, 0.1), bevel=0.03), (90, 216, 74), loc=(-0.3, 0, -0.03), parent=root, ol=0.005, rough=0.3)
    return root


def heat_pump(loc, yaw=0.0, parent=None):
    """Lonnie's water-run cooling system: a steel cabinet with three gauges and an H2O COOLER plate, copper pipes and a
    clear tube of blue water. Faces -Y."""
    from PIL import Image, ImageDraw
    import os
    key = paint2d._key(['heatpump', 1])
    os.makedirs(paint2d.CACHE, exist_ok=True)
    path = os.path.join(paint2d.CACHE, f'heatpump-{key}.png')
    if not os.path.exists(path):
        im = Image.new('RGB', (800, 600), (154, 170, 180))
        d = ImageDraw.Draw(im)
        for x in (160, 400, 640):
            d.ellipse((x - 90, 90, x + 90, 270), fill=(244, 244, 240), outline=(27, 22, 18), width=10)
            for k in range(9):
                a = math.radians(210 - k * 30)
                d.line((x + 70 * math.cos(a), 180 - 70 * math.sin(a), x + 84 * math.cos(a), 180 - 84 * math.sin(a)), fill=(27, 22, 18), width=5)
            a = math.radians(150 - x / 6)
            d.line((x, 180, x + 64 * math.cos(a), 180 - 64 * math.sin(a)), fill=(216, 56, 42), width=9)
        d.rectangle((90, 370, 710, 520), fill=(63, 143, 216), outline=(27, 22, 18), width=10)
        f = paint2d._font(paint2d.FONT_SIGN, 96)
        d.text((400, 445), 'H2O COOLER', font=f, fill=(255, 255, 255), anchor='mm')
        d.rectangle((6, 6, 794, 594), outline=(27, 22, 18), width=12)
        im.save(path)
    root = T._link(bpy.data.objects.new('heatpump', None), parent)
    root.location = loc
    root.rotation_euler = (0, 0, yaw)
    T.prop('hpbox', T._box((1.0, 0.6, 0.75), off=(0, 0, 0.375), bevel=0.02), (154, 170, 180), loc=(0, 0, 0.6), parent=root, ol=0.01, rough=0.35)
    T.picture('hpface', path, 0.92, 0.69, loc=(0, -0.305, 0.975), parent=root, thick=0.005)
    T.prop('hplegs', T._box((0.9, 0.5, 0.6), off=(0, 0, 0.3)), (90, 96, 104), parent=root, ol=0.008, rough=0.5)
    copper = shared('copper', (200, 120, 70), rough=0.25)
    for dx in (-0.35, 0.35):
        T.prop('hppipe', T._cyl(0.04, 0.7, 10, off=(0, 0, 0.35)), (200, 120, 70), loc=(dx, 0, 1.35), parent=root, ol=0.004, mat=copper)
    T.prop('hptop', T._cyl(0.04, 0.74, 10, axis='X'), (200, 120, 70), loc=(0, 0, 2.05), parent=root, ol=0.004, mat=copper)
    T.mesh('hptube', T._cyl(0.05, 0.9, 16, axis='X'), glass_mat(), loc=(0, -0.36, 0.45), parent=root)
    T.prop('hpwater', T._cyl(0.042, 0.88, 16, axis='X'), (90, 170, 240), loc=(0, -0.36, 0.45), parent=root, ol=0.0, mat=water_mat())
    for dx in (-0.47, 0.47):
        T.prop('hpvalve', T._cyl(0.07, 0.04, 12, axis='Y'), (216, 56, 42), loc=(dx, -0.36, 0.45), parent=root, ol=0.004)
    return root


def rocket(loc, s=1.0, name='rocket', parent=None):
    """A white launch rocket with black roll stripes, a red nose cone and four fins (generic, no agency badge)."""
    root = T._link(bpy.data.objects.new(name, None), parent)
    root.location = loc
    root.scale = (s, s, s)
    T.prop('rbody', T._cyl(0.55, 7.0, 24, off=(0, 0, 4.0)), (244, 244, 240), parent=root, ol=0.02, rough=0.35)
    for z in (2.2, 5.6):
        T.prop('rband', T._cyl(0.56, 0.35, 24, off=(0, 0, z)), (30, 30, 34), parent=root, ol=0.0, tex='checker', color2=(244, 244, 240), scale=3)
    T.prop('rnose', T._cyl(0.55, 1.8, 24, r2=0.02, off=(0, 0, 8.4)), (216, 56, 42), parent=root, ol=0.02, rough=0.3)
    T.prop('rengine', T._cyl(0.35, 0.6, 18, r2=0.5, off=(0, 0, 0.2)), (60, 60, 66), parent=root, ol=0.01, rough=0.3)
    for k in range(4):
        a = k * math.pi / 2
        T.prop('rfin', T._box((0.06, 0.9, 1.4), off=(0, 0, 0)), (216, 56, 42), loc=(math.sin(a) * 0.95, math.cos(a) * 0.95, 1.4),
               rot=(0, 0, -a), parent=root, ol=0.01, rough=0.3)
    T.picture('rlabel', paint2d.sign('USA', 600, 1400, bg=(244, 244, 240), fg=(30, 30, 34), border=(244, 244, 240)), 0.4, 0.95, loc=(0, -0.56, 4.0), parent=root, thick=0.003)
    return root


def launch_pad(T, seed=1, lift=None, evening=False):
    """A rocket on its pad at the edge of the sea: a red service tower, a concrete apron, a flame trench, floodlight
    poles and a sign. lift=(t0, t1): the rocket climbs out on smoke and flame."""
    day(T, seed=seed, evening=evening)
    K.hills(600, 70, 18, 0.01, (140, 170, 90), (100, 135, 70), center=(0, 20))
    T.prop('apron', T._box((24, 24, 0.2), off=(0, 0, -0.08)), (196, 192, 184), loc=(0, 8, 0), ol=0.0, tex='checker', color2=(176, 172, 164), scale=10)
    T.prop('pad', T._box((6, 6, 1.2), off=(0, 0, 0.6), bevel=0.1), (170, 166, 158), loc=(0, 10, 0), ol=0.02, tex='noise', color2=(150, 146, 138), scale=4)
    r = rocket((0, 10, 1.2), s=1.0)
    red = shared('tower', (200, 60, 40), rough=0.5)
    for sx in (-1, 1):
        for sy in (-1, 1):
            T.prop('tpost', T._box((0.18, 0.18, 12), off=(0, 0, 6)), (200, 60, 40), loc=(2.6 + sx * 0.8, 10.6 + sy * 0.8, 0), ol=0.006, mat=red)
    for z in range(1, 12):
        for sy in (-1, 1):
            T.prop('trung', T._box((1.76, 0.1, 0.1)), (200, 60, 40), loc=(2.6, 10.6 + sy * 0.8, z), ol=0.004, mat=red)
            T.prop('tdiag', T._box((0.08, 0.08, 1.9)), (200, 60, 40), loc=(2.6, 10.6 + sy * 0.8, z - 0.5), rot=(0, math.radians(58), 0), ol=0.003, mat=red)
    for z in (4.0, 7.5):
        T.prop('tarm', T._box((1.6, 0.4, 0.3)), (200, 60, 40), loc=(1.4, 10.0, z), ol=0.005, mat=red)
    for x in (-9, 9):
        T.prop('flood', T._cyl(0.1, 8, 8, off=(0, 0, 4)), (150, 150, 156), loc=(x, 4, 0), ol=0.004)
        T.prop('floodhead', T._box((0.9, 0.3, 0.5)), (60, 60, 66), loc=(x, 4, 8.1), ol=0.006)
    T.prop('signpost', T._box((0.12, 0.12, 1.4), off=(0, 0, 0.7)), (90, 90, 96), loc=(-4.2, 2.0, 0), ol=0.004)
    T.picture('padsign', paint2d.sign('LAUNCH COMPLEX', 1200, 300, bg=(30, 60, 120), fg=(250, 250, 240), border=(250, 250, 240)), 2.2, 0.55, loc=(-4.2, 1.95, 1.6))
    if lift:
        t0, t1 = lift
        T.key(r, 'location', t0, (0, 10, 1.2), 'BEZIER')
        T.key(r, 'location', t1, (0, 10, 1.2 + 9 * (t1 - t0) ** 2), 'BEZIER')
        fl = T.mesh('flame', T._cyl(0.45, 2.4, 16, r2=0.05, off=(0, 0, -1.2)), T.flat('flame', (255, 170, 60), 6.0), loc=(0, 0, 0), parent=r)
        T.key(fl, 'scale', t0 - 0.3, (0.001,) * 3, 'CONSTANT')
        T.key(fl, 'scale', t0 - 0.2, (1, 1, 1))
        K.smoke_puffs((0, 10, 0.8), n=10, period=1.6, size=1.6, rise=3.0, seed=seed)
        T.lamp((0, 10, 0.4), 4000, (255, 170, 80), 1.5)


def toybox_img(name='SUPER SOAKER', color=(255, 212, 59), fg=(63, 143, 216), w=512, h=640, art='soaker'):
    """A toy box front: a bright card with sunburst rays, the toy (art 'soaker' water gun | 'arm' extending arm) and the name."""
    from PIL import Image, ImageDraw
    import os
    key = paint2d._key(['toybox', name, list(color), list(fg), art, 2])
    os.makedirs(paint2d.CACHE, exist_ok=True)
    path = os.path.join(paint2d.CACHE, f'toybox-{key}.png')
    if os.path.exists(path):
        return path
    im = Image.new('RGB', (w, h), color)
    d = ImageDraw.Draw(im)
    cx, cy = w / 2, h * 0.62
    for k in range(14):
        a = k * 2 * math.pi / 14
        d.polygon([(cx, cy), (cx + 600 * math.cos(a - 0.1), cy + 600 * math.sin(a - 0.1)), (cx + 600 * math.cos(a + 0.1), cy + 600 * math.sin(a + 0.1))],
                  fill=tuple(min(255, int(v * 1.12 + 20)) for v in color))
    ink = (27, 22, 18)
    if art == 'arm':  # the extending arm: a red handle, white crossed bars, blue grip cups
        d.rectangle((cx - 190, cy - 20, cx - 130, cy + 20), fill=(216, 56, 42), outline=ink, width=5)
        d.rectangle((cx - 175, cy + 20, cx - 145, cy + 90), fill=(216, 56, 42), outline=ink, width=5)
        for k in range(5):
            x0 = cx - 130 + k * 56
            d.line((x0, cy - 30, x0 + 56, cy + 30), fill=ink, width=16)
            d.line((x0, cy + 30, x0 + 56, cy - 30), fill=ink, width=16)
            d.line((x0, cy - 30, x0 + 56, cy + 30), fill=(250, 250, 244), width=9)
            d.line((x0, cy + 30, x0 + 56, cy - 30), fill=(250, 250, 244), width=9)
        for dy in (-34, 34):
            d.polygon([(cx + 150, cy + dy * 0.5), (cx + 195, cy + dy - 12), (cx + 195, cy + dy + 12)], fill=(63, 143, 216), outline=ink)
    else:
        d.ellipse((cx - 110, cy - 110, cx + 70, cy - 30), fill=(255, 138, 42), outline=ink, width=6)  # the tank
        d.polygon([(cx - 170, cy - 40), (cx + 150, cy - 40), (cx + 180, cy - 15), (cx + 150, cy + 10), (cx - 40, cy + 10), (cx - 60, cy + 90),
                   (cx - 120, cy + 90), (cx - 110, cy + 10), (cx - 170, cy + 10)], fill=(90, 216, 74), outline=ink)
        d.rectangle((cx + 20, cy + 14, cx + 130, cy + 44), fill=(255, 212, 59), outline=ink, width=5)
        for k in range(5):
            d.arc((cx + 160, cy - 80 - k * 6, cx + 330 + k * 30, cy + 60), 200, 290, fill=(150, 214, 255), width=10)
    words = name.split(' ')
    f = paint2d._font(paint2d.FONT_SIGN, 104 if len(name) < 14 else 84)
    for i, wd in enumerate(words):
        y = 80 + i * 104
        for dx in range(-7, 8, 7):
            for dy in range(-7, 8, 7):
                d.text((cx + dx, y + dy), wd, font=f, fill=ink, anchor='mm')
        d.text((cx, y), wd, font=f, fill=fg, anchor='mm')
    d.rectangle((5, 5, w - 6, h - 6), outline=ink, width=10)
    im.save(path)
    return path


def toy_shelf(loc, name='SUPER SOAKER', w=2.4, levels=(0.25, 0.95, 1.65), yaw=0.0, color=(255, 212, 59), fg=(63, 143, 216), parent=None, gap=0.02, art='soaker'):
    """A white store shelf unit stacked with boxes of the water gun (box fronts face -Y)."""
    root = T._link(bpy.data.objects.new('toyshelf', None), parent)
    root.location = loc
    root.rotation_euler = (0, 0, yaw)
    T.prop('tsback', T._box((w, 0.05, 2.3), off=(0, 0.22, 1.15)), (240, 238, 232), parent=root, ol=0.006, rough=0.6)
    for sx in (-1, 1):
        T.prop('tsside', T._box((0.05, 0.5, 2.3), off=(sx * w / 2, 0, 1.15)), (240, 238, 232), parent=root, ol=0.006, rough=0.6)
    img = toybox_img(name, color, fg, art=art)
    bw, bh = 0.4, 0.5
    for z in levels:
        T.prop('tsboard', T._box((w, 0.5, 0.03), off=(0, 0, z - 0.015)), (240, 238, 232), parent=root, ol=0.005)
        T.prop('tsedge', T._box((w, 0.02, 0.07), off=(0, -0.25, z - 0.03)), (216, 56, 42), parent=root, ol=0.003)
        n = int((w - 0.1) // (bw + gap))
        x0 = -(n - 1) * (bw + gap) / 2
        for i in range(n):
            x = x0 + i * (bw + gap)
            T.prop('tbox', T._box((bw, 0.16, bh), off=(0, 0, bh / 2)), color, loc=(x, -0.05, z), parent=root, ol=0.004, rough=0.5)
            T.picture('tboxface', img, bw * 0.98, bh * 0.98, loc=(x, -0.131, z + bh / 2), parent=root, thick=0.002)
    return root


def toy_store(T, seed=1, name='SUPER SOAKER', banner='NEW!', color=(255, 212, 59), fg=(63, 143, 216), lamp=True, art='soaker', side=None):
    """A bright 1990 toy store; back wall at y = 6 (room 10 × 10 from y = -4): shelves of the water gun along the back
    wall (fronts at y 5.5) and down both sides, a hanging banner, a checkout counter at the front right."""
    T.sky((120, 170, 230), (250, 225, 190), 0.7)
    T.sun(30, -60, 2.6, (255, 235, 205))
    K.room(10, 10, 3.4, wall=(236, 240, 246), floor=(230, 230, 226), floor_tex='wood', at=(0, -3, 0))
    restyle_room((236, 240, 246), stripe=(220, 228, 240), scale=10, floor=((236, 236, 232), (90, 160, 220)), floor_tex='checker', tiles=2.0)
    soft_light(T, 6, 3.4, warm=(250, 250, 255), fill=1.1 if lamp else 0.6)
    for x in (-2.6, 0.0, 2.6):
        toy_shelf((x, 5.65, 0), name, w=2.5, color=color, fg=fg, art=art)
    for sx in (-1, 1):
        for y in (1.2, 3.6):
            toy_shelf((sx * 4.65, y, 0), name if y > 2 else (side or 'WATER FUN'), w=2.3, yaw=math.radians(90 * sx), color=color if y > 2 else (90, 216, 74),
                      fg=fg if y > 2 else (255, 138, 42), art=art)
    T.picture('banner', paint2d.sign(banner, 1600, 360, bg=(216, 56, 42), fg=(255, 240, 120), border=(255, 212, 59)), 3.6, 0.8, loc=(0, 4.9, 2.75), thick=0.01)
    for x in (-1.7, 1.7):
        T.prop('bannercord', T._cyl(0.006, 0.6, 6, off=(0, 0, 0.3)), (40, 40, 44), loc=(x, 4.9, 3.1), ol=0.0)
    K.counter((3.0, 0.4, 0), w=2.4, color=(216, 56, 42))
    K.cash_register((3.0, 0.4, 1.12))
    for x in (-2.0, 0.0, 2.0):
        T.prop('tube', T._box((1.4, 0.12, 0.05)), (250, 250, 255), loc=(x, 2.6, 3.35), ol=0.003, mat=T.flat('tubelight', (250, 250, 255), 3.0))
    K.motes((-3.6, 3.6, 0.0, 5.0, 0.8, 2.8), n=24, seed=seed)


def kiddie_pool(loc, r=1.1):
    T.prop('pool', T._cyl(r, 0.32, 28, off=(0, 0, 0.16)), (63, 143, 216), loc=loc, ol=0.01, tex='stripes', color2=(244, 244, 240), scale=10, rough=0.3)
    T.prop('poolwater', T._cyl(r * 0.92, 0.02, 28), (150, 214, 255), loc=(loc[0], loc[1], loc[2] + 0.27), ol=0.0, mat=water_mat())


def backyard(T, seed=1, evening=False):
    """A sunny suburban backyard: lawn, a white picket fence, a two-storey house at the back (y 14), trees, a kiddie
    pool, a sprinkler and a garden hose: room to run and soak."""
    day(T, seed=seed, evening=evening)
    T.ground(300, (118, 170, 72), (96, 150, 58), tex='ground', scale=0.15, z=-0.02)
    K.hills(600, 60, 18, 0.01, (120, 165, 80), (80, 125, 55), center=(0, 10))
    meadow(T, lambda x, y: abs(x) < 14 and -6 < y < 12, n=2600, area=(-14, 14, -6, 12), seed=seed, evening=evening, center=(0, 3), radius=20)
    K.farmhouse((0, 15.5, 0), color=(244, 236, 214), roof=(70, 90, 120), seed=seed)
    K.fence((-9, 11.5, 0), (9, 11.5, 0), n=20)
    K.fence((-9, -4, 0), (-9, 11.5, 0), n=16)
    K.fence((9, -4, 0), (9, 11.5, 0), n=16)
    for i, (x, y) in enumerate(((-7.0, 8.0), (7.4, 9.0), (-7.8, 1.0), (6.8, -1.0))):
        K.tree((x, y, 0), s=1.1, seed=seed + i)
    for i, x in enumerate((-4.5, 3.5, 5.2)):
        K.bush((x, 10.6, 0), s=0.8, seed=i)
    kiddie_pool((3.2, 4.6, 0))
    T.prop('sprinkler', T._cyl(0.08, 0.1, 10, off=(0, 0, 0.05)), (255, 212, 59), loc=(-2.4, 6.0, 0), ol=0.004)
    T.prop('hose', T._cyl(0.02, 4.0, 8, axis='X'), (90, 216, 74), loc=(-4.4, 6.4, 0.02), rot=(0, 0, 0.3), ol=0.003)
    T.prop('bucket', T._cyl(0.14, 0.24, 14, r2=0.11, off=(0, 0, 0.12)), (216, 56, 42), loc=(1.2, 7.6, 0), ol=0.004)


# ---- Nintendo: hanafuda, a birthday cake, Kyoto machiya, a card shop, taxis, rice, a card factory, the toy arm ----
def hanafuda_img(m=0, w=240, h=372):
    """A flower card: black rim, cream face; motif m 0 crane + sun, 1 cherry blossom, 2 full moon, 3 iris, 4 maple."""
    from PIL import Image, ImageDraw
    import os
    key = paint2d._key(['hanafuda', m, w, h, 1])
    os.makedirs(paint2d.CACHE, exist_ok=True)
    path = os.path.join(paint2d.CACHE, f'hana-{key}.png')
    if os.path.exists(path):
        return path
    ink, cream, red, green = (27, 22, 18), (246, 239, 220), (216, 56, 42), (61, 132, 88)
    im = Image.new('RGB', (w, h), ink)
    d = ImageDraw.Draw(im)
    d.rectangle((14, 14, w - 15, h - 15), fill=cream)
    cx = w // 2
    if m == 0:
        d.ellipse((cx - 56, 60, cx + 56, 172), fill=red, outline=ink, width=5)
        for px, py in ((-40, 240), (20, 220), (50, 260)):
            d.ellipse((cx + px - 44, py - 22, cx + px + 44, py + 22), fill=green, outline=ink, width=4)
        d.ellipse((cx - 50, 290, cx + 20, 322), fill=(255, 255, 255), outline=ink, width=4)
        d.ellipse((cx - 66, 280, cx - 50, 296), fill=red)
    elif m == 1:
        d.line((30, 340, cx + 60, 40), fill=(90, 58, 34), width=12)
        for px, py in ((-50, 250), (0, 180), (40, 100), (-20, 300), (40, 230)):
            for k in range(5):
                a = k * 2 * math.pi / 5
                x, y = cx + px + 15 * math.cos(a), py + 15 * math.sin(a)
                d.ellipse((x - 12, y - 12, x + 12, y + 12), fill=(255, 158, 192))
            d.ellipse((cx + px - 6, py - 6, cx + px + 6, py + 6), fill=(255, 212, 59))
        d.rectangle((cx - 70, 60, cx - 30, 200), fill=red, outline=ink, width=4)
    elif m == 2:
        d.rectangle((14, 14, w - 15, 200), fill=red)
        d.ellipse((cx - 60, 50, cx + 60, 170), fill=cream, outline=ink, width=5)
        d.polygon([(14, h - 15), (14, 240), (cx, 200), (w - 15, 250), (w - 15, h - 15)], fill=ink)
    elif m == 3:
        for px in (-40, 0, 40):
            d.line((cx + px, 340, cx + px + 6, 160), fill=green, width=10)
        for px, py in ((-40, 130), (6, 100), (46, 140)):
            for a in (-0.6, 0.6, math.pi):
                x, y = cx + px + 16 * math.sin(a), py - 16 * math.cos(a)
                d.ellipse((x - 12, y - 22, x + 12, y + 22), fill=(122, 74, 200), outline=ink, width=3)
    else:
        d.line((w - 30, 30, 40, 340), fill=(90, 58, 34), width=10)
        for px, py in ((40, 90), (-20, 180), (-50, 270), (40, 220)):
            pts = []
            for k in range(10):
                a = k * 2 * math.pi / 10 - math.pi / 2
                r = 12 if k % 2 else 30
                pts.append((cx + px + r * math.cos(a), py + r * math.sin(a)))
            d.polygon(pts, fill=(232, 80, 28), outline=ink)
    im.save(path)
    return path


def card_spread(spots, size=0.056, name='hana', parent=None, seed=1, back=False):
    """Loose hanafuda cards lying flat: spots = [(x, y, z, yaw)…]."""
    rnd = random.Random(seed)
    out = []
    for i, (x, y, z, yaw) in enumerate(spots):
        p = hanafuda_img(rnd.randrange(5)) if not back else paint2d.sign(' ', 240, 372, bg=(27, 22, 18), fg=(27, 22, 18), border=(140, 30, 26))
        out.append(T.picture(name, p, size, size * 1.55, loc=(x, y, z), rot=(math.radians(-90), 0, yaw), parent=parent, thick=0.002))
    return out


def card_stack(loc, n=12, size=0.056, parent=None, yaw=0.0):
    """A neat deck: a black-edged block with a face card on top."""
    h = n * 0.0012
    T.prop('deck', T._box((size, size * 1.55, h), off=(0, 0, h / 2)), (27, 22, 18), loc=loc, rot=(0, 0, yaw), parent=parent, ol=0.002)
    T.picture('decktop', hanafuda_img(int(loc[0] * 37 + loc[1] * 11) % 5), size * 0.98, size * 1.52, loc=(loc[0], loc[1], loc[2] + h + 0.001),
              rot=(math.radians(-90), 0, yaw), parent=parent, thick=0.001)


def cake(T, loc, text='137', t_blow=None, parent=None):
    """A two-tier birthday cake with white icing, red drips, flower-card decorations, a 137 topper and lit candles
    (t_blow: the flames go out)."""
    x, y, z = loc
    icing = shared('icing', (250, 246, 240), rough=0.35)
    T.prop('tier1', T._cyl(0.26, 0.16, 32, off=(0, 0, 0.08)), (250, 246, 240), loc=loc, parent=parent, ol=0.006, mat=icing)
    T.prop('tier2', T._cyl(0.17, 0.13, 32, off=(0, 0, 0.065)), (250, 246, 240), loc=(x, y, z + 0.16), parent=parent, ol=0.006, mat=icing)
    for k in range(16):
        a = k * 2 * math.pi / 16
        T.prop('drip', T._sphere(0.022, scale=(1, 1, 1.8)), (216, 56, 42), loc=(x + 0.262 * math.cos(a), y + 0.262 * math.sin(a), z + 0.13), parent=parent, ol=0.0)
        if k % 2 == 0:
            T.prop('berry', T._sphere(0.02), (216, 40, 60), loc=(x + 0.215 * math.cos(a), y + 0.215 * math.sin(a), z + 0.17), parent=parent, ol=0.002)
    T.prop('plate', T._cyl(0.33, 0.02, 32), (240, 236, 226), loc=(x, y, z - 0.01), parent=parent, ol=0.004, rough=0.2)
    for k, a in enumerate((-0.5, 0.0, 0.5)):
        T.picture('cakecard', hanafuda_img(k), 0.05, 0.078, loc=(x + 0.27 * math.sin(a), y - 0.27 * math.cos(a), z + 0.08), rot=(0, 0, a), parent=parent, thick=0.002)
    T.picture('topper', paint2d.sign(text, 700, 320, bg=(255, 212, 59), fg=(216, 56, 42), border=(27, 22, 18)), 0.22, 0.1,
              loc=(x, y, z + 0.4), parent=parent, thick=0.006)
    T.prop('toppick', T._cyl(0.004, 0.12, 6, off=(0, 0, 0.06)), (240, 236, 226), loc=(x, y + 0.004, z + 0.29), parent=parent, ol=0.0)
    flame_m = T.flat('candleflame', (255, 190, 80), 8.0)
    for k in range(7):
        a = k * 2 * math.pi / 7 + 0.3
        cx, cy = x + 0.12 * math.cos(a), y + 0.12 * math.sin(a)
        T.prop('candle', T._cyl(0.008, 0.08, 8, off=(0, 0, 0.04)), ((63, 143, 216), (255, 212, 59), (90, 216, 74), (240, 120, 150))[k % 4],
               loc=(cx, cy, z + 0.29), parent=parent, ol=0.002, tex='stripes', color2=(250, 250, 250), scale=40)
        fl = T.mesh('flame', T._sphere(0.012, scale=(1, 1, 1.9), taper=0.6), flame_m, loc=(cx, cy, z + 0.385), parent=parent)
        if t_blow is not None:
            T.key(fl, 'scale', t_blow, (1, 1, 1), 'CONSTANT')
            T.key(fl, 'scale', t_blow + 0.06 + k * 0.02, (0.001,) * 3, 'CONSTANT')
    T.lamp((x, y - 0.1, z + 0.5), 6, (255, 190, 110), 0.1)


def lattice_img(w=600, h=400, wood=(96, 58, 34), gap=(40, 26, 18), bars=34):
    """A machiya's slatted wooden front (kōshi): thin vertical slats over a dark gap."""
    from PIL import Image, ImageDraw
    import os
    key = paint2d._key(['koshi', w, h, list(wood), bars, 1])
    os.makedirs(paint2d.CACHE, exist_ok=True)
    path = os.path.join(paint2d.CACHE, f'koshi-{key}.png')
    if os.path.exists(path):
        return path
    im = Image.new('RGB', (w, h), gap)
    d = ImageDraw.Draw(im)
    step = w / bars
    for k in range(bars):
        x = k * step
        d.rectangle((x + 2, 0, x + step * 0.62, h), fill=tuple(int(c * (0.92 + 0.16 * ((k * 7) % 5) / 5)) for c in wood))
    d.rectangle((0, 0, w, 14), fill=tuple(int(c * 0.8) for c in wood))
    d.rectangle((0, h * 0.48, w, h * 0.48 + 10), fill=tuple(int(c * 0.8) for c in wood))
    im.save(path)
    return path


def shoji_img(w=600, h=600, rows=6, cols=4):
    """Paper sliding screens: white rice paper in a thin wooden grid."""
    from PIL import Image, ImageDraw
    import os
    key = paint2d._key(['shoji', w, h, rows, cols, 1])
    os.makedirs(paint2d.CACHE, exist_ok=True)
    path = os.path.join(paint2d.CACHE, f'shoji-{key}.png')
    if os.path.exists(path):
        return path
    im = Image.new('RGB', (w, h), (246, 240, 222))
    d = ImageDraw.Draw(im)
    for r in range(rows + 1):
        d.rectangle((0, r * h / rows - 4, w, r * h / rows + 4), fill=(120, 80, 48))
    for c in range(cols + 1):
        d.rectangle((c * w / cols - 4, 0, c * w / cols + 4, h), fill=(120, 80, 48))
    im.save(path)
    return path


def lantern(loc, r=0.16, color=(216, 56, 42), glow=2.0, parent=None, text=None):
    """A round paper lantern that glows."""
    T.prop('lantern', T._sphere(r, scale=(1, 1, 1.25)), color, loc=loc, parent=parent, ol=0.004, mat=T.flat('lantern%d' % sum(color), color, glow))
    for dz in (-1, 1):
        T.prop('lantcap', T._cyl(r * 0.45, 0.03, 12), (30, 26, 22), loc=(loc[0], loc[1], loc[2] + dz * r * 1.22), parent=parent, ol=0.002)


def machiya(loc, w=4.0, d=6.0, h=3.4, yaw=0.0, seed=1, sign=None, noren=None, lanterns=True, open_=False):
    """A Kyoto townhouse: dark slatted wooden front, white plaster upper floor, a grey tiled roof with a deep eave,
    a noren curtain over the door, lanterns. The front faces -Y (before yaw)."""
    root = T._link(bpy.data.objects.new('machiya', None))
    root.location = loc
    root.rotation_euler = (0, 0, yaw)
    rnd = random.Random(seed)
    T.prop('mbody', T._box((w, d, h), off=(0, d / 2, h / 2)), (236, 228, 210), parent=root, ol=0.012, tex='noise', color2=(220, 212, 194), scale=3)
    T.picture('mfront', lattice_img(), w * 0.98, h * 0.5, loc=(0, -0.012, h * 0.27), parent=root, thick=0.005)
    T.prop('mbeam', T._box((w + 0.1, 0.12, 0.14)), (70, 44, 28), loc=(0, -0.05, h * 0.53), parent=root, ol=0.004, tex='wood')
    T.picture('mupper', lattice_img(bars=18, wood=(110, 70, 44)), w * 0.5, h * 0.22, loc=(0, -0.012, h * 0.76), parent=root, thick=0.004)
    roof = shared('kawara', (92, 96, 104), rough=0.6, tex='shingles', color2=(70, 74, 82), scale=16)
    T.prop('meave', T._box((w + 0.5, 1.2, 0.08)), (92, 96, 104), loc=(0, -0.4, h * 0.56), rot=(math.radians(-18), 0, 0), parent=root, ol=0.008, mat=roof)
    T.prop('mroof', T._box((w + 0.4, d * 0.62, 0.1)), (92, 96, 104), loc=(0, d * 0.25, h + 0.55), rot=(math.radians(-24), 0, 0), parent=root, ol=0.01, mat=roof)
    T.prop('mroof2', T._box((w + 0.4, d * 0.62, 0.1)), (92, 96, 104), loc=(0, d * 0.75, h + 0.55), rot=(math.radians(24), 0, 0), parent=root, ol=0.01, mat=roof)
    T.prop('mridge', T._box((w + 0.5, 0.2, 0.18)), (60, 62, 68), loc=(0, d * 0.5, h + 1.2), parent=root, ol=0.006)
    if noren:
        T.picture('noren', paint2d.sign(noren, 600, 520, bg=(30, 50, 90), fg=(246, 240, 222), border=(30, 50, 90)), 1.1, 0.8,
                  loc=(rnd.choice((-0.8, 0.8)) if not open_ else 0.0, -0.3, h * 0.43), parent=root, thick=0.01)
    if sign:
        T.picture('msign', paint2d.sign(sign, 1200, 300, bg=(60, 36, 22), fg=(240, 210, 140), border=(30, 20, 14)), min(w * 0.7, 2.4), 0.5,
                  loc=(0, -0.08, h * 0.66), parent=root, thick=0.04)
    if lanterns:
        for sx in (-1, 1):
            lantern((sx * (w / 2 - 0.35), -0.55, h * 0.42), r=0.15, parent=root)
    return root


def pagoda(loc, s=1.0, color=(150, 60, 40)):
    """A five-storey pagoda: stacked dark-red storeys under wide grey roofs and a spire."""
    x, y, z = loc
    roof = shared('kawara', (92, 96, 104), rough=0.6, tex='shingles', color2=(70, 74, 82), scale=16)
    zz = z
    for k in range(5):
        w = (3.4 - k * 0.45) * s
        T.prop('pbody', T._box((w * 0.62, w * 0.62, 1.5 * s), off=(0, 0, 0.75 * s)), color, loc=(x, y, zz), ol=0.01, rough=0.6)
        T.prop('proof', T._cyl(w * 0.82, 0.5 * s, 4, r2=w * 0.3, off=(0, 0, 0.25 * s)), (92, 96, 104), loc=(x, y, zz + 1.5 * s), rot=(0, 0, math.pi / 4), ol=0.01, mat=roof)
        zz += 2.0 * s
    T.prop('pspire', T._cyl(0.1 * s, 3.0 * s, 8, off=(0, 0, 1.5 * s)), (200, 160, 60), loc=(x, y, zz), ol=0.004)


def kyoto_street(T, seed=1, evening=False, shop_sign='NINTENDO', year='1889', length=50):
    """An 1889 Kyoto street of machiya along +Y (fronts at x = ±3.4, facing the road), paper lanterns, a stone path,
    sakura trees, a pagoda and hills behind. Fusajiro's shop is the first on the left (front centre (-3.4, 4))."""
    day(T, seed=seed, evening=evening)
    K.hills(600, 60, 30, 0.012, (110, 150, 80), (70, 110, 55), center=(0, 20))
    T.ground(300, (176, 160, 132), (150, 136, 110), tex='ground', scale=0.2, z=-0.01)
    T.prop('path', T._box((2.4, length + 20, 0.03)), (160, 156, 148), loc=(0, length / 2, 0.0), ol=0.0, tex='checker', color2=(140, 136, 128), scale=12)
    rnd = random.Random(seed)
    for sx in (-1, 1):
        yaw = math.radians(-90 if sx > 0 else 90)  # fronts face the road
        spans = []
        if sx < 0:  # Fusajiro's shop: front centre (-3.4, 4.5), 4.2 m wide
            machiya((-3.4, 4.5, 0), w=4.2, d=6, h=3.5, yaw=yaw, seed=7, sign=shop_sign, noren='CARDS')
            lo, hi = 2.4, 6.6
        else:
            lo, hi = -6.0, -6.0
        y = hi + 0.05
        while y < length:
            w = rnd.uniform(3.6, 4.6)
            spans.append((y + w / 2, w))
            y += w + 0.05
        y = lo - 0.05
        while y > -10:
            w = rnd.uniform(3.6, 4.6)
            spans.append((y - w / 2, w))
            y -= w + 0.05
        for cy, w in spans:
            machiya((sx * 3.4, cy, 0), w=w, d=6, h=rnd.uniform(3.2, 3.8), yaw=yaw, seed=rnd.randrange(999),
                    noren=rnd.choice((None, 'TEA', 'SOBA', 'SAKE', None)))
        for j in range(int(length / 9)):
            if sx < 0 and j == 0:
                continue  # keep the card shop's front clear
            K.tree((sx * 2.2, j * 9 + 3, 0), s=0.75, color=(255, 176, 206), seed=j + (sx > 0) * 30)
    pagoda((5.0, length + 18, 0), s=1.6)
    if year:
        T.prop('ypost', T._box((0.14, 0.14, 1.6), off=(0, 0, 0.8)), (70, 44, 28), loc=(1.6, 1.0, 0), ol=0.004, tex='wood')
        T.picture('yplaque', paint2d.sign('KYOTO ' + year, 900, 260, bg=(60, 36, 22), fg=(240, 210, 140), border=(30, 20, 14)), 1.0, 0.28,
                  loc=(1.6, 0.92, 1.5))
    K.motes((-3, 3, -2, 20, 0.5, 3), n=40, seed=seed)


def card_shop(T, seed=1, evening=False, sign='NINTENDO'):
    """Fusajiro's 1889 card shop inside: tatami floor, paper screens, a low worktable (top z 0.35, at y 2.4) covered in
    hanafuda, shelves of card boxes, paint pots, lanterns; back wall at y = 6 (room 9 × 10 from y = -4)."""
    T.sky((120, 170, 230), (250, 225, 190), 0.7)
    T.sun(30, -120, 2.6, (255, 230, 200))
    K.room(9, 10, 3.0, wall=(236, 228, 210), floor=(200, 186, 130), floor_tex='wood', at=(0, -3, 0))
    restyle_room(mat=shared('plaster', (236, 228, 210), rough=0.9, tex='noise', color2=(222, 214, 196), scale=3),
                 floor=((204, 190, 128), (180, 166, 108)), floor_tex='checker', tiles=0.55)
    soft_light(T, 6, 3.0, warm=(255, 220, 170), fill=0.9 if not evening else 0.55)
    scr = shoji_img()
    for x in (-3.0, -1.0, 1.0, 3.0):
        T.picture('shoji', scr, 1.9, 2.2, loc=(x, 5.88, 1.15), emit=0.25, thick=0.02)
    for sx in (-1, 1):
        T.picture('shojiside', scr, 2.0, 2.2, loc=(sx * 4.38, 3.0, 1.15), rot=(0, 0, math.radians(-90 * sx)), emit=0.25, thick=0.02)
    for x in (-4.5, 4.5):
        T.prop('post', T._box((0.18, 0.18, 3.0), off=(0, 0, 1.5)), (90, 58, 34), loc=(x * 0.98, 5.8, 0), ol=0.006, tex='wood')
    T.prop('beam', T._box((9, 0.2, 0.2)), (90, 58, 34), loc=(0, 5.8, 2.4), ol=0.006, tex='wood')
    T.prop('table', T._box((2.2, 1.1, 0.06), off=(0, 0, 0.32)), (110, 70, 44), loc=(0, 2.4, 0), ol=0.008, tex='wood', scale=6)
    for sx in (-1, 1):
        for sy in (-1, 1):
            T.prop('tleg', T._box((0.08, 0.08, 0.3), off=(0, 0, 0.15)), (80, 50, 30), loc=(sx * 1.0, 2.4 + sy * 0.45, 0), ol=0.004)
    rnd = random.Random(seed)
    card_spread([(rnd.uniform(-0.95, 0.95), 2.4 + rnd.uniform(-0.45, 0.45), 0.352 + i * 0.0005, rnd.uniform(-0.7, 0.7)) for i in range(44)], seed=seed)
    for i, x in enumerate((-0.8, 0.6, 0.9)):
        card_stack((x, 2.7, 0.35), n=20 + i * 8)
    for i, c in enumerate(((216, 56, 42), (61, 132, 88), (27, 22, 18), (255, 212, 59))):
        T.prop('paintpot', T._cyl(0.04, 0.05, 12, off=(0, 0, 0.025)), (200, 196, 186), loc=(-0.95 + i * 0.1, 2.1, 0.35), ol=0.003)
        T.prop('paint', T._cyl(0.035, 0.005, 12), c, loc=(-0.95 + i * 0.1, 2.1, 0.398), ol=0.0)
    T.prop('brush', T._box((0.008, 0.2, 0.008)), (200, 170, 120), loc=(-0.5, 2.05, 0.36), rot=(0, 0, 0.6), ol=0.002)
    for sx in (-1, 1):
        T.prop('cushion', T._box((0.6, 0.6, 0.08), off=(0, 0, 0.04), bevel=0.03), (150, 40, 50), loc=(sx * 0.6, 1.55, 0), ol=0.004, tex='noise', color2=(130, 30, 40), scale=20)
    for x in (-3.4, 3.4):
        T.prop('shelfunit', T._box((1.4, 0.4, 1.8), off=(0, 0, 0.9)), (110, 70, 44), loc=(x, 5.5, 0), ol=0.008, tex='wood')
        for r in range(3):
            for k in range(5):
                T.prop('cardbox', T._box((0.2, 0.3, 0.12), off=(0, 0, 0.06)), ((216, 56, 42), (27, 22, 18), (240, 230, 200))[(k + r) % 3],
                       loc=(x - 0.48 + k * 0.24, 5.4, 0.35 + r * 0.55), ol=0.003)
    for x in (-1.6, 1.6):
        lantern((x, 3.4, 2.4), r=0.2)
        T.prop('lantcord', T._cyl(0.006, 0.4, 6, off=(0, 0, 0.2)), (30, 26, 22), loc=(x, 3.4, 2.6), ol=0.0)
    if sign:
        T.picture('shopsign', paint2d.sign(sign, 1200, 300, bg=(60, 36, 22), fg=(240, 210, 140), border=(30, 20, 14)), 1.8, 0.45,
                  loc=(0, 5.78, 2.65), thick=0.04)
    K.motes((-3.6, 3.6, 0.0, 5.0, 0.6, 2.6), n=40, seed=seed)


def taxi(loc, yaw=0.0, color=(255, 196, 40), sign='TAXI', s=1.0):
    """A 1960s taxi: a rounded car with a roof sign."""
    root = T._link(bpy.data.objects.new('taxi', None))
    root.location = loc
    root.rotation_euler = (0, 0, yaw)
    car = K.car((0, 0, 0), color=color, yaw=0.0, s=s)
    car.parent = root
    T.prop('roofsign', T._box((0.5, 0.18, 0.2), off=(0, 0, 0.1)), (250, 250, 240), loc=(0, 0, 1.55 * s), parent=root, ol=0.004)
    T.picture('roofsignface', paint2d.sign(sign, 600, 220, bg=(250, 250, 240), fg=(30, 30, 34), border=(30, 30, 34)), 0.46, 0.16,
              loc=(0, -0.095, 1.65 * s), parent=root, thick=0.002)
    return root


def rice_bowl(loc, steam=True, parent=None):
    """A red lacquer bowl heaped with white rice, chopsticks, a wisp of steam."""
    T.prop('bowl', T._sphere(0.11, scale=(1, 1, 0.7), taper=0.0), (196, 40, 36), loc=(loc[0], loc[1], loc[2] + 0.07), parent=parent, ol=0.004, rough=0.2)
    T.prop('rice', T._sphere(0.1, scale=(1, 1, 0.55)), (250, 248, 240), loc=(loc[0], loc[1], loc[2] + 0.12), parent=parent, ol=0.002, tex='noise', color2=(235, 232, 220), scale=60)
    for k in range(2):
        T.prop('chopstick', T._box((0.006, 0.24, 0.006)), (140, 90, 50), loc=(loc[0] + 0.14 + k * 0.02, loc[1], loc[2] + 0.01), rot=(0, 0, 0.1), parent=parent, ol=0.0)
    if steam:
        K.steam((loc[0], loc[1], loc[2] + 0.2), n=4, size=0.05, rise=0.4)


def factory(T, seed=1, length=24, cards=True, label='CARDS'):
    """A 1960s card factory: a long conveyor down the middle (top z 0.9, x -0.4…0.4) carrying printed card sheets,
    printing presses on both sides, stacked card cartons, hanging lamps, high windows; back wall at y = length - 4."""
    T.sky((140, 180, 230), (240, 230, 210), 0.7)
    T.sun(30, -120, 2.4, (255, 235, 210))
    K.room(14, length, 5.0, wall=(200, 196, 186), floor=(150, 150, 146), floor_tex='wood', at=(0, -3, 0))
    restyle_room(mat=shared('factwall', (206, 200, 188), rough=0.9, tex='brick', color2=(186, 180, 168), scale=8),
                 floor=((156, 156, 152), (140, 140, 136)), floor_tex='checker', tiles=0.6)
    soft_light(T, length - 4, 5.0, warm=(250, 240, 220), fill=1.1)
    belt = shared('belt', (40, 40, 44), rough=0.7, tex='stripes', color2=(60, 60, 66), scale=30)
    T.prop('conveyor', T._box((0.8, length - 2, 0.12), off=(0, 0, 0.84)), (40, 40, 44), loc=(0, length / 2 - 4, 0), ol=0.008, mat=belt)
    T.prop('convframe', T._box((0.9, length - 2, 0.7), off=(0, 0, 0.42)), (90, 110, 130), loc=(0, length / 2 - 4, 0), ol=0.008, rough=0.5)
    if cards:
        for k in range(18):
            y = -2 + k * (length - 6) / 18
            T.picture('sheet', hanafuda_img(k % 5), 0.3, 0.46, loc=(0, y, 0.905), rot=(math.radians(-90), 0, 0), thick=0.002)
    for sx in (-1, 1):
        for k in range(3):
            y = 1 + k * 5.5
            T.prop('press', T._box((1.6, 1.4, 1.8), off=(0, 0, 0.9), bevel=0.05), (80, 120, 100), loc=(sx * 3.2, y, 0), ol=0.01, rough=0.4)
            T.prop('pressroll', T._cyl(0.25, 1.5, 18, axis='Y'), (60, 64, 70), loc=(sx * 3.2, y, 1.95), rot=(0, 0, math.pi / 2), ol=0.006)
            carton_stack((sx * 5.4, y + 1.0, 0), 2, 1, 3, seed=seed + k, labels=(label,))
    for k in range(4):
        K.pendant((0, k * 5.0, 4.0), color=(70, 90, 80), energy=60, ceiling=4.95)
    for sx in (-1, 1):
        for k in range(4):
            K.window((sx * 6.9, k * 5.0, 3.7), 2.4, 1.0, 'city', yaw=math.radians(-90 * sx), seed=seed + k)
    K.motes((-3, 3, -2, length - 6, 0.5, 3.5), n=50, seed=seed)


def ultra_hand(T, loc, t0=None, t1=None, n=6, link=0.16, yaw=0.0, open_ang=70, ext_ang=18, name='uhand', parent=None):
    """The extending toy arm (lazy tongs): crossed white bars between a red handle and blue grip cups; between t0 and
    t1 it shoots out along +X (before yaw)."""
    root = T._link(bpy.data.objects.new(name, None), parent)
    root.location = loc
    root.rotation_euler = (0, 0, yaw)
    T.prop('uhandle', T._box((0.12, 0.04, 0.08), bevel=0.01), (216, 56, 42), loc=(-0.06, 0, 0), parent=root, ol=0.004)
    T.prop('ugrip', T._box((0.04, 0.035, 0.14), off=(0, 0, -0.07), bevel=0.01), (216, 56, 42), loc=(-0.1, 0, -0.02), parent=root, ol=0.004)
    bars = []
    for i in range(n):
        for side in (-1, 1):
            b = T.prop('ubar', T._box((link, 0.012, 0.016)), (246, 246, 240), parent=root, ol=0.002)
            b.rotation_mode = 'XYZ'
            bars.append((i, side, b))
    cups = [T.prop('ucup', T._cyl(0.03, 0.03, 12, r2=0.045, axis='X'), (63, 143, 216), parent=root, ol=0.003) for _ in (0, 1)]

    def pose(t, ang):
        a = math.radians(ang)
        dx = link * math.cos(a)
        for i, side, b in bars:
            b.location = ((i + 0.5) * dx, (side * 0.012), 0)
            b.rotation_euler = (0, side * a, 0)
            if t is not None:
                T.key(b, 'location', t, b.location.copy())
                T.key(b, 'rotation_euler', t, b.rotation_euler.copy())
        tip = n * dx
        for k, cp in enumerate(cups):
            cp.location = (tip + 0.02, 0, (k * 2 - 1) * link * math.sin(a) * 0.5)
            if t is not None:
                T.key(cp, 'location', t, cp.location.copy())
    if t0 is None:
        pose(None, ext_ang)
    else:
        pose(t0, open_ang)
        pose(t1, ext_ang)
    return root


def handheld3d(loc, s=1.0, yaw=0.0, tilt=0.0, parent=None, screen_on=True):
    """A grey handheld game (generic): a tall rounded body, a green-grey screen, a cross pad, two buttons. Faces -Y."""
    root = T._link(bpy.data.objects.new('handheld', None), parent)
    root.location = loc
    root.rotation_euler = (tilt, 0, yaw)
    root.scale = (s, s, s)
    T.prop('hbody', T._box((0.09, 0.03, 0.148), bevel=0.008), (200, 196, 188), parent=root, ol=0.003, rough=0.45)
    T.prop('hbezel', T._box((0.074, 0.004, 0.058)), (70, 70, 80), loc=(0, -0.0155, 0.035), parent=root, ol=0.001)
    T.prop('hscreen', T._box((0.05, 0.004, 0.044)), (140, 160, 90), loc=(0, -0.0175, 0.035), parent=root, ol=0.0,
           mat=T.flat('hscreen', (150, 172, 96), 1.2 if screen_on else 0.2))
    T.prop('hdpadh', T._box((0.024, 0.006, 0.008)), (40, 40, 44), loc=(-0.022, -0.017, -0.03), parent=root, ol=0.001)
    T.prop('hdpadv', T._box((0.008, 0.006, 0.024)), (40, 40, 44), loc=(-0.022, -0.017, -0.03), parent=root, ol=0.001)
    for dx, dz in ((0.018, -0.026), (0.03, -0.018)):
        T.prop('hbtn', T._cyl(0.006, 0.006, 10, axis='Y'), (200, 44, 40), loc=(dx, -0.017, dz), parent=root, ol=0.001)
    return root


def tower(loc, w=14, d=14, h=40, sign='NINTENDO', color=(240, 240, 236), glass=(150, 190, 220)):
    """A modern white headquarters tower with bands of glass and a red name sign on top. Faces -Y."""
    x, y, z = loc
    T.prop('tbody', T._box((w, d, h), off=(0, 0, h / 2)), color, loc=loc, ol=0.02, rough=0.4)
    gm = shared('towerglass', glass, rough=0.08)
    for k in range(int(h / 3.2)):
        T.prop('tband', T._box((w + 0.04, d + 0.04, 1.6), off=(0, 0, 0.8)), glass, loc=(x, y, z + 1.4 + k * 3.2), ol=0.0, mat=gm)
    T.picture('tsign', paint2d.sign(sign, 1400, 360, bg=(216, 30, 40), fg=(255, 255, 255), border=(216, 30, 40)), w * 0.7, w * 0.18,
              loc=(x, y - d / 2 - 0.05, z + h - 2.4), emit=0.5, thick=0.1)


# ---- Thanksgiving: a feast, Mary's lamb, a schoolhouse, a writer's study, a print shop, a president's office,
# a Civil War field, a torn map, a proclamation portico, a table that runs to the horizon ----
TG_TABLE_Z = 0.78   # the dining table's cloth top
TG_DESK_Z = 0.8     # Sarah's writing desk top


def _canvas(name, key, w, h, draw, bg=(0, 0, 0, 0)):
    """A cached PIL picture: draw(im, d) paints it once per key; returns its path."""
    from PIL import Image, ImageDraw
    import os
    k = paint2d._key([name] + list(key))
    os.makedirs(paint2d.CACHE, exist_ok=True)
    path = os.path.join(paint2d.CACHE, f'{name}-{k}.png')
    if not os.path.exists(path):
        im = Image.new('RGBA', (w, h), bg)
        draw(im, ImageDraw.Draw(im))
        im.save(path)
    return path


def _prism(pts, depth, off=(0, 0, 0)):
    """A flat polygon [(x, z)…] in the XZ plane pushed `depth` along Y: gables, tents, a pediment."""
    def b(bm):
        f = [bm.verts.new((x + off[0], -depth / 2 + off[1], z + off[2])) for x, z in pts]
        k = [bm.verts.new((x + off[0], depth / 2 + off[1], z + off[2])) for x, z in pts]
        bm.faces.new(f)
        bm.faces.new(k[::-1])
        for i in range(len(pts)):
            j = (i + 1) % len(pts)
            bm.faces.new((f[i], f[j], k[j], k[i]))
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    return b


def _star(d, cx, cy, r, fill):
    pts = []
    for i in range(10):
        a = -math.pi / 2 + i * math.pi / 5
        rr = r if i % 2 == 0 else r * 0.42
        pts.append((cx + rr * math.cos(a), cy + rr * math.sin(a)))
    d.polygon(pts, fill=fill)


def letter_img(to='THE PRESIDENT', sub='WASHINGTON', w=900, h=560):
    """An envelope: cream paper, the flap's fold, a stamp, the address in ink, a red wax seal."""
    def draw(im, d):
        d.rectangle([0, 0, w - 1, h - 1], fill=(242, 230, 198, 255), outline=(150, 120, 80, 255), width=8)
        d.line([(8, 8), (w / 2, h * 0.42), (w - 8, 8)], fill=(206, 186, 146, 255), width=5)
        d.rectangle([w - 170, 30, w - 40, 180], fill=(196, 64, 50, 255), outline=(120, 30, 24, 255), width=5)
        d.ellipse([w - 140, 62, w - 70, 148], fill=(240, 220, 190, 255))
        f = paint2d._fit(d, to, paint2d.FONT_SIGN, w * 0.74, 96)
        d.text((w * 0.5, h * 0.62), to, font=f, fill=(40, 32, 60, 255), anchor='mm')
        if sub:
            f2 = paint2d._fit(d, sub, paint2d.FONT_BOLD, w * 0.56, 42)
            d.text((w * 0.5, h * 0.81), sub, font=f2, fill=(70, 60, 80, 255), anchor='mm')
        d.ellipse([46, h - 170, 156, h - 60], fill=(176, 30, 36, 255), outline=(120, 16, 20, 255), width=6)
        d.text((101, h - 115), 'H', font=paint2d._font(paint2d.FONT_SIGN, 60), fill=(226, 130, 120, 255), anchor='mm')
    return _canvas('tgletter', [to, sub, w, h, 2], w, h, draw)


def page_img(head='DEAR MR. PRESIDENT,', foot='SARAH J. HALE', w=700, h=900, seed=1):
    """A handwritten letter: a heading, wavy lines of ink, a signature."""
    def draw(im, d):
        d.rectangle([0, 0, w - 1, h - 1], fill=(246, 238, 214, 255), outline=(200, 180, 140, 255), width=6)
        f = paint2d._fit(d, head, paint2d.FONT_SIGN, w * 0.8, 60)
        d.text((60, 80), head, font=f, fill=(40, 34, 70, 255), anchor='lm')
        rnd = random.Random(seed)
        for i in range(13):
            y = 170 + i * 46
            x, pts = 60 + (40 if i == 0 else 0), []
            end = w - 60 - (rnd.uniform(0, 260) if i in (5, 12) else rnd.uniform(0, 40))
            while x < end:
                pts.append((x, y + math.sin(x * 0.09 + i) * 7 + rnd.uniform(-3, 3)))
                x += 9
            d.line(pts, fill=(50, 44, 90, 255), width=4)
        f2 = paint2d._fit(d, foot, paint2d.FONT_SIGN, w * 0.5, 56)
        d.text((w - 60, h - 70), foot, font=f2, fill=(40, 34, 70, 255), anchor='rm')
    return _canvas('tgpage', [head, foot, w, h, seed, 1], w, h, draw)


def newsprint_img(head='THE DAILY NEWS', w=420, h=560, seed=1):
    """A plain newspaper page: masthead, a headline bar, a picture box and columns of grey print."""
    def draw(im, d):
        rnd = random.Random(seed)
        d.rectangle([0, 0, w - 1, h - 1], fill=(238, 232, 214, 255), outline=(200, 190, 166, 255), width=3)
        f = paint2d._fit(d, head, paint2d.FONT_SIGN, w * 0.86, 46)
        d.text((w / 2, 34), head, font=f, fill=(30, 28, 26, 255), anchor='mm')
        d.line([(16, 62), (w - 16, 62)], fill=(30, 28, 26, 255), width=3)
        d.rectangle([16, 72, w - 16, 104], fill=(60, 56, 52, 255))
        d.rectangle([w * 0.52, 118, w - 16, 250], fill=(170, 164, 150, 255), outline=(60, 56, 52, 255), width=2)
        cols = 3
        cw = (w - 32 - (cols - 1) * 10) / cols
        for c in range(cols):
            x0 = 16 + c * (cw + 10)
            y = 118
            while y < h - 20:
                if c == 2 and y < 256 or (c == 1 and y < 256 and x0 + cw > w * 0.52):
                    y += 10
                    continue
                d.line([(x0, y), (x0 + cw * rnd.uniform(0.75, 1.0), y)], fill=(120, 116, 108, 255), width=3)
                y += 10
    return _canvas('newsprint', [head, w, h, seed], w, h, draw)


def blowing_paper(T, t0, t1, a, b, seed=1, period=2.6, head='THE DAILY NEWS', size=(0.42, 0.56), name='paper'):
    """A loose newspaper page tumbling along the ground from a to b in the wind, again and again
    (living air for streets; t0 … t1 is the shot)."""
    rnd = random.Random(seed)
    root = T._link(bpy.data.objects.new(name, None))
    sheet = T.picture(name + 'sheet', newsprint_img(head, seed=seed), size[0], size[1], loc=(0, 0, 0), parent=root, thick=0.002)
    sheet.visible_shadow = True
    A, B = Vector(a), Vector(b)
    off = rnd.uniform(0, period)
    t = t0 - off
    while t < t1 + period:
        for k in range(9):
            u = k / 8
            p = A.lerp(B, u)
            hop = abs(math.sin(u * math.pi * 3 + seed)) * 0.55 * (1 - abs(u - 0.5))
            T.key(root, 'location', t + u * period, (p.x, p.y, 0.06 + hop), 'LINEAR')
            T.key(sheet, 'rotation_euler', t + u * period, (math.radians(90) * math.sin(u * 7.0 + seed) - math.radians(60),
                                                              u * math.tau * 1.5, math.sin(u * 5.0) * 0.8), 'LINEAR')
        t += period
    return root


def month_img(month='NOVEMBER', year=1863, w=900, h=1000):
    """A wall calendar page: the month, the year and the grid of days (Sunday first)."""
    import calendar as cal
    def draw(im, d):
        d.rectangle([0, 0, w - 1, h - 1], fill=(250, 246, 234, 255), outline=(120, 30, 26, 255), width=10)
        d.rectangle([0, 0, w - 1, 200], fill=(170, 40, 34, 255))
        d.text((w / 2, 100), f'{month} {year}', font=paint2d._fit(d, f'{month} {year}', paint2d.FONT_SIGN, w * 0.86, 120),
               fill=(250, 240, 220, 255), anchor='mm')
        cw, top = (w - 40) / 7, 230
        for i, dn in enumerate('SMTWTFS'):
            d.text((20 + cw * (i + 0.5), top + 30), dn, font=paint2d._font(paint2d.FONT_SIGN, 48), fill=(120, 30, 26, 255), anchor='mm')
        mi = list(cal.month_name).index(month.capitalize())
        first, n = cal.monthrange(year, mi)
        col = (first + 1) % 7
        row = 0
        rh = (h - top - 90) / 6
        for day in range(1, n + 1):
            x, y = 20 + cw * (col + 0.5), top + 90 + rh * (row + 0.5)
            d.text((x, y), str(day), font=paint2d._font(paint2d.FONT_SIGN, 62), fill=(40, 34, 30, 255), anchor='mm')
            col += 1
            if col == 7:
                col, row = 0, row + 1
    return _canvas('tgmonth', [month, year, w, h, 1], w, h, draw)


def month_cell(month='NOVEMBER', year=1863, day=26, w=0.9, h=1.0):
    """Where `day` sits on month_img(), in metres from the page's centre (x right, z up)."""
    import calendar as cal
    mi = list(cal.month_name).index(month.capitalize())
    first, _ = cal.monthrange(year, mi)
    idx = (first + 1) % 7 + day - 1
    col, row = idx % 7, idx // 7
    W, H, top = 900, 1000, 230
    cw, rh = (W - 40) / 7, (H - top - 90) / 6
    px, py = 20 + cw * (col + 0.5), top + 90 + rh * (row + 0.5)
    return ((px / W - 0.5) * w, (0.5 - py / H) * h)


def ring_img(color=(214, 30, 30), w=400, h=320):
    """A hand-drawn red pen circle (transparent inside)."""
    def draw(im, d):
        for k in range(3):
            d.ellipse([20 + k * 6, 24 - k * 4, w - 24 + k * 4, h - 20 - k * 3], outline=color + (255,), width=16)
    return _canvas('tgring', [list(color), w, h, 1], w, h, draw)


def flag_img(stars=34, w=1300, h=690):
    """The Stars and Stripes of the 1860s: 13 stripes, a blue field of stars."""
    def draw(im, d):
        sh = h / 13
        for i in range(13):
            d.rectangle([0, i * sh, w, (i + 1) * sh], fill=(178, 34, 52, 255) if i % 2 == 0 else (250, 248, 244, 255))
        cw, chh = w * 0.4, sh * 7
        d.rectangle([0, 0, cw, chh], fill=(60, 59, 110, 255))
        rows = [6, 5, 6, 5, 6, 6] if stars == 34 else [6, 5, 6, 5, 6, 5, 6, 5, 6][:5]
        for r, nr in enumerate(rows):
            for c in range(nr):
                x = cw * (c + (0.5 if nr == 6 else 1.0)) / 6.0
                y = chh * (r + 0.6) / (len(rows) + 0.2)
                _star(d, x, y, chh * 0.055, (250, 248, 244, 255))
    return _canvas('tgflag', [stars, w, h, 1], w, h, draw)


US_OUTLINE = [(-124.7, 48.4), (-123.0, 49.0), (-95.2, 49.0), (-95.2, 49.4), (-89.6, 48.0), (-84.8, 46.5), (-82.5, 45.3), (-82.4, 43.0),
              (-79.0, 43.3), (-76.5, 44.2), (-74.7, 45.0), (-71.5, 45.0), (-70.0, 46.7), (-69.2, 47.4), (-67.8, 47.1), (-67.0, 44.8),
              (-70.2, 43.6), (-70.6, 42.6), (-70.0, 41.8), (-71.9, 41.3), (-73.9, 40.6), (-74.1, 39.7), (-75.0, 38.9), (-75.6, 37.9),
              (-76.0, 37.0), (-75.5, 35.3), (-77.0, 34.6), (-79.0, 33.4), (-81.0, 32.0), (-81.4, 30.6), (-80.6, 28.4), (-80.0, 26.7),
              (-80.4, 25.2), (-81.8, 26.1), (-82.8, 27.9), (-83.6, 29.9), (-85.3, 29.7), (-87.6, 30.3), (-89.6, 30.2), (-89.4, 29.0),
              (-90.8, 29.1), (-93.8, 29.7), (-95.0, 29.2), (-97.3, 27.6), (-97.4, 26.0), (-99.2, 26.5), (-101.4, 29.8), (-103.1, 29.0),
              (-104.7, 29.9), (-106.5, 31.8), (-108.2, 31.3), (-111.1, 31.3), (-114.8, 32.5), (-117.1, 32.5), (-118.5, 34.0),
              (-120.6, 34.6), (-121.9, 36.6), (-122.5, 37.8), (-123.8, 39.8), (-124.2, 41.9), (-124.5, 43.0), (-124.0, 46.2)]


def us_map_img(half=None, w=1600, h=1000):
    """A parchment map of the United States. half 'N' or 'S': only that side of a jagged tear along about 36.5° N
    (the line the war split the country on, roughly), labelled NORTH / SOUTH."""
    from PIL import Image, ImageDraw
    def P(lon, lat):
        return (60 + (lon + 125.5) / 59.5 * (w - 120), 60 + (49.8 - lat) / 25.0 * (h - 120))
    def draw(im, d):
        poly = [P(*p) for p in US_OUTLINE]
        d.polygon(poly, fill=(226, 206, 160, 255))
        rnd = random.Random(4)
        for lon in range(-120, -70, 6):  # faint state lines
            d.line([P(lon + rnd.uniform(-1, 1), 49), P(lon + rnd.uniform(-1, 1), 30)], fill=(196, 170, 120, 255), width=3)
        for lat in range(32, 48, 4):
            d.line([P(-124, lat + rnd.uniform(-0.5, 0.5)), P(-68, lat + rnd.uniform(-0.5, 0.5))], fill=(196, 170, 120, 255), width=3)
        mask = Image.new('L', (w, h), 0)
        md = ImageDraw.Draw(mask)
        md.polygon(poly, fill=255)
        im.putalpha(mask)
        d = ImageDraw.Draw(im)
        d.line(poly + [poly[0]], fill=(90, 60, 30, 255), width=7)
        if half:
            tear, x = [], 0
            rr = random.Random(9)
            while x <= w:
                tear.append((x, P(-100, 36.5)[1] + rr.uniform(-26, 26) + (x - w / 2) * 0.03))
                x += rr.uniform(30, 60)
            keep = tear + ([(w, 0), (0, 0)] if half == 'N' else [(w, h), (0, h)])
            km = Image.new('L', (w, h), 0)
            ImageDraw.Draw(km).polygon(keep, fill=255)
            from PIL import ImageChops
            im.putalpha(ImageChops.multiply(im.getchannel('A'), km))
            d = ImageDraw.Draw(im)
            d.line(tear, fill=(140, 110, 70, 255), width=5)
            word, at = ('NORTH', P(-92, 42.5)) if half == 'N' else ('SOUTH', P(-88, 32.5))
            d.text(at, word, font=paint2d._font(paint2d.FONT_SIGN, 150), fill=(150, 30, 30, 255) if half == 'S' else (40, 50, 110, 255), anchor='mm')
        else:
            d.text(P(-96, 39), 'UNITED STATES', font=paint2d._font(paint2d.FONT_SIGN, 110), fill=(90, 60, 30, 255), anchor='mm')
    return _canvas('tgmap', [half, w, h, 3], w, h, draw)


def magazine_img(title="LADY'S BOOK", sub='PHILADELPHIA  1860', w=600, h=800, tint=(196, 60, 70)):
    """A 19th-century magazine cover: a double border, the title, an engraved lady in an oval, flowers."""
    def draw(im, d):
        d.rectangle([0, 0, w - 1, h - 1], fill=(244, 234, 210, 255))
        d.rectangle([16, 16, w - 17, h - 17], outline=tint + (255,), width=10)
        d.rectangle([34, 34, w - 35, h - 35], outline=(60, 44, 34, 255), width=3)
        d.text((w / 2, 110), title, font=paint2d._fit(d, title, paint2d.FONT_SIGN, w * 0.8, 96), fill=(60, 34, 30, 255), anchor='mm')
        d.ellipse([110, 190, w - 110, h - 150], fill=(232, 218, 190, 255), outline=(60, 44, 34, 255), width=6)
        cx, cy = w / 2, h / 2 + 30
        d.polygon([(cx - 26, cy - 60), (cx + 26, cy - 60), (cx + 120, cy + 170), (cx - 120, cy + 170)], fill=tint + (255,), outline=(60, 44, 34, 255))
        d.ellipse([cx - 40, cy - 150, cx + 40, cy - 66], fill=(240, 214, 190, 255), outline=(60, 44, 34, 255), width=4)
        d.ellipse([cx - 44, cy - 160, cx + 44, cy - 110], fill=(70, 46, 34, 255))
        for k in range(7):
            a = k * 2 * math.pi / 7
            fx, fy = w / 2 + 210 * math.cos(a), h / 2 + 10 + 270 * math.sin(a)
            d.ellipse([fx - 16, fy - 16, fx + 16, fy + 16], fill=(226, 120, 140, 255), outline=(60, 44, 34, 255), width=2)
        d.text((w / 2, h - 90), sub, font=paint2d._fit(d, sub, paint2d.FONT_BOLD, w * 0.7, 34), fill=(60, 34, 30, 255), anchor='mm')
    return _canvas('tgmag', [title, sub, w, h, list(tint), 1], w, h, draw)


def bunting_img(w=900, h=420):
    """A red-white-blue half-fan of bunting (transparent around it)."""
    def draw(im, d):
        for i, c in enumerate(((178, 34, 52), (250, 248, 244), (60, 59, 110))):
            r = w / 2 - i * 60
            d.pieslice([w / 2 - r, -r, w / 2 + r, r], 0, 180, fill=c + (255,))
        d.pieslice([w / 2 - 70, -70, w / 2 + 70, 70], 0, 180, fill=(220, 180, 60, 255))
    return _canvas('tgbunting', [w, h, 1], w, h, draw)


def candle(T, loc, h=0.24, parent=None, holder=True, light=0.0, name='candle'):
    """A white candle in a brass stick with a lit flame (light > 0 adds a small warm lamp)."""
    x, y, z = loc
    if holder:
        brass = shared('brass', (200, 160, 70), rough=0.25)
        T.prop('stickbase', T._cyl(0.06, 0.02, 16, off=(0, 0, 0.01)), (200, 160, 70), loc=loc, parent=parent, ol=0.002, mat=brass)
        T.prop('stick', T._cyl(0.016, 0.12, 10, off=(0, 0, 0.07)), (200, 160, 70), loc=loc, parent=parent, ol=0.002, mat=brass)
        T.prop('stickcup', T._cyl(0.03, 0.02, 12, off=(0, 0, 0.13)), (200, 160, 70), loc=loc, parent=parent, ol=0.002, mat=brass)
        z += 0.14
    T.prop(name, T._cyl(0.015, h, 12, off=(0, 0, h / 2)), (248, 244, 232), loc=(x, y, z), parent=parent, ol=0.002, rough=0.4)
    T.mesh('flame', T._sphere(0.013, scale=(1, 1, 2.1), taper=0.6), T.flat('candleflame', (255, 190, 80), 8.0), loc=(x, y, z + h + 0.025), parent=parent)
    if light:
        T.lamp((x, y - 0.05, z + h + 0.08), light, (255, 180, 100), 0.05)


def roast_turkey(T, loc, s=1.0, parent=None, simple=False):
    """A glazed roast turkey on a blue-rimmed platter, drumsticks up in paper frills, parsley and orange slices."""
    root = T._link(bpy.data.objects.new('turkey', None), parent)
    root.location = loc
    root.scale = (s, s, s)
    T.prop('platter', T._cyl(0.36, 0.025, 40, r2=0.3, off=(0, 0, 0.012)), (246, 244, 236), parent=root, ol=0.003, rough=0.15)
    T.prop('platrim', T._cyl(0.37, 0.012, 40, off=(0, 0, 0.022)), (63, 90, 150), parent=root, ol=0.0, rough=0.2)
    skin = shared('roastskin', (200, 118, 46), rough=0.3, tex='noise', color2=(158, 80, 28), scale=10)
    T.prop('tbody', T._sphere(0.2, scale=(1.25, 1.0, 0.72), seg=28, rings=14), (200, 118, 46), loc=(0, 0, 0.14), parent=root, ol=0.006, mat=skin)
    if simple:
        return root
    for sy in (-1, 1):
        T.prop('breast', T._sphere(0.14, scale=(1.3, 0.75, 0.75), seg=20, rings=10), (206, 126, 52), loc=(0.02, sy * 0.07, 0.2), parent=root, ol=0.0, mat=skin)
        T.prop('thigh', T._sphere(0.09, scale=(1.3, 0.9, 0.9), seg=18, rings=10), (196, 110, 42), loc=(0.13, sy * 0.17, 0.11), parent=root, ol=0.004, mat=skin)
        T.prop('drum', T._cyl(0.05, 0.17, 12, r2=0.024, axis='X'), (190, 104, 40), loc=(0.25, sy * 0.18, 0.15), rot=(0, -0.55, 0), parent=root, ol=0.004, mat=skin)
        T.prop('bone', T._cyl(0.013, 0.05, 8, axis='X'), (240, 232, 214), loc=(0.33, sy * 0.18, 0.2), rot=(0, -0.55, 0), parent=root, ol=0.002)
        T.prop('frill', T._cyl(0.024, 0.04, 12, axis='X'), (250, 250, 250), loc=(0.36, sy * 0.18, 0.22), rot=(0, -0.55, 0), parent=root, ol=0.002)
        T.prop('wing', T._sphere(0.07, scale=(1.4, 0.7, 0.8), seg=14, rings=8), (186, 100, 38), loc=(-0.08, sy * 0.19, 0.12), parent=root, ol=0.004, mat=skin)
    rnd = random.Random(5)
    for k in range(10):
        a = k * 2 * math.pi / 10 + 0.2
        T.prop('parsley', T._ico(0.035, 1, 0.3, seed=k), (70, 150, 60), loc=(0.3 * math.cos(a), 0.27 * math.sin(a), 0.04), parent=root, ol=0.002)
        if k % 2:
            T.prop('orange', T._cyl(0.035, 0.012, 14), (255, 150, 40), loc=(0.31 * math.cos(a + 0.3), 0.28 * math.sin(a + 0.3), 0.03),
                   rot=(rnd.uniform(-0.3, 0.3), 0.4, 0), parent=root, ol=0.002)
        else:
            T.prop('berry', T._sphere(0.012, seg=8, rings=5), (190, 20, 40), loc=(0.27 * math.cos(a + 0.4), 0.24 * math.sin(a + 0.4), 0.035), parent=root, ol=0.0)
    return root


def pie(T, loc, s=1.0, parent=None):
    """A pumpkin pie: a crimped golden crust, orange filling, a dollop of cream."""
    root = T._link(bpy.data.objects.new('pie', None), parent)
    root.location = loc
    root.scale = (s, s, s)
    crust = shared('crust', (216, 168, 100), rough=0.6, tex='noise', color2=(190, 140, 80), scale=20)
    T.prop('pietin', T._cyl(0.15, 0.045, 32, r2=0.13, off=(0, 0, 0.022)), (216, 168, 100), parent=root, ol=0.003, mat=crust)
    T.prop('filling', T._cyl(0.136, 0.01, 32), (210, 118, 38), loc=(0, 0, 0.046), parent=root, ol=0.0, rough=0.35)
    for k in range(22):
        a = k * 2 * math.pi / 22
        T.prop('crimp', T._sphere(0.018, seg=8, rings=5), (216, 168, 100), loc=(0.143 * math.cos(a), 0.143 * math.sin(a), 0.048), parent=root, ol=0.0, mat=crust)
    T.prop('cream', T._sphere(0.034, scale=(1, 1, 0.8), taper=0.4, seg=12, rings=8), (252, 250, 244), loc=(0, 0, 0.06), parent=root, ol=0.002, rough=0.3)
    return root


def pumpkin(T, loc, s=1.0, color=(240, 130, 30), parent=None, seed=0):
    """A ribbed pumpkin with a curly stem."""
    root = T._link(bpy.data.objects.new('pumpkin', None), parent)
    root.location = loc
    root.scale = (s, s, s)
    for k in range(8):
        a = k * 2 * math.pi / 8
        T.prop('rib', T._sphere(0.07, scale=(0.75, 0.75, 1.0), seg=14, rings=8), color, loc=(0.045 * math.cos(a), 0.045 * math.sin(a), 0.07), parent=root,
               ol=0.003, tex='noise', color2=tuple(int(v * 0.85) for v in color), scale=8)
    T.prop('pstem', T._cyl(0.012, 0.05, 8, r2=0.008, off=(0, 0, 0.025)), (100, 110, 50), loc=(0, 0, 0.135), rot=(0.3, 0.2, 0), parent=root, ol=0.002)
    return root


def lamb(T, loc, s=1.0, yaw=0.0, path=None, t0=None, t1=None, name='lamb', parent=None, step=0.22):
    """Mary's little lamb: a fleece of white puffs, a dark face with floppy ears and big eyes, thin legs; it faces +X.
    path [(x, y), …] with t0…t1: it trots along it (a bob and a leg swing every step), turned the way it goes."""
    root = T._link(bpy.data.objects.new(name, None), parent)
    root.location = loc
    root.scale = (s, s, s)
    root.rotation_euler = (0, 0, yaw)
    body = T._link(bpy.data.objects.new(name + '.body', None), root)
    wool = shared('fleece', (250, 247, 238), rough=0.95, tex='noise', color2=(228, 222, 208), scale=18)
    face = shared('lambface', (64, 56, 54), rough=0.6)
    T.prop('fleececore', T._sphere(0.2, scale=(1.35, 0.9, 0.85), seg=20, rings=10), (250, 247, 238), loc=(0, 0, 0.44), parent=body, ol=0.0, mat=wool)
    rnd = random.Random(11)
    for i in range(22):
        u, v = rnd.uniform(0, 2 * math.pi), rnd.uniform(-0.9, 1.0)
        x, y, z = 0.25 * math.cos(u) * math.sqrt(1 - v * v), 0.17 * math.sin(u) * math.sqrt(1 - v * v), 0.44 + 0.16 * v
        T.prop('puff', T._ico(0.075 * rnd.uniform(0.8, 1.2), 2, 0.1, seed=i), (250, 247, 238), loc=(x, y, z), parent=body, ol=0.004, mat=wool)
    T.prop('tail', T._ico(0.05, 2, 0.1, seed=3), (250, 247, 238), loc=(-0.3, 0, 0.5), parent=body, ol=0.004, mat=wool)
    T.prop('head', T._sphere(0.085, scale=(1.3, 0.9, 1.0), seg=20, rings=10), (64, 56, 54), loc=(0.3, 0, 0.57), parent=body, ol=0.005, mat=face)
    T.prop('topknot', T._ico(0.06, 2, 0.12, seed=8), (250, 247, 238), loc=(0.27, 0, 0.66), parent=body, ol=0.004, mat=wool)
    for sy in (-1, 1):
        T.prop('ear', T._sphere(0.055, scale=(0.45, 1.4, 0.28), seg=12, rings=6), (64, 56, 54), loc=(0.26, sy * 0.11, 0.6), rot=(sy * 0.5, 0, 0),
               parent=body, ol=0.003, mat=face)
        T.prop('eyew', T._sphere(0.03, seg=12, rings=8), (250, 250, 250), loc=(0.37, sy * 0.042, 0.6), parent=body, ol=0.002, rough=0.2)
        T.prop('pupil', T._sphere(0.016, seg=10, rings=6), (20, 18, 18), loc=(0.395, sy * 0.042, 0.6), parent=body, ol=0.0, rough=0.1)
    T.prop('nose', T._sphere(0.016, scale=(0.8, 1.2, 0.8), seg=10, rings=6), (230, 140, 150), loc=(0.405, 0, 0.535), parent=body, ol=0.0)
    legs = []
    for i, (lx, ly) in enumerate(((0.15, 0.08), (0.15, -0.08), (-0.15, 0.08), (-0.15, -0.08))):
        hip = T._link(bpy.data.objects.new(name + '.hip', None), root)
        hip.location = (lx, ly, 0.32)
        T.prop('leg', T._cyl(0.024, 0.3, 10, off=(0, 0, -0.15)), (64, 56, 54), parent=hip, ol=0.003, mat=face)
        T.prop('hoof', T._cyl(0.028, 0.04, 10, off=(0, 0, -0.3)), (30, 26, 26), parent=hip, ol=0.002)
        legs.append((hip, 1 if i in (0, 3) else -1))
    if path and t0 is not None:
        pts = [Vector((p[0], p[1], loc[2])) for p in path]
        n = len(pts) - 1
        for i, p in enumerate(pts):
            T.key(root, 'location', t0 + (t1 - t0) * i / max(1, n), p, 'LINEAR' if 0 < i < n else 'BEZIER')
        d = pts[-1] - pts[0]
        root.rotation_euler = (0, 0, math.atan2(d.y, d.x))
        k, t = 0, t0
        while t <= t1 + 1e-6:
            T.key(body, 'location', t, (0, 0, 0.05 if k % 2 else 0.0), 'BEZIER')
            for hip, ph in legs:
                T.key(hip, 'rotation_euler', t, (0, 0.55 * ph * (1 if k % 2 else -1), 0), 'BEZIER')
            k += 1
            t += step / 2
    return root


def schoolhouse(loc, yaw=0.0, color=(178, 52, 42), sign='SCHOOL'):
    """A little red one-room schoolhouse, its door facing -Y: clapboard walls, white trim, a gabled roof, a belfry with
    a bell, a sign over the door."""
    root = T._link(bpy.data.objects.new('school', None))
    root.location = loc
    root.rotation_euler = (0, 0, yaw)
    T.prop('schoolbody', T._box((4.2, 6.0, 2.8), off=(0, 0, 1.4)), color, parent=root, ol=0.012, tex='siding', color2=tuple(int(v * 0.8) for v in color), scale=8)
    gable = [(-2.1, 0), (2.1, 0), (0, 1.5)]
    for y in (-3.0, 3.0):
        T.prop('gable', _prism(gable, 0.05, off=(0, y, 2.8)), color, parent=root, ol=0.01, tex='siding', color2=tuple(int(v * 0.8) for v in color), scale=8)
    roof = (70, 62, 58)
    for sx in (-1, 1):
        T.prop('sroof', T._box((2.75, 6.6, 0.12)), roof, loc=(sx * 1.13, 0, 3.58), rot=(0, sx * math.atan2(1.5, 2.1), 0), parent=root, ol=0.012, tex='shingles', scale=6)
    white = (245, 240, 228)
    T.prop('door', T._box((1.0, 0.08, 1.9), off=(0, 0, 0.95)), (90, 60, 40), loc=(0, -3.02, 0), parent=root, ol=0.008, tex='wood')
    T.prop('doortrim', T._box((1.3, 0.06, 2.1), off=(0, 0, 1.05)), white, loc=(0, -3.0, 0), parent=root, ol=0.006)
    for x in (-1.5, 1.5):
        T.prop('swin', T._box((0.8, 0.06, 1.0)), (150, 190, 220), loc=(x, -3.02, 1.6), parent=root, ol=0.006, rough=0.1)
        T.prop('swintrim', T._box((1.0, 0.04, 1.2)), white, loc=(x, -3.0, 1.6), parent=root, ol=0.006)
    T.prop('steps', T._box((1.6, 0.6, 0.2), off=(0, 0, 0.1)), (150, 146, 140), loc=(0, -3.3, 0), parent=root, ol=0.006)
    T.prop('belfry', T._box((0.9, 0.9, 0.9), off=(0, 0, 0.45)), white, loc=(0, -1.6, 3.9), parent=root, ol=0.008)
    T.prop('belfroof', T._cyl(0.75, 0.6, 4, r2=0.0, off=(0, 0, 0.3)), roof, loc=(0, -1.6, 4.8), rot=(0, 0, math.pi / 4), parent=root, ol=0.008)
    T.prop('bell', T._cyl(0.12, 0.26, 14, r2=0.22, off=(0, 0, -0.13)), (200, 160, 70), loc=(0, -1.6, 4.65), parent=root, ol=0.004, rough=0.25)
    T.picture('schoolsign', paint2d.sign(sign, 900, 240, bg=white, fg=(40, 30, 25), border=(40, 30, 25)), 1.5, 0.4, loc=(0, -3.06, 2.35), parent=root, thick=0.03)
    return root


def dining_room(T, seed=1, evening=True, feast=True, cold=False, table_y=2.3, people=0):
    """An 1860s dining room; back wall at y = 6 (room 9 × 10 from y = -4): red striped wallpaper over wood panelling,
    a fireplace (x 2.7) with a fire, a window at dusk (x -2.6) with velvet drapes, a china hutch, portraits, a candle
    chandelier. The long table runs along X at y = table_y (cloth top z 0.78): roast turkey at (0, table_y), pies,
    bowls, candles, pumpkins, a place at each seat. feast=False: a bare table with one plate; cold: blue, no fire."""
    T.sky((60, 70, 120), (255, 170, 120), 0.5)
    T.sun(8, -120, 1.2 if not cold else 0.6, (255, 170, 110) if not cold else (170, 190, 255))
    K.room(9, 10, 3.1, wall=(150, 52, 50), floor=(120, 80, 50), floor_tex='wood', at=(0, -3, 0))
    restyle_room(wall=(150, 50, 48) if not cold else (110, 110, 130), stripe=(176, 96, 74) if not cold else (130, 130, 150), tex='stripes', scale=9)
    K.wainscot(9, 10, at=(0, -3, 0), color=(96, 60, 36), rail=(220, 200, 160))
    if cold:
        soft_light(T, 6, 3.1, warm=(190, 205, 255), fill=0.55)
    else:
        soft_light(T, 6, 3.1, warm=(255, 196, 140), fill=0.75 if evening else 1.0)
    T.lamp((0, table_y, 2.4), 60 if not cold else 0, (255, 190, 120), 0.6)
    # the fireplace
    T.prop('chimney', T._box((1.8, 0.5, 1.4), off=(0, 0, 0.7)), (150, 70, 52), loc=(2.7, 5.75, 0), ol=0.008, tex='brick', color2=(120, 56, 40), scale=5)
    T.prop('hearth', T._box((1.0, 0.1, 0.8), off=(0, 0, 0.4)), (26, 20, 18), loc=(2.7, 5.48, 0), ol=0.0)
    T.prop('mantel', T._box((2.1, 0.4, 0.1)), (230, 220, 200), loc=(2.7, 5.6, 1.45), ol=0.006)
    if not cold:
        for k, c in enumerate(((255, 120, 30), (255, 180, 60), (255, 90, 30))):
            T.mesh('fire', T._sphere(0.12 - k * 0.02, scale=(1, 0.6, 2.2), taper=0.7), T.flat('fire%d' % k, c, 6.0), loc=(2.6 + k * 0.12, 5.45, 0.22 + k * 0.02))
        T.lamp((2.7, 5.1, 0.5), 90, (255, 140, 60), 0.3)
    for k in range(3):
        T.prop('log', T._cyl(0.05, 0.6, 10, axis='X'), (80, 50, 30), loc=(2.7, 5.45 - k * 0.04, 0.06 + (k == 2) * 0.08), rot=(0, 0, 0.1 * k), ol=0.003, tex='wood')
    T.prop('mclock', T._box((0.3, 0.16, 0.36), off=(0, 0, 0.18), bevel=0.02), (110, 70, 40), loc=(2.7, 5.6, 1.5), ol=0.004, tex='wood')
    T.prop('mclockface', T._cyl(0.1, 0.01, 20, axis='Y'), (250, 246, 230), loc=(2.7, 5.51, 1.72), ol=0.002)
    candle(T, (2.0, 5.6, 1.5))
    candle(T, (3.4, 5.6, 1.5))
    pumpkin(T, (2.35, 5.6, 1.5), s=0.7)
    K.framed((2.7, 5.88, 2.3), 0.9, 0.6, 'sunset', seed=seed + 2, frame=(200, 160, 70))
    # the window and its drapes
    K.window((-2.6, 5.88, 1.65), 1.4, 1.5, 'sunset' if evening else 'hills', seed=seed + 5, emit=0.9 if not cold else 0.3)
    velvet = shared('velvet', (120, 26, 34), rough=0.9, tex='stripes', color2=(100, 20, 28), scale=30)
    for sx in (-1, 1):
        T.prop('drape', T._box((0.45, 0.12, 2.6), off=(0, 0, -1.3), bevel=0.04), (120, 26, 34), loc=(-2.6 + sx * 0.95, 5.8, 2.9), ol=0.006, mat=velvet)
    T.prop('valance', T._box((2.4, 0.16, 0.3), bevel=0.04), (120, 26, 34), loc=(-2.6, 5.78, 2.75), ol=0.006, mat=velvet)
    # the china hutch on the left wall
    T.prop('hutch', T._box((0.5, 1.8, 2.2), off=(0, 0, 1.1)), (100, 62, 38), loc=(-4.2, 2.8, 0), ol=0.008, tex='wood')
    for r in range(3):
        T.prop('hshelf', T._box((0.05, 1.6, 0.03)), (80, 50, 30), loc=(-3.94, 2.8, 1.1 + r * 0.42), ol=0.0)
        for k in range(4):
            T.prop('hplate', T._cyl(0.15, 0.02, 20, axis='X'), (246, 244, 236), loc=(-3.93, 2.2 + k * 0.4, 1.28 + r * 0.42), rot=(0, 0.2, 0), ol=0.003, rough=0.2)
            T.prop('hplaterim', T._cyl(0.155, 0.01, 20, axis='X'), (63, 90, 150), loc=(-3.935, 2.2 + k * 0.4, 1.28 + r * 0.42), rot=(0, 0.2, 0), ol=0.0)
    K.framed((-4.38, 0.6, 2.0), 0.6, 0.75, 'hills', seed=seed + 7, yaw=math.radians(90), frame=(200, 160, 70))
    K.rug((0, table_y - 0.2, 0.012), 4.6, 2.8, seed=seed + 1)
    # the chandelier
    brass = shared('brass', (200, 160, 70), rough=0.25)
    T.prop('chain', T._cyl(0.012, 0.5, 6, off=(0, 0, 0.25)), (200, 160, 70), loc=(0, table_y, 2.55), ol=0.0, mat=brass)
    T.prop('chring', T._cyl(0.42, 0.04, 24), (200, 160, 70), loc=(0, table_y, 2.5), ol=0.003, mat=brass)
    T.prop('chbowl', T._sphere(0.12, scale=(1, 1, 0.6)), (200, 160, 70), loc=(0, table_y, 2.48), ol=0.003, mat=brass)
    for k in range(6):
        a = k * math.pi / 3
        candle(T, (0.42 * math.cos(a), table_y + 0.42 * math.sin(a), 2.52), h=0.14, holder=False)
    # the table
    cloth = shared('tablecloth', (246, 244, 236), rough=0.7, tex='noise', color2=(234, 232, 222), scale=12)
    wood = shared('tablewood', (110, 70, 44), rough=0.5, tex='wood', scale=6)
    if feast:
        T.prop('tabletop', T._box((3.6, 1.25, 0.04)), (246, 244, 236), loc=(0, table_y, TG_TABLE_Z - 0.02), ol=0.006, mat=cloth)
        T.prop('clothdrop', T._box((3.64, 1.29, 0.3)), (246, 244, 236), loc=(0, table_y, TG_TABLE_Z - 0.17), ol=0.006, mat=cloth)
        T.prop('runner', T._box((3.2, 0.36, 0.006)), (170, 60, 40), loc=(0, table_y, TG_TABLE_Z + 0.003), ol=0.0, tex='stripes', color2=(200, 140, 60), scale=20)
    else:
        T.prop('tabletop', T._box((3.6, 1.25, 0.06)), (110, 70, 44), loc=(0, table_y, TG_TABLE_Z - 0.03), ol=0.006, mat=wood)
        for sx in (-1, 1):
            for sy in (-1, 1):
                T.prop('tleg', T._box((0.08, 0.08, TG_TABLE_Z - 0.04), off=(0, 0, (TG_TABLE_Z - 0.04) / 2)), (90, 56, 34), loc=(sx * 1.6, table_y + sy * 0.5, 0), ol=0.004, mat=wood)
    for k in range(6):  # chairs behind the table and at its ends
        if k < 4:
            cx, cy, yaw = -1.2 + k * 0.8, table_y + 0.95, 0.0
        else:
            cx, cy, yaw = (-2.25, table_y, math.pi / 2) if k == 4 else (2.25, table_y, -math.pi / 2)
        ch = T._link(bpy.data.objects.new('chair', None))
        ch.location = (cx, cy, 0)
        ch.rotation_euler = (0, 0, yaw)
        T.prop('chseat', T._box((0.46, 0.44, 0.05)), (100, 60, 36), loc=(0, 0, 0.46), parent=ch, ol=0.004, mat=wood)
        T.prop('chback', T._box((0.46, 0.05, 0.62), off=(0, 0, 0.31), bevel=0.02), (100, 60, 36), loc=(0, 0.2, 0.48), parent=ch, ol=0.004, mat=wood)
        T.prop('chpad', T._box((0.4, 0.4, 0.04), bevel=0.015), (120, 26, 34), loc=(0, 0, 0.5), parent=ch, ol=0.003, mat=velvet)
        for lx in (-0.2, 0.2):
            for ly in (-0.18, 0.18):
                T.prop('chleg', T._box((0.04, 0.04, 0.46), off=(0, 0, 0.23)), (90, 56, 34), loc=(lx, ly, 0), parent=ch, ol=0.003, mat=wood)
    z = TG_TABLE_Z
    rnd = random.Random(seed)
    for k in range(4):  # a place for everyone: plate, fork, knife, goblet, on both sides
        for sy in (-1, 1):
            if not feast and not (k == 1 and sy == -1):
                continue
            x, y = -1.2 + k * 0.8, table_y + sy * 0.42
            T.prop('plate', T._cyl(0.12, 0.016, 24, r2=0.1, off=(0, 0, 0.008)), (246, 244, 236), loc=(x, y, z), ol=0.002, rough=0.2)
            T.prop('platerim', T._cyl(0.122, 0.006, 24, off=(0, 0, 0.014)), (63, 90, 150), loc=(x, y, z), ol=0.0)
            silver = shared('silver', (210, 212, 216), rough=0.15)
            T.prop('fork', T._box((0.016, 0.16, 0.005)), (210, 212, 216), loc=(x - 0.16, y, z + 0.004), ol=0.001, mat=silver)
            T.prop('knife', T._box((0.016, 0.17, 0.005)), (210, 212, 216), loc=(x + 0.16, y, z + 0.004), ol=0.001, mat=silver)
            if feast:
                T.prop('goblet', T._cyl(0.03, 0.09, 14, r2=0.04, off=(0, 0, 0.12)), (240, 236, 220), loc=(x + 0.14, y - sy * 0.14, z), ol=0.002, mat=glass_mat())
                T.prop('gobstem', T._cyl(0.006, 0.08, 8, off=(0, 0, 0.04)), (240, 236, 220), loc=(x + 0.14, y - sy * 0.14, z), ol=0.0, mat=glass_mat())
                T.prop('food', T._ico(0.05, 1, 0.3, seed=k + sy), rnd.choice(((240, 230, 200), (200, 120, 50), (120, 160, 60))), loc=(x, y, z + 0.025),
                       ol=0.002)
    if not feast:
        T.prop('crust', T._box((0.07, 0.05, 0.03), bevel=0.01), (200, 150, 90), loc=(-0.4, table_y - 0.42, z + 0.03), ol=0.002)
        candle(T, (0.3, table_y, z), h=0.05)
        return
    roast_turkey(T, (0, table_y, z))
    pie(T, (-1.15, table_y + 0.08, z))
    pie(T, (1.2, table_y - 0.05, z), s=0.9)
    for x in (-0.62, 0.62):
        candle(T, (x, table_y + 0.18, z), light=4)
    T.prop('potbowl', T._cyl(0.1, 0.07, 20, r2=0.07, off=(0, 0, 0.035)), (63, 90, 150), loc=(-0.55, table_y - 0.2, z), ol=0.003)
    T.prop('mash', T._sphere(0.09, scale=(1, 1, 0.55)), (250, 244, 220), loc=(-0.55, table_y - 0.2, z + 0.07), ol=0.002, rough=0.5)
    T.prop('butter', T._box((0.03, 0.03, 0.02)), (255, 220, 100), loc=(-0.55, table_y - 0.2, z + 0.12), ol=0.001)
    T.prop('cranbowl', T._cyl(0.08, 0.06, 20, r2=0.06, off=(0, 0, 0.03)), (230, 236, 240), loc=(0.55, table_y - 0.2, z), ol=0.003, mat=glass_mat())
    T.prop('cran', T._cyl(0.07, 0.04, 20, off=(0, 0, 0.04)), (170, 20, 40), loc=(0.55, table_y - 0.2, z), ol=0.0, rough=0.2)
    T.prop('cornplate', T._cyl(0.14, 0.015, 20), (246, 244, 236), loc=(0.95, table_y + 0.2, z + 0.008), ol=0.002)
    for k in range(3):
        T.prop('corn', T._cyl(0.025, 0.16, 12, axis='X'), (250, 200, 60), loc=(0.95, table_y + 0.14 + k * 0.05, z + 0.04), ol=0.002, tex='checker',
               color2=(230, 170, 40), scale=60)
    T.prop('breadbasket', T._cyl(0.13, 0.06, 18, r2=0.1, off=(0, 0, 0.03)), (170, 120, 60), loc=(-0.95, table_y + 0.24, z), ol=0.003, tex='checker',
           color2=(140, 96, 46), scale=40)
    for k in range(5):
        T.prop('roll', T._sphere(0.035, scale=(1.3, 1, 0.8)), (210, 150, 80), loc=(-0.95 + rnd.uniform(-0.06, 0.06), table_y + 0.24 + rnd.uniform(-0.05, 0.05), z + 0.07),
               ol=0.002)
    for k, x in enumerate((-1.55, -0.3, 0.3, 1.6)):
        pumpkin(T, (x, table_y + 0.05 * (k % 2), z), s=0.45 + 0.1 * (k % 2), color=((240, 130, 30), (250, 200, 80), (240, 130, 30), (210, 100, 30))[k])
    for k in range(18):
        T.prop('leaf', T._box((0.05, 0.035, 0.002)), rnd.choice(((210, 70, 30), (240, 150, 40), (180, 50, 30), (220, 180, 50))),
               loc=(rnd.uniform(-1.6, 1.6), table_y + rnd.uniform(-0.15, 0.15), z + 0.008), rot=(0, 0, rnd.uniform(0, 3)), ol=0.0)
    K.motes((-3, 3, 0.0, 5.0, 0.8, 2.6), n=30, seed=seed)


def quill(T, loc, rot=(0, 0, 0), parent=None):
    """A feather pen: a white vane on a thin shaft with a dark nib (its tip at loc)."""
    root = T._link(bpy.data.objects.new('quill', None), parent)
    root.location = loc
    root.rotation_euler = rot
    T.prop('qshaft', T._cyl(0.004, 0.3, 8, off=(0, 0, 0.15)), (236, 226, 200), parent=root, ol=0.001)
    T.prop('qvane', T._sphere(0.05, scale=(0.5, 0.08, 2.4), taper=0.3), (250, 248, 240), loc=(0.012, 0, 0.2), parent=root, ol=0.002, rough=0.8)
    T.prop('qnib', T._cyl(0.004, 0.02, 8, r2=0.0, off=(0, 0, -0.01)), (30, 26, 30), loc=(0, 0, 0.0), rot=(math.pi, 0, 0), parent=root, ol=0.0)
    return root


def study(T, seed=1, night=True, name='SARAH JOSEPHA HALE', crumpled=0, page_head='DEAR MR. PRESIDENT,', page_to='THE PRESIDENT'):
    """Sarah Hale's writing room; back wall at y = 5 (room 8 × 9 from y = -4): shelves of books, a window, a writing
    desk along X at y = 2.2 (top z 0.8) with a candle, inkwell, quill, letters, an open magazine and a brass nameplate
    on its front; a globe, a wall clock, portraits, a rug. Sarah stands behind it at about (0, 2.85).
    crumpled: balls of paper on the floor (drafts)."""
    T.sky((40, 50, 90), (120, 110, 150), 0.3 if night else 0.7)
    T.sun(20, -130, 0.5 if night else 2.2, (150, 170, 255) if night else (255, 230, 200))
    K.room(8, 9, 3.0, wall=(80, 100, 90), floor=(110, 74, 48), floor_tex='wood', at=(0, -3, 0))
    restyle_room(wall=(70, 96, 84), stripe=(84, 112, 98), tex='stripes', scale=12)
    K.wainscot(8, 9, at=(0, -3, 0), color=(90, 56, 34), rail=(200, 180, 140))
    soft_light(T, 5, 3.0, warm=(255, 200, 140), fill=0.42 if night else 0.9)
    wood = shared('deskwood', (104, 64, 38), rough=0.5, tex='wood', scale=6)
    # bookshelves on the back wall, either side of the window
    rnd = random.Random(seed)
    book_cols = ((140, 40, 36), (40, 70, 110), (60, 100, 60), (170, 130, 60), (90, 50, 80), (180, 160, 120), (50, 40, 36))
    for x0 in (-2.6, 2.6):
        T.prop('bookcase', T._box((2.2, 0.4, 2.7), off=(0, 0, 1.35)), (90, 56, 34), loc=(x0, 4.7, 0), ol=0.008, mat=wood)
        for r in range(5):
            z0 = 0.15 + r * 0.52
            T.prop('bshelf', T._box((2.1, 0.36, 0.03)), (80, 50, 30), loc=(x0, 4.55, z0), ol=0.0)
            x = x0 - 0.98
            while x < x0 + 0.95:
                bw, bh = rnd.uniform(0.04, 0.09), rnd.uniform(0.3, 0.44)
                lean = rnd.uniform(-0.12, 0.12) if rnd.random() < 0.1 else 0.0
                T.prop('book', T._box((bw, 0.26, bh), off=(0, 0, bh / 2)), rnd.choice(book_cols), loc=(x + bw / 2, 4.5, z0 + 0.015), rot=(0, lean, 0), ol=0.002,
                       rough=0.6)
                x += bw + 0.004
    K.window((0, 4.88, 1.75), 1.2, 1.4, 'sunset' if not night else 'hills', seed=seed + 3, emit=0.25 if night else 1.0)
    if night:
        T.lamp((0, 4.3, 2.2), 30, (140, 160, 255), 1.2, kind='AREA')
    for sx in (-1, 1):
        T.prop('sdrape', T._box((0.35, 0.1, 2.3), off=(0, 0, -1.15), bevel=0.03), (60, 80, 70), loc=(sx * 0.85, 4.8, 2.75), ol=0.005, tex='stripes',
               color2=(70, 92, 80), scale=30)
    # the desk
    dz = TG_DESK_Z
    T.prop('desktop', T._box((1.9, 0.85, 0.05)), (104, 64, 38), loc=(0, 2.2, dz - 0.025), ol=0.006, mat=wood)
    T.prop('deskfront', T._box((1.85, 0.05, 0.6), off=(0, 0, -0.3)), (96, 58, 34), loc=(0, 1.8, dz - 0.05), ol=0.006, mat=wood)
    for x in (-0.6, 0.6):
        T.prop('drawer', T._box((0.5, 0.02, 0.18)), (110, 70, 42), loc=(x, 1.77, dz - 0.18), ol=0.003, mat=wood)
        T.prop('knob', T._sphere(0.018), (200, 160, 70), loc=(x, 1.75, dz - 0.18), ol=0.001, mat=shared('brass', (200, 160, 70), rough=0.25))
    for x in (-0.9, 0.9):
        T.prop('dleg', T._box((0.06, 0.8, 0.75), off=(0, 0, 0.375)), (90, 56, 34), loc=(x, 2.2, 0), ol=0.004, mat=wood)
    for x0, n in ((-0.82, 5), (0.8, 3)):  # little stacks of books on the desk's back corners
        for k in range(n):
            T.prop('deskbook', T._box((0.22, 0.3, 0.045)), book_cols[(k + n) % len(book_cols)], loc=(x0, 2.45, dz + 0.023 + k * 0.046), rot=(0, 0, rnd.uniform(-0.15, 0.15)),
                   ol=0.002, rough=0.6)
    candle(T, (-0.62, 2.12, dz), light=18)
    T.prop('inkwell', T._cyl(0.04, 0.05, 16, r2=0.03, off=(0, 0, 0.025)), (30, 40, 80), loc=(0.42, 2.2, dz), ol=0.003, rough=0.1)
    T.prop('inkcap', T._cyl(0.022, 0.012, 12, off=(0, 0, 0.056)), (200, 160, 70), loc=(0.42, 2.2, dz), ol=0.0, mat=shared('brass', (200, 160, 70), rough=0.25))
    quill(T, (0.42, 2.2, dz + 0.04), rot=(0.25, 0.3, 0))
    T.picture('letterpage', page_img(page_head, 'SARAH J. HALE', seed=seed), 0.34, 0.44, loc=(0.0, 2.08, dz + 0.004), rot=(math.radians(-90), 0, 0.08), thick=0.002)
    for k in range(5):
        T.picture('envstack', letter_img(page_to, 'WASHINGTON'), 0.24, 0.15, loc=(0.7, 2.0 + k * 0.004, dz + 0.004 + k * 0.004), rot=(math.radians(-90), 0, 0.2 - k * 0.06), thick=0.002)
    T.picture('openmag', magazine_img(), 0.24, 0.32, loc=(-0.3, 2.35, dz + 0.004), rot=(math.radians(-90), 0, -0.3), thick=0.002)
    T.prop('wax', T._box((0.012, 0.09, 0.012)), (176, 30, 36), loc=(-0.15, 1.92, dz + 0.007), rot=(0, 0, 0.4), ol=0.001)
    if name:
        T.picture('nameplate', paint2d.sign(name, 1500, 260, bg=(206, 166, 76), fg=(40, 28, 16), border=(120, 90, 40)), 0.8, 0.14,
                  loc=(0, 1.765, dz - 0.15), thick=0.01)
    for k in range(crumpled):
        T.prop('crumple', T._ico(0.06, 1, 0.35, seed=k), (240, 232, 210), loc=(rnd.uniform(-1.3, 1.3), rnd.uniform(1.0, 2.0), 0.05), ol=0.003, rough=0.9)
    # the room around it
    T.prop('globestand', T._cyl(0.03, 0.8, 10, off=(0, 0, 0.4)), (90, 56, 34), loc=(2.6, 3.0, 0), ol=0.003, mat=wood)
    T.prop('globe', T._sphere(0.25), (90, 140, 170), loc=(2.6, 3.0, 1.05), rot=(0.4, 0, 0), ol=0.004, tex='noise', color2=(200, 180, 120), scale=4)
    wall = T._link(bpy.data.objects.new('clockwall', None))
    wall.location = (-3.86, 2.2, 2.0)
    wall.rotation_euler = (0, 0, math.radians(90))
    K.wall_clock((0, 0, 0), parent=wall)
    K.framed((3.88, 1.6, 1.9), 0.6, 0.75, 'hills', seed=seed + 4, yaw=math.radians(-90), frame=(200, 160, 70))
    K.framed((-3.88, 0.4, 1.8), 0.7, 0.55, 'sunset', seed=seed + 6, yaw=math.radians(90), frame=(200, 160, 70))
    K.rug((0, 2.0, 0.012), 3.2, 2.2, seed=seed + 2)
    T.prop('sidetable', T._cyl(0.25, 0.04, 20), (104, 64, 38), loc=(-2.5, 2.6, 0.65), ol=0.004, mat=wood)
    T.prop('sidepost', T._cyl(0.03, 0.65, 10, off=(0, 0, -0.325)), (90, 56, 34), loc=(-2.5, 2.6, 0.65), ol=0.003, mat=wood)
    T.prop('teacup', T._cyl(0.04, 0.05, 14, r2=0.03, off=(0, 0, 0.025)), (246, 244, 236), loc=(-2.5, 2.6, 0.67), ol=0.002)
    T.prop('saucer', T._cyl(0.07, 0.01, 16), (246, 244, 236), loc=(-2.5, 2.6, 0.67), ol=0.001)
    K.motes((-2.5, 2.5, 0.5, 4.0, 0.8, 2.4), n=30, seed=seed)


def wastebasket(T, loc, n=6, seed=1):
    """A wicker wastebasket overflowing with crumpled letters and opened envelopes."""
    T.prop('basket', T._cyl(0.2, 0.42, 20, r2=0.16, off=(0, 0, 0.21)), (176, 130, 70), loc=loc, ol=0.004, tex='checker', color2=(140, 100, 50), scale=40)
    T.prop('basketin', T._cyl(0.185, 0.02, 20), (40, 30, 20), loc=(loc[0], loc[1], loc[2] + 0.4), ol=0.0)
    rnd = random.Random(seed)
    for k in range(n):
        r = 0.08 + rnd.uniform(-0.015, 0.02)
        h = 0.42 + (k // 4) * 0.09
        if k < 12:
            p = (loc[0] + rnd.uniform(-0.12, 0.12), loc[1] + rnd.uniform(-0.12, 0.12), loc[2] + h)
        else:
            p = (loc[0] + rnd.uniform(-0.6, 0.6), loc[1] + rnd.uniform(-0.6, 0.3), 0.06)
        T.prop('crumple', T._ico(r, 1, 0.35, seed=k + seed * 10), (242, 234, 212), loc=p, ol=0.003, rough=0.9)


def presidents_office(T, seed=1, name='TAYLOR', year='1849', basket=1, letter=True, title='PRESIDENT', month='NOV', flag=True):
    """An 1850s president's office; back wall at y = 6 (room 9 × 10 from y = -4): gold-green wallpaper, two tall windows
    with red drapes (x ±2.4) and the flag between them, a big desk (top z 1.05) at y = 2.8 with a nameplate PRESIDENT
    <name>, an inkstand and Sarah's letter, a wastebasket at (1.45, 2.1) holding `basket` crumpled letters, a
    calendar with the year, a marble bust, a globe, a rug and a chandelier. The president stands at about (0, 3.45)."""
    T.sky((120, 160, 220), (240, 222, 196), 0.8)
    T.sun(35, -120, 2.6, (255, 236, 210))
    K.room(9, 10, 3.6, wall=(196, 186, 140), floor=(120, 80, 50), floor_tex='wood', at=(0, -3, 0))
    restyle_room(wall=(190, 180, 128), stripe=(160, 170, 120), tex='stripes', scale=10)
    K.wainscot(9, 10, at=(0, -3, 0), color=(86, 54, 32), rail=(230, 214, 170), height=1.2)
    soft_light(T, 6, 3.6, warm=(255, 232, 200), fill=1.0)
    velvet = shared('velvet', (120, 26, 34), rough=0.9, tex='stripes', color2=(100, 20, 28), scale=30)
    for x in (-2.4, 2.4):
        K.window((x, 5.88, 1.9), 1.2, 2.0, 'hills', seed=seed + int(x), emit=1.0)
        for sx in (-1, 1):
            T.prop('drape', T._box((0.4, 0.12, 3.2), off=(0, 0, -1.6), bevel=0.04), (120, 26, 34), loc=(x + sx * 0.82, 5.78, 3.4), ol=0.006, mat=velvet)
        T.prop('valance', T._box((2.2, 0.16, 0.34), bevel=0.04), (120, 26, 34), loc=(x, 5.76, 3.25), ol=0.006, mat=velvet)
    if flag:
        T.prop('flagpole', T._cyl(0.025, 2.9, 10, off=(0, 0, 1.45)), (200, 160, 70), loc=(0.85, 5.3, 0), ol=0.003, mat=shared('brass', (200, 160, 70), rough=0.25))
        T.prop('flagknob', T._sphere(0.05), (200, 160, 70), loc=(0.85, 5.3, 2.93), ol=0.002, mat=shared('brass', (200, 160, 70), rough=0.25))
        T.picture('flag', flag_img(), 1.25, 0.66, loc=(0.85 - 0.64, 5.3, 2.45), rot=(0, 0, 0.12), thick=0.004)
        T.prop('flagbase', T._cyl(0.18, 0.08, 16), (200, 160, 70), loc=(0.85, 5.3, 0.04), ol=0.003, mat=shared('brass', (200, 160, 70), rough=0.25))
    K.framed((-0.6, 5.88, 2.3), 0.8, 1.0, 'hills', seed=seed + 9, frame=(200, 160, 70))
    wood = shared('deskwood', (104, 64, 38), rough=0.45, tex='wood', scale=6)
    K.desk((0, 2.8, 0), w=2.4)
    T.picture('nameplate', paint2d.sign(f'{title}\n{name}', 1200, 380, bg=(206, 166, 76), fg=(40, 28, 16), border=(120, 90, 40)), 1.0, 0.32,
              loc=(0, 2.22, 0.72), thick=0.012)
    dz = 1.05
    T.prop('inkstand', T._box((0.4, 0.2, 0.05), bevel=0.01), (200, 160, 70), loc=(-0.6, 2.95, dz + 0.025), ol=0.003, mat=shared('brass', (200, 160, 70), rough=0.25))
    for x in (-0.7, -0.5):
        T.prop('inkpot', T._cyl(0.035, 0.06, 12, off=(0, 0, 0.03)), (30, 40, 80), loc=(x, 2.95, dz + 0.05), ol=0.002, rough=0.1)
    quill(T, (-0.5, 2.95, dz + 0.1), rot=(0.3, -0.2, 0))
    for k in range(4):
        T.prop('papers', T._box((0.3, 0.4, 0.008)), (246, 240, 224), loc=(0.75, 2.85, dz + 0.004 + k * 0.008), rot=(0, 0, 0.1 * k - 0.15), ol=0.001)
    if letter:
        T.picture('presletter', letter_img('THE PRESIDENT', 'WASHINGTON'), 0.3, 0.19, loc=(0.1, 2.6, dz + 0.004), rot=(math.radians(-90), 0, -0.15), thick=0.002)
    wastebasket(T, (1.45, 2.1, 0), n=basket, seed=seed)
    K.calendar((-3.6, 5.88, 1.9), month, '', year=year)
    T.prop('pedestal', T._cyl(0.2, 1.1, 16, off=(0, 0, 0.55)), (236, 232, 226), loc=(-3.4, 4.4, 0), ol=0.005, rough=0.3)
    T.prop('bust', T._sphere(0.16, scale=(0.9, 0.9, 1.1)), (236, 232, 226), loc=(-3.4, 4.4, 1.42), ol=0.004, rough=0.3)
    T.prop('bustchest', T._sphere(0.24, scale=(1.2, 0.7, 0.6)), (236, 232, 226), loc=(-3.4, 4.4, 1.18), ol=0.004, rough=0.3)
    T.prop('globestand', T._cyl(0.03, 0.8, 10, off=(0, 0, 0.4)), (90, 56, 34), loc=(3.4, 4.2, 0), ol=0.003, mat=wood)
    T.prop('globe', T._sphere(0.3), (90, 140, 170), loc=(3.4, 4.2, 1.1), rot=(0.4, 0, 0), ol=0.004, tex='noise', color2=(200, 180, 120), scale=4)
    K.rug((0, 2.4, 0.012), 4.4, 3.0, seed=seed + 3)
    brass = shared('brass', (200, 160, 70), rough=0.25)
    T.prop('chring', T._cyl(0.5, 0.05, 24), (200, 160, 70), loc=(0, 2.0, 3.0), ol=0.003, mat=brass)
    T.prop('chain', T._cyl(0.012, 0.55, 6, off=(0, 0, 0.27)), (200, 160, 70), loc=(0, 2.0, 3.03), ol=0.0, mat=brass)
    for k in range(6):
        a = k * math.pi / 3
        candle(T, (0.5 * math.cos(a), 2.0 + 0.5 * math.sin(a), 3.02), h=0.14, holder=False)
    T.prop('armchair', T._box((0.8, 0.7, 1.4), off=(0, 0, 0.7), bevel=0.06), (120, 26, 34), loc=(0, 3.9, 0), ol=0.006, mat=velvet)
    K.motes((-3, 3, 0.5, 5.0, 0.8, 3.0), n=30, seed=seed)


def hand_press(T, loc, t_press=None, page=None, parent=None):
    """A cast-iron hand printing press: a bed with the sheet on it (top z 0.9), two uprights, a crosshead, a screw and a
    long lever; t_press: the platen comes down on the sheet and lifts again (the lever swings)."""
    root = T._link(bpy.data.objects.new('press', None), parent)
    root.location = loc
    iron = shared('castiron', (44, 46, 50), rough=0.35)
    T.prop('pressbed', T._box((1.4, 0.9, 0.1), off=(0, 0, 0.85)), (44, 46, 50), parent=root, ol=0.006, mat=iron)
    for sx in (-1, 1):
        T.prop('pleg', T._box((0.1, 0.8, 0.8), off=(sx * 0.6, 0, 0.4)), (44, 46, 50), parent=root, ol=0.005, mat=iron)
        T.prop('upright', T._box((0.14, 0.22, 2.1), off=(sx * 0.58, 0, 1.05)), (44, 46, 50), parent=root, ol=0.006, mat=iron)
    T.prop('crosshead', T._box((1.36, 0.26, 0.24), off=(0, 0, 2.0)), (44, 46, 50), parent=root, ol=0.006, mat=iron)
    T.prop('eagle', T._sphere(0.12, scale=(1.2, 0.6, 0.8)), (200, 160, 70), loc=(0, 0, 2.2), parent=root, ol=0.004, mat=shared('brass', (200, 160, 70), rough=0.25))
    if page:
        T.picture('presspage', page, 0.62, 0.8, loc=(0, -0.02, 0.905), rot=(math.radians(-90), 0, 0), parent=root, thick=0.002)
    plat = T._link(bpy.data.objects.new('platen', None), root)
    plat.location = (0, 0, 1.25)
    T.prop('platen', T._box((0.95, 0.75, 0.1)), (60, 62, 66), parent=plat, ol=0.005, mat=iron)
    T.prop('screw', T._cyl(0.05, 0.75, 14, off=(0, 0, 0.42)), (120, 120, 126), parent=plat, ol=0.004, rough=0.25)
    lever = T._link(bpy.data.objects.new('lever', None), plat)
    lever.location = (0, 0, 0.55)
    T.prop('leverbar', T._cyl(0.025, 1.0, 10, axis='X', off=(0.5, 0, 0)), (120, 120, 126), parent=lever, ol=0.003, rough=0.25)
    T.prop('levergrip', T._cyl(0.04, 0.16, 10, axis='X', off=(1.05, 0, 0)), (110, 70, 40), parent=lever, ol=0.003, tex='wood')
    if t_press is not None:
        T.key(plat, 'location', t_press - 0.35, (0, 0, 1.25))
        T.key(plat, 'location', t_press, (0, 0, 0.98))
        T.key(plat, 'location', t_press + 0.35, (0, 0, 0.98))
        T.key(plat, 'location', t_press + 0.75, (0, 0, 1.25))
        T.key(lever, 'rotation_euler', t_press - 0.35, (0, 0, -0.5))
        T.key(lever, 'rotation_euler', t_press, (0, 0, 0.9))
        T.key(lever, 'rotation_euler', t_press + 0.75, (0, 0, -0.5))
    return root


def mag_stack(T, loc, n=12, yaw=0.0, cover=None, parent=None, tint=(196, 60, 70)):
    """A stack of magazines, the top cover showing."""
    x, y, z = loc
    rnd = random.Random(int(x * 100 + y * 10))
    for k in range(n):
        T.prop('mag', T._box((0.3, 0.4, 0.012)), (236, 226, 200) if k % 3 else tint, loc=(x, y, z + 0.006 + k * 0.012), rot=(0, 0, yaw + rnd.uniform(-0.06, 0.06)),
               parent=parent, ol=0.001)
    T.picture('magtop', cover or magazine_img(tint=tint), 0.3, 0.4, loc=(x, y, z + 0.013 + n * 0.012), rot=(math.radians(-90), 0, yaw), parent=parent, thick=0.002)


def print_shop(T, seed=1, t_press=None, page_head='ONE NATIONAL\nDAY OF THANKS', readers='150,000', stacks=True):
    """A Philadelphia print shop of the 1850s; back wall at y = 6 (room 9 × 10 from y = -4): brick walls, the hand press
    at (0, 3.0) with today's page on its bed, magazines hanging to dry on lines overhead, stacks and bundles of
    magazines, type cases, a chalkboard of readers, a big window on the left wall."""
    T.sky((120, 160, 220), (240, 222, 196), 0.8)
    T.sun(35, -60, 2.6, (255, 236, 210))
    K.room(9, 10, 3.4, wall=(160, 90, 70), floor=(110, 90, 70), floor_tex='wood', at=(0, -3, 0))
    restyle_room(mat=shared('shopbrick', (164, 92, 70), rough=0.9, tex='brick', color2=(130, 70, 54), scale=5))
    soft_light(T, 6, 3.4, warm=(255, 226, 190), fill=1.0)
    page = paint2d.newspaper("LADY'S BOOK", page_head, 'BY SARAH JOSEPHA HALE', 'PHILADELPHIA')
    hand_press(T, (0, 3.0, 0), t_press=t_press, page=page)
    rnd = random.Random(seed)
    for y in (1.6, 4.4):  # drying lines of fresh covers
        T.prop('line', T._cyl(0.006, 8.6, 6, axis='X'), (230, 220, 200), loc=(0, y, 2.75), ol=0.0)
        x = -4.0
        while x < 4.0:
            img = magazine_img(tint=rnd.choice(((196, 60, 70), (60, 90, 150), (70, 130, 80))))
            T.picture('drying', img, 0.36, 0.48, loc=(x, y, 2.5), rot=(0, 0, rnd.uniform(-0.08, 0.08)), thick=0.002)
            T.prop('peg', T._box((0.02, 0.02, 0.06)), (200, 170, 120), loc=(x, y, 2.74), ol=0.001)
            x += rnd.uniform(0.45, 0.6)
    wood = shared('benchwood', (130, 90, 56), rough=0.55, tex='wood', scale=5)
    for x in (-2.6, 2.6):
        T.prop('bench', T._box((2.0, 0.9, 0.06)), (130, 90, 56), loc=(x, 2.6, 0.86), ol=0.005, mat=wood)
        for lx in (-0.9, 0.9):
            T.prop('benchleg', T._box((0.07, 0.8, 0.84), off=(0, 0, 0.42)), (110, 74, 44), loc=(x + lx, 2.6, 0), ol=0.003, mat=wood)
        for k in range(4 if stacks or x > 0 else 0):
            mag_stack(T, (x - 0.7 + k * 0.45, 2.6 + rnd.uniform(-0.15, 0.15), 0.89), n=8 + rnd.randrange(14), yaw=rnd.uniform(-0.2, 0.2),
                      tint=rnd.choice(((196, 60, 70), (60, 90, 150), (70, 130, 80))))
    for k in range(6):  # tied bundles on the floor
        bx, by = rnd.uniform(-3.8, 3.8), rnd.uniform(-0.5, 1.2)
        if abs(bx) < 1.0:
            continue
        T.prop('bundle', T._box((0.34, 0.44, 0.36), off=(0, 0, 0.18)), (236, 226, 200), loc=(bx, by, 0), rot=(0, 0, rnd.uniform(-0.4, 0.4)), ol=0.004, tex='stripes',
               color2=(210, 200, 176), scale=60)
        T.prop('twine', T._box((0.36, 0.02, 0.38), off=(0, 0, 0.18)), (170, 130, 80), loc=(bx, by, 0), rot=(0, 0, rnd.uniform(-0.4, 0.4)), ol=0.0)
    T.prop('typecase', T._box((1.4, 0.6, 0.1), bevel=0.01), (120, 80, 50), loc=(-3.9, 4.6, 1.15), rot=(0.5, 0, math.pi / 2), ol=0.004, tex='checker',
           color2=(60, 40, 30), scale=30)
    T.prop('typestand', T._box((0.6, 1.4, 1.1), off=(0, 0, 0.55)), (110, 74, 44), loc=(-3.95, 4.6, 0), ol=0.004, mat=wood)
    chalkboard((2.9, 5.85, 1.9), lines=('READERS', readers), w=1.7, h=1.15, name='readers')
    K.window((-4.38, 1.6, 1.8), 1.8, 1.6, 'city', yaw=math.radians(90), seed=seed + 2)
    T.lamp((-3.6, 1.6, 2.0), 120, (255, 240, 220), 1.6, kind='AREA')
    T.prop('inkslab', T._box((0.5, 0.4, 0.04)), (30, 30, 34), loc=(1.1, 3.0, 0.9), ol=0.003, rough=0.1)
    T.prop('roller', T._cyl(0.05, 0.3, 12, axis='X'), (30, 30, 34), loc=(1.1, 2.95, 0.97), ol=0.003, rough=0.2)
    K.motes((-3.5, 3.5, 0.0, 5.0, 0.8, 2.8), n=50, seed=seed)


def cannon(T, loc, yaw=0.0, fire=None, parent=None, name='cannon'):
    """A Civil War field gun pointing +Y: two big spoked wheels, a wooden trail, a dark bronze barrel; fire = t: a
    muzzle flash and a burst of smoke, the gun kicks back."""
    root = T._link(bpy.data.objects.new(name, None), parent)
    root.location = loc
    root.rotation_euler = (0, 0, yaw)
    wood = shared('gunwood', (110, 92, 60), rough=0.6, tex='wood', scale=5)
    iron = shared('gunbronze', (60, 58, 52), rough=0.3)
    gun = T._link(bpy.data.objects.new(name + '.gun', None), root)
    for sx in (-1, 1):
        x = sx * 0.55
        T.prop('hub', T._cyl(0.09, 0.16, 12, axis='X'), (70, 66, 60), loc=(x, 0, 0.62), parent=gun, ol=0.003, mat=iron)
        for k in range(14):
            a = k * 2 * math.pi / 14
            T.prop('felloe', T._box((0.07, 0.3, 0.08)), (110, 92, 60), loc=(x, 0.6 * math.cos(a), 0.62 + 0.6 * math.sin(a)), rot=(a + math.pi / 2, 0, 0), parent=gun,
                   ol=0.003, mat=wood)
            if k % 2 == 0:
                T.prop('spoke', T._box((0.035, 0.035, 0.56), off=(0, 0, 0.28)), (110, 92, 60), loc=(x, 0, 0.62), rot=(a - math.pi / 2, 0, 0), parent=gun, ol=0.002, mat=wood)
    T.prop('axle', T._cyl(0.04, 1.2, 10, axis='X'), (60, 58, 52), loc=(0, 0, 0.62), parent=gun, ol=0.002, mat=iron)
    T.prop('trail', T._box((0.28, 1.9, 0.18), off=(0, -0.95, 0)), (110, 92, 60), loc=(0, 0, 0.6), rot=(-0.3, 0, 0), parent=gun, ol=0.005, mat=wood)
    T.prop('cheek', T._box((0.5, 0.7, 0.2)), (110, 92, 60), loc=(0, 0.05, 0.72), parent=gun, ol=0.004, mat=wood)
    barrel = T._link(bpy.data.objects.new(name + '.barrel', None), gun)
    barrel.location = (0, 0.1, 0.86)
    barrel.rotation_euler = (0.08, 0, 0)
    T.prop('tube', T._cyl(0.13, 1.6, 20, r2=0.095, axis='Y', off=(0, 0.45, 0)), (60, 58, 52), parent=barrel, ol=0.005, mat=iron)
    T.prop('muzzle', T._cyl(0.115, 0.08, 20, axis='Y', off=(0, 1.25, 0)), (60, 58, 52), parent=barrel, ol=0.004, mat=iron)
    T.prop('bore', T._cyl(0.06, 0.02, 16, axis='Y', off=(0, 1.3, 0)), (10, 10, 10), parent=barrel, ol=0.0)
    T.prop('knob', T._sphere(0.07), (60, 58, 52), loc=(0, -0.42, 0), parent=barrel, ol=0.003, mat=iron)
    if fire is not None:
        flash = T.mesh('flash', T._sphere(0.3, scale=(1, 1.8, 1), taper=0.5), T.flat('muzzleflash', (255, 210, 110), 25.0), loc=(0, 1.75, 0), parent=barrel)
        flash.visible_shadow = False
        for t, s in ((fire - 0.01, 0.001), (fire, 0.001), (fire + 0.04, 1.2), (fire + 0.12, 0.7), (fire + 0.2, 0.001)):
            T.key(flash, 'scale', t, (s, s, s), 'LINEAR')
        lamp = T.lamp((0, 1.9, 0.9), 0, (255, 190, 110), 0.4)
        lamp.parent = root
        lamp.location = (0, 2.0, 0.95)
        for t, e in ((fire - 0.01, 0), (fire + 0.03, 3500), (fire + 0.2, 0)):
            T.key(lamp.data, 'energy', t, e, 'LINEAR')
        T.key(gun, 'location', fire, (0, 0, 0), 'LINEAR')
        T.key(gun, 'location', fire + 0.06, (0, -0.35, 0.03), 'LINEAR')
        T.key(gun, 'location', fire + 0.7, (0, -0.25, 0))
        sm = T.paint('gunsmoke', (236, 232, 226), rough=1.0)
        rnd = random.Random(int(fire * 10))
        for k in range(9):
            p = T.mesh('gsmoke', T._ico(0.35, 2, 0.15, seed=k), sm, smooth=True, parent=root)
            p.visible_shadow = False
            d0 = (rnd.uniform(-0.3, 0.3), 2.2 + rnd.uniform(0, 0.4), 0.95)
            d1 = (d0[0] * 4 + rnd.uniform(-0.8, 0.8), 3.4 + k * 0.35, 1.1 + rnd.uniform(0.2, 1.4))
            T.key(p, 'location', fire, d0, 'LINEAR')
            T.key(p, 'location', fire + 2.0, d1)
            T.key(p, 'scale', fire - 0.01, (0.001,) * 3, 'CONSTANT')
            T.key(p, 'scale', fire + 0.03, (0.4,) * 3, 'LINEAR')
            T.key(p, 'scale', fire + 0.4, (1.3 + k * 0.08,) * 3)
            T.key(p, 'scale', fire + 2.0, (2.0,) * 3)
    return root


def tent(T, loc, yaw=0.0, s=1.0, color=(232, 224, 200)):
    """An A-frame army tent with its flap open."""
    root = T._link(bpy.data.objects.new('tent', None))
    root.location = loc
    root.rotation_euler = (0, 0, yaw)
    root.scale = (s, s, s)
    T.prop('tentbody', _prism([(-1.0, 0), (1.0, 0), (0, 1.5)], 2.4), color, parent=root, ol=0.012, tex='noise', color2=tuple(int(v * 0.88) for v in color), scale=4)
    T.prop('tentdoor', _prism([(-0.35, 0), (0.35, 0), (0, 1.0)], 0.02, off=(0, -1.21, 0)), (40, 34, 28), parent=root, ol=0.0)
    T.prop('tentpole', T._cyl(0.03, 1.8, 8, off=(0, 0, 0.9)), (110, 80, 50), loc=(0, -1.25, 0), parent=root, ol=0.002)
    return root


def battlefield(T, seed=1, evening=True, cannons=((-3.0, 6.0, 0.25, None), (1.2, 8.0, -0.15, None), (5.0, 7.0, -0.35, None)), smoke=True):
    """A Civil War field at dusk: rolling grass, split-rail fences, a camp of A-frame tents, cannons (x, y, yaw, fire_t)
    on a low ridge, flags, a burned tree, drifting gun smoke, a farmhouse in the distance."""
    day(T, seed=seed, evening=evening)
    far(T, seed=seed, evening=evening, town_yaw=None, woods=120)
    T.ground(300, (118, 140, 70), (96, 118, 56), tex='ground', scale=0.15, z=-0.02)
    K.hills(600, 50, 14, 0.01, (120, 140, 80), (86, 110, 56), center=(0, 20))
    meadow(T, lambda x, y: -6 < y < 26 and abs(x) < 22, n=2600, area=(-22, 22, -6, 26), seed=seed, evening=evening, flowers=False, center=(0, 8), radius=24)
    rail = (130, 100, 70)
    for k in range(4):
        K.fence((-16 + k * 8, 11.0 + (k % 2) * 0.6, 0), (-8 + k * 8, 11.0 + ((k + 1) % 2) * 0.6, 0), n=5, color=rail)
    for i, (x, y) in enumerate(((-9, 15), (-6.5, 16.5), (-4, 15.5), (-11, 17.5), (-7.5, 19))):
        tent(T, (x, y, 0), yaw=0.2 * (i % 3), s=1.0)
    for c in cannons:
        cannon(T, (c[0], c[1], 0), yaw=c[2], fire=c[3])
    for i, (x, y) in enumerate(((-7.6, 13.0), (8.0, 13.5))):
        T.prop('fpole', T._cyl(0.04, 4.0, 8, off=(0, 0, 2.0)), (110, 80, 50), loc=(x, y, 0), ol=0.003)
        T.picture('flag', flag_img(), 1.6, 0.85, loc=(x - 0.82, y, 3.5), rot=(0, 0, 0.15), thick=0.004)
    T.prop('deadtree', T._cyl(0.18, 4.0, 10, r2=0.06, off=(0, 0, 2.0)), (60, 48, 40), loc=(9.5, 9.0, 0), rot=(0.1, 0.15, 0), ol=0.008)
    T.prop('deadbranch', T._cyl(0.07, 1.6, 8, r2=0.02, off=(0, 0, 0.8)), (60, 48, 40), loc=(9.6, 9.0, 2.6), rot=(0, 0.9, 0), ol=0.005)
    for k in range(6):
        K.barrel((-2 + k * 0.7, 12.5 + (k % 2) * 0.5, 0))
    for k in range(5):
        K.crate((3 + k * 0.8, 12.8, 0), s=0.6, yaw=0.3 * k)
    rnd = random.Random(seed)
    for k in range(8):
        T.prop('crater', T._cyl(rnd.uniform(0.6, 1.2), 0.02, 20), (70, 60, 46), loc=(rnd.uniform(-12, 12), rnd.uniform(2, 10), 0.0), ol=0.0)
    T.prop('campfire', T._cyl(0.3, 0.06, 12), (60, 50, 40), loc=(-6.0, 13.6, 0), ol=0.003)
    T.mesh('cfire', T._sphere(0.18, scale=(1, 1, 2.0), taper=0.7), T.flat('campfl', (255, 140, 50), 6.0), loc=(-6.0, 13.6, 0.25))
    T.lamp((-6.0, 13.3, 0.7), 150, (255, 140, 60), 0.4)
    if smoke:
        for k, (x, y) in enumerate(((-3, 9), (2, 11), (6, 10), (-8, 12))):
            K.smoke_puffs((x, y, 0.8), n=6, period=5.0, size=0.9, rise=3.5, color=(220, 214, 206), seed=k + seed)
    K.farmhouse((14, 30, 0), color=(236, 226, 204), seed=seed, detail=False)
    K.barn((-16, 34, 0), yaw=0.4)


def torn_map(T, loc, t_tear=None, w=2.4, parent=None):
    """The country's map on a board, standing (facing -Y): at t_tear it rips along the middle — NORTH lifts and swings
    up-left, SOUTH drops and swings down-right."""
    h = w * 1000 / 1600
    halves = []
    for half, dz, rz, dx in (('N', 0.35, 0.18, -0.25), ('S', -0.35, -0.2, 0.3)):
        piv = T._link(bpy.data.objects.new('mappiv' + half, None), parent)
        p = (loc[0], loc[1] - (0.012 if half == 'N' else 0.0), loc[2])  # not coplanar: Cycles drops one of two cut-outs in one plane
        piv.location = p
        T.picture('map' + half, us_map_img(half), w, h, parent=piv, thick=0.004, alpha=True)
        if t_tear is not None:
            T.key(piv, 'location', t_tear, p)
            T.key(piv, 'rotation_euler', t_tear, (0, 0, 0))
            T.key(piv, 'location', t_tear + 0.5, (p[0] + dx, p[1] - 0.05, p[2] + dz))
            T.key(piv, 'rotation_euler', t_tear + 0.5, (0, rz, 0))
        halves.append(piv)
    return halves


def portico(T, seed=1, evening=False, crowd_area=None):
    """A white neoclassical government front (facade at y = 10): six tall columns on a run of steps, a pediment, flags,
    bunting, a podium on the porch (0, 7.75, z 1.6) — Lincoln stands behind it at (0, 8.2, 1.6); a plaza and lawn in front."""
    day(T, seed=seed, evening=evening)
    far(T, seed=seed, evening=evening, town_yaw=None, woods=80)
    T.ground(300, (118, 160, 72), (96, 140, 58), tex='ground', scale=0.15, z=-0.02)
    T.prop('plaza', T._box((26, 14, 0.04)), (200, 196, 186), loc=(0, 2.0, 0.0), ol=0.0, tex='checker', color2=(184, 180, 170), scale=10)
    marble = shared('marble', (242, 240, 234), rough=0.35, tex='noise', color2=(228, 226, 220), scale=3)
    T.prop('facade', T._box((18, 8, 9), off=(0, 4, 4.5)), (242, 240, 234), loc=(0, 10, 0), ol=0.012, mat=marble)
    for k in range(4):  # steps up to the porch floor (front edge y = 7.4, top z 1.6)
        T.prop('step', T._box((14, 0.5, (k + 1) * 0.35), off=(0, 0, (k + 1) * 0.175)), (236, 234, 228), loc=(0, 5.65 + k * 0.5, 0), ol=0.006, mat=marble)
    T.prop('stylobate', T._box((14, 2.8, 1.6), off=(0, 0, 0.8)), (236, 234, 228), loc=(0, 8.8, 0), ol=0.006, mat=marble)
    for k in range(6):
        x = -5.5 + k * 2.2
        T.prop('column', T._cyl(0.42, 6.4, 24, r2=0.36, off=(0, 0, 3.2)), (242, 240, 234), loc=(x, 8.8, 1.6), ol=0.008, tex='stripes', color2=(226, 224, 218), scale=40)
        T.prop('capital', T._box((1.0, 1.0, 0.3)), (242, 240, 234), loc=(x, 8.8, 8.15), ol=0.006, mat=marble)
        T.prop('base', T._box((1.0, 1.0, 0.25)), (242, 240, 234), loc=(x, 8.8, 1.72), ol=0.006, mat=marble)
    T.prop('entab', T._box((14.4, 1.4, 1.0)), (242, 240, 234), loc=(0, 8.9, 8.8), ol=0.008, mat=marble)
    T.prop('pediment', _prism([(-7.4, 0), (7.4, 0), (0, 2.6)], 1.4), (242, 240, 234), loc=(0, 8.9, 9.3), ol=0.01, mat=marble)
    for k in range(5):
        x = -4.4 + k * 2.2
        T.prop('door', T._box((1.1, 0.06, 2.6), off=(0, 0, 1.3)), (60, 50, 44), loc=(x, 9.98, 1.6), ol=0.004)
        T.picture('bunting', bunting_img(), 1.6, 0.75, loc=(x, 8.2, 7.6), thick=0.004, alpha=True)
    T.prop('podium', T._box((1.2, 0.6, 1.1), off=(0, 0, 0.55)), (110, 70, 40), loc=(0, 7.75, 1.6), ol=0.006, tex='wood')
    T.picture('podbunting', bunting_img(), 1.2, 0.56, loc=(0, 7.43, 2.42), thick=0.004, alpha=True)
    for x in (-7.8, 7.8):
        T.prop('fpole', T._cyl(0.06, 9.0, 10, off=(0, 0, 4.5)), (230, 230, 230), loc=(x, 6.5, 0), ol=0.004)
        T.picture('bigflag', flag_img(), 2.6, 1.38, loc=(x - 1.32 * (1 if x > 0 else -1) * -1, 6.5, 8.1), rot=(0, 0, 0.1), thick=0.004)
    for x in (-10.5, -6.0, 6.0, 10.5):
        K.lamp_post((x, 0.8, 0), h=3.4)
    for i, x in enumerate((-12.5, 12.5, -14.5, 14.5)):
        K.tree((x, 6 + (i // 2) * 4, 0), s=1.3, seed=seed + i)


def endless_table(T, seed=1, length=130, evening=True, lod=36):
    """One table running from the camera to the horizon (along +Y from y = -2, cloth top z 0.78, 1.3 m wide) across
    autumn fields at dusk: a turkey every 6 m, pies, candles, pumpkins, plates for everyone; farmhouses and autumn trees
    on both sides, lanterns on poles. Detailed food within `lod` metres, simple shapes beyond. Families stand along it
    (the story places them at x ±0.95)."""
    day(T, seed=seed, evening=evening)
    far(T, seed=seed, evening=evening, town_yaw=0, woods=140)
    T.ground(400, (150, 140, 70), (120, 110, 56), tex='ground', scale=0.12, z=-0.02)
    K.hills(700, 80, 16, 0.01, (150, 140, 80), (110, 104, 60), center=(0, 60))
    meadow(T, lambda x, y: abs(x) > 1.4 and -6 < y < 40, n=3000, area=(-24, 24, -6, 40), seed=seed, evening=evening, flowers=False, center=(0, 16), radius=30)
    z = TG_TABLE_Z
    cloth = shared('tablecloth', (246, 244, 236), rough=0.7, tex='noise', color2=(234, 232, 222), scale=12)
    T.prop('longtop', T._box((1.3, length, 0.04), off=(0, length / 2 - 2, 0)), (246, 244, 236), loc=(0, 0, z - 0.02), ol=0.006, mat=cloth)
    T.prop('longdrop', T._box((1.34, length, 0.32), off=(0, length / 2 - 2, 0)), (246, 244, 236), loc=(0, 0, z - 0.18), ol=0.006, mat=cloth)
    T.prop('longrunner', T._box((0.34, length, 0.006), off=(0, length / 2 - 2, 0)), (170, 60, 40), loc=(0, 0, z + 0.003), ol=0.0, tex='stripes', color2=(200, 140, 60), scale=20)
    rnd = random.Random(seed)
    y = 1.0
    while y < length - 4:
        near = y < lod
        roast_turkey(T, (0, y, z), s=0.9, simple=not near)
        if near:
            pie(T, (0.1, y + 2.0, z), s=0.9)
            pumpkin(T, (-0.15, y + 3.2, z), s=0.5)
            candle(T, (0.15, y + 1.2, z), light=3 if y < 14 else 0)
            candle(T, (-0.15, y + 4.4, z))
            for k in range(4):
                for sx in (-1, 1):
                    T.prop('plate', T._cyl(0.12, 0.016, 20, r2=0.1, off=(0, 0, 0.008)), (246, 244, 236), loc=(sx * 0.42, y - 1.2 + k * 1.5, z), ol=0.002, rough=0.2)
                    T.prop('food', T._ico(0.05, 1, 0.3, seed=k), rnd.choice(((240, 230, 200), (200, 120, 50), (120, 160, 60))), loc=(sx * 0.42, y - 1.2 + k * 1.5, z + 0.025), ol=0.002)
        else:
            T.prop('farpie', T._cyl(0.13, 0.05, 12), (214, 140, 60), loc=(0, y + 2.5, z + 0.025), ol=0.002)
        y += 6.0
    for k, y in enumerate(range(4, int(length), 12)):  # lanterns on poles
        for sx in (-1, 1):
            T.prop('lpole', T._cyl(0.035, 2.6, 8, off=(0, 0, 1.3)), (90, 70, 50), loc=(sx * 1.9, y, 0), ol=0.003)
            T.prop('lantern', T._box((0.18, 0.18, 0.26), bevel=0.02), (255, 200, 120), loc=(sx * 1.9, y, 2.55), ol=0.003, mat=T.flat('tglantern', (255, 196, 110), 4.0))
            if y < 30:
                T.lamp((sx * 1.6, y, 2.4), 25, (255, 190, 110), 0.3)
    for k, y in enumerate(range(6, int(length), 18)):
        for sx in (-1, 1):
            K.farmhouse((sx * rnd.uniform(13, 18), y + rnd.uniform(-3, 3), 0), yaw=math.radians(-90 * sx + rnd.uniform(-20, 20)),
                        color=rnd.choice(((244, 236, 214), (236, 220, 200), (220, 200, 180))), roof=rnd.choice(((90, 70, 65), (70, 60, 60), (110, 60, 50))), seed=k + sx,
                        detail=y < 30)
    for k in range(26):
        sx = 1 if k % 2 else -1
        K.tree((sx * rnd.uniform(4.5, 11), rnd.uniform(-2, length * 0.7), 0), s=rnd.uniform(0.9, 1.3),
               color=rnd.choice(((220, 110, 40), (240, 170, 50), (190, 60, 40), (200, 150, 60))), seed=k)


def village(T, seed=1, evening=False, banners=None, length=40, school=True, town=True):
    """A New England village street of the 1800s along +Y: a dirt road, clapboard farmhouses facing it on both sides
    (fronts at x ±6.8, porches to ±5.2, steps to ±4.3), white picket fences at x ±4.2, autumn trees, the red schoolhouse at the end (y = length + 8).
    banners {(side, y): text}: a cloth banner on two poles by the fence (side -1 left / 1 right), facing the road.
    town: the rest of the village round it — colonial houses dotted over the fields and hills (their windows light
    at dusk, chimneys smoke), the white church steeple past the schoolhouse, autumn woods on the hills, birds."""
    day(T, seed=seed, evening=evening, backdrop='hills' if town else None)
    K.hills(600, 60, 20, 0.012, (130, 150, 80), (90, 116, 56), center=(0, 20))
    T.ground(300, (128, 156, 72), (100, 130, 58), tex='ground', scale=0.15, z=-0.02)
    T.prop('dirtroad', T._box((4.2, length + 40, 0.03)), (172, 142, 104), loc=(0, length / 2, 0.0), ol=0.0, tex='noise', color2=(150, 122, 88), scale=2)
    meadow(T, lambda x, y: abs(x) > 2.4 and -6 < y < length, n=2400, area=(-14, 14, -6, length), seed=seed, evening=evening, center=(0, length / 2), radius=length)
    rnd = random.Random(seed)
    cols = ((244, 236, 214), (236, 220, 200), (214, 226, 236), (244, 230, 200))
    for sx in (-1, 1):
        for k, y in enumerate(range(2, length, 11)):
            K.farmhouse((sx * 9.8, y + (0 if sx < 0 else 5), 0), yaw=math.radians(90 if sx < 0 else -90), color=rnd.choice(cols),
                        roof=rnd.choice(((90, 70, 65), (70, 60, 60), (110, 60, 50))), seed=seed + k * 2 + (sx > 0), porch=1.6, detail=y < 24)
        K.fence((sx * 4.2, -4, 0), (sx * 4.2, length, 0), n=int(length / 1.2))
        for k in range(int(length / 7)):
            K.tree((sx * rnd.uniform(4.8, 6.0), 1.5 + k * 7 + rnd.uniform(-1, 1), 0), s=rnd.uniform(0.9, 1.2),
                   color=rnd.choice(((220, 110, 40), (240, 170, 50), (190, 60, 40), (200, 150, 60))), seed=seed + k + (sx > 0) * 20)
    if school:
        schoolhouse((0, length + 8, 0))
    if town:
        village_round(T, (0, length / 2), length, seed=seed, evening=evening, end=(0, length + 8))
    for (side, y), text in (banners or {}).items():  # angled 35° toward the road, so a camera on the road reads them
        x, a = side * 2.4, math.radians(-35 * side)
        for d in (-1.1, 1.1):
            T.prop('bpole', T._cyl(0.04, 2.6, 8, off=(0, 0, 1.3)), (110, 80, 50), loc=(x + d * math.cos(a), y + d * math.sin(a), 0), ol=0.003)
        T.picture('banner', paint2d.sign(text, 1200, 360, bg=(246, 238, 214), fg=(150, 40, 30), border=(150, 40, 30)), 2.2, 0.66,
                  loc=(x, y, 2.1), rot=(0, 0, a), thick=0.01)


AUTUMN = ((214, 104, 40), (236, 164, 48), (186, 58, 38), (150, 140, 60), (96, 126, 58))


def village_round(T, center, length, seed=1, evening=False, end=None, style='colonial', foliage=AUTUMN, era='village', clear=None,
                  woods=True, life_era=None, n=26):
    """What lies round a village street along +Y (center = the middle of it): houses dotted over the fields and up
    the hills, facing every way; a church and a few more houses past the end of the street (end = where it stops);
    woods on the hills in `foliage` colours; birds and, by day, a hot-air balloon drifting over.
    clear(x, y) → True keeps a spot free of houses (default: the street itself). life_era: what flies over (an
    era of vista3d.ERAS; default `era`). n: how many houses at most."""
    rnd = random.Random(seed * 7 + 3)
    cx, cy = center
    spots = []
    for k in range(60):
        a = rnd.uniform(-1.0, 1.0) * math.pi
        r = rnd.uniform(26, 120)
        x, y = cx - math.sin(a) * r, cy + math.cos(a) * r
        if (clear(x, y) if clear else (abs(x) < 18 and -12 < y < cy + length * 0.5 + 16)):  # keep the set itself clear
            continue
        if any(math.hypot(x - sx, y - sy) < 13 for sx, sy, _ in spots):
            continue
        spots.append((x, y, math.degrees(math.atan2(-(cx - x), (cy - y))) + rnd.uniform(-25, 25)))
        if len(spots) >= n:
            break
    V.homes(spots, style=style, seed=seed, name='villagehomes', trees=True)
    if end is not None:
        V.skyline(center=(end[0], end[1] - 6), arc=(-40, 40), radius=(22, 70), era=era, seed=seed + 11, name='villageend',
                  street=8.0, lamps=False)

    def woods_ok(x, y):
        r = math.hypot(x - cx, y - cy)
        return 70 < r < 190 and not any(math.hypot(x - sx, y - sy) < 8 for sx, sy, _ in spots)
    if woods:
        K.forest((cx - 190, cx + 190, cy - 190, cy + 190), 260, seed=seed + 5, keep=woods_ok, s=(1.4, 2.6), colors=foliage)
    if not evening:
        V.life('day', center=center, radius=110, era=life_era or era, seed=seed + 2, arc=(-60, 60))


# ---------------------------------------------------------------- basketball: the 1891 Springfield gym, snow, Canada, a modern arena, Earth
BB_RIM = 3.05  # ten feet: the rail the peach baskets were nailed to
BB_HOOP = (6.25, 5.0)  # the two baskets hang inside the side balconies' rails at (±6.25, 5.0), rim z 3.05
BB_BAL_Z = 2.15  # top of the running-track balcony


def _tube(r1, r2, depth, seg=28, off=(0, 0, 0)):
    """An open-ended tapered tube (r1 at the bottom, r2 at the top): a basket you can drop a ball into."""
    def b(bm):
        bmesh.ops.create_cone(bm, cap_ends=False, cap_tris=False, segments=seg, radius1=r1, radius2=r2, depth=depth)
        for v in bm.verts:
            v.co = v.co + Vector(off)
    return b


def _torus(R, r, seg=32, rs=8, off=(0, 0, 0)):
    def b(bm):
        rings = []
        for i in range(seg):
            a = 2 * math.pi * i / seg
            ring = []
            for j in range(rs):
                c = 2 * math.pi * j / rs
                ring.append(bm.verts.new(((R + r * math.cos(c)) * math.cos(a) + off[0], (R + r * math.cos(c)) * math.sin(a) + off[1], r * math.sin(c) + off[2])))
            rings.append(ring)
        for i in range(seg):
            for j in range(rs):
                bm.faces.new((rings[i][j], rings[(i + 1) % seg][j], rings[(i + 1) % seg][(j + 1) % rs], rings[i][(j + 1) % rs]))
    return b


def leather_ball(T, loc=(0, 0, 0), r=0.11, parent=None, name='lball'):
    """An 1890s leather soccer ball: brown hide, dark seams, a laced slit. Returns the ball (key its location)."""
    m = shared('leatherball', (150, 88, 44), rough=0.45, tex='noise', color2=(118, 66, 32), scale=9)
    ob = T.prop(name, T._sphere(r, seg=24, rings=12), (150, 88, 44), loc=loc, parent=parent, ol=0.004, mat=m)
    seam = shared('ballseam', (64, 36, 18), rough=0.6)
    for rot in ((0, 0, 0), (math.pi / 2, 0, 0), (0, math.pi / 2, 0)):
        T.prop(name + '.seam', T._cyl(r * 1.012, r * 0.05, 32), (64, 36, 18), rot=rot, parent=ob, ol=0.0, mat=seam)
    T.prop(name + '.lace', T._box((r * 0.5, r * 0.14, r * 0.06)), (236, 222, 190), loc=(0, -r * 0.25, r * 0.95), parent=ob, ol=0.0)
    return ob


def basketball(T, loc=(0, 0, 0), r=0.12, parent=None, name='bball'):
    """A modern orange basketball with black seams."""
    ob = T.prop(name, T._sphere(r, seg=24, rings=12), (226, 104, 34), loc=loc, parent=parent, ol=0.004, mat=shared('bballskin', (226, 104, 34), rough=0.55, tex='noise',
                                                                                                                 color2=(200, 86, 26), scale=30))
    seam = shared('bballseam', (24, 20, 18), rough=0.6)
    for rot in ((0, 0, 0), (math.pi / 2, 0, 0), (0, math.pi / 2, 0)):
        T.prop(name + '.seam', T._cyl(r * 1.012, r * 0.045, 32), (24, 20, 18), rot=rot, parent=ob, ol=0.0, mat=seam)
    return ob


def peach_basket(T, loc, s=1.0, parent=None, name='pbasket', yaw=0.0, nailed=False):
    """A woven peach basket, open at the top (its rim at loc) with the bottom still in, as in 1891. nailed: a board
    behind it and two nail heads."""
    root = T._link(bpy.data.objects.new(name, None), parent)
    root.location = loc
    root.rotation_euler = (0, 0, yaw)
    root.scale = (s, s, s)
    weave = shared('peachweave', (214, 168, 98), rough=0.85, tex='stripes', color2=(170, 122, 62), scale=40)
    T.prop(name + '.body', _tube(0.19, 0.235, 0.42, off=(0, 0, -0.21)), (214, 168, 98), parent=root, ol=0.0, mat=weave)
    T.prop(name + '.bottom', T._cyl(0.19, 0.012, 28, off=(0, 0, -0.414)), (170, 122, 62), parent=root, ol=0.003, mat=weave)
    band = shared('peachband', (186, 136, 74), rough=0.7, tex='wood', scale=8)
    for z, rr in ((0.0, 0.243), (-0.17, 0.225), (-0.36, 0.204)):
        T.prop(name + '.band', _torus(rr, 0.014, 32, 6), (186, 136, 74), loc=(0, 0, z), parent=root, ol=0.002, mat=band)
    if nailed:
        T.prop(name + '.board', T._box((0.34, 0.04, 0.3)), (150, 108, 64), loc=(0, 0.27, -0.12), parent=root, ol=0.004, tex='wood', scale=6)
        for x in (-0.1, 0.1):
            T.prop(name + '.nail', T._cyl(0.012, 0.012, 8, axis='Y'), (90, 90, 96), loc=(x, 0.23, -0.04), parent=root, ol=0.0, rough=0.3)
    return root


def basket_stack(T, loc, n=4, s=1.0, seed=1, name='pstack'):
    """Empty peach baskets nested in a leaning stack, the stencilled PEACHES crate beside them."""
    rnd = random.Random(seed)
    for k in range(n):
        peach_basket(T, (loc[0] + rnd.uniform(-0.02, 0.02), loc[1] + rnd.uniform(-0.02, 0.02), loc[2] + 0.42 * s + k * 0.09 * s), s=s, name=f'{name}{k}', yaw=rnd.uniform(0, 6))
    T.prop(name + '.crate', T._box((0.7, 0.5, 0.42), off=(0, 0, 0.21)), (196, 150, 92), loc=(loc[0] + 0.62 * s, loc[1] + 0.05, loc[2]), rot=(0, 0, 0.1), ol=0.005, tex='wood', scale=5)
    T.picture(name + '.label', paint2d.sign('PEACHES', 600, 220, bg=(196, 150, 92), fg=(150, 50, 30), border=(196, 150, 92)), 0.5, 0.18,
              loc=(loc[0] + 0.62 * s + 0.025, loc[1] - 0.205, loc[2] + 0.25), rot=(0, 0, 0.1), thick=0.002)


def snowfall(T, t0, t1, area, z=(0.0, 5.0), n=220, size=0.022, seed=1, speed=0.9):
    """Flakes drifting down through area (x0, x1, y0, y1) from t0 to t1, each wrapping to the top when it lands."""
    rnd = random.Random(seed)
    mat = bpy.data.materials.get('snowflake') or T.flat('snowflake', (250, 252, 255), 1.4)
    H = z[1] - z[0]
    for i in range(n):
        x, y = rnd.uniform(area[0], area[1]), rnd.uniform(area[2], area[3])
        v = speed * rnd.uniform(0.7, 1.3)
        zs = z[0] + rnd.uniform(0, H)
        ob = T.mesh('flake', T._ico(size * rnd.uniform(0.6, 1.4), 1), mat, loc=(x, y, zs))
        sway = rnd.uniform(0.05, 0.18)
        tw = t0 + (zs - z[0]) / v  # lands
        def P(t, z0):
            return (x + math.sin(t * 2.1 + i) * sway, y + math.cos(t * 1.7 + i) * sway * 0.5, z0)
        T.key(ob, 'location', t0, P(t0, zs), 'LINEAR')
        if tw < t1:
            T.key(ob, 'location', tw, P(tw, z[0]), 'CONSTANT')
            T.key(ob, 'location', tw + 1 / 30, P(tw, z[1]), 'LINEAR')
            T.key(ob, 'location', t1, P(t1, z[1] - (t1 - tw) * v), 'LINEAR')
        else:
            T.key(ob, 'location', t1, P(t1, zs - (t1 - t0) * v), 'LINEAR')


def snow_view_img(seed=1, w=600, h=1000, dusk=False):
    """The view out of a gym window in a Massachusetts winter: a pale sky, snowy roofs and chimneys, falling snow."""
    def draw(im, d):
        rnd = random.Random(seed)
        top, low = ((150, 160, 200), (250, 200, 160)) if dusk else ((176, 190, 212), (236, 238, 242))
        for yy in range(h):
            k = yy / h
            d.line([(0, yy), (w, yy)], fill=tuple(int(top[i] + (low[i] - top[i]) * k) for i in range(3)) + (255,))
        for row, (base, col) in enumerate(((0.62, (150, 120, 120)), (0.74, (130, 84, 70)))):
            x = -40
            while x < w:
                bw, bh = rnd.randint(110, 200), rnd.randint(90, 220)
                y0 = int(h * base) - bh
                d.rectangle([x, y0, x + bw, h], fill=col + (255,))
                d.polygon([(x - 10, y0), (x + bw / 2, y0 - bw * 0.35), (x + bw + 10, y0)], fill=(246, 248, 252, 255))
                for wx in range(x + 16, x + bw - 20, 36):
                    for wy in range(y0 + 24, h, 52):
                        d.rectangle([wx, wy, wx + 16, wy + 26], fill=(255, 214, 140, 255) if rnd.random() < 0.3 else (70, 60, 70, 255))
                if rnd.random() < 0.5:
                    d.rectangle([x + bw * 0.7, y0 - bw * 0.3, x + bw * 0.7 + 18, y0], fill=(110, 70, 60, 255))
                x += bw + rnd.randint(4, 30)
        d.rectangle([0, int(h * 0.86), w, h], fill=(244, 246, 250, 255))
        for k in range(260):
            fx, fy, r = rnd.uniform(0, w), rnd.uniform(0, h), rnd.uniform(2, 6)
            d.ellipse([fx - r, fy - r, fx + r, fy + r], fill=(255, 255, 255, 230))
    return _canvas('snowview', [seed, w, h, dusk, 1], w, h, draw)


def snow_window(loc, w=1.3, h=2.2, yaw=0.0, seed=1, frame=(236, 232, 220), emit=1.1, dusk=False):
    """A tall window onto the snow (faces -Y unless yawed): painted view, white sash bars, a snowy sill outside."""
    root = T._link(bpy.data.objects.new('swindow', None))
    root.location = loc
    root.rotation_euler = (0, 0, yaw)
    T.picture('sview', snow_view_img(seed, dusk=dusk), w, h, parent=root, emit=emit)
    fm = shared('swinfr', frame, rough=0.5)
    for (sx, sz, ox, oz) in ((w + 0.2, 0.12, 0, h / 2 + 0.06), (w + 0.2, 0.14, 0, -h / 2 - 0.07), (0.1, h, -w / 2 - 0.05, 0), (0.1, h, w / 2 + 0.05, 0),
                             (0.05, h, 0, 0), (w, 0.05, 0, h / 6), (w, 0.05, 0, -h / 6)):
        T.mesh('swbar', T._box((sx, 0.08, sz), off=(ox, -0.04, oz)), fm, parent=root, smooth=False)
    T.prop('swarch', T._cyl(w / 2 + 0.1, 0.08, 24, axis='Y', off=(0, -0.04, h / 2 + 0.06)), frame, parent=root, ol=0.004, mat=fm)
    T.prop('swsill', T._box((w + 0.4, 0.24, 0.07), off=(0, -0.12, -h / 2 - 0.13)), frame, parent=root, ol=0.004, mat=fm)
    return root


def _cut_hole(cutter, keep=('room', 'wains', 'back', 'side', 'wall', 'wpanel', 'wrail', 'paper')):
    """Boolean the cutter box out of every wall-like mesh it overlaps (walls, wainscot, rails), first in each
    one's modifier stack; the cutter itself never renders."""
    bpy.context.view_layer.update()
    cw = [cutter.matrix_world @ Vector(c) for c in cutter.bound_box]
    lo = Vector((min(v.x for v in cw), min(v.y for v in cw), min(v.z for v in cw)))
    hi = Vector((max(v.x for v in cw), max(v.y for v in cw), max(v.z for v in cw)))
    cutter.hide_render = True
    cutter.display_type = 'WIRE'
    for k in ('visible_camera', 'visible_shadow', 'visible_diffuse', 'visible_glossy', 'visible_transmission'):
        setattr(cutter, k, False)
    n = 0
    for ob in list(bpy.data.objects):
        if ob.type != 'MESH' or ob is cutter:
            continue
        if not (ob.name.startswith(keep) or (ob.parent is not None and ob.parent.name.startswith(('room', 'wains')))):
            continue
        ow = [ob.matrix_world @ Vector(c) for c in ob.bound_box]
        if any(max(getattr(v, a) for v in ow) < getattr(lo, a) or min(getattr(v, a) for v in ow) > getattr(hi, a) for a in 'xyz'):
            continue
        md = ob.modifiers.new('hole', 'BOOLEAN')
        md.operation = 'DIFFERENCE'
        md.solver = 'EXACT'
        md.object = cutter
        if len(ob.modifiers) > 1:
            ob.modifiers.move(len(ob.modifiers) - 1, 0)
        n += 1
    return n


def real_window(loc, w=1.15, h=1.8, yaw=0.0, view='snowtown', seed=1, frame=(236, 232, 220), era='1920s', t=(0.0, 60.0),
                wall=0.3, lights=None, street=True, gap=9.0, snow=None):
    """A real window (round 4): a hole cut through the wall it sits in, with sash bars, a reveal, a sill, and the
    actual 3D world outside instead of a painted picture — the street, the houses across it with their own
    lit windows, the town beyond with its traffic, a street lamp, snow falling past (view='snowtown', a 1930s
    winter night) or a busy old brick street by day (view='oldtown'). Faces -Y (into the room) unless yawed:
    the outside is local +Y. wall = how thick the wall is (the reveal). t = the shot's time span (falling snow,
    walkers). gap: the width of the cross street straight ahead. snow: a winter view (default: the night view
    is snowy, the day view is not). Returns the window's root empty."""
    rnd = random.Random(seed)
    yr = math.radians(yaw) if abs(yaw) > 2 * math.pi else yaw
    root = T._link(bpy.data.objects.new('rwindow', None))
    root.location = loc
    root.rotation_euler = (0, 0, yr)
    cut = T.mesh('wincut', T._box((w, wall + 0.9, h)), None, loc=(0, (wall + 0.9) / 2 - 0.35, 0), parent=root, smooth=False)
    _cut_hole(cut)
    fm = shared('rwinfr', frame, rough=0.5)
    for (sx, sz, ox, oz) in ((w + 0.24, 0.12, 0, h / 2 + 0.06), (w + 0.24, 0.12, 0, -h / 2 - 0.06),
                             (0.12, h, -w / 2 - 0.06, 0), (0.12, h, w / 2 + 0.06, 0)):  # the casing round the hole
        T.mesh('rwcase', T._box((sx, 0.06, sz), off=(ox, -0.05, oz)), fm, parent=root, smooth=False)
    for (sx, sz, ox, oz) in ((w, 0.03, 0, h / 2), (w, 0.03, 0, -h / 2), (0.03, h, -w / 2, 0), (0.03, h, w / 2, 0)):  # the reveal
        T.mesh('rwreveal', T._box((max(sx, 0.03), wall, max(sz, 0.03)), off=(ox, wall / 2 - 0.02, oz)), fm, parent=root, smooth=False)
    sash = wall * 0.55
    for (sx, sz, ox, oz) in ((0.045, h, 0, 0), (w, 0.045, 0, h / 6), (w, 0.045, 0, -h / 6), (w, 0.07, 0, 0.0)):
        T.mesh('rwbar', T._box((sx, 0.05, sz), off=(ox, sash, oz)), fm, parent=root, smooth=False)
    T.prop('rwsill', T._box((w + 0.42, 0.26, 0.06), off=(0, -0.1, -h / 2 - 0.1)), frame, parent=root, ol=0.004, mat=fm)
    bpy.context.view_layer.update()
    M = root.matrix_world.copy()

    def P(lx, ly, lz=None):  # local (outside = +y) → world, on the ground unless lz is given
        v = M @ Vector((lx, ly, 0.0))
        return (v.x, v.y, V._ground_at(v.x, v.y) if lz is None else lz)

    deg = math.degrees(yr)
    gz = loc[2] - h / 2 - 0.95  # the floor the window stands over
    night = view == 'snowtown'
    snow = night if snow is None else snow
    lights = (1.0 if night else 0.0) if lights is None else lights
    if snow:
        snowm = T.paint('rwsnow', (236, 240, 250), rough=0.9, tex='noise', color2=(214, 222, 240), scale=3)
        road = T.paint('rwroad', (206, 212, 228), rough=0.8, tex='noise', color2=(150, 156, 172), scale=1.2)
    else:
        snowm = T.paint('rwyard', (150, 140, 118), rough=0.95, tex='noise', color2=(120, 112, 92), scale=3)
        road = T.paint('rwcobble', (128, 118, 106), rough=0.7, tex='noise', color2=(92, 84, 76), scale=6)
    T.mesh('rwground', T._plane(400, 400, off=(0, 200 + wall, 0)), snowm, loc=(loc[0], loc[1], gz - 0.02), rot=(0, 0, yr), smooth=False)
    T.mesh('rwstreet', T._plane(400, 7.0, off=(0, wall + 9.0, 0.01)), road, loc=(loc[0], loc[1], gz - 0.02), rot=(0, 0, yr), smooth=False)
    for sx in (-1, 1):  # tyre ruts in the snow / the kerbs
        T.mesh('rwrut', T._plane(400, 0.35, off=(0, wall + 9.0 + sx * 1.6, 0.015)),
               T.paint('rwrutm', (150, 156, 176) if snow else (100, 94, 86), rough=0.6), loc=(loc[0], loc[1], gz - 0.02), rot=(0, 0, yr), smooth=False)
    # the houses across the street (their windows light at night), trees between them
    # (a cross street opens straight ahead, so the window looks past the houses to the lit town and the sky)
    spots = []
    for sx in (-1, 1):
        x = gap / 2 + 5.5 + rnd.uniform(0, 1.5)
        while x < 40:
            spots.append(P(sx * x, wall + 20.0 + rnd.uniform(-1, 2))[:2] + (deg + rnd.uniform(-4, 4),))
            x += rnd.uniform(10.5, 13.0)
    V.homes(spots, style='snowy' if snow else 'colonial', seed=seed + 4, lights=lights, name='rwhomes', smoke=snow, sink=0.3)
    for k in range(5):  # trees down the cross street
        lx = rnd.choice((-1, 1)) * rnd.uniform(gap / 2 - 1.0, gap / 2 + 1.5)
        K.tree(P(lx, wall + rnd.uniform(26, 44)), s=rnd.uniform(1.1, 1.6), kind='pine', color=(50, 90, 70), seed=seed + 20 + k, snow=snow)
    if street:
        if night:
            for lx, ly in ((0.9, wall + 13.6), (-gap / 2 - 1.0, wall + 30.0)):  # lamps on the far kerb and up the cross street
                lp = P(lx, ly)
                K.lamp_post(lp, h=3.8, color=(30, 34, 36), glow=True)
                T.lamp((lp[0], lp[1], lp[2] + 3.9), 160, (255, 196, 120), 0.2)
        V.crowd(P(-24, wall + 5.2), P(24, wall + 5.2), n=6 if night else 10, era=era, width=1.4, seed=seed + 6, name='rwwalk', t=t)
        if not night:
            V.crowd(P(-24, wall + 13.2), P(24, wall + 13.2), n=8, era=era, width=1.4, seed=seed + 7, name='rwwalk2', t=t)
        V.street_traffic(P(-40, wall + 9.0), P(40, wall + 9.0), n=3 if night else 4, era=era, lights=lights, seed=seed + 8, name='rwcars', t=t)
    V.skyline(center=(loc[0], loc[1]), arc=(deg - 42, deg + 42), radius=(48, 170), era=era if era in V.ERAS else '1920s',
              seed=seed + 9, lights=lights, snow=snow, name='rwtown')
    if snow:
        snowfall(T, t[0], t[1], area=(P(-3, 0.6)[0] - 3, P(3, 0.6)[0] + 3, min(P(0, 0.6)[1], P(0, 9)[1]), max(P(0, 0.6)[1], P(0, 9)[1])),
                          z=(gz, gz + 6.0), n=260, size=0.03, seed=seed + 3, speed=0.7)
    if night:
        T.lamp(P(0, wall + 10.0, gz + 16.0), 2600, (170, 196, 255), 30.0, kind='AREA')  # moonlight on the snow
    return root


LEAF_GREENS = [(58, 112, 52), (76, 132, 58), (44, 92, 46), (96, 146, 64), (66, 120, 70)]
LEAF_AUTUMN = [(196, 92, 36), (214, 140, 44), (170, 60, 34), (230, 176, 70), (140, 96, 40)]


def edge_dressing(T, cam, t, kind='leaves', side=-1, dist=1.3, seed=1, colors=None, up=0.0, snow=False, tree=0.0):
    """Depth in the foreground (round 4): something close to the lens at the edge of the frame — a branch of
    leaves hanging in from the top corner ('leaves'), a fence post with its rails ('post'), a lamp-post rising
    out of the frame ('lamp'), tall grass along the bottom ('grass'). Placed where the camera is at t, `dist`
    metres out, at the left (side=-1) or right (+1) edge, so it is out of focus and slides past as the camera
    moves: the parallax that makes a set feel deep. up: lift it (fraction of the frame height). tree: for leaves on a
    moving camera, hang them from a real tree standing this many metres outside the frame, so they never float."""
    sc = bpy.context.scene
    sc.frame_set(T.F(t))
    bpy.context.view_layer.update()
    m = cam.ob.matrix_world
    R = m.to_3x3()
    eye, fwd = m.translation.copy(), -(R @ Vector((0, 0, 1))).normalized()
    right, upv = (R @ Vector((1, 0, 0))).normalized(), (R @ Vector((0, 1, 0))).normalized()
    rx, ry = sc.render.resolution_x, sc.render.resolution_y
    hh = dist * 18.0 / cam.ob.data.lens  # half the frame height at dist (the sensor fits the tall side)
    hw = hh * rx / ry
    rnd = random.Random(seed)
    root = T._link(bpy.data.objects.new('near' + kind, None))
    if kind == 'leaves':
        p = eye + fwd * dist + right * side * hw * 1.02 + upv * hh * (1.0 + up)  # the frame's top corner
        root.location = p
        root.rotation_euler = R.to_euler()  # local x = screen right, y = screen up, z = toward the lens
        k = hh / 1.1  # leaves and twig follow the frame size
        cols = colors or LEAF_GREENS
        T.prop('nearbranch', T._cyl(0.02 * k, 1.4 * k, 8, r2=0.012 * k, axis='X', off=(side * 0.55 * k, 0, 0)), (70, 50, 36),
               parent=root, ol=0.0)
        for i in range(46):  # densest in the corner, thinning toward the middle of the frame
            ux = rnd.random() ** 1.5
            loc = Vector((-side * ux * hw * 0.58, -(rnd.random() ** 1.3) * hh * (0.44 - 0.22 * ux), rnd.uniform(-0.22, 0.22) * k))
            sz = rnd.uniform(0.06, 0.12) * k
            ob = T.mesh('nearleafp', T._sphere(sz, (1.0, 0.55, 0.12), seg=10, rings=6), None, loc=loc, parent=root,
                        rot=(rnd.uniform(-0.8, 0.8), rnd.uniform(-0.8, 0.8), rnd.uniform(-3, 3)))
            ob.data.materials.append(T.paint(f'nearleaf{i % 5}', rnd.choice(cols) if not snow else (236, 240, 248), rough=0.55))
        T.key(root, 'delta_rotation_euler', 0.0, (0, 0, 0))  # it sways in the breeze
        for fc in T.fcurves(root):
            if fc.data_path == 'delta_rotation_euler' and fc.array_index in (0, 2):
                md = fc.modifiers.new('NOISE')
                md.scale = T.FPS * 1.6
                md.strength = 0.05
                md.phase = rnd.uniform(0, 50)
        if tree:  # the branch belongs to a real tree standing just outside the frame (seen whole as the camera flies in)
            out = Vector((right.x, right.y, 0)).normalized() * side
            q = Vector((p.x, p.y, 0)) + out * (hw * 0.4 + tree)
            gz = V._ground_at(q.x, q.y)
            top = Vector((q.x, q.y, p.z + 0.6 * k))
            bark = (92, 70, 52)
            T.prop('neartrunk', T._cyl(0.16, top.z - gz + 0.3, 10, r2=0.1, off=(0, 0, (top.z - gz + 0.3) / 2)), bark,
                   loc=(q.x, q.y, gz), ol=0.006, tex='wood', scale=3)
            d = p - top
            T.prop('nearlimb', T._cyl(0.09, d.length, 8, r2=0.02, off=(0, 0, d.length / 2)), bark, loc=top,
                   rot=Vector((0, 0, 1)).rotation_difference(d.normalized()).to_euler(), ol=0.004)
            for j in range(7):  # the crown above the frame
                c = top + Vector((rnd.uniform(-1.4, 1.4), rnd.uniform(-1.4, 1.4), rnd.uniform(0.4, 1.8)))
                T.prop('nearcrown', T._sphere(rnd.uniform(0.9, 1.4), (1.0, 1.0, 0.8), seg=12, rings=8), rnd.choice(cols), loc=c, ol=0.01)
    elif kind in ('post', 'lamp'):
        p = eye + fwd * dist + right * side * hw * (0.86 if kind == 'post' else 0.8)
        gz = V._ground_at(p.x, p.y)
        root.location = (p.x, p.y, gz)
        if kind == 'post':
            wood = (196, 180, 150) if colors is None else colors[0]
            T.prop('nearpost', T._box((0.13, 0.13, 1.25), off=(0, 0, 0.62), bevel=0.01), wood, parent=root, ol=0.006, tex='wood', scale=6)
            T.prop('nearcap', T._box((0.17, 0.17, 0.05), off=(0, 0, 1.27)), wood, parent=root, ol=0.004)
            d = Vector((fwd.x, fwd.y, 0)).normalized()  # the rails run away from us, into the shot
            ang = math.atan2(d.y, d.x)
            for z in (0.48, 0.98):
                T.prop('nearrail', T._box((3.0, 0.05, 0.1), off=(1.5, 0, z)), wood, parent=root, ol=0.004, tex='wood', scale=6,
                       rot=(0, 0, ang))
            if snow:
                T.prop('nearsnowcap', T._sphere(0.1, (1.0, 1.0, 0.45)), (240, 244, 250), loc=(0, 0, 1.3), parent=root, ol=0.0)
        else:
            K.lamp_post((p.x, p.y, gz), h=4.4, color=(34, 38, 40), glow=V.auto_lights() > 0.3)
    elif kind == 'grass':
        p = eye + fwd * dist + right * side * hw * 0.5
        gz = V._ground_at(p.x, p.y)
        root.location = (p.x, p.y, gz)
        T.tufts('neargrass', 30, (p.x - hw * 0.9, p.x + hw * 0.9, p.y - 0.3, p.y + 0.3), h=(0.35, 0.7), seed=seed, blades=8, z=gz)
    root['near'] = 1
    return root


def chalk_img(lines, w=900, h=640):
    """A blackboard in chalk (a scoreboard, a teacher's name)."""
    def draw(im, d):
        d.rectangle([0, 0, w, h], fill=(36, 52, 46, 255))
        rnd = random.Random(len(''.join(lines)))
        for k in range(40):  # old smudges
            x, y = rnd.uniform(0, w), rnd.uniform(0, h)
            d.ellipse([x - 60, y - 20, x + 60, y + 20], fill=(52, 68, 62, 255))
        n = len(lines)
        for i, t in enumerate(lines):
            size = 150 if len(t) <= 6 else (110 if len(t) <= 10 else 74)
            d.text((w / 2, h * (i + 0.5) / n), t, font=paint2d._font(paint2d.FONT_SIGN, size), fill=(238, 236, 226, 255), anchor='mm')
        d.rectangle([0, 0, w - 1, h - 1], outline=(130, 88, 54, 255), width=34)
        d.rectangle([34, h - 60, w - 34, h - 34], fill=(150, 104, 66, 255))
        for k in range(3):
            d.rectangle([120 + k * 70, h - 74, 160 + k * 70, h - 62], fill=(244, 242, 236, 255))
    return _canvas('chalk2', list(lines) + [w, h], w, h, draw)


def rules_img(w=600, h=800):
    """The typed page of thirteen rules, pinned up in the gym: BASKET BALL, thirteen numbered lines, a signature."""
    def draw(im, d):
        d.rectangle([0, 0, w, h], fill=(246, 240, 224, 255))
        d.text((w / 2, 70), 'BASKET BALL', font=paint2d._font(paint2d.FONT_SIGN, 64), fill=(30, 26, 22, 255), anchor='mm')
        d.line([(120, 112), (w - 120, 112)], fill=(30, 26, 22, 255), width=3)
        rnd = random.Random(13)
        for i in range(13):
            y = 150 + i * 44
            d.text((60, y), f'{i + 1}.', font=paint2d._font(paint2d.FONT_SIGN, 26), fill=(30, 26, 22, 255), anchor='lm')
            x = 104
            while x < w - 60:
                L = rnd.randint(18, 70)
                d.rectangle([x, y - 5, min(x + L, w - 60), y + 5], fill=(70, 64, 58, 255))
                x += L + 12
        d.text((w - 70, h - 50), 'J. NAISMITH', font=paint2d._font(paint2d.FONT_HAND if hasattr(paint2d, 'FONT_HAND') else paint2d.FONT_SIGN, 34),
               fill=(40, 50, 110, 255), anchor='rm')
        d.ellipse([w / 2 - 12, 8, w / 2 + 12, 32], fill=(200, 40, 40, 255))
    return _canvas('rules13', [w, h, 1], w, h, draw)


def tape_img(w=120, h=1240, feet=10):
    """A yellow measuring tape from the floor to ten feet, the 10 FT mark in red at the top."""
    def draw(im, d):
        d.rectangle([0, 0, w, h], fill=(246, 206, 60, 255))
        px = (h - 40) / feet
        for k in range(feet * 12 + 1):
            y = h - 20 - k * px / 12
            L = w * (0.6 if k % 12 == 0 else (0.35 if k % 6 == 0 else 0.18))
            d.line([(0, y), (L, y)], fill=(30, 26, 22, 255), width=4 if k % 12 == 0 else 2)
            if k % 12 == 0 and k:
                d.text((w * 0.92, y), str(k // 12), font=paint2d._font(paint2d.FONT_SIGN, 40), fill=(30, 26, 22, 255), anchor='rm')
        d.rectangle([0, 0, w, 64], fill=(214, 40, 40, 255))
        d.text((w / 2, 32), f'{feet} FT', font=paint2d._font(paint2d.FONT_SIGN, 38), fill=(255, 250, 240, 255), anchor='mm')
    return _canvas('tape10', [w, h, feet], w, h, draw)


def ladder(T, loc, h=3.0, yaw=0.0, lean=0.18, name='ladder', parent=None):
    """A wooden step ladder leaning back (toward +Y before yaw) by `lean` radians; rungs every 30 cm."""
    root = T._link(bpy.data.objects.new(name, None), parent)
    root.location = loc
    root.rotation_euler = (lean, 0, yaw)
    wood = shared('ladderwood', (196, 150, 94), rough=0.6, tex='wood', scale=6)
    for x in (-0.24, 0.24):
        T.prop(name + '.rail', T._box((0.06, 0.05, h), off=(0, 0, h / 2)), (196, 150, 94), loc=(x, 0, 0), parent=root, ol=0.004, mat=wood)
    z = 0.3
    while z < h - 0.1:
        T.prop(name + '.rung', T._cyl(0.022, 0.48, 8, axis='X'), (196, 150, 94), loc=(0, 0, z), parent=root, ol=0.003, mat=wood)
        z += 0.3
    return root


def gym_1891(T, seed=1, baskets=(True, True), board=('HOME  ?', 'VISITORS  ?'), cal_ring=None, flag=True, dusk=False, ball_crate=True, stack=True, rope=True):
    """The gym of the YMCA training school in Springfield, Massachusetts, December 1891; room 16 × 15 (x ±8, the floor
    from y = -4, back wall y = 11), 6.4 m high: brick walls, a maple floor, a running-track balcony (top z 2.15, its
    rail ten feet up) on iron posts along both sides and the back, the peach baskets nailed to the side rails at
    (±6.25, 5.0) (rim z 3.05), tall snowy windows above the balcony, gas globes, wall bars, a climbing rope, a pommel
    horse, medicine balls, a pot-belly stove (5.6, 8.6), a chalk scoreboard on an easel at (3.0, 8.8) (board = its
    lines), a cork board with the typed 13 rules on the back wall at (-2.6, 10.88, 1.3), a DECEMBER 1891 calendar at
    (-0.95, 10.88, 1.35) (cal_ring = t: the red ring is drawn round the 21st), stacked peach baskets at (-5.3, 9.7),
    a crate of balls at (4.6, 9.6). baskets = (left, right): which are up yet."""
    if dusk:
        T.sky((90, 100, 150), (240, 180, 140), 0.6)
        T.sun(8, -60, 1.0, (255, 190, 140))
    else:
        T.sky((170, 186, 210), (236, 238, 242), 0.8)
        T.sun(25, -60, 1.2, (240, 244, 255))
    K.room(16, 15, 6.4, wall=(170, 96, 72), floor=(222, 178, 116), floor_tex='wood', at=(0, -3, 0))
    restyle_room(mat=shared('gymbrick', (168, 94, 70), rough=0.9, tex='brick', color2=(136, 74, 56), scale=6))
    K.wainscot(16, 15, at=(0, -3, 0), color=(120, 78, 48), rail=(230, 214, 176), height=1.0)
    soft_light(T, 11, 6.4, warm=(255, 230, 196), fill=1.25)
    iron = shared('gymiron', (52, 54, 58), rough=0.4)
    oak = shared('gymoak', (150, 100, 58), rough=0.55, tex='wood', scale=6)
    # the running-track balcony: slabs, iron posts, balusters and the ten-foot rail
    z0 = BB_BAL_Z
    for sx in (-1, 1):
        T.prop('balslab', T._box((1.4, 14.9, 0.22)), (150, 100, 58), loc=(sx * 7.2, 3.45, z0 - 0.11), ol=0.006, mat=oak)
        T.prop('balfascia', T._box((0.06, 14.9, 0.32)), (230, 214, 176), loc=(sx * 6.5, 3.45, z0 - 0.2), ol=0.004)
        for y in (-2.5, 0.5, 3.5, 6.5, 9.5):
            T.prop('balpost', T._cyl(0.06, z0 - 0.22, 10, off=(0, 0, (z0 - 0.22) / 2)), (52, 54, 58), loc=(sx * 6.55, y, 0), ol=0.004, mat=iron)
        y = -3.9
        while y < 9.5:
            T.prop('baluster', T._box((0.035, 0.035, 0.86), off=(0, 0, 0.43)), (52, 54, 58), loc=(sx * 6.5, y, z0), ol=0.0, mat=iron)
            y += 0.3
        T.prop('balrail', T._box((0.1, 13.6, 0.08)), (150, 100, 58), loc=(sx * 6.5, 2.85, BB_RIM - 0.04), ol=0.004, mat=oak)
        T.prop('balrail2', T._box((0.06, 13.6, 0.05)), (52, 54, 58), loc=(sx * 6.5, 2.85, z0 + 0.12), ol=0.0, mat=iron)
    T.prop('balslabb', T._box((13.0, 1.4, 0.22)), (150, 100, 58), loc=(0, 10.2, z0 - 0.11), ol=0.006, mat=oak)
    T.prop('balfasciab', T._box((13.0, 0.06, 0.32)), (230, 214, 176), loc=(0, 9.5, z0 - 0.2), ol=0.004)
    x = -6.5
    while x <= 6.5:
        T.prop('baluster', T._box((0.035, 0.035, 0.86), off=(0, 0, 0.43)), (52, 54, 58), loc=(x, 9.5, z0), ol=0.0, mat=iron)
        x += 0.3
    T.prop('balrailb', T._box((13.1, 0.1, 0.08)), (150, 100, 58), loc=(0, 9.5, BB_RIM - 0.04), ol=0.004, mat=oak)
    for x in (-3.3, 0.0, 3.3):
        T.prop('balpost', T._cyl(0.06, z0 - 0.22, 10, off=(0, 0, (z0 - 0.22) / 2)), (52, 54, 58), loc=(x, 9.55, 0), ol=0.004, mat=iron)
    # the peach baskets, nailed to the rail
    for k, sx in enumerate((-1, 1)):
        if baskets[k]:
            peach_basket(T, (sx * BB_HOOP[0], BB_HOOP[1], BB_RIM), name='hoop' + 'LR'[k], nailed=True, yaw=-math.pi / 2 * sx)  # board toward the rail
    # tall windows of snow above the balcony
    for x in (-5.0, -2.5, 0.0, 2.5, 5.0):
        snow_window((x, 10.88, 4.35), seed=seed + int(x * 2), dusk=dusk)
    for sx in (-1, 1):
        for y in (-1.5, 1.5, 4.5, 7.5):
            snow_window((sx * 7.88, y, 4.35), yaw=math.radians(-90 * sx), seed=seed + int(y * 3) + sx, dusk=dusk)
    K.beams(16, 15, 6.4, at=(0, -3, 0), every=2.2, color=(120, 80, 50))
    glass = T.flat('gasglobe', (255, 226, 170), 3.5)
    for x in (-3.2, 3.2):
        for y in (0.5, 5.0, 9.0):
            T.prop('gaspipe', T._cyl(0.015, 1.1, 6, off=(0, 0, 0.55)), (52, 54, 58), loc=(x, y, 5.3), ol=0.0, mat=iron)
            T.mesh('gasglobe', T._sphere(0.14, (1, 1, 1.1)), glass, loc=(x, y, 5.2))
            T.lamp((x, y, 5.0), 60, (255, 214, 160), 0.2)
    # the wall bars, rope, horse, medicine balls, benches
    for x in (0.9, 1.6, 2.3, 3.0, 3.7):
        T.prop('wbpost', T._box((0.07, 0.06, 1.9), off=(0, 0, 0.95)), (196, 150, 94), loc=(x, 10.8, 0), ol=0.003, mat=shared('ladderwood', (196, 150, 94), rough=0.6, tex='wood', scale=6))
    for k in range(12):
        T.prop('wbrung', T._cyl(0.02, 2.9, 8, axis='X'), (196, 150, 94), loc=(2.3, 10.76, 0.15 + k * 0.15), ol=0.0, mat=shared('ladderwood', (196, 150, 94), rough=0.6, tex='wood', scale=6))
    if rope:
        T.prop('rope', T._cyl(0.022, 5.6, 8, off=(0, 0, -2.8)), (200, 176, 130), loc=(4.6, 7.4, 6.35), ol=0.003, tex='stripes', color2=(170, 146, 100), scale=40)
    T.prop('horse', T._box((1.5, 0.4, 0.36), bevel=0.12), (110, 70, 44), loc=(-1.6, 9.0, 1.1), ol=0.006, tex='noise', color2=(90, 56, 34), scale=6, rough=0.5)
    for sx in (-0.4, 0.4):
        T.prop('handle', _torus(0.08, 0.02, 16, 6), (150, 100, 58), loc=(-1.6 + sx, 9.0, 1.3), rot=(math.pi / 2, 0, 0), ol=0.0, mat=oak)
    for sx, sy in ((-0.5, -0.14), (0.5, 0.14)):
        T.prop('horseleg', T._cyl(0.05, 0.95, 8, off=(0, 0, 0.47)), (52, 54, 58), loc=(-1.6 + sx, 9.0 + sy, 0), rot=(0, sx * 0.2, 0), ol=0.003, mat=iron)
    for k, (x, y) in enumerate(((5.6, 9.9), (5.95, 10.1), (5.75, 10.35))):
        T.prop('medball', T._sphere(0.2), (100, 62, 36), loc=(x, y, 0.2), ol=0.005, tex='stripes', color2=(80, 48, 28), scale=8, rough=0.5)
    for sx in (-1, 1):
        for y in (0.0, 3.0, 6.5):
            K.bench((sx * 7.35, y, 0), yaw=math.radians(90 * -sx), w=2.2)
    # the stove, the easel scoreboard, the cork board, the calendar
    T.prop('stovebase', T._cyl(0.36, 0.9, 20, off=(0, 0, 0.6)), (36, 36, 40), loc=(5.6, 8.6, 0), ol=0.006, mat=iron)
    T.prop('stovebelly', T._sphere(0.42, (1, 1, 0.8)), (36, 36, 40), loc=(5.6, 8.6, 0.85), ol=0.006, mat=iron)
    T.prop('stovepipe', T._cyl(0.09, 5.4, 12, off=(0, 0, 2.7)), (36, 36, 40), loc=(5.6, 8.6, 1.0), ol=0.004, mat=iron)
    T.mesh('stoveglow', T._box((0.22, 0.02, 0.14)), T.flat('stovefire', (255, 140, 50), 6.0), loc=(5.6, 8.19, 0.62))
    T.lamp((5.6, 8.0, 0.7), 40, (255, 150, 70), 0.3)
    for sx in (-1, 1):
        T.prop('easelleg', T._box((0.05, 0.05, 2.2), off=(0, 0, 1.1)), (150, 100, 58), loc=(3.0 + sx * 0.55, 8.82, 0), rot=(-0.06, sx * -0.12, 0), ol=0.003, mat=oak)
    T.prop('easelback', T._box((0.05, 0.05, 2.0), off=(0, 0, 1.0)), (150, 100, 58), loc=(3.0, 9.5, 0), rot=(0.3, 0, 0), ol=0.003, mat=oak)
    if board:
        T.picture('scoreboard', chalk_img(board), 1.4, 1.0, loc=(3.0, 8.74, 1.45), thick=0.02)
    T.prop('cork', T._box((1.3, 0.04, 0.9)), (186, 140, 96), loc=(-2.6, 10.9, 1.3), ol=0.004, tex='noise', color2=(160, 116, 76), scale=20)
    T.picture('rulespage', rules_img(), 0.42, 0.56, loc=(-2.78, 10.875, 1.3), thick=0.002)
    T.picture('notice', paint2d.sign('GYM CLASS\n11:30', 600, 420, bg=(240, 232, 210), fg=(40, 40, 60), border=(240, 232, 210)), 0.36, 0.25,
              loc=(-2.2, 10.875, 1.48), rot=(0, 0.06, 0), thick=0.002)
    T.picture('notice2', paint2d.sign('Y.M.C.A.', 600, 300, bg=(230, 60, 50), fg=(250, 246, 236), border=(250, 246, 236)), 0.34, 0.17,
              loc=(-2.2, 10.875, 1.1), rot=(0, -0.05, 0), thick=0.002)
    T.picture('calendar', month_img('DECEMBER', 1891), 0.45, 0.5, loc=(-0.95, 10.88, 1.35), thick=0.003)
    if cal_ring is not None:
        cx, cz = month_cell('DECEMBER', 1891, 21, 0.45, 0.5)
        ring = T.picture('calring', ring_img(), 0.1, 0.08, loc=(-0.95 + cx, 10.86, 1.35 + cz), thick=0.001, alpha=True)
        T.key(ring, 'scale', cal_ring - 0.01, (0, 0, 0), 'CONSTANT')
        T.key(ring, 'scale', cal_ring + 0.12, (1.2, 1.2, 1.2))
        T.key(ring, 'scale', cal_ring + 0.22, (1, 1, 1))
    if flag:
        T.picture('gymflag', flag_img(stars=44), 1.7, 0.9, loc=(0, 9.44, 2.5), thick=0.004)
    if stack:
        basket_stack(T, (-5.3, 9.7, 0), n=5, seed=seed)
    if ball_crate:
        T.prop('ballcrate', T._box((0.8, 0.6, 0.5), off=(0, 0, 0.25)), (176, 130, 78), loc=(4.6, 9.6, 0), ol=0.005, tex='wood', scale=5)
        for k, (x, y) in enumerate(((-0.2, -0.1), (0.15, 0.08), (0.0, 0.12))):
            leather_ball(T, (4.6 + x, 9.6 + y, 0.56 + (k == 2) * 0.12), name=f'crateball{k}')
    T.prop('door', T._box((0.08, 1.6, 2.4), off=(0, 0, 1.2)), (110, 70, 44), loc=(7.86, 1.2, 0), ol=0.005, tex='wood', scale=5)
    T.prop('doorframe', T._box((0.1, 1.9, 0.12)), (230, 214, 176), loc=(7.84, 1.2, 2.46), ol=0.004)
    K.motes((-6, 6, -2, 10, 0.5, 5.5), n=80, seed=seed)


def snow_street(T, seed=1, length=36, carriage_t=None, signpost=True, flakes=None, shops=None, end_sign='Y.M.C.A. TRAINING SCHOOL',
                sign_text='SPRINGFIELD\nMASS.', town='1890s', backdrop='hills'):
    """Springfield, Massachusetts in December 1891: a snowy main street along +Y (x 0, 6 m of slush with wheel ruts),
    brick shops with snow on the roofs both sides (fronts at x ±4.6), gas lamps, snowbanks, snowy trees, smoking
    chimneys, the Y.M.C.A. TRAINING SCHOOL across the end of the street (front at y = length + 4), a SPRINGFIELD, MASS.
    signpost at (3.4, 2.5); carriage_t = (t0, t1): a horse and carriage drives toward the camera; flakes = (t0, t1).
    shops, end_sign and sign_text re-letter it for another town. town: an era of vista3d.ERAS — the rest of
    the town rises behind the street (snowy roofs, steeples, smoking chimneys); None = open hills."""
    T.sky((150, 168, 200), (232, 236, 242), 0.95, backdrop=backdrop)
    T.sun(20, -40, 2.0, (255, 240, 226), angle=4)
    T.clouds(12, seed, color=(236, 238, 244), glow=0.3)
    T.haze(14, 220, 0.75)
    T.ground(300, (240, 243, 248), (222, 228, 238), tex='ground', scale=0.15, z=-0.02)
    K.hills(500, 60, 14, 0.012, (238, 242, 248), (206, 214, 228), center=(0, 30))
    K.road([(0, -12), (0, length + 6)], width=6.0, color=(160, 152, 146), dashes=False, tex='cobble',
           color2=[(150, 142, 136), (178, 170, 162), (128, 122, 118)])
    ruts(T, [(x, y) for x, y in ((0.0, -12), (0.0, length + 4))], gap=1.6, color=(132, 120, 112))
    snowmat = shared('snowbank', (246, 248, 252), rough=0.9, tex='noise', color2=(226, 232, 242), scale=3)
    rnd = random.Random(seed)
    shops = list(shops or ['DRY GOODS', 'BAKERY', 'HARDWARE', 'POST OFFICE', 'TAILOR', 'DRUGS', 'BOOKS', 'HATS'])
    k = 0
    for side in (-1, 1):
        y = -4.0
        while y < length - 4:
            w = rnd.uniform(6.5, 8.5)
            K.building(at=(side * 4.6, y + w / 2, 0), w=w, d=7, h=rnd.uniform(5.5, 8.5), walls='brick',
                       wall=rnd.choice(((168, 92, 70), (150, 80, 62), (186, 110, 84))), trim=rnd.choice(((236, 228, 210), (60, 70, 60), (120, 40, 36))),
                       roof=(244, 246, 250), windows=3, sign=shops[k % len(shops)], sign_color=((40, 50, 60), (240, 230, 200)), yaw=math.radians(90 * -side),
                       chimney=True, smoke=rnd.random() < 0.6, flowers=False, seed=seed + k)
            k += 1
            y += w + 0.4
        for y in range(-6, length, 3):
            T.prop('bank', T._ico(rnd.uniform(0.45, 0.8), 2, 0.25, scale=(1.4, 1.0, 0.45), seed=y + side), (246, 248, 252), loc=(side * 3.2, y + rnd.uniform(-0.8, 0.8), 0), ol=0.006,
                   mat=snowmat)
        for y in range(-2, length, 7):
            K.lamp_post((side * 3.7, y, 0), h=3.4, glow=True)
            T.prop('lpsnow', T._sphere(0.2, (1.1, 1.1, 0.5)), (246, 248, 252), loc=(side * 3.7, y, 3.98), ol=0.003, mat=snowmat)
    for i in range(10):
        sx = 1 if i % 2 else -1
        K.tree((sx * rnd.uniform(9, 16), rnd.uniform(-4, length + 10), 0), s=rnd.uniform(0.9, 1.3), color=(236, 240, 246), seed=i)
    K.building(at=(0, length + 4, 0), w=16, d=10, h=10, walls='brick', wall=(160, 88, 66), trim=(236, 228, 210), roof=(244, 246, 250), windows=5,
               sign=end_sign, sign_color=((30, 60, 110), (250, 246, 236)), chimney=True, smoke=True, flowers=False, seed=seed + 40)
    if signpost:
        K.signpost((3.4, 2.5, 0), sign_text, yaw=-0.35, color=(40, 70, 50))
    if carriage_t:
        c = carriage((1.5, length - 6, 0), yaw=-math.pi / 2, color=(40, 40, 46), name='sleigh')
        T.key(c, 'location', carriage_t[0], (1.5, length - 6, 0), 'LINEAR')
        T.key(c, 'location', carriage_t[1], (1.5, length - 6 - (carriage_t[1] - carriage_t[0]) * 2.6, 0), 'LINEAR')
    if flakes:
        snowfall(T, flakes[0], flakes[1], (-6, 6, -2, 14), z=(0, 7), n=260, seed=seed)
    if town:
        V.skyline(center=(0, length * 0.5), arc=(-80, 80), radius=(length * 0.5 + 24, length * 0.5 + 150), era=town, seed=seed + 7,
                  name='snowtown', snow=True, sink=0.8, lamps=False)
        V.life('day', center=(0, length * 0.5), radius=90, era=town, seed=seed + 3, arc=(-50, 50))


def log_cabin(T, loc, yaw=0.0, s=1.0):
    """A log cabin with a snowy gable roof, a glowing window, a door and a smoking stone chimney (faces -Y)."""
    root = T._link(bpy.data.objects.new('cabin', None))
    root.location = loc
    root.rotation_euler = (0, 0, yaw)
    root.scale = (s, s, s)
    logs = shared('cabinlogs', (130, 84, 50), rough=0.8, tex='stripes', color2=(96, 60, 34), scale=7)
    T.prop('cabinbody', T._box((4.6, 3.6, 2.5), off=(0, 0, 1.25)), (130, 84, 50), parent=root, ol=0.012, mat=logs)
    T.prop('cabingable', _prism([(-2.4, 2.5), (2.4, 2.5), (0, 4.1)], 3.6, off=(0, -1.8, 0)), (130, 84, 50), parent=root, ol=0.012, mat=logs)
    snow = shared('snowbank', (246, 248, 252), rough=0.9, tex='noise', color2=(226, 232, 242), scale=3)
    for sx in (-1, 1):
        a = math.atan2(1.6, 2.4)
        T.prop('cabinroof', T._box((2.95, 4.2, 0.2)), (246, 248, 252), loc=(sx * 1.25, 0, 3.35), rot=(0, -sx * a, 0), parent=root, ol=0.01, mat=snow)
    T.prop('cabindoor', T._box((0.9, 0.06, 1.8), off=(0, 0, 0.9)), (90, 56, 30), loc=(-0.8, -1.82, 0), parent=root, ol=0.006, tex='wood', scale=5)
    T.mesh('cabinwin', T._box((0.9, 0.06, 0.7)), T.flat('cabinglow', (255, 200, 120), 3.0), loc=(1.1, -1.82, 1.4), parent=root)
    T.prop('cabinsill', T._box((1.1, 0.16, 0.08)), (246, 248, 252), loc=(1.1, -1.88, 1.02), parent=root, ol=0.004, mat=snow)
    T.prop('chimney', T._box((0.6, 0.6, 4.6), off=(0, 0, 2.3)), (130, 128, 124), loc=(2.0, 0.8, 0), parent=root, ol=0.008, tex='noise', color2=(100, 98, 96), scale=6)
    K.smoke_puffs((loc[0] + 2.0 * s, loc[1] + 0.8 * s, 4.7 * s), n=6, size=0.5)
    return root


def snow_woods(T, seed=1, sign='ALMONTE\nONTARIO', flakes=None, cabin=True):
    """The snowy pine woods of Ontario: a log cabin at (-2.6, 9) with smoke, a frozen pond at (3.6, 11), pines with
    snow on every tier, a red signpost at (1.6, 3.2), a fence of split rails, snow drifting down."""
    T.sky((110, 160, 220), (236, 240, 246), 1.0)
    T.sun(18, -35, 3.0, (255, 236, 214), angle=3)
    T.clouds(10, seed, color=(250, 250, 255), glow=0.4)
    T.haze(16, 260, 0.7)
    T.ground(300, (242, 245, 250), (220, 228, 240), tex='ground', scale=0.15, z=-0.02)
    K.hills(600, 50, 18, 0.012, (240, 244, 250), (196, 208, 226), center=(0, 30))
    K.ridge(230, 30, 70, (120, 150, 170), seed=seed)
    snow = shared('snowbank', (246, 248, 252), rough=0.9, tex='noise', color2=(226, 232, 242), scale=3)
    rnd = random.Random(seed)
    spots = []
    for i in range(70):
        x, y = rnd.uniform(-26, 26), rnd.uniform(5, 60)
        if abs(x) < 4.5 and y < 16:
            continue
        spots.append((x, y))
    for (x, y) in [(-4.8, 6.0), (5.4, 6.8), (-6.5, 12.5), (7.0, 14)] + spots:
        s = rnd.uniform(0.9, 1.6)
        K.tree((x, y, 0), s=s, kind='pine', color=(36, 84, 58), seed=int(x * 7 + y))
        for i in range(3):
            T.prop('pinesnow', T._cyl(0.7 * s * (1 - i * 0.25), 0.55 * s, 10, r2=0.0, off=(0, 0, 2.3 * s + i * 0.9 * s)), (246, 248, 252), loc=(x, y, 0), ol=0.0, mat=snow)
    if cabin:
        log_cabin(T, (-2.6, 9.0, 0), yaw=0.25)
    T.prop('pond', T._cyl(2.4, 0.03, 32), (180, 214, 236), loc=(3.6, 11.0, 0.0), rot=(0, 0, 0), ol=0.006, rough=0.08)
    for k in range(5):
        T.prop('rail', T._box((2.0, 0.08, 0.08)), (120, 86, 56), loc=(-1.2 - k * 1.9, 4.2 + k * 0.4, 0.55 + (k % 2) * 0.25), rot=(0, 0, 0.2), ol=0.004, tex='wood')
    if sign:
        K.signpost((1.6, 3.2, 0), sign, yaw=-0.3, color=(170, 40, 34))
    if flakes:
        snowfall(T, flakes[0], flakes[1], (-5, 5, -1, 10), z=(0, 6), n=160, seed=seed)


def court_img(w=1500, h=2800):
    """A modern court seen from above (top = the far basket): maple, red keys, white lines, a centre circle."""
    def draw(im, d):
        rnd = random.Random(3)
        d.rectangle([0, 0, w, h], fill=(222, 170, 106, 255))
        for x in range(0, w, 30):
            d.line([(x, 0), (x, h)], fill=(206, 154, 92, 255), width=2)
        for k in range(400):
            x, y = rnd.randrange(0, w, 30), rnd.uniform(0, h)
            d.line([(x, y), (x + 30, y)], fill=(200, 148, 88, 255), width=2)
        white, red = (250, 248, 240, 255), (196, 44, 40, 255)
        d.rectangle([20, 20, w - 20, h - 20], outline=white, width=10)
        for top in (True, False):
            y0 = 20 if top else h - 20
            sgn = 1 if top else -1
            kx0, kx1 = w / 2 - 245, w / 2 + 245
            ky1 = y0 + sgn * 580
            d.rectangle([kx0, min(y0, ky1), kx1, max(y0, ky1)], fill=red, outline=white, width=8)
            d.ellipse([w / 2 - 180, ky1 - 180, w / 2 + 180, ky1 + 180], outline=white, width=8)
            cy = y0 + sgn * 160
            d.arc([w / 2 - 675, cy - 675, w / 2 + 675, cy + 675], 0 if top else 180, 180 if top else 360, fill=white, width=8)
            d.line([(w / 2 - 675, y0), (w / 2 - 675, cy)], fill=white, width=8)
            d.line([(w / 2 + 675, y0), (w / 2 + 675, cy)], fill=white, width=8)
        d.line([(20, h / 2), (w - 20, h / 2)], fill=white, width=8)
        d.ellipse([w / 2 - 180, h / 2 - 180, w / 2 + 180, h / 2 + 180], fill=red, outline=white, width=8)
    return _canvas('court', [w, h, 1], w, h, draw)


def crowd_img(seed=1, w=1600, h=500, rows=6):
    """Packed seats seen from the court: rows of fans in team colours, heads and waving hands."""
    def draw(im, d):
        rnd = random.Random(seed)
        d.rectangle([0, 0, w, h], fill=(40, 36, 44, 255))
        rh = h / rows
        for r in range(rows):
            y = r * rh
            d.rectangle([0, y + rh * 0.78, w, y + rh], fill=(120, 30, 36, 255))
            x = rnd.uniform(0, 20)
            while x < w:
                col = rnd.choice(((214, 60, 50), (250, 246, 236), (40, 80, 160), (240, 180, 40), (214, 60, 50), (60, 60, 70)))
                skin = rnd.choice(((250, 220, 190), (230, 180, 140), (170, 110, 70), (120, 80, 50)))
                d.rectangle([x, y + rh * 0.45, x + rh * 0.5, y + rh * 0.85], fill=col + (255,))
                d.ellipse([x + rh * 0.08, y + rh * 0.15, x + rh * 0.42, y + rh * 0.5], fill=skin + (255,))
                if rnd.random() < 0.25:
                    d.line([(x + rh * 0.45, y + rh * 0.5), (x + rh * 0.6, y + rh * 0.05)], fill=skin + (255,), width=6)
                x += rh * rnd.uniform(0.52, 0.7)
    return _canvas('crowd', [seed, w, h, rows], w, h, draw)


def backboard_img(w=720, h=420):
    def draw(im, d):
        d.rectangle([0, 0, w, h], fill=(220, 236, 248, 70))
        d.rectangle([0, 0, w - 1, h - 1], outline=(250, 250, 250, 255), width=22)
        d.rectangle([w / 2 - 120, h - 200, w / 2 + 120, h - 40], outline=(250, 250, 250, 255), width=14)
    return _canvas('backboard', [w, h], w, h, draw)


def modern_hoop(T, y=18.8, side=1, ball_t=None):
    """A modern basket at the end y (the board faces the court): padded stanchion, glass board, orange rim, white net."""
    b = y + side * 0.0
    T.prop('stanbase', T._box((1.4, 2.0, 1.0), off=(0, 0, 0.5), bevel=0.08), (30, 60, 140), loc=(0, b + side * 2.8, 0), ol=0.008, rough=0.5)
    T.prop('stanpole', T._box((0.3, 0.3, 3.0), off=(0, 0, 1.5)), (40, 44, 52), loc=(0, b + side * 2.6, 0.9), ol=0.006)
    T.prop('stanarm', T._box((0.26, 2.4, 0.26)), (40, 44, 52), loc=(0, b + side * 1.3, 3.75), rot=(side * -0.25, 0, 0), ol=0.006)
    T.picture('board', backboard_img(), 1.83, 1.07, loc=(0, b, 3.35), rot=(0, 0, 0 if side > 0 else math.pi), thick=0.01, alpha=True, rough=0.05)
    T.prop('boardframe', T._box((1.9, 0.05, 0.06)), (40, 44, 52), loc=(0, b + side * 0.04, 2.82), ol=0.004)
    rc = (0, b - side * 0.38, BB_RIM)
    T.prop('rim', _torus(0.23, 0.012, 40, 8), (240, 90, 30), loc=rc, ol=0.003, rough=0.35)
    T.prop('rimbracket', T._box((0.16, 0.16, 0.04)), (240, 90, 30), loc=(0, b - side * 0.08, BB_RIM), ol=0.003)
    T.prop('net', _tube(0.15, 0.23, 0.42, off=(0, 0, -0.21)), (250, 250, 250), loc=rc, ol=0.0, tex='checker', color2=(200, 200, 205), scale=26, rough=0.9)
    return rc


def arena(T, seed=1, crowd=True):
    """A modern arena at game time, court along +Y (x ±7.5, y -8…20; the basket at the far end, rim (0, 18.42, 3.05)):
    a glossy court, stands of fans on three sides, a jumbotron, banners, bright lights."""
    T.sky((16, 18, 28), (30, 30, 44), 0.25)
    T.picture('court', court_img(), 15, 28, loc=(0, 6, 0.005), rot=(-math.pi / 2, 0, 0), thick=0.01, rough=0.18)
    T.prop('apron', T._box((24, 40, 0.02)), (40, 40, 52), loc=(0, 6, -0.01), ol=0.0, rough=0.4)
    modern_hoop(T, 18.8, 1)
    for k in range(7):  # stands rise behind the baseline and along both sides
        z, step = 0.5 + k * 0.75, k * 0.9
        T.prop('tierb', T._box((22, 0.9, 0.75)), (60, 40, 50), loc=(0, 22.4 + step, z - 0.37), ol=0.003)
        for sx in (-1, 1):
            T.prop('tiers', T._box((0.9, 30, 0.75)), (60, 40, 50), loc=(sx * (10.0 + step), 6, z - 0.37), ol=0.003)
    if crowd:
        a = math.atan2(0.75, 0.9)
        T.picture('crowdb', crowd_img(seed, rows=7), 22, 7.4, loc=(0, 25.0, 2.9), rot=(-a, 0, 0), thick=0.01, emit=0.35)
        for sx in (-1, 1):
            T.picture('crowds', crowd_img(seed + 1 + sx, w=2400, rows=7), 30, 7.4, loc=(sx * 12.6, 6, 2.9), rot=(-a, 0, math.radians(90 * -sx)), thick=0.01, emit=0.35)
    T.prop('jumbo', T._box((4, 4, 2.4)), (30, 30, 36), loc=(0, 6, 11), ol=0.006)
    for k in range(4):
        r = k * math.pi / 2
        T.picture('jumboscreen', paint2d.sign('13 RULES\nSINCE 1891', 900, 540, bg=(20, 24, 40), fg=(255, 210, 80), border=(214, 60, 50)), 3.6, 2.1,
                  loc=(2.02 * math.sin(r), 6 - 2.02 * math.cos(r), 11), rot=(0, 0, r), emit=2.0, thick=0.01)
    for k, x in enumerate((-6, -2, 2, 6)):
        T.picture('banner', paint2d.sign(('CHAMPIONS', 'HALL OF FAME', 'SINCE 1891', 'SPRINGFIELD')[k], 400, 900, bg=(30, 60, 140), fg=(250, 246, 236),
                                         border=(240, 180, 40)), 1.2, 2.7, loc=(x, 26.5, 9.5), thick=0.01)
    T.prop('arenaroof', T._box((44, 52, 0.3)), (26, 26, 34), loc=(0, 6, 15.2), ol=0.0, rough=0.8)
    glow = T.flat('ceillight', (255, 250, 236), 6.0)
    for x in range(-12, 13, 3):
        T.prop('truss', T._box((0.25, 46, 0.4)), (60, 62, 70), loc=(x, 6, 14.6), ol=0.003, rough=0.4)
        for y in range(-10, 26, 4):
            T.mesh('ceillight', T._cyl(0.38, 0.06, 14), glow, loc=(x + 1.5, y, 14.75))
    for x in (-6, 0, 6):
        for y in (-2, 6, 14):
            T.lamp((x, y, 13), 1500, (255, 250, 240), 3.0, kind='AREA')
    T.lamp((0, 16, 7), 600, (255, 244, 230), 4.0, kind='AREA')


def earth_mat(r):
    """Oceans, green and tan continents (noise through a hard ramp) and white polar caps, in object space."""
    m, nt, out = T._nodes('earthskin')
    L = nt.links
    tc = nt.nodes.new('ShaderNodeTexCoord')
    nz = nt.nodes.new('ShaderNodeTexNoise')
    nz.inputs['Scale'].default_value = 1.8 / r
    nz.inputs['Detail'].default_value = 7.0
    nz.inputs['Roughness'].default_value = 0.6
    ramp = nt.nodes.new('ShaderNodeValToRGB')
    ramp.color_ramp.interpolation = 'CONSTANT'
    els = ramp.color_ramp.elements
    els[0].position, els[0].color = 0.0, T._rgba((28, 78, 176))
    els[1].position, els[1].color = 0.53, T._rgba((72, 150, 66))
    for pos, col in ((0.5, (46, 112, 206)), (0.6, (120, 160, 70)), (0.66, (196, 172, 112))):
        e = els.new(pos)
        e.color = T._rgba(col)
    sep = nt.nodes.new('ShaderNodeSeparateXYZ')
    ab = nt.nodes.new('ShaderNodeMath')
    ab.operation = 'ABSOLUTE'
    gt = nt.nodes.new('ShaderNodeMath')
    gt.operation = 'GREATER_THAN'
    gt.inputs[1].default_value = 0.84 * r
    mix = nt.nodes.new('ShaderNodeMix')
    mix.data_type = 'RGBA'
    mix.inputs[7].default_value = T._rgba((246, 248, 252))
    bs = nt.nodes.new('ShaderNodeBsdfPrincipled')
    bs.inputs['Roughness'].default_value = 0.5
    L.new(tc.outputs['Object'], nz.inputs['Vector'])
    L.new(nz.outputs['Fac'], ramp.inputs['Fac'])
    L.new(tc.outputs['Object'], sep.inputs[0])
    L.new(sep.outputs['Z'], ab.inputs[0])
    L.new(ab.outputs[0], gt.inputs[0])
    L.new(gt.outputs[0], mix.inputs[0])
    L.new(ramp.outputs['Color'], mix.inputs[6])
    L.new(mix.outputs[2], bs.inputs['Base Color'])
    L.new(bs.outputs[0], out.inputs[0])
    return m


def atmos_mat():
    """A see-through blue glow that only shows at the planet's rim (Layer Weight facing → transparent/emission)."""
    m, nt, out = T._nodes('atmos')
    L = nt.links
    lw = nt.nodes.new('ShaderNodeLayerWeight')
    lw.inputs['Blend'].default_value = 0.35
    pw = nt.nodes.new('ShaderNodeMath')
    pw.operation = 'POWER'
    pw.inputs[1].default_value = 2.2
    tr = nt.nodes.new('ShaderNodeBsdfTransparent')
    em = nt.nodes.new('ShaderNodeEmission')
    em.inputs['Color'].default_value = T._rgba((110, 170, 255))
    em.inputs['Strength'].default_value = 2.5
    mx = nt.nodes.new('ShaderNodeMixShader')
    L.new(lw.outputs['Facing'], pw.inputs[0])
    L.new(pw.outputs[0], mx.inputs[0])
    L.new(tr.outputs[0], mx.inputs[1])
    L.new(em.outputs[0], mx.inputs[2])
    L.new(mx.outputs[0], out.inputs[0])
    return m


def planet_earth(T, t0, t1, loc=(0, 8, 1.6), r=2.2, balls=10, seed=1):
    """The whole planet turning in space, a ring of basketballs orbiting it; stars behind."""
    T.sky((4, 6, 16), (8, 10, 26), 0.2)
    rnd = random.Random(seed)
    star = T.flat('star', (255, 255, 255), 2.0)
    def stars(bm):
        for k in range(500):
            th, ph = rnd.uniform(0, 2 * math.pi), rnd.uniform(-1.2, 1.2)
            R = 70
            p = Vector((R * math.cos(ph) * math.cos(th), R * math.cos(ph) * math.sin(th) + 30, R * math.sin(ph)))
            m = bmesh.ops.create_icosphere(bm, subdivisions=1, radius=rnd.uniform(0.06, 0.18))
            for v in m['verts']:
                v.co += p
    T.mesh('stars', stars, star)
    root = T._link(bpy.data.objects.new('earth', None))
    root.location = loc
    root.rotation_euler = (0.4, 0, 0)
    T.mesh('earthball', T._sphere(r, seg=64, rings=32), earth_mat(r), parent=root)
    T.mesh('atmos', T._sphere(r * 1.05, seg=48, rings=24), atmos_mat(), loc=loc)
    T.key(root, 'rotation_euler', t0, (0.4, 0, 0), 'LINEAR')
    T.key(root, 'rotation_euler', t1, (0.4, 0, 0.9), 'LINEAR')
    for k in range(balls):
        piv = T._link(bpy.data.objects.new('orbit', None))
        piv.location = loc
        piv.rotation_euler = (0.35 + rnd.uniform(-0.15, 0.15), rnd.uniform(-0.2, 0.2), 0)
        a0 = k * 2 * math.pi / balls
        basketball(T, (r * 1.45 * math.cos(a0), r * 1.45 * math.sin(a0), 0), r=0.24, parent=piv, name=f'orb{k}')
        T.key(piv, 'rotation_euler', t0, (piv.rotation_euler[0], piv.rotation_euler[1], 0), 'LINEAR')
        T.key(piv, 'rotation_euler', t1, (piv.rotation_euler[0], piv.rotation_euler[1], 1.4), 'LINEAR')
    T.sun(20, -70, 4.0, (255, 246, 236), angle=1)


# ---------------------------------------------------------------- chocolate chip cookie: the Toll House Inn, Whitman, Massachusetts, 1930s
def cookie(T, loc, r=0.045, parent=None, name='cookie', seed=0, rot=0.0):
    """A golden chocolate chip cookie: a lumpy domed disc with dark chunks on top. Returns its root (key location)."""
    rnd = random.Random(seed)
    root = T._link(bpy.data.objects.new(name, None), parent)
    root.location = loc
    root.rotation_euler = (0, 0, rot)
    dough = shared('cookiedough', (214, 156, 84), rough=0.85, tex='noise', color2=(170, 106, 48), scale=70)
    choc = shared('chocchunk', (58, 32, 20), rough=0.3)

    def body(bm):
        bmesh.ops.create_uvsphere(bm, u_segments=22, v_segments=10, radius=r)
        for v in bm.verts:
            a = math.atan2(v.co.y, v.co.x)
            k = 1 + 0.07 * math.sin(a * 5 + seed) + 0.04 * math.sin(a * 9 + seed * 2)
            v.co = Vector((v.co.x * k, v.co.y * k, v.co.z * (0.3 if v.co.z > 0 else 0.12)))

    def chips(bm):
        for k in range(8):
            a, d = rnd.uniform(0, 2 * math.pi), r * math.sqrt(rnd.uniform(0.0, 0.62))
            cr = r * rnd.uniform(0.12, 0.18)
            g = bmesh.ops.create_icosphere(bm, subdivisions=1, radius=cr)
            zt = 0.3 * r * math.sqrt(max(0.0, 1 - (d / r) ** 2))
            for v in g['verts']:
                v.co = Vector((v.co.x + d * math.cos(a), v.co.y + d * math.sin(a), v.co.z * 0.75 + zt - cr * 0.15))
    T.prop(name + '.body', body, (214, 156, 84), parent=root, ol=0.0015, mat=dough)
    T.mesh(name + '.chips', chips, choc, parent=root, smooth=False)
    return root


def cookie_tray(T, loc, cols=3, rows=2, r=0.045, skip=(), seed=1, name='tray', parent=None):
    """A blackened-tin cookie sheet (rim raised) with cols × rows cookies; skip: (i, j) slots left empty.
    Returns the world spot of each slot {(i, j): (x, y, z)} (z = the sheet's top)."""
    x0, y0, z0 = loc
    w, d = cols * r * 2.7 + 0.04, rows * r * 2.7 + 0.04
    tin = shared('tin', (120, 124, 132), rough=0.32, tex='noise', color2=(88, 90, 96), scale=20)
    T.prop(name, T._box((w, d, 0.008), off=(0, 0, 0.004)), (120, 124, 132), loc=loc, ol=0.002, mat=tin, parent=parent)
    for sx in (-1, 1):
        T.prop(name + 'rim', T._box((0.008, d, 0.016), off=(sx * w / 2, 0, 0.008)), (120, 124, 132), loc=loc, ol=0.0, mat=tin, parent=parent)
    spots = {}
    for i in range(cols):
        for j in range(rows):
            p = (x0 + (i - (cols - 1) / 2) * r * 2.7, y0 + (j - (rows - 1) / 2) * r * 2.7, z0 + 0.008)
            spots[(i, j)] = p
            if (i, j) not in skip:
                cookie(T, (p[0], p[1], p[2] + r * 0.12), r=r, seed=seed * 7 + i * 3 + j, rot=i + j, name=f'{name}c', parent=parent)
    return spots


def choc_bar(T, loc, yaw=0.0, chops=(), seed=1, name='bar'):
    """A semi-sweet bar (6 × 3 squares) on its torn paper wrapper and foil; at each time in `chops` the knife falls
    through the next column and those squares break into chunks that skid apart."""
    rnd = random.Random(seed)
    root = T._link(bpy.data.objects.new(name, None))
    root.location = loc
    root.rotation_euler = (0, 0, yaw)
    choc = shared('chocbar', (66, 36, 22), rough=0.28)
    T.prop('foil', T._box((0.2, 0.11, 0.002)), (200, 204, 210), parent=root, loc=(0.03, 0.0, 0.001), rot=(0, 0, 0.06), ol=0.0, rough=0.25, tex='noise',
           color2=(150, 154, 160), scale=40)
    T.picture('wrapper', wrapper_img('front'), 0.17, 0.085, loc=(0.16, 0.04, 0.003), rot=(math.radians(-90), 0, -0.3), parent=root, thick=0.002)
    cs, ch = 0.026, 0.012
    for i in range(6):
        t = chops[i] if i < len(chops) else None
        for j in range(3):
            p = ((i - 2.5) * cs, (j - 1) * cs, 0.004 + ch / 2)
            sq = T.prop('square', T._box((cs * 0.94, cs * 0.94, ch), bevel=0.002), (66, 36, 22), parent=root, loc=p, ol=0.001, mat=choc)
            if t is not None:
                q = (p[0] + rnd.uniform(-0.018, 0.018) + 0.01 * (i - 2.5), p[1] + rnd.uniform(-0.02, 0.02) + 0.012 * (j - 1), p[2])
                T.key(sq, 'location', t, p, 'CONSTANT')
                T.key(sq, 'location', t + 0.12, q)
                T.key(sq, 'rotation_euler', t, (0, 0, 0), 'CONSTANT')
                T.key(sq, 'rotation_euler', t + 0.12, (rnd.uniform(-0.3, 0.3), rnd.uniform(-0.3, 0.3), rnd.uniform(-0.8, 0.8)))
    return root


def chef_knife(T, loc, yaw=0.0, chops=(), step=0.026, name='knife'):
    """A chef's knife held over the board; for each time in `chops` it lifts and drops, one bar column further on."""
    root = T._link(bpy.data.objects.new(name, None))
    root.location = loc
    root.rotation_euler = (0, 0, yaw)
    steel = shared('steel', (214, 218, 224), rough=0.15)
    T.prop('blade', T._box((0.006, 0.26, 0.055), off=(0, 0.0, 0.0275), bevel=0.002), (214, 218, 224), parent=root, ol=0.0015, mat=steel)
    T.prop('handle', T._box((0.02, 0.12, 0.028), off=(0, 0.19, 0.035), bevel=0.006), (54, 34, 24), parent=root, ol=0.002, tex='wood')
    for k, t in enumerate(chops):
        x = loc[0] + (k - 2.5) * step
        T.key(root, 'location', t - 0.16, (x, loc[1], loc[2] + 0.09))
        T.key(root, 'location', t, (x, loc[1], loc[2]))
        T.key(root, 'location', t + 0.06, (x, loc[1], loc[2]))
    return root


def mixing_bowl(T, loc, r=0.17, drops=None, n=12, stir=None, seed=1, name='bowl'):
    """A cream enamel mixing bowl with a blue band, pale dough inside; drops=(t0, t1): chocolate chunks rain into the
    dough; stir=(t0, t1): a wooden spoon circles through it."""
    rnd = random.Random(seed)
    root = T._link(bpy.data.objects.new(name, None))
    root.location = loc
    enamel = shared('enamel', (242, 238, 226), rough=0.25)
    T.prop('bowlwall', _tube(r * 0.55, r, r * 0.72, seg=36, off=(0, 0, r * 0.36)), (242, 238, 226), parent=root, ol=0.004, mat=enamel)
    T.prop('bowlfoot', T._cyl(r * 0.55, 0.012, 28, off=(0, 0, 0.006)), (242, 238, 226), parent=root, ol=0.003, mat=enamel)
    T.prop('bowlband', _torus(r * 0.99, 0.008, 40, 6, off=(0, 0, r * 0.7)), (40, 80, 160), parent=root, ol=0.0, rough=0.25)
    dough = shared('rawdough', (232, 198, 146), rough=0.9, tex='noise', color2=(214, 176, 120), scale=30)
    T.mesh('dough', T._sphere(r * 0.86, scale=(1, 1, 0.34), seg=28, rings=14, off=(0, 0, r * 0.5)), dough, parent=root)
    choc = shared('chocchunk', (58, 32, 20), rough=0.3)
    for k in range(n):
        a, d = rnd.uniform(0, 2 * math.pi), r * math.sqrt(rnd.uniform(0.02, 0.5))
        rest = (d * math.cos(a), d * math.sin(a), r * 0.5 + r * 0.28 * math.sqrt(max(0, 1 - (d / (r * 0.86)) ** 2)))
        g = T.prop('chunk', T._box((0.018, 0.016, 0.012), bevel=0.002), (58, 32, 20), parent=root, loc=rest, rot=(rnd.uniform(0, 1), rnd.uniform(0, 1), rnd.uniform(0, 3)),
                   ol=0.001, mat=choc)
        if drops:
            t = drops[0] + (drops[1] - drops[0]) * k / max(1, n - 1)
            T.key(g, 'location', drops[0] - 0.05, (rest[0], rest[1], rest[2] + 0.5), 'CONSTANT')
            T.key(g, 'location', t, (rest[0] * 0.6, rest[1] * 0.6, rest[2] + 0.45), 'LINEAR')
            T.key(g, 'location', t + 0.18, rest)
    if stir:
        piv = T._link(bpy.data.objects.new('stir', None), root)
        piv.location = (0, 0, r * 0.6)
        sp = T._link(bpy.data.objects.new('spoon', None), piv)
        sp.location = (r * 0.4, 0, 0)
        sp.rotation_euler = (0, -0.35, 0)
        wood = shared('spoonwood', (200, 150, 90), rough=0.6, tex='wood', scale=12)
        T.prop('spoonh', T._cyl(0.008, 0.32, 10, off=(0, 0, 0.16)), (200, 150, 90), parent=sp, ol=0.0015, mat=wood)
        T.prop('spoonb', T._sphere(0.028, scale=(0.8, 1, 0.35)), (200, 150, 90), parent=sp, ol=0.0015, mat=wood)
        T.key(piv, 'rotation_euler', stir[0], (0, 0, 0), 'LINEAR')
        T.key(piv, 'rotation_euler', stir[1], (0, 0, 2 * math.pi * (stir[1] - stir[0]) / 0.9), 'LINEAR')
    return root


def wrapper_img(side='front', w=640, h=320):
    """The chocolate bar's paper wrapper. front: SEMI-SWEET CHOCOLATE; back: the cookie recipe printed on it."""
    def draw(im, d):
        if side == 'front':
            d.rectangle([0, 0, w - 1, h - 1], fill=(36, 52, 112, 255), outline=(220, 186, 96, 255), width=10)
            d.rectangle([24, 24, w - 25, h - 25], outline=(220, 186, 96, 255), width=3)
            d.text((w / 2, h * 0.36), 'SEMI-SWEET', font=paint2d._fit(d, 'SEMI-SWEET', paint2d.FONT_SIGN, w * 0.8, 96), fill=(246, 236, 210, 255), anchor='mm')
            d.text((w / 2, h * 0.68), 'CHOCOLATE', font=paint2d._fit(d, 'CHOCOLATE', paint2d.FONT_SIGN, w * 0.7, 80), fill=(220, 186, 96, 255), anchor='mm')
        else:
            d.rectangle([0, 0, w - 1, h - 1], fill=(36, 52, 112, 255))
            d.rectangle([18, 18, w - 19, h - 19], fill=(246, 238, 216, 255), outline=(170, 40, 34, 255), width=6)
            d.text((w / 2, 62), 'TOLL HOUSE COOKIES', font=paint2d._fit(d, 'TOLL HOUSE COOKIES', paint2d.FONT_SIGN, w * 0.84, 60), fill=(170, 40, 34, 255), anchor='mm')
            for k, line in enumerate(('1 CUP BUTTER   3/4 CUP SUGAR', '2 EGGS   2 1/4 CUPS FLOUR', 'CHOP THIS BAR INTO BITS', 'BAKE AT 375°F')):
                d.text((w / 2, 128 + k * 44), line, font=paint2d._font(paint2d.FONT_SIGN, 34), fill=(40, 30, 26, 255), anchor='mm')
    return _canvas('wrapper', [side, w, h, 1], w, h, draw)


def diploma_img(w=1000, h=740):
    def draw(im, d):
        d.rectangle([0, 0, w - 1, h - 1], fill=(248, 242, 224, 255), outline=(170, 130, 60, 255), width=16)
        d.rectangle([34, 34, w - 35, h - 35], outline=(170, 130, 60, 255), width=4)
        d.text((w / 2, 110), 'FRAMINGHAM STATE NORMAL SCHOOL', font=paint2d._fit(d, 'FRAMINGHAM STATE NORMAL SCHOOL', paint2d.FONT_SIGN, w * 0.8, 54),
               fill=(60, 44, 30, 255), anchor='mm')
        d.text((w / 2, 200), 'HOUSEHOLD ARTS', font=paint2d._font(paint2d.FONT_SIGN, 44), fill=(120, 90, 50, 255), anchor='mm')
        d.text((w / 2, 360), 'DIETITIAN', font=paint2d._fit(d, 'DIETITIAN', paint2d.FONT_SIGN, w * 0.7, 170), fill=(150, 36, 30, 255), anchor='mm')
        d.text((w / 2, 520), 'RUTH GRAVES  ·  1924', font=paint2d._font(paint2d.FONT_SIGN, 50), fill=(60, 44, 30, 255), anchor='mm')
        d.ellipse([w - 250, h - 230, w - 90, h - 70], fill=(200, 40, 34, 255), outline=(150, 26, 22, 255), width=6)
        d.ellipse([w - 222, h - 202, w - 118, h - 98], outline=(250, 220, 160, 255), width=4)
        for k in range(3):
            d.line([(110, h - 120 + k * 22), (420, h - 120 + k * 22)], fill=(120, 100, 70, 255), width=3)
    return _canvas('diploma', [w, h, 1], w, h, draw)


def cookbook_img(w=600, h=820):
    def draw(im, d):
        d.rectangle([0, 0, w - 1, h - 1], fill=(142, 36, 20, 255), outline=(90, 20, 12, 255), width=12)
        d.rectangle([60, 70, w - 61, 360], fill=(246, 236, 214, 255), outline=(60, 34, 24, 255), width=5)
        d.text((w / 2, 140), 'TOLL HOUSE', font=paint2d._fit(d, 'TOLL HOUSE', paint2d.FONT_SIGN, w * 0.72, 100), fill=(60, 34, 24, 255), anchor='mm')
        d.text((w / 2, 240), 'TRIED AND TRUE', font=paint2d._fit(d, 'TRIED AND TRUE', paint2d.FONT_SIGN, w * 0.66, 56), fill=(142, 36, 20, 255), anchor='mm')
        d.text((w / 2, 310), 'RECIPES', font=paint2d._font(paint2d.FONT_SIGN, 52), fill=(142, 36, 20, 255), anchor='mm')
        cx, cy, r = w / 2, 560, 130
        d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=(216, 160, 88, 255), outline=(60, 34, 24, 255), width=6)
        rnd = random.Random(4)
        for k in range(9):
            a, q = rnd.uniform(0, 6.28), rnd.uniform(0, 0.75) * r
            x, y = cx + q * math.cos(a), cy + q * math.sin(a)
            d.polygon([(x - 16, y + 11), (x, y - 16), (x + 16, y + 11)], fill=(62, 34, 20, 255))
        d.text((w / 2, h - 70), 'RUTH WAKEFIELD  ·  1938', font=paint2d._font(paint2d.FONT_SIGN, 34), fill=(246, 220, 170, 255), anchor='mm')
    return _canvas('cookbook', [w, h, 1], w, h, draw)


def recipe_page_img(w=700, h=900):
    def draw(im, d):
        d.rectangle([0, 0, w - 1, h - 1], fill=(250, 244, 228, 255))
        d.text((w / 2, 90), 'TOLL HOUSE', font=paint2d._font(paint2d.FONT_SIGN, 60), fill=(142, 36, 20, 255), anchor='mm')
        d.text((w / 2, 170), 'CHOCOLATE CRUNCH COOKIES', font=paint2d._fit(d, 'CHOCOLATE CRUNCH COOKIES', paint2d.FONT_SIGN, w * 0.86, 56), fill=(60, 40, 30, 255), anchor='mm')
        for k, line in enumerate(('1 CUP BUTTER', '3/4 CUP BROWN SUGAR', '3/4 CUP WHITE SUGAR', '2 EGGS, BEATEN', '2 1/4 CUPS FLOUR', '1 TSP SODA, 1 TSP SALT',
                                  '1 CUP CHOPPED NUTS', '2 BARS SEMI-SWEET CHOCOLATE,', 'CUT IN PIECES')):
            d.text((90, 260 + k * 62), line, font=paint2d._font(paint2d.FONT_SIGN, 38), fill=(50, 40, 34, 255), anchor='lm')
    return _canvas('recipepage', [w, h, 1], w, h, draw)


def contract_img(w=760, h=980):
    def draw(im, d):
        d.rectangle([0, 0, w - 1, h - 1], fill=(250, 246, 234, 255), outline=(150, 140, 120, 255), width=4)
        d.text((w / 2, 90), 'AGREEMENT', font=paint2d._font(paint2d.FONT_SIGN, 84), fill=(30, 30, 40, 255), anchor='mm')
        for k, (line, hot) in enumerate((('1.  THE RECIPE', True), ('2.  THE TOLL HOUSE NAME', True), ('PRINTED ON EVERY PACKAGE', False),
                                         ('PAYMENT:  $1', False), ('', False), ('SIGNED', False))):
            y = 230 + k * 110
            d.text((80, y), line, font=paint2d._font(paint2d.FONT_SIGN, 54), fill=(30, 30, 40, 255), anchor='lm')
            if hot:
                d.ellipse([56, y - 52, w - 70, y + 52], outline=(200, 30, 30, 255), width=7)
        d.line([(80, 900), (360, 900)], fill=(30, 30, 40, 255), width=3)
        d.line([(420, 900), (700, 900)], fill=(30, 30, 40, 255), width=3)
    return _canvas('contract', [w, h, 1], w, h, draw)


def bill_img(w=780, h=330):
    """A plain one-dollar note (not a copy of a real banknote): green guilloche border, 1s, ONE DOLLAR."""
    def draw(im, d):
        d.rectangle([0, 0, w - 1, h - 1], fill=(214, 228, 200, 255), outline=(48, 92, 52, 255), width=10)
        for k in range(14):
            d.rectangle([24 + k * 2, 24 + k * 2, w - 25 - k * 2, h - 25 - k * 2], outline=(150, 186, 140, 255), width=1)
        d.ellipse([w / 2 - 90, 70, w / 2 + 90, h - 70], fill=(170, 200, 160, 255), outline=(48, 92, 52, 255), width=5)
        d.text((w / 2, h / 2), '1', font=paint2d._font(paint2d.FONT_SIGN, 150), fill=(48, 92, 52, 255), anchor='mm')
        for x in (90, w - 90):
            for y in (80, h - 80):
                d.text((x, y), '1', font=paint2d._font(paint2d.FONT_SIGN, 70), fill=(48, 92, 52, 255), anchor='mm')
        d.text((w * 0.27, h / 2), 'ONE', font=paint2d._font(paint2d.FONT_SIGN, 60), fill=(48, 92, 52, 255), anchor='mm')
        d.text((w * 0.73, h / 2), 'DOLLAR', font=paint2d._font(paint2d.FONT_SIGN, 60), fill=(48, 92, 52, 255), anchor='mm')
    return _canvas('bill', [w, h, 1], w, h, draw)


def chipbag_img(w=420, h=600):
    def draw(im, d):
        d.rectangle([0, 0, w - 1, h - 1], fill=(196, 52, 34, 255), outline=(120, 26, 18, 255), width=8)
        d.rectangle([40, 50, w - 41, 230], fill=(246, 238, 216, 255), outline=(60, 34, 24, 255), width=4)
        d.text((w / 2, 110), 'CHOCOLATE', font=paint2d._fit(d, 'CHOCOLATE', paint2d.FONT_SIGN, w * 0.74, 70), fill=(60, 34, 24, 255), anchor='mm')
        d.text((w / 2, 185), 'CHIPS', font=paint2d._font(paint2d.FONT_SIGN, 70), fill=(196, 52, 34, 255), anchor='mm')
        rnd = random.Random(3)
        for k in range(16):
            x, y = rnd.uniform(60, w - 60), rnd.uniform(290, h - 70)
            d.polygon([(x - 18, y + 13), (x, y - 18), (x + 18, y + 13)], fill=(62, 34, 20, 255), outline=(30, 16, 10, 255))
        d.text((w / 2, h - 40), 'SEMI-SWEET', font=paint2d._font(paint2d.FONT_SIGN, 34), fill=(250, 226, 170, 255), anchor='mm')
    return _canvas('chipbag', [w, h, 1], w, h, draw)


def chip_bag(T, loc, yaw=0.0, s=1.0, name='chipbag', parent=None):
    """A standing bag of chocolate chips (front printed, facing -Y before yaw)."""
    root = T._link(bpy.data.objects.new(name, None), parent)
    root.location = loc
    root.rotation_euler = (0, 0, yaw)
    root.scale = (s, s, s)
    T.prop('bagbody', T._box((0.14, 0.06, 0.2), off=(0, 0, 0.1), bevel=0.012), (196, 52, 34), parent=root, ol=0.002, rough=0.4)
    T.picture('bagfront', chipbag_img(), 0.13, 0.186, loc=(0, -0.0315, 0.1), parent=root, thick=0.002)
    T.prop('bagfold', T._box((0.15, 0.03, 0.02), off=(0, 0, 0.205), bevel=0.004), (170, 40, 26), parent=root, ol=0.002, rough=0.4)
    return root


def cookbook3d(T, loc, yaw=0.0, t_close=None, closed=False, name='cookbook', parent=None):
    """The red 1938 cookbook lying on a table, open at the cookie recipe; at t_close its cover swings shut (cover up)."""
    root = T._link(bpy.data.objects.new(name, None), parent)
    root.location = loc
    root.rotation_euler = (0, 0, yaw)
    red = shared('bookred', (142, 36, 20), rough=0.6)
    T.prop('bookback', T._box((0.22, 0.3, 0.008), off=(0, 0, 0.004)), (142, 36, 20), parent=root, ol=0.002, mat=red)
    T.prop('bookpages', T._box((0.21, 0.29, 0.03), off=(0, 0, 0.023)), (246, 240, 224), parent=root, ol=0.002, tex='stripes', color2=(226, 220, 200), scale=200)
    T.picture('recipepage', recipe_page_img(), 0.19, 0.25, loc=(0, 0, 0.0385), rot=(math.radians(-90), 0, 0), parent=root, thick=0.001)
    hinge = T._link(bpy.data.objects.new('bookhinge', None), root)
    hinge.location = (-0.11, 0, 0.04)
    T.prop('bookcover', T._box((0.22, 0.3, 0.008), off=(0.11, 0, 0.004)), (142, 36, 20), parent=hinge, ol=0.002, mat=red)
    T.picture('bookcoverimg', cookbook_img(), 0.2, 0.28, loc=(0.11, 0, 0.0085), rot=(math.radians(-90), 0, 0), parent=hinge, thick=0.001)
    shut, open_ = (0, 0, 0), (0, -math.pi, 0)
    if t_close is not None:
        T.key(hinge, 'rotation_euler', t_close, open_)
        T.key(hinge, 'rotation_euler', t_close + 0.4, shut)
    else:
        hinge.rotation_euler = shut if closed else open_
    return root


def inn_kitchen(T, seed=1, diploma=True, year='1937', evening=False):
    """The Toll House Inn's 1930s kitchen; back wall at y = 6 (room 9 × 10 from y = -4): cream walls over white tile,
    a black-and-white checker floor, a black cast-iron range with a stovepipe (x -2.7), the window over the cooling
    counter (x 1.1, counter top z 0.95 at y 5.3), jars on shelves, hanging pans, a calendar with the year, Ruth's
    framed dietitian diploma (x -0.65, z 1.95). The cooling counter's top is z 1.12. The work table (enamel top z 0.92) stands at (0, 2.6): a chopping
    board, flour sack, sugar, eggs, butter, a scale. Returns the cooling-tray slots (see cookie_tray)."""
    T.sky((150, 190, 235), (250, 230, 200), 0.8)
    T.sun(30 if not evening else 8, -60, 2.6 if not evening else 1.2, (255, 236, 210) if not evening else (255, 170, 110))
    K.room(9, 10, 3.3, wall=(240, 230, 204), floor=(240, 240, 236), floor_tex='wood', at=(0, -3, 0))
    restyle_room(wall=(242, 232, 206), stripe=(232, 220, 190), tex='stripes', scale=14, floor=((240, 240, 236), (34, 34, 38)), floor_tex='checker', tiles=0.9)
    K.wainscot(9, 10, at=(0, -3, 0), color=(244, 244, 238), rail=(60, 120, 90), height=1.2)
    soft_light(T, 6, 3.3, warm=(255, 230, 196), fill=1.05)
    # the window and the cooling counter under it
    K.window((1.1, 5.88, 1.95), 1.6, 1.2, 'hills', seed=seed + 2, emit=1.2)
    gingham = shared('gingham', (220, 70, 60), rough=0.9, tex='checker', color2=(250, 246, 236), scale=40)
    for sx in (-1, 1):
        T.prop('curtain', T._box((0.36, 0.06, 0.8), off=(0, 0, -0.4), bevel=0.02), (220, 70, 60), loc=(1.1 + sx * 0.7, 5.8, 2.62), ol=0.004, mat=gingham)
    T.prop('valance', T._box((1.9, 0.08, 0.2), bevel=0.02), (220, 70, 60), loc=(1.1, 5.8, 2.66), ol=0.004, mat=gingham)
    K.counter((1.4, 5.3, 0), w=3.2, color=(70, 120, 92), top=(236, 232, 222))
    spots = cookie_tray(T, (1.05, 5.25, 1.12), cols=3, rows=2, skip=((2, 0),), seed=seed, name='cooltray')
    cookie_tray(T, (2.25, 5.32, 1.12), cols=2, rows=2, seed=seed + 3, name='cooltray2')
    T.prop('rack', T._box((0.5, 0.36, 0.012), off=(0, 0, 0.03)), (190, 190, 196), loc=(0.15, 5.32, 1.12), ol=0.002, rough=0.3)
    for sx in (-1, 1):
        T.prop('rackfoot', T._box((0.012, 0.36, 0.03), off=(0, 0, 0.015)), (190, 190, 196), loc=(0.15 + sx * 0.23, 5.32, 1.12), ol=0.0, rough=0.3)
    for k in range(3):
        cookie(T, (0.02 + k * 0.13, 5.32, 1.163), seed=40 + k, name='rackcookie')
    K.pot((2.85, 5.45, 1.12))
    # the range
    iron = shared('rangeiron', (34, 34, 38), rough=0.3)
    chrome = shared('chrome', (220, 222, 228), rough=0.15)
    T.prop('range', T._box((1.6, 0.8, 0.9), off=(0, 0, 0.45), bevel=0.03), (34, 34, 38), loc=(-2.7, 5.4, 0), ol=0.006, mat=iron)
    T.prop('rangeback', T._box((1.6, 0.12, 0.5), off=(0, 0, 0.25)), (34, 34, 38), loc=(-2.7, 5.78, 0.9), ol=0.005, mat=iron)
    T.prop('ovendoor', T._box((0.7, 0.04, 0.5), bevel=0.02), (236, 236, 230), loc=(-3.05, 4.99, 0.42), ol=0.004, rough=0.25)
    T.prop('ovenhandle', T._cyl(0.015, 0.5, 10, axis='X'), (220, 222, 228), loc=(-3.05, 4.95, 0.62), ol=0.002, mat=chrome)
    T.prop('ovendoor2', T._box((0.6, 0.04, 0.5), bevel=0.02), (236, 236, 230), loc=(-2.25, 4.99, 0.42), ol=0.004, rough=0.25)
    for x in (-3.15, -2.75, -2.35):
        T.prop('burner', T._cyl(0.13, 0.02, 20), (20, 20, 22), loc=(x, 5.35, 0.91), ol=0.002)
    T.prop('pipe', T._cyl(0.09, 2.4, 16, off=(0, 0, 1.2)), (34, 34, 38), loc=(-3.2, 5.75, 1.4), ol=0.004, mat=iron)
    T.prop('kettle', T._sphere(0.14, scale=(1, 1, 0.8)), (200, 60, 50), loc=(-2.35, 5.35, 1.02), ol=0.004, rough=0.25)
    T.prop('spout', T._cyl(0.02, 0.16, 8, r2=0.012, axis='X', off=(0.16, 0, 0)), (200, 60, 50), loc=(-2.35, 5.35, 1.04), rot=(0, -0.5, 0), ol=0.002)
    # shelves, jars, hanging pans
    K.shelf((3.4, 5.88, 0), w=1.8, levels=(1.5, 2.0, 2.5), seed=seed + 6, items='jars')
    T.prop('panrail', T._cyl(0.015, 1.6, 8, axis='X'), (60, 60, 64), loc=(-2.7, 5.8, 2.45), ol=0.002)
    for k in range(4):
        x = -3.3 + k * 0.42
        T.prop('pan', T._cyl(0.13 + 0.02 * (k % 2), 0.03, 20, axis='Y'), (180, 100, 60) if k % 2 else (60, 60, 64), loc=(x, 5.76, 2.15), ol=0.003, rough=0.3)
        T.prop('panhandle', T._box((0.025, 0.02, 0.22), off=(0, 0, 0.11)), (60, 60, 64), loc=(x, 5.76, 2.2), ol=0.001)
    if diploma:
        T.picture('diploma', diploma_img(), 0.68, 0.5, loc=(-0.65, 5.88, 1.95), frame=(60, 40, 26), thick=0.025)
    K.calendar((-1.55, 5.88, 2.0), 'MARCH', '', year=year)
    K.wall_clock((0.0, 5.88, 2.75))
    # the work table
    T.prop('worktop', T._box((2.2, 1.0, 0.05), off=(0, 0, 0.895)), (242, 240, 232), loc=(0, 2.6, 0), ol=0.004, rough=0.25)
    T.prop('worktrim', T._box((2.24, 1.04, 0.025), off=(0, 0, 0.86)), (40, 80, 150), loc=(0, 2.6, 0), ol=0.003, rough=0.3)
    for sx in (-1, 1):
        for sy in (-1, 1):
            T.prop('workleg', T._box((0.07, 0.07, 0.86), off=(0, 0, 0.43)), (236, 234, 226), loc=(sx * 1.0, 2.6 + sy * 0.43, 0), ol=0.003)
    T.prop('workshelf', T._box((2.0, 0.9, 0.03)), (236, 234, 226), loc=(0, 2.6, 0.22), ol=0.003)
    T.prop('flour', T._sphere(0.18, scale=(1, 0.8, 1.4), off=(0, 0, 0.2)), (246, 242, 230), loc=(-0.85, 2.85, 0.92), ol=0.004, tex='noise', color2=(226, 220, 204), scale=10)
    T.prop('flourtie', T._cyl(0.06, 0.04, 10), (180, 140, 90), loc=(-0.85, 2.85, 1.42), ol=0.002)
    T.prop('sugar', T._cyl(0.08, 0.2, 20, off=(0, 0, 0.1)), (240, 240, 236), loc=(-0.55, 2.95, 0.92), ol=0.003, rough=0.25)
    T.prop('sugarlid', T._cyl(0.085, 0.03, 20), (40, 80, 150), loc=(-0.55, 2.95, 1.13), ol=0.002)
    T.prop('eggbowl', T._sphere(0.09, scale=(1, 1, 0.45)), (210, 230, 240), loc=(0.75, 2.92, 0.95), ol=0.003, rough=0.25)
    for k in range(3):
        T.prop('egg', T._sphere(0.028, scale=(1, 1, 1.3)), (246, 236, 214), loc=(0.72 + k * 0.03, 2.92 + (k % 2) * 0.03, 0.99), ol=0.0015)
    T.prop('butter', T._box((0.12, 0.06, 0.05), off=(0, 0, 0.025), bevel=0.005), (250, 232, 150), loc=(0.95, 2.7, 0.92), ol=0.002, rough=0.4)
    T.prop('scale', T._box((0.2, 0.16, 0.08), off=(0, 0, 0.04), bevel=0.01), (200, 50, 40), loc=(-0.95, 2.5, 0.92), ol=0.003, rough=0.3)
    T.prop('scaledish', T._cyl(0.11, 0.02, 20), (220, 222, 228), loc=(-0.95, 2.5, 1.01), ol=0.002, mat=chrome)
    T.prop('board', T._box((0.42, 0.28, 0.02), off=(0, 0, 0.01), bevel=0.004), (190, 140, 90), loc=(-0.2, 2.5, 0.92), ol=0.003, tex='wood', scale=14)
    T.lamp((0, 2.6, 3.1), 90, (255, 226, 180), 0.6)
    K.pendant((0, 2.6, 2.6), color=(40, 80, 150), energy=40, ceiling=3.25)
    K.motes((-3.5, 3.5, 0.5, 5.5, 0.9, 2.8), n=40, seed=seed)
    return spots


def hanging_sign(T, loc, text='TOLL HOUSE\nINN', swing=None, name='innsign'):
    """A painted inn sign hanging from an iron arm on a white post (post at loc, the sign at x + 0.75);
    swing=(t0, t1): it rocks on its hooks."""
    x, y, z = loc
    T.prop('signpost', T._box((0.14, 0.14, 3.0), off=(0, 0, 1.5)), (246, 244, 236), loc=(x, y, 0), ol=0.005)
    T.prop('signarm', T._box((1.3, 0.06, 0.06), off=(0.6, 0, 0)), (40, 40, 44), loc=(x, y, 2.8), ol=0.003)
    T.prop('signbrace', T._box((0.7, 0.04, 0.04), off=(0.3, 0, 0)), (40, 40, 44), loc=(x, y, 2.45), rot=(0, -0.55, 0), ol=0.002)
    piv = T._link(bpy.data.objects.new(name, None))
    piv.location = (x + 0.75, y, 2.77)
    for dx in (-0.45, 0.45):
        T.prop('signchain', T._cyl(0.008, 0.16, 6, off=(0, 0, -0.08)), (40, 40, 44), loc=(dx, 0, 0), parent=piv, ol=0.0)
    T.picture('innsignboard', paint2d.sign(text, 1100, 620, bg=(246, 238, 214), fg=(130, 30, 24), border=(40, 70, 50)), 1.15, 0.65, loc=(0, 0, -0.5), parent=piv,
              frame=(40, 70, 50), thick=0.03)
    if swing:
        t0, t1 = swing
        n = max(2, int((t1 - t0) / 0.45))
        for k in range(n + 1):
            T.key(piv, 'rotation_euler', t0 + k * (t1 - t0) / n, (0.16 * (1 - k / (n + 1)) * (1 if k % 2 else -1), 0, 0))
    return piv


def rnd_x(k):
    """A small sideways wobble for stepping stones."""
    return 0.18 * math.sin(k * 2.3)


def country_road(T, y=-1.6, width=3.2, length=60, seed=1):
    """A packed-dirt country road along X: a lighter crown, two darker wheel ruts, grassy shoulders that fray into the
    road, scattered pebbles and a puddle or two."""
    rnd = random.Random(seed + 17)
    T.prop('road', T._box((length, width, 0.03)), (160, 136, 104), loc=(0, y, 0.0), ol=0.0, tex='noise', color2=(132, 110, 84), scale=1.4)
    for dy in (-0.55, 0.55):
        T.prop('rut', T._box((length, 0.42, 0.01)), (118, 96, 72), loc=(0, y + dy, 0.02), ol=0.0, tex='noise', color2=(98, 80, 60), scale=3)
    T.prop('crown', T._box((length, 0.5, 0.01)), (148, 160, 84), loc=(0, y, 0.021), ol=0.0, tex='noise', color2=(124, 120, 70), scale=4)
    for sy in (-1, 1):
        T.prop('shoulder', T._box((length, 0.5, 0.012)), (126, 140, 74), loc=(0, y + sy * (width / 2 + 0.1), 0.018), ol=0.0, tex='noise', color2=(150, 132, 92), scale=3)
    pebble = T.paint('pebble', (176, 170, 160), rough=0.9)

    def pebbles(bm):
        for i in range(260):
            g = bmesh.ops.create_icosphere(bm, subdivisions=1, radius=rnd.uniform(0.025, 0.06))
            px, py = rnd.uniform(-length / 2, length / 2), y + rnd.uniform(-width / 2, width / 2)
            for v in g['verts']:
                v.co = Vector((v.co.x * 1.3 + px, v.co.y + py, v.co.z * 0.5 + 0.03))
    T.mesh('pebbles', pebbles, pebble, smooth=False)
    for px in (-6.5, 9.0):
        T.prop('puddle', T._cyl(rnd.uniform(0.4, 0.6), 0.01, 24, off=(0, 0, 0)), (130, 160, 190), loc=(px, y + rnd.uniform(-0.6, 0.6), 0.024), ol=0.0, rough=0.03)


def stone_wall(T, a, b, h=0.75, seed=1):
    """A New England dry-stone wall from a to b: two courses of grey fieldstones and a rough cap row."""
    rnd = random.Random(seed + 29)
    cols = [T.paint('wallstone%d' % i, c, rough=0.95, tex='noise', color2=tuple(v * 0.8 for v in c), scale=6)
            for i, c in enumerate(((160, 156, 148), (138, 134, 128), (176, 170, 158)))]
    L = math.hypot(b[0] - a[0], b[1] - a[1])
    for ci, m in enumerate(cols):
        def build(bm, ci=ci):
            t = 0.0
            while t < L:
                for row, zz in enumerate((0.18, 0.46, 0.68)):
                    if (int(t * 3) + row) % 3 != ci:
                        continue
                    r = rnd.uniform(0.18, 0.28) * (0.8 if row == 2 else 1.0)
                    g = bmesh.ops.create_icosphere(bm, subdivisions=1, radius=r)
                    px = a[0] + (b[0] - a[0]) * t / L + rnd.uniform(-0.05, 0.05)
                    py = a[1] + (b[1] - a[1]) * t / L + rnd.uniform(-0.08, 0.08)
                    for v in g['verts']:
                        v.co = Vector((v.co.x * rnd.uniform(1.2, 1.6) + px, v.co.y + py, v.co.z * 0.7 + zz * h / 0.75))
                t += 0.33
        T.mesh('stonewall', build, m, smooth=False)


def fallen_leaves(T, area, n, colors, seed=1):
    """Autumn leaves on the grass and the road: pointed ovals with a midrib, turned every way, one mesh per colour."""
    rnd = random.Random(seed + 41)
    x0, x1, y0, y1 = area
    for ci, c in enumerate(colors):
        def build(bm, ci=ci):
            for i in range(n // len(colors)):
                px, py = rnd.uniform(x0, x1), rnd.uniform(y0, y1)
                a, sc = rnd.uniform(0, math.tau), rnd.uniform(0.05, 0.09)
                pts = [(0, 1.0), (0.42, 0.55), (0.5, 0.05), (0.32, -0.45), (0, -0.7), (-0.32, -0.45), (-0.5, 0.05), (-0.42, 0.55)]
                vs = []
                for (u, w) in pts:
                    xx, yy = u * sc, w * sc
                    vs.append(bm.verts.new((px + xx * math.cos(a) - yy * math.sin(a), py + xx * math.sin(a) + yy * math.cos(a),
                                            0.03 + rnd.uniform(0, 0.012) + abs(u) * 0.02)))
                bm.faces.new(vs)
        T.mesh('leaves', build, T.paint('leaf%d' % ci, c, rough=0.8, sheen=0.2), smooth=False)


def toll_house(T, seed=1, sign_swing=None, car=None, truck=False, crates=0, evening=False, crates_at=(3.9, 2.3, 0)):
    """The Toll House Inn on a New England roadside: a white clapboard farmhouse (front wall y 5.0, door at x 0) with a
    porch, the hanging sign by the gate (post at (2.4, 1.4), board at x 3.15), a white picket fence along y 1.0 with
    a gate gap (|x| < 0.8), a stone path, autumn maples, a dirt road along X at y -1.6, a mailbox; car: (t0, t1) a 1930s
    car drives along the road (x -14 → 14); truck: a delivery truck parked at the right (x 5.5) with `crates` crates
    of chocolate stacked by it."""
    day(T, seed=seed, evening=evening)
    K.hills(600, 60, 20, 0.012, (130, 150, 80), (90, 116, 56), center=(0, 20))
    T.ground(300, (122, 152, 70), (98, 128, 56), tex='ground', scale=0.15, z=-0.02)
    K.farmhouse((0, 8.0, 0), yaw=0.0, color=(246, 244, 236), roof=(66, 58, 58), seed=seed)
    country_road(T, y=-1.6, seed=seed)
    T.prop('path', T._box((1.3, 4.2, 0.02)), (150, 132, 104), loc=(0, 3.0, 0.004), ol=0.0, tex='noise', color2=(126, 110, 86), scale=3)
    for k in range(10):  # irregular flagstones, two to a row
        for j, dx in enumerate((-0.28, 0.28)):
            T.prop('flag', T._ico(0.26, 2, 0.16, scale=(1.0, 0.75, 0.1), seed=k * 2 + j), (196, 190, 178), loc=(dx + rnd_x(k) * 0.4, 1.2 + k * 0.4 + j * 0.12, 0.02),
                   ol=0.004, rough=0.9, tex='noise', color2=(170, 164, 152), scale=6)
    K.fence((-9, 1.0, 0), (-0.8, 1.0, 0), n=10)
    K.fence((0.8, 1.0, 0), (9, 1.0, 0), n=10)
    hanging_sign(T, (2.4, 1.4, 0), swing=sign_swing)
    K.mailbox((-1.3, 0.6, 0))
    rnd = random.Random(seed)
    autumn = ((220, 110, 40), (240, 170, 50), (190, 60, 40), (232, 140, 44))
    for k, (x, y) in enumerate(((-5.6, 3.0), (-8.0, 6.5), (6.4, 3.6), (8.6, 7.0), (-4.2, 11.5), (5.2, 12.0), (-11, 9), (11.5, 10.5))):
        K.tree((x, y, 0), s=rnd.uniform(1.0, 1.35), color=autumn[k % 4], seed=seed + k)
    for x in (-3.0, -2.2, 2.2, 3.0):
        K.bush((x, 4.4, 0), 0.7, color=(70, 120, 56), seed=seed + int(x * 10))
    stone_wall(T, (-30, 16.0), (30, 16.0), seed=seed)
    K.forest((-90, 90, 26, 70), n=160, seed=seed + 3, s=(1.2, 2.2), colors=((206, 104, 40), (230, 160, 52), (170, 58, 40), (110, 128, 60)))
    avoid = lambda x, y: (abs(x) < 0.9 and 0.8 < y < 5.4) or (-3.4 < y < 0.2) or (abs(x) < 4.6 and 4.4 < y < 11.4)
    T.tufts('meadow', 900, (-14, 14, -6, 15), color=(150, 170, 80), color2=(84, 110, 50), h=(0.12, 0.3), seed=seed, avoid=avoid)
    T.flowers('meadowfl', 240, (-14, 14, -6, 15), colors=((250, 246, 236), (250, 206, 60), (200, 120, 200)), seed=seed + 1, avoid=avoid)
    fallen_leaves(T, (-9, 9, -3.4, 7), 420, autumn, seed=seed)
    out = {}
    if car:
        cr = K.car((-14, -1.0, 0), color=(40, 70, 110), yaw=math.radians(90), open_window='passenger')  # the road side
        K.drive(cr, car[0], car[1], (-14, -1.0, 0), (14, -1.0, 0))
        out['car'] = cr
    if truck:
        box_truck((5.6, 3.0, 0), yaw=0.0, color=(244, 238, 222), cab=(120, 40, 30), text='CHOCOLATE', open_back=True)
    if crates:
        carton_stack(crates_at, 2, 2, crates, seed=seed + 5, labels=('CHOCOLATE',))
    K.motes((-4, 4, -1, 5, 0.5, 3.0), n=30, seed=seed)
    return out


def draped_cloth(T, loc, w=1.1, d=1.1, h=0.78, mat=None, folds=5, seed=1, name='cloth'):
    """A tablecloth draped over a square table to the floor: a flat top with rounded edges, a skirt that flares out and
    falls in soft folds (deepest at the corners), a hem just above the floor."""
    rnd = random.Random(seed)
    N = 120

    def perim(t, inset=0.0):
        # rounded square perimeter, t in [0, 1)
        r = 0.07
        a = t * math.tau
        x, y = math.cos(a), math.sin(a)
        m = max(abs(x), abs(y))
        x, y = x / m, y / m  # on the square
        k = 0.5 + 0.5 * (min(abs(x), abs(y)))  # 1 at the corners
        return x * (w / 2 + inset), y * (d / 2 + inset), k

    def build(bm):
        rings = []
        for zz, out, wave in ((h + 0.012, 0.0, 0.0), (h - 0.02, 0.018, 0.0), (h - 0.12, 0.035, 0.25), (h * 0.5, 0.06, 0.6), (0.04, 0.09, 1.0)):
            ring = []
            for i in range(N):
                t = i / N
                x, y, k = perim(t)
                f = math.sin(t * math.tau * folds * 4 + seed) * 0.5 + 0.5
                o = out + wave * (0.025 * f + 0.05 * k * k)
                nx, ny = x / max(1e-6, math.hypot(x, y)), y / max(1e-6, math.hypot(x, y))
                drop = wave * 0.03 * k if zz < 0.1 else 0.0
                ring.append(bm.verts.new((x + nx * o, y + ny * o, zz - drop)))
            rings.append(ring)
        c = bm.verts.new((0, 0, h + 0.012))
        for i in range(N):
            bm.faces.new((c, rings[0][i], rings[0][(i + 1) % N]))
        for r0, r1 in zip(rings, rings[1:]):
            for i in range(N):
                j = (i + 1) % N
                bm.faces.new((r0[j], r0[i], r1[i], r1[j]))
    ob = T.mesh(name, build, mat, loc=loc, smooth=True)
    T.outline(ob, 0.006)
    return ob


def bentwood_chair(T, loc, yaw=0.0, color=(96, 56, 34)):
    """A café bentwood chair facing -Y (rotate with yaw): round seat, splayed legs, a hoop ring, a curved back."""
    root = T._link(bpy.data.objects.new('chair', None))
    root.location = loc
    root.rotation_euler = (0, 0, yaw)
    m = T.paint('bentwood', color, rough=0.35, spec=0.5)
    T.prop('seat', T._cyl(0.2, 0.04, 24, off=(0, 0, 0.46)), color, parent=root, ol=0.006, mat=m)
    for k in range(4):
        a = math.radians(45 + 90 * k)
        T.prop('leg', T._cyl(0.016, 0.47, 8, r2=0.012, off=(0, 0, -0.235)), color, loc=(math.cos(a) * 0.15, math.sin(a) * 0.15, 0.46),
               rot=(math.sin(a) * 0.12, -math.cos(a) * 0.12, 0), parent=root, ol=0.003, mat=m)
    T.prop('hoop', T._cyl(0.17, 0.015, 24, off=(0, 0, 0.18)), color, parent=root, ol=0.002, mat=m)
    for x in (-0.15, 0.15):
        T.prop('post', T._cyl(0.016, 0.5, 8, off=(0, 0, 0.25)), color, loc=(x, 0.17, 0.48), rot=(math.radians(-8), 0, 0), parent=root, ol=0.003, mat=m)
    T.prop('backhoop', T._cyl(0.17, 0.04, 24, axis='Y', off=(0, 0, 0)), color, loc=(0, 0.21, 0.86), parent=root, ol=0.004, mat=m)
    return root


def inn_dining(T, seed=1, tables=True, plates='cookies'):
    """The Toll House Inn's dining room; back wall at y = 6 (room 10 × 10 from y = -4): colonial cream wallpaper,
    white wainscot, ceiling beams, two windows with gingham curtains, a fireplace (x 3.4), framed prints.
    tables: four tables with red-check cloths (top z 0.78) at (±1.6, 1.8) and (±1.6, 4.2), each set with plates of
    cookies and glasses of milk; diners stand behind them (their legs hidden by the cloth)."""
    T.sky((150, 190, 235), (250, 230, 200), 0.8)
    T.sun(30, -60, 2.6, (255, 236, 210))
    K.room(10, 10, 3.2, wall=(236, 222, 190), floor=(120, 80, 50), floor_tex='wood', at=(0, -3, 0))
    restyle_room(wall=(238, 224, 192), stripe=(222, 200, 160), tex='stripes', scale=16)
    K.wainscot(10, 10, at=(0, -3, 0), color=(246, 244, 236), rail=(120, 60, 40), height=1.05)
    K.beams(10, 10, 3.2, at=(0, -3, 0), color=(110, 72, 44))
    soft_light(T, 6, 3.2, warm=(255, 228, 190), fill=1.05)
    gingham = shared('gingham', (220, 70, 60), rough=0.9, tex='checker', color2=(250, 246, 236), scale=40)
    for x in (-3.2, -0.4):
        K.window((x, 5.88, 1.8), 1.3, 1.3, 'hills', seed=seed + int(x * 3), emit=1.15)
        for sx in (-1, 1):
            T.prop('curtain', T._box((0.3, 0.06, 1.0), off=(0, 0, -0.5), bevel=0.02), (220, 70, 60), loc=(x + sx * 0.62, 5.8, 2.6), ol=0.004, mat=gingham)
    T.prop('chimney', T._box((1.6, 0.5, 1.3), off=(0, 0, 0.65)), (150, 70, 52), loc=(3.4, 5.75, 0), ol=0.008, tex='brick', color2=(120, 56, 40), scale=5)
    T.prop('hearth', T._box((0.9, 0.1, 0.7), off=(0, 0, 0.35)), (26, 20, 18), loc=(3.4, 5.48, 0), ol=0.0)
    T.prop('mantel', T._box((1.9, 0.36, 0.08)), (246, 244, 236), loc=(3.4, 5.6, 1.35), ol=0.005)
    for k, c in enumerate(((255, 130, 40), (255, 190, 70))):
        T.mesh('fire', T._sphere(0.1 - k * 0.02, scale=(1, 0.6, 2.0), taper=0.7), T.flat('fire%d' % k, c, 5.0), loc=(3.35 + k * 0.1, 5.45, 0.2))
    T.lamp((3.4, 5.0, 0.45), 60, (255, 150, 70), 0.3)
    K.framed((1.4, 5.88, 2.0), 0.7, 0.55, 'hills', seed=seed + 4, frame=(110, 70, 40))
    K.framed((-1.8, 5.88, 2.2), 0.5, 0.4, 'sunset', seed=seed + 5, frame=(110, 70, 40))
    K.plant((-4.4, 5.3, 0), 1.0, seed=seed)
    check = shared('tablecheck', (220, 60, 50), rough=0.9, tex='checker', color2=(250, 246, 236), scale=14)
    spots = []
    if tables:
        for (x, y) in ((-1.6, 1.8), (1.6, 1.8), (-1.6, 4.2), (1.6, 4.2)):
            draped_cloth(T, (x, y, 0), 1.0, 1.0, 0.77, mat=check, seed=seed + int(x * 7 + y * 3))
            for sx in (-1, 1):
                bentwood_chair(T, (x + sx * 0.78, y + 0.05, 0), yaw=math.radians(90 * sx))
            T.prop('plate', T._cyl(0.14, 0.015, 24), (250, 250, 246), loc=(x, y - 0.1, 0.785), ol=0.002, rough=0.2)
            if plates == 'cookies':
                for k in range(3):
                    cookie(T, (x - 0.05 + k * 0.05, y - 0.12 + (k % 2) * 0.06, 0.805), r=0.04, seed=seed * 3 + k + int(x * 10), name='platecookie')
            for gx in (-0.35, 0.35):
                T.prop('milk', T._cyl(0.035, 0.12, 16, off=(0, 0, 0.06)), (250, 250, 248), loc=(x + gx, y + 0.15, 0.78), ol=0.002, rough=0.15)
            candle(T, (x + 0.2, y + 0.3, 0.78), h=0.12)
            spots.append((x, y))
    for x in (-2.2, 2.2):
        K.pendant((x, 3.0, 2.4), color=(120, 60, 40), energy=40, ceiling=3.15)
    K.motes((-3.6, 3.6, 0.0, 5.0, 0.8, 2.8), n=40, seed=seed)
    return spots


def bar_conveyor(T, t0, t1, n=16, y0=-3.0, y1=19.0, speed=1.6, seed=1):
    """Chocolate bars riding the factory belt (top z 0.9) toward -Y… +Y, the recipe printed on each wrapper's back."""
    back = wrapper_img('back')
    bars = []
    span = y1 - y0
    for k in range(n):
        y = y0 + k * span / n
        b = T._link(bpy.data.objects.new('beltbar', None))
        T.prop('beltbarbody', T._box((0.34, 0.17, 0.03), off=(0, 0, 0.015), bevel=0.006), (36, 52, 112), parent=b, ol=0.0015, rough=0.4)
        T.picture('beltbarback', back, 0.32, 0.16, loc=(0, 0, 0.0315), rot=(math.radians(-90), 0, math.pi), parent=b, thick=0.001)
        T.key(b, 'location', t0, (0, y, 0.905), 'LINEAR')
        T.key(b, 'location', t1, (0, y - speed * (t1 - t0), 0.905), 'LINEAR')
        bars.append(b)
    return bars


def cookie_map(T, t0, t1, seed=1, n=26):
    """A big US map lying on a wooden floor under warm light; chocolate chip cookies pop up across it one after
    another between t0 and t1 (state by state); a flag on the back wall."""
    T.sky((150, 190, 235), (250, 230, 200), 0.6)
    T.sun(50, -40, 2.0, (255, 236, 210))
    K.room(14, 12, 4.0, wall=(236, 222, 190), floor=(150, 104, 62), floor_tex='wood', at=(0, -3, 0))
    K.wainscot(14, 12, at=(0, -3, 0), color=(246, 244, 236), rail=(120, 60, 40), height=1.05)
    soft_light(T, 8, 4.0, warm=(255, 230, 196), fill=1.2)
    T.picture('flagwall', flag_img(48), 2.4, 1.28, loc=(0, 7.88, 2.4), thick=0.01)
    T.picture('usmap', us_map_img(), 6.4, 4.0, loc=(0, 3.0, 0.012), rot=(math.radians(-90), 0, 0), thick=0.004)
    rnd = random.Random(seed)
    for k in range(n):
        x, y = rnd.uniform(-2.6, 2.6), rnd.uniform(1.6, 4.4)
        c = cookie(T, (x, y, 0.03), r=0.16, seed=seed + k, rot=rnd.uniform(0, 6), name='mapcookie')
        t = t0 + (t1 - t0) * k / n
        T.key(c, 'scale', t0 - 0.05, (0, 0, 0), 'CONSTANT')
        T.key(c, 'scale', t, (0.01, 0.01, 0.01))
        T.key(c, 'scale', t + 0.12, (1.25, 1.25, 1.25))
        T.key(c, 'scale', t + 0.22, (1, 1, 1))
    K.motes((-4, 4, 0, 6, 0.5, 3.5), n=40, seed=seed)


# ---------------------------------------------------------------------------
# big 3D lettering (the Hollywood sign, rooftop signs, monuments)
# ---------------------------------------------------------------------------

def letters3d(T, text, loc, h=2.0, depth=0.2, color=(246, 246, 242), spacing=0.12, yaw=0.0, name='letter', font=None,
              bulbs=0, bulb_on=None, ol=0.02, rough=0.45, tex=None, color2=None):
    """Extruded block letters standing on the ground at loc, facing -Y (then turned by yaw), centred on loc.x.
    Each letter is its own object with its origin at its bottom centre, so it can tip, fall, rise or be lifted away.
    bulbs: light bulbs per letter on its face; bulb_on = t switches them on at t (else they glow from the start);
    a list of times switches the letters on one by one (a wave). Returns [(char, root), …] (spaces skipped)."""
    fp = font or paint2d.FONT_SIGN
    fnt = bpy.data.fonts.load(fp, check_existing=True)
    base = T._link(bpy.data.objects.new(name + 's', None))
    base.location = loc
    base.rotation_euler = (0, 0, yaw)
    mat = T.paint(name + 'mat', color, rough=rough, tex=tex, color2=color2, scale=6) if tex else T.paint(name + 'mat', color, rough=rough)
    dg = bpy.context.evaluated_depsgraph_get()
    glyphs = []
    for ch in text:
        if ch == ' ':
            glyphs.append((ch, None, h * 0.4))
            continue
        cu = bpy.data.curves.new(name + '_' + ch, 'FONT')
        cu.body = ch
        cu.font = fnt
        cu.size = h * 1.38  # Anton's capitals stand about 0.72 of the em
        cu.extrude = depth / 2
        cu.align_x = 'CENTER'
        tmp = bpy.data.objects.new('tmp', cu)
        bpy.context.scene.collection.objects.link(tmp)
        tmp.rotation_euler = (math.pi / 2, 0, 0)
        bpy.context.view_layer.update()
        dg = bpy.context.evaluated_depsgraph_get()
        me = bpy.data.meshes.new_from_object(tmp.evaluated_get(dg))
        me.transform(tmp.matrix_world)
        bpy.context.scene.collection.objects.unlink(tmp)
        bpy.data.objects.remove(tmp)
        xs = [v.co.x for v in me.vertices] or [0]
        zs = [v.co.z for v in me.vertices] or [0]
        w = max(xs) - min(xs)
        cx = (max(xs) + min(xs)) / 2
        for v in me.vertices:
            v.co.x -= cx
            v.co.z -= min(zs)
        me.materials.append(mat)
        glyphs.append((ch, me, w))
    total = sum(g[2] for g in glyphs) + spacing * h * (len(glyphs) - 1)
    x = -total / 2
    out = []
    for ch, me, w in glyphs:
        if me is not None:
            ob = bpy.data.objects.new(name + '_' + ch, me)
            T._link(ob, base)
            ob.location = (x + w / 2, 0, 0)
            if ol:
                T.outline(ob, ol)
            on = bulb_on[len(out) % len(bulb_on)] if isinstance(bulb_on, (list, tuple)) else bulb_on
            bm = T.flat(name + 'bulb', (255, 236, 180), 3.0) if bulbs else None
            if bm is not None and on is not None:
                s = bm.node_tree.nodes['Emission'].inputs[1]
                T.key(s, 'default_value', on - 0.01, 0.0, 'CONSTANT')
                T.key(s, 'default_value', on, 3.0, 'CONSTANT')
            for k in range(bulbs):  # bulbs in a column down the letter's face
                for j in (-1, 1):
                    T.mesh(name + 'bulb', T._sphere(0.035 * h), bm, loc=(j * w * 0.22, -depth / 2 - 0.02, h * (0.1 + 0.8 * k / max(1, bulbs - 1))), parent=ob)
            out.append((ch, ob))
        x += w + spacing * h
    return out


def scaffold(T, letters, h=2.0, depth=0.2, color=(120, 100, 80)):
    """The telephone-pole frame and cross-bracing behind each letter of letters3d()."""
    for ch, ob in letters:
        for dx in (-0.25, 0.25):
            T.prop('spole', T._cyl(0.035 * h, h * 0.8, 8, off=(dx * h, depth / 2 + 0.06 * h, h * 0.38)), color, parent=ob, ol=0.004, tex='wood', scale=6)
        T.prop('sbrace', T._box((0.55 * h, 0.02 * h, 0.03 * h), off=(0, depth / 2 + 0.06 * h, h * 0.45)), color, parent=ob, ol=0.003, tex='wood', scale=6)


def palm(loc, h=7.0, seed=1, lean=0.0):
    """A tall California fan palm: a slim ringed trunk with a slight lean, a shaggy collar, a crown of fronds."""
    rnd = random.Random(seed)
    root = T._link(bpy.data.objects.new('palm', None))
    root.location = loc
    root.rotation_euler = (lean, rnd.uniform(-0.05, 0.05), rnd.uniform(0, 6.28))
    bark = T.paint('palmbark', (150, 118, 84), rough=0.9, tex='rows', color2=(118, 90, 62), scale=14)
    T.mesh('palmtrunk', T._cyl(0.14, h, 10, off=(0, 0, h / 2), r2=0.1), bark, parent=root)
    T.prop('palmcollar', T._sphere(0.36, (1, 1, 0.9)), (122, 98, 60), loc=(0, 0, h - 0.1), parent=root, ol=0.01, rough=0.9)
    leaf = T.paint('palmleaf', (64, 128, 64), rough=0.6, tex='noise', color2=(44, 100, 46), scale=6)
    for k in range(11):
        a = k / 11 * math.tau + rnd.uniform(-0.15, 0.15)
        fr = T.mesh('frond', T._sphere(0.5, (2.2, 0.55, 0.08)), leaf, loc=(math.cos(a) * 0.95, math.sin(a) * 0.95, h + 0.05 - 0.25 * abs(math.sin(k))),
                    rot=(0, rnd.uniform(0.25, 0.55), a), parent=root)
        T.outline(fr, 0.01)
    return root
