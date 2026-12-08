"""toon3d — real-3D cartoon stickmen for Blender (bpy), in the genre of the
big 3D-explainer shorts: white sphere heads with painted 2D faces, a thick ink
outline, bean bodies with painted outfits, thick black stick limbs, round
white hands; lit by a real sun with cast shadows and depth of field, in
painterly 3D sets.

Units: metres. A character is ~2.3 m tall (head included); it faces -Y.
Time: seconds on the project timeline (FPS frames per second).
"""
import math
import os
import random
import sys

import bpy  # noqa: I001 (bpy first: it makes bmesh importable)
import bmesh
from mathutils import Matrix, Vector

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import paint2d  # noqa: E402

FPS = 30
HEAD_R = 0.42
CAST = []  # every Toon made for the current shot (render.py finishes their faces)
ACTORS = []  # every 2D cut-out Actor in the current shot (render.py draws their frames)
SUNS = []  # the yaw of each sun in the current shot (cut-outs throw their shadow card toward it)
SKY = {}  # the current sky's colours (haze fades distant things to its horizon)
HAZE = {}  # aerial-perspective settings for the current shot (render.py applies them last)
TERRAIN = []  # height functions of the hills in the current shot (sets3d.ground_z reads them)


def F(t):
    """Seconds → frame number (frame 1 is t = 0)."""
    return int(round(t * FPS)) + 1


# --------------------------------------------------------------------------
# scene
# --------------------------------------------------------------------------

def reset(res=(720, 1280), samples=6):
    global _INK, _BLACK
    _INK = _BLACK = None  # the old scene's materials are gone
    ACTORS.clear()
    SUNS.clear()
    SKY.clear()
    HAZE.clear()
    TERRAIN.clear()
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.render.engine = 'CYCLES'
    sc.cycles.device = 'CPU'
    sc.cycles.samples = samples
    sc.cycles.use_adaptive_sampling = True
    sc.cycles.adaptive_threshold = 0.03
    sc.cycles.use_denoising = True
    try:
        sc.cycles.denoiser = 'OPENIMAGEDENOISE'
    except TypeError:
        pass
    # one denoiser pass instead of three: the toon materials' albedo/normal guide passes are clean, so
    # prefiltering them changed nothing measurable (mean pixel difference 0.08-0.18) but costs two
    # extra network runs — slow on CPUs without AMX (most of GitHub's AMD runners)
    sc.cycles.denoising_prefilter = 'NONE'
    sc.cycles.denoising_quality = 'HIGH'
    sc.cycles.max_bounces = 4
    sc.cycles.diffuse_bounces = 2
    sc.cycles.glossy_bounces = 1
    sc.cycles.transmission_bounces = 2
    sc.cycles.transparent_max_bounces = 12
    sc.cycles.caustics_reflective = False
    sc.cycles.caustics_refractive = False
    # speed (measured on a café interior, 720x1280, 4 cores: 13.0 → 5.7 s a frame, same picture):
    # no light tree (few lights, and the glow-only emitters are left out of light sampling),
    # and Fast GI — after 2 diffuse bounces the light is finished with ambient occlusion
    sc.cycles.use_light_tree = False
    sc.cycles.use_fast_gi = True
    sc.cycles.fast_gi_method = 'REPLACE'
    sc.cycles.ao_bounces_render = 2
    sc.render.resolution_x, sc.render.resolution_y = res
    sc.render.resolution_percentage = 100
    sc.render.fps = FPS
    sc.render.use_persistent_data = True
    sc.render.image_settings.file_format = 'PNG'
    sc.render.image_settings.color_mode = 'RGB'
    sc.render.use_overwrite = False
    sc.render.use_placeholder = True
    sc.view_settings.view_transform = 'Standard'
    sc.render.use_motion_blur = True
    sc.render.motion_blur_shutter = 0.35
    sc.view_settings.exposure = 0.0
    random.seed(7)
    return sc


def interp(kind):
    """Set the interpolation for keyframes inserted next ('BEZIER', 'LINEAR', 'CONSTANT')."""
    bpy.context.preferences.edit.keyframe_new_interpolation_type = kind


def key(owner, path, t, value=None, kind='BEZIER', index=-1):
    interp(kind)
    if value is not None:
        setattr(owner, path, value)
    owner.keyframe_insert(path, frame=F(t) if isinstance(t, float) or isinstance(t, int) else t, index=index)
    interp('BEZIER')


def keyf(owner, path, frame, value=None, kind='BEZIER'):
    interp(kind)
    if value is not None:
        setattr(owner, path, value)
    owner.keyframe_insert(path, frame=frame)
    interp('BEZIER')


def fcurves(ob):
    """Every animation curve on ob (Blender 4.4+ keeps them in action layers / channel bags)."""
    ad = getattr(ob, 'animation_data', None)
    if not ad or not ad.action:
        return []
    try:
        return list(ad.action.fcurves)
    except AttributeError:
        out = []
        for layer in ad.action.layers:
            for strip in layer.strips:
                for cb in strip.channelbags:
                    out.extend(cb.fcurves)
        return out


def loop(ob):
    """Repeat ob's keyframed motion forever, before and after its keys (a pecking hen, a puff of smoke):
    key one cycle anywhere on the timeline and every shot sees it running."""
    for fc in fcurves(ob):
        fc.modifiers.new('CYCLES')
    return ob


# --------------------------------------------------------------------------
# meshes
# --------------------------------------------------------------------------

def _link(ob, parent=None):
    bpy.context.scene.collection.objects.link(ob)
    if parent is not None:
        ob.parent = parent
    return ob


def mesh(name, build, mat=None, loc=(0, 0, 0), rot=(0, 0, 0), parent=None, smooth=True):
    me = bpy.data.meshes.new(name)
    bm = bmesh.new()
    build(bm)
    bm.to_mesh(me)
    bm.free()
    if smooth:
        for p in me.polygons:
            p.use_smooth = True
    ob = bpy.data.objects.new(name, me)
    ob.location = loc
    ob.rotation_euler = rot
    if mat:
        me.materials.append(mat)
    return _link(ob, parent)


def _sphere(r=1.0, scale=(1, 1, 1), seg=40, rings=20, taper=0.0, off=(0, 0, 0)):
    def b(bm):
        bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=rings, radius=r)
        for v in bm.verts:
            x, y, z = v.co
            k = 1 + taper * (-z / r)
            v.co = Vector((x * scale[0] * k + off[0], y * scale[1] * k + off[1], z * scale[2] + off[2]))
    return b


def _box(size=(1, 1, 1), off=(0, 0, 0), bevel=0.0):
    def b(bm):
        bmesh.ops.create_cube(bm, size=1)
        for v in bm.verts:
            v.co = Vector((v.co.x * size[0] + off[0], v.co.y * size[1] + off[1], v.co.z * size[2] + off[2]))
        if bevel:
            bmesh.ops.bevel(bm, geom=bm.edges[:] + bm.verts[:], offset=bevel, segments=2, affect='EDGES')
    return b


def _cyl(r=0.5, depth=1.0, seg=24, r2=None, off=(0, 0, 0), axis='Z'):
    def b(bm):
        bmesh.ops.create_cone(bm, cap_ends=True, cap_tris=False, segments=seg, radius1=r, radius2=r if r2 is None else r2, depth=depth)
        for v in bm.verts:
            x, y, z = v.co
            if axis == 'X':
                x, y, z = z, y, -x
            elif axis == 'Y':
                x, y, z = x, z, -y
            v.co = Vector((x + off[0], y + off[1], z + off[2]))
    return b


def _ico(r=1.0, sub=1, jitter=0.0, scale=(1, 1, 1), seed=0):
    def b(bm):
        bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=r)
        rnd = random.Random(seed)
        for v in bm.verts:
            j = 1 + rnd.uniform(-jitter, jitter)
            v.co = Vector((v.co.x * scale[0] * j, v.co.y * scale[1] * j, v.co.z * scale[2] * j))
    return b


def _plane(w=1, h=1, off=(0, 0, 0), vertical=False, cuts=0):
    def b(bm):
        bmesh.ops.create_grid(bm, x_segments=1 + cuts, y_segments=1 + cuts, size=0.5)
        for v in bm.verts:
            x, y = v.co.x * w, v.co.y * h
            v.co = Vector((x + off[0], off[1], y + off[2])) if vertical else Vector((x + off[0], y + off[1], off[2]))
        uv = bm.loops.layers.uv.new()
        for f in bm.faces:
            for l in f.loops:
                co = l.vert.co
                l[uv].uv = ((co.x - off[0]) / w + 0.5, ((co.z - off[2]) if vertical else (co.y - off[1])) / h + 0.5)
    return b


# --------------------------------------------------------------------------
# materials
# --------------------------------------------------------------------------

def _nodes(name):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    out = nt.nodes.new('ShaderNodeOutputMaterial')
    return m, nt, out


def _rgba(c):
    c = tuple(c)
    if max(c[:3]) > 1.0:  # 0-255 → 0-1
        c = tuple(v / 255 for v in c[:3])
    return (*[srgb(v) for v in c[:3]], 1.0)


def srgb(v):
    """sRGB 0-1 → linear (so colours given like a painter's match the screen)."""
    return v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4


def paint(name, color, rough=0.75, tex=None, color2=None, scale=4.0, spec=0.25, sheen=0.0):
    """A painted surface. tex: None, 'noise' (mottled), 'strata' (rock bands, color2 = list of band colours),
    'wood' (planks along X), 'brush' (stretched painterly strokes), 'ground' (soil patches + grain),
    'checker' (floor tiles), 'stripes' (wallpaper), and for buildings 'siding' (lapped wooden boards,
    `scale` boards a metre), 'brick', 'shingles' (roof), 'rows' (crop rows on a field). Walls ('siding',
    'brick') get darker toward the ground (dirt and rain splash)."""
    m, nt, out = _nodes(name)
    bs = nt.nodes.new('ShaderNodeBsdfPrincipled')
    bs.inputs['Roughness'].default_value = rough
    try:
        bs.inputs['Specular IOR Level'].default_value = spec
    except KeyError:
        pass
    L = nt.links
    L.new(bs.outputs[0], out.inputs[0])
    if tex is None:
        bs.inputs['Base Color'].default_value = _rgba(color)
        return m
    tc = nt.nodes.new('ShaderNodeTexCoord')
    mp = nt.nodes.new('ShaderNodeMapping')
    L.new(tc.outputs['Object'], mp.inputs[0])
    ramp = nt.nodes.new('ShaderNodeValToRGB')
    cols = color2 if isinstance(color2, list) else [color, color2 or tuple(max(0, c * 0.75) for c in color)]
    el = ramp.color_ramp.elements
    el[0].color = _rgba(cols[0])
    el[1].color = _rgba(cols[-1])
    for i, c in enumerate(cols[1:-1]):
        e = el.new((i + 1) / (len(cols) - 1))
        e.color = _rgba(c)
    if tex == 'checker':  # floor tiles: color / color2 squares, `scale` = squares per 2 m
        ck = nt.nodes.new('ShaderNodeTexChecker')
        ck.inputs['Color1'].default_value = _rgba(cols[0])
        ck.inputs['Color2'].default_value = _rgba(cols[-1])
        ck.inputs['Scale'].default_value = scale
        L.new(mp.outputs[0], ck.inputs['Vector'])
        L.new(ck.outputs['Color'], bs.inputs['Base Color'])
        return m
    if tex == 'stripes':  # wallpaper: thin color2 stripes on color, on walls facing any way
        mp.inputs['Rotation'].default_value = (0, 0, math.radians(45))
        ramp.color_ramp.interpolation = 'CONSTANT'
        el[1].position = 0.78
        wv = nt.nodes.new('ShaderNodeTexWave')
        wv.wave_type = 'BANDS'
        wv.bands_direction = 'X'
        wv.inputs['Scale'].default_value = scale
        L.new(mp.outputs[0], wv.inputs[0])
        L.new(wv.outputs['Fac'], ramp.inputs[0])
        L.new(ramp.outputs[0], bs.inputs['Base Color'])
        return m
    if tex == 'ground':  # big soft patches + a fine grain that catches the sun
        _ground_color(nt, mp.outputs[0], ramp, scale, bs)
        return m
    if tex in ('siding', 'brick', 'shingles', 'rows'):
        _pattern(nt, tc, bs, tex, cols, scale)
        return m
    if tex == 'strata':
        ramp.color_ramp.interpolation = 'CONSTANT'
        wv = nt.nodes.new('ShaderNodeTexWave')
        wv.wave_type = 'BANDS'
        wv.bands_direction = 'Z'
        wv.inputs['Scale'].default_value = scale
        wv.inputs['Distortion'].default_value = 6
        wv.inputs['Detail'].default_value = 3
        wv.inputs['Detail Scale'].default_value = 1.5
        L.new(mp.outputs[0], wv.inputs[0])
        L.new(wv.outputs['Fac'], ramp.inputs[0])
        nz = nt.nodes.new('ShaderNodeTexNoise')
        nz.inputs['Scale'].default_value = scale * 6
        bump = nt.nodes.new('ShaderNodeBump')
        bump.inputs['Strength'].default_value = 0.35
        L.new(mp.outputs[0], nz.inputs[0])
        L.new(nz.outputs['Fac'], bump.inputs['Height'])
        L.new(bump.outputs[0], bs.inputs['Normal'])
    elif tex == 'wood':
        # grain running along X on every face (tops and fronts alike): bands of y + z, barely touched by x
        wv = nt.nodes.new('ShaderNodeTexWave')
        wv.wave_type = 'BANDS'
        wv.bands_direction = 'DIAGONAL'
        wv.inputs['Scale'].default_value = scale
        wv.inputs['Distortion'].default_value = 1.6
        wv.inputs['Detail'].default_value = 3.0
        wv.inputs['Detail Scale'].default_value = 1.2
        mp.inputs['Scale'].default_value = (0.08, 1, 1)
        L.new(mp.outputs[0], wv.inputs[0])
        L.new(wv.outputs['Fac'], ramp.inputs[0])
    else:  # noise / brush
        nz = nt.nodes.new('ShaderNodeTexNoise')
        nz.inputs['Scale'].default_value = scale
        nz.inputs['Detail'].default_value = 6
        nz.inputs['Distortion'].default_value = 1.5 if tex == 'brush' else 0.4
        if tex == 'brush':
            mp.inputs['Scale'].default_value = (1, 1, 5)
        L.new(mp.outputs[0], nz.inputs[0])
        L.new(nz.outputs['Fac'], ramp.inputs[0])
        ramp.color_ramp.elements[0].position = 0.35
        ramp.color_ramp.elements[-1].position = 0.65
    L.new(ramp.outputs[0], bs.inputs['Base Color'])
    return m


def _pattern(nt, tc, bs, tex, cols, scale):
    """Board, brick, shingle and crop-row patterns in object space (u runs along any wall, v is height)."""
    n, L = nt.nodes, nt.links
    sep = n.new('ShaderNodeSeparateXYZ')
    L.new(tc.outputs['Object'], sep.inputs[0])
    u = n.new('ShaderNodeMath')
    u.operation = 'ADD'
    L.new(sep.outputs['X'], u.inputs[0])
    L.new(sep.outputs['Y'], u.inputs[1])
    uv = n.new('ShaderNodeCombineXYZ')
    if tex in ('shingles', 'rows'):  # lying flat: x along, y across
        L.new(sep.outputs['X'], uv.inputs['X'])
        L.new(sep.outputs['Y'], uv.inputs['Y'])
    else:
        L.new(u.outputs[0], uv.inputs['X'])
        L.new(sep.outputs['Z'], uv.inputs['Y'])
    a, b = cols[0], cols[-1]
    dark = tuple(c * 0.55 for c in a)
    bump = n.new('ShaderNodeBump')
    bump.inputs['Strength'].default_value = 0.45
    bump.inputs['Distance'].default_value = 0.02
    L.new(bump.outputs[0], bs.inputs['Normal'])
    if tex in ('siding', 'rows'):
        wv = n.new('ShaderNodeTexWave')
        wv.wave_type = 'BANDS'
        wv.bands_direction = 'Y' if tex == 'siding' else 'X'
        wv.wave_profile = 'SAW' if tex == 'siding' else 'SIN'
        wv.inputs['Scale'].default_value = 0.314 * scale
        wv.inputs['Distortion'].default_value = 0.0 if tex == 'siding' else 0.6
        L.new(uv.outputs[0], wv.inputs['Vector'])
        rp = n.new('ShaderNodeValToRGB')
        el = rp.color_ramp.elements
        if tex == 'siding':  # a shadow line under each board, the board lighter toward its top edge
            el[0].position, el[0].color = 0.0, _rgba(dark)
            el[1].position, el[1].color = 1.0, _rgba(tuple(min(255, c * 1.05) for c in a))
            e = el.new(0.07)
            e.color = _rgba(a)
        else:  # furrows (color2) between green or golden rows (color)
            el[0].color, el[1].color = _rgba(b), _rgba(a)
            el[0].position, el[1].position = 0.35, 0.65
        L.new(wv.outputs['Fac'], rp.inputs[0])
        L.new(wv.outputs['Fac'], bump.inputs['Height'])
        col = rp.outputs[0]
        # boards / rows are not all the same shade
        nz = n.new('ShaderNodeTexNoise')
        nz.inputs['Scale'].default_value = 0.6
        nz.inputs['Detail'].default_value = 3
        L.new(uv.outputs[0], nz.inputs[0])
        mx = n.new('ShaderNodeMix')
        mx.data_type = 'RGBA'
        mx.blend_type = 'MULTIPLY'
        mx.inputs['Factor'].default_value = 0.35
        L.new(col, mx.inputs['A'])
        L.new(nz.outputs['Color'], mx.inputs['B'])
        col = mx.outputs['Result']
    else:
        br = n.new('ShaderNodeTexBrick')
        br.offset = 0.5
        br.inputs['Color1'].default_value = _rgba(a)
        br.inputs['Color2'].default_value = _rgba(b)
        br.inputs['Scale'].default_value = 1.0
        if tex == 'brick':
            br.inputs['Mortar'].default_value = _rgba((205, 200, 190))
            br.inputs['Mortar Size'].default_value = 0.012
            br.inputs['Brick Width'].default_value = 0.24
            br.inputs['Row Height'].default_value = 0.08
        else:
            br.inputs['Mortar'].default_value = _rgba(dark)
            br.inputs['Mortar Size'].default_value = 0.018
            br.inputs['Brick Width'].default_value = 0.42 / max(scale / 4, 0.25)
            br.inputs['Row Height'].default_value = 0.26 / max(scale / 4, 0.25)
        br.inputs['Bias'].default_value = 0.0
        L.new(uv.outputs[0], br.inputs['Vector'])
        L.new(br.outputs['Fac'], bump.inputs['Height'])
        bump.inputs['Strength'].default_value = 0.6
        col = br.outputs['Color']
    if tex in ('siding', 'brick'):  # grime: darker toward the ground
        mr = n.new('ShaderNodeMapRange')
        mr.inputs['From Min'].default_value = 0.0
        mr.inputs['From Max'].default_value = 0.9
        mr.inputs['To Min'].default_value = 0.6
        mr.inputs['To Max'].default_value = 1.0
        L.new(sep.outputs['Z'], mr.inputs['Value'])
        gm = n.new('ShaderNodeMix')
        gm.data_type = 'RGBA'
        gm.blend_type = 'MULTIPLY'
        gm.inputs['Factor'].default_value = 1.0
        L.new(col, gm.inputs['A'])
        cv = n.new('ShaderNodeCombineColor')
        for k in ('Red', 'Green', 'Blue'):
            L.new(mr.outputs['Result'], cv.inputs[k])
        L.new(cv.outputs[0], gm.inputs['B'])
        col = gm.outputs['Result']
    L.new(col, bs.inputs['Base Color'])


def _ground_color(nt, vec, ramp, scale, bs, out_socket=None):
    """Patches (ramp over a big noise) with a fine overlay grain and a soft bump; links into bs or out_socket."""
    L = nt.links
    big = nt.nodes.new('ShaderNodeTexNoise')
    big.inputs['Scale'].default_value = scale
    big.inputs['Detail'].default_value = 5
    big.inputs['Roughness'].default_value = 0.6
    L.new(vec, big.inputs[0])
    L.new(big.outputs['Fac'], ramp.inputs[0])
    ramp.color_ramp.elements[0].position = 0.36
    ramp.color_ramp.elements[-1].position = 0.64
    fine = nt.nodes.new('ShaderNodeTexNoise')
    fine.inputs['Scale'].default_value = scale * 40
    fine.inputs['Detail'].default_value = 3
    L.new(vec, fine.inputs[0])
    mx = nt.nodes.new('ShaderNodeMix')
    mx.data_type = 'RGBA'
    mx.blend_type = 'OVERLAY'
    mx.inputs[0].default_value = 0.5
    L.new(ramp.outputs[0], mx.inputs[6])
    L.new(fine.outputs['Fac'], mx.inputs[7])
    bump = nt.nodes.new('ShaderNodeBump')
    bump.inputs['Strength'].default_value = 0.25
    L.new(fine.outputs['Fac'], bump.inputs['Height'])
    L.new(bump.outputs[0], bs.inputs['Normal'])
    if out_socket is not None:
        L.new(mx.outputs[2], out_socket)
    else:
        L.new(mx.outputs[2], bs.inputs['Base Color'])
    return mx


def flat(name, color, strength=1.0, light=False):
    """Unlit paint (glows at `strength`). light=True also lets it light the set; by default it doesn't,
    which keeps it out of Cycles' light sampling (much faster — use a real lamp() for light)."""
    m, nt, out = _nodes(name)
    e = nt.nodes.new('ShaderNodeEmission')
    e.inputs[0].default_value = _rgba(color)
    e.inputs[1].default_value = strength
    nt.links.new(e.outputs[0], out.inputs[0])
    if not light:
        m.cycles.emission_sampling = 'NONE'
    return m


def image_mat(name, path, rough=0.7, emit=0.0, alpha=False):
    """A surface painted with an image (UV mapped)."""
    m, nt, out = _nodes(name)
    bs = nt.nodes.new('ShaderNodeBsdfPrincipled')
    bs.inputs['Roughness'].default_value = rough
    im = nt.nodes.new('ShaderNodeTexImage')
    im.image = bpy.data.images.load(path, check_existing=True)
    im.interpolation = 'Cubic'
    L = nt.links
    L.new(im.outputs['Color'], bs.inputs['Base Color'])
    if emit:  # a glowing picture (window, neon sign): seen bright, but not sampled as a light
        L.new(im.outputs['Color'], bs.inputs['Emission Color'])
        bs.inputs['Emission Strength'].default_value = emit
        m.cycles.emission_sampling = 'NONE'
    if alpha:
        L.new(im.outputs['Alpha'], bs.inputs['Alpha'])
    L.new(bs.outputs[0], out.inputs[0])
    return m


_INK = None


def ink():
    """Outline shell: ink only on back faces, and only for camera rays, so light passes through."""
    global _INK
    if _INK is not None:
        return _INK
    m, nt, out = _nodes('ink')
    n, L = nt.nodes, nt.links
    e = n.new('ShaderNodeEmission')
    e.inputs[0].default_value = (0.012, 0.01, 0.012, 1)
    tr = n.new('ShaderNodeBsdfTransparent')
    mx = n.new('ShaderNodeMixShader')
    geo = n.new('ShaderNodeNewGeometry')
    lp = n.new('ShaderNodeLightPath')
    mu = n.new('ShaderNodeMath')
    mu.operation = 'MULTIPLY'
    L.new(geo.outputs['Backfacing'], mu.inputs[0])
    L.new(lp.outputs['Is Camera Ray'], mu.inputs[1])
    L.new(mu.outputs[0], mx.inputs[0])
    L.new(tr.outputs[0], mx.inputs[1])
    L.new(e.outputs[0], mx.inputs[2])
    L.new(mx.outputs[0], out.inputs[0])
    m.cycles.emission_sampling = 'NONE'  # near-black ink is not a light: keep it out of the light tree
    _INK = m
    return m


def outline(ob, t=0.028):
    """Thick black cartoon outline around a mesh (an inflated, inside-out-looking copy)."""
    d = bpy.data.objects.new(ob.name + '.ol', ob.data.copy())
    d.data.materials.clear()
    d.data.materials.append(ink())
    for p in d.data.polygons:
        p.use_smooth = True
    _link(d, ob)
    md = d.modifiers.new('ol', 'DISPLACE')
    md.strength = 2 * t
    md.mid_level = 0.5
    d.visible_shadow = False
    d.visible_diffuse = False
    d.visible_glossy = False
    return d


_BLACK = None


def black():
    global _BLACK
    if _BLACK is not None:
        return _BLACK
    _BLACK = flat('black', (0.02, 0.02, 0.025))
    return _BLACK


# --------------------------------------------------------------------------
# characters
# --------------------------------------------------------------------------

def _face_mat(name, skin, atlas, rows, front_axis='-Y'):
    """Skin with a painted face projected from the front, frame-selectable cell."""
    m, nt, out = _nodes(name)
    n, L = nt.nodes, nt.links
    bs = n.new('ShaderNodeBsdfPrincipled')
    bs.inputs['Roughness'].default_value = 0.55
    try:
        bs.inputs['Specular IOR Level'].default_value = 0.3
        bs.inputs['Subsurface Weight'].default_value = 0.0
    except KeyError:
        pass
    tc = n.new('ShaderNodeTexCoord')
    sep = n.new('ShaderNodeSeparateXYZ')
    L.new(tc.outputs['Object'], sep.inputs[0])
    comb = n.new('ShaderNodeCombineXYZ')
    L.new(sep.outputs['X'], comb.inputs['X'])
    L.new(sep.outputs['Z'], comb.inputs['Y'])
    mp = n.new('ShaderNodeMapping')
    mp.name = 'cell'
    k = 1 / (2 * HEAD_R)
    mp.inputs['Scale'].default_value = (k / paint2d.COLS, k / len(rows), 1)
    mp.inputs['Location'].default_value = (0.5 / paint2d.COLS, 0.5 / len(rows), 0)
    L.new(comb.outputs[0], mp.inputs[0])
    im = n.new('ShaderNodeTexImage')
    im.image = bpy.data.images.load(atlas, check_existing=True)
    im.extension = 'CLIP'
    im.interpolation = 'Cubic'
    L.new(mp.outputs[0], im.inputs[0])
    # only on the front half of the head
    front = n.new('ShaderNodeMath')
    front.operation = 'MULTIPLY'
    front.inputs[1].default_value = -6.0 / HEAD_R
    L.new(sep.outputs['Y'], front.inputs[0])
    clamp = n.new('ShaderNodeClamp')
    L.new(front.outputs[0], clamp.inputs[0])
    a = n.new('ShaderNodeMath')
    a.operation = 'MULTIPLY'
    L.new(im.outputs['Alpha'], a.inputs[0])
    L.new(clamp.outputs[0], a.inputs[1])
    sk = n.new('ShaderNodeRGB')
    sk.name = 'skin'
    sk.outputs[0].default_value = _rgba(skin)
    mix = n.new('ShaderNodeMix')
    mix.data_type = 'RGBA'
    L.new(a.outputs[0], mix.inputs[0])
    L.new(sk.outputs[0], mix.inputs[6])
    L.new(im.outputs['Color'], mix.inputs[7])
    L.new(mix.outputs[2], bs.inputs['Base Color'])
    # ink lines don't shine
    rough = n.new('ShaderNodeMath')
    rough.operation = 'MAXIMUM'
    rough.inputs[1].default_value = 0.55
    L.new(a.outputs[0], rough.inputs[0])
    L.new(rough.outputs[0], bs.inputs['Roughness'])
    L.new(bs.outputs[0], out.inputs[0])
    return m


def _decal_mat(name, base, path, half_w, half_h, rough=0.7, back=None):
    """Base colour with a front-projected decal (outfits)."""
    m, nt, out = _nodes(name)
    n, L = nt.nodes, nt.links
    bs = n.new('ShaderNodeBsdfPrincipled')
    bs.inputs['Roughness'].default_value = rough
    tc = n.new('ShaderNodeTexCoord')
    sep = n.new('ShaderNodeSeparateXYZ')
    L.new(tc.outputs['Object'], sep.inputs[0])
    comb = n.new('ShaderNodeCombineXYZ')
    L.new(sep.outputs['X'], comb.inputs['X'])
    L.new(sep.outputs['Z'], comb.inputs['Y'])
    mp = n.new('ShaderNodeMapping')
    mp.inputs['Scale'].default_value = (1 / (2 * half_w), 1 / (2 * half_h), 1)
    mp.inputs['Location'].default_value = (0.5, 0.5, 0)
    L.new(comb.outputs[0], mp.inputs[0])
    im = n.new('ShaderNodeTexImage')
    im.image = bpy.data.images.load(path, check_existing=True)
    im.extension = 'CLIP'
    L.new(mp.outputs[0], im.inputs[0])
    front = n.new('ShaderNodeMath')
    front.operation = 'LESS_THAN'
    front.inputs[1].default_value = 0.0
    L.new(sep.outputs['Y'], front.inputs[0])
    a = n.new('ShaderNodeMath')
    a.operation = 'MULTIPLY'
    L.new(im.outputs['Alpha'], a.inputs[0])
    L.new(front.outputs[0], a.inputs[1])
    mix = n.new('ShaderNodeMix')
    mix.data_type = 'RGBA'
    mix.inputs[6].default_value = _rgba(base)
    L.new(a.outputs[0], mix.inputs[0])
    L.new(im.outputs['Color'], mix.inputs[7])
    L.new(mix.outputs[2], bs.inputs['Base Color'])
    L.new(bs.outputs[0], out.inputs[0])
    return m


def _nurbs(name, pts, r, mat, parent):
    cu = bpy.data.curves.new(name, 'CURVE')
    cu.dimensions = '3D'
    cu.bevel_depth = r
    cu.bevel_resolution = 4
    cu.use_fill_caps = True
    cu.resolution_u = 12
    sp = cu.splines.new('NURBS')
    sp.points.add(len(pts) - 1)
    for p, co in zip(sp.points, pts):
        p.co = (*co, 1)
    sp.order_u = 3
    sp.use_endpoint_u = True
    cu.materials.append(mat)
    ob = bpy.data.objects.new(name, cu)
    return _link(ob, parent)


# poses: shoulder-relative (elbow, hand) for the screen-left arm 'L' (-X) and screen-right arm 'R' (+X);
# coordinates in the character's own space (feet at 0, front is -Y). Mirrored when only one is given.
POSES = {
    'idle': {'R': ((0.40, 0.02, 1.16), (0.42, -0.04, 0.92))},
    'hips': {'R': ((0.56, 0.08, 1.2), (0.30, -0.06, 1.0))},
    'point': {'R': ((0.62, -0.25, 1.48), (0.95, -0.55, 1.62)), 'L': ((-0.40, 0.02, 1.16), (-0.42, -0.04, 0.92))},
    'pointup': {'R': ((0.55, -0.15, 1.72), (0.62, -0.25, 2.25)), 'L': ((-0.40, 0.02, 1.16), (-0.42, -0.04, 0.92))},
    'present': {'R': ((0.6, -0.2, 1.2), (0.85, -0.45, 1.3))},
    'shrug': {'R': ((0.52, 0.0, 1.18), (0.62, -0.22, 1.5))},
    'cheer': {'R': ((0.55, 0.0, 1.8), (0.62, -0.1, 2.35))},
    'think': {'R': ((0.42, -0.35, 1.12), (0.12, -0.52, 1.52)), 'L': ((-0.32, -0.3, 1.05), (0.1, -0.45, 1.12))},
    'hold': {'R': ((0.45, -0.25, 1.1), (0.2, -0.55, 1.22))},
    'holdwide': {'R': ((0.48, -0.28, 1.1), (0.33, -0.58, 1.22))},
    'holdup': {'R': ((0.48, -0.3, 1.3), (0.2, -0.62, 1.62))},
    'carry': {'R': ((0.42, -0.3, 1.02), (0.26, -0.6, 1.1))},
    'fist': {'R': ((0.5, -0.2, 1.08), (0.26, -0.45, 1.36))},
    'facepalm': {'R': ((0.4, -0.45, 1.25), (0.05, -0.62, 1.82)), 'L': ((-0.40, 0.02, 1.16), (-0.42, -0.04, 0.92))},
    'wave': {'R': ((0.62, -0.05, 1.5), (0.68, -0.12, 2.05)), 'L': ((-0.40, 0.02, 1.16), (-0.42, -0.04, 0.92))},
    'reach': {'R': ((0.55, -0.45, 1.35), (0.7, -0.95, 1.45)), 'L': ((-0.40, 0.02, 1.16), (-0.42, -0.04, 0.92))},
    'work': {'R': ((0.45, -0.3, 1.0), (0.22, -0.62, 1.0))},
    'headhold': {'R': ((0.62, -0.1, 1.75), (0.36, -0.2, 2.05))},
    'stop': {'R': ((0.55, -0.4, 1.4), (0.55, -0.8, 1.55)), 'L': ((-0.40, 0.02, 1.16), (-0.42, -0.04, 0.92))},
    'count': {'R': ((0.45, -0.35, 1.2), (0.28, -0.6, 1.48)), 'L': ((-0.45, -0.35, 1.2), (-0.15, -0.6, 1.45))},
}
LEGS = {
    'stand': {'R': ((0.13, -0.02, 0.42), (0.14, 0.0, 0.07))},
    'wide': {'R': ((0.22, -0.02, 0.42), (0.3, 0.0, 0.07))},
    'sit': {'R': ((0.15, -0.5, 0.62), (0.16, -0.6, 0.07))},
    'crouch': {'R': ((0.3, -0.42, 0.5), (0.22, -0.05, 0.07))},
}
SHOULDER = (0.24, 0.0, 1.36)
HIP = (0.1, 0.0, 0.8)


def _mirror(p):
    return (-p[0], p[1], p[2])


def _side(table, name, side):
    p = table[name]
    if side in p:
        return p[side]
    o = p['R' if side == 'L' else 'L']
    return (_mirror(o[0]), _mirror(o[1]))


class Toon:
    """A cartoon person. cast keys: skin, coat, pants, outfit ('suit', 'vest', 'jacket', 'shirt', 'apron',
    'overalls', 'plain'), shirt, tie, bowtie, buttons, vest, hat ('cap', 'bowler', 'top', 'hard', 'chef',
    'cowboy', 'conductor', None), hatColor, hair (colour or None), hairStyle ('short', 'side', 'bald',
    'swoop'), goatee, mustache, beardColor, glasses, blush, s (scale)."""

    def __init__(self, name, cast, at=(0, 0, 0), yaw=0.0):
        self.name, self.cast = name, cast
        self.finished = False
        CAST.append(self)
        s = cast.get('s', 1.0)
        self.root = _link(bpy.data.objects.new(name, None))
        self.root.location = at
        self.root.rotation_euler = (0, 0, yaw)
        self.root.scale = (s, s, s)
        self.body = _link(bpy.data.objects.new(name + '.body', None), self.root)
        coat = cast.get('coat', (90, 120, 160))
        # torso: a bean, wider at the hips
        atex = paint2d.outfit(cast)
        tm = _decal_mat(name + '.coat', coat, atex, 0.34, 0.47, rough=0.8)
        self.torso = mesh(name + '.torso', _sphere(1, (0.31, 0.26, 0.44), taper=0.1), tm, loc=(0, 0, 1.12), parent=self.body)
        outline(self.torso, 0.024)
        # head on a neck pivot
        self.neck = _link(bpy.data.objects.new(name + '.neck', None), self.body)
        self.neck.location = (0, 0, 1.48)
        atlas, rows = paint2d.face_atlas(cast)
        self.rows = rows
        self.face = _face_mat(name + '.face', cast.get('skin', (247, 244, 238)), atlas, rows)
        self.head = mesh(name + '.head', _sphere(HEAD_R, seg=48, rings=24), self.face, loc=(0, 0, 0.38), parent=self.neck)
        outline(self.head, 0.026)
        self._hair()
        self._hat()
        # limbs
        lw = 0.042
        self.arms, self.hands, self.legs, self.feet = {}, {}, {}, {}
        hand_m = paint('hand', cast.get('handColor', (250, 250, 248)), rough=0.5)
        shoe_m = paint('shoe', cast.get('shoes', (30, 28, 30)), rough=0.4)
        for side, sx in (('L', -1), ('R', 1)):
            sh = (SHOULDER[0] * sx, SHOULDER[1], SHOULDER[2])
            el, ha = _side(POSES, 'idle', side)
            self.arms[side] = _nurbs(f'{name}.arm{side}', [sh, el, ha], lw, black(), self.body)
            h = mesh(f'{name}.hand{side}', _sphere(0.062, seg=20, rings=12), hand_m, loc=ha, parent=self.body)
            outline(h, 0.014)
            self.hands[side] = h
            hp = (HIP[0] * sx, HIP[1], HIP[2])
            kn, ft = _side(LEGS, 'stand', side)
            self.legs[side] = _nurbs(f'{name}.leg{side}', [hp, kn, ft], lw, black(), self.root)
            self.feet[side] = mesh(f'{name}.foot{side}', _sphere(1, (0.07, 0.11, 0.05), off=(0, -0.04, 0)), shoe_m, loc=ft, parent=self.root)
        self._legs_now = {'L': _side(LEGS, 'stand', 'L'), 'R': _side(LEGS, 'stand', 'R')}
        self.blinks = []
        self.expr_keys = []

    # -- looks --------------------------------------------------------------
    def _hair(self):
        """Painted hair: a shell just outside the head, transparent below a smooth hairline,
        with an ink line along the hairline (no jagged mesh edge)."""
        c = self.cast.get('hair')
        if not c:
            return
        style = self.cast.get('hairStyle', 'short')
        base, front, back, side, wave = {
            'short': (0.38, 0.55, 0.95, 0.0, 0.05),
            'side': (0.36, 0.55, 0.95, 0.16, 0.03),
            'swoop': (0.22, 0.6, 0.9, 0.1, 0.07),
            'long': (0.4, 0.55, 1.6, 0.0, 0.03),
            'curly': (0.3, 0.5, 1.0, 0.0, 0.1),
        }.get(style, (0.38, 0.55, 0.95, 0.0, 0.05))
        R = HEAD_R * 1.03
        m, nt, out = _nodes(self.name + '.hair')
        n, L = nt.nodes, nt.links

        def M(op, a, b=None, clamp=False):
            nd = n.new('ShaderNodeMath')
            nd.operation = op
            nd.use_clamp = clamp
            for i, v in enumerate((a, b)):
                if v is None:
                    continue
                if isinstance(v, (int, float)):
                    nd.inputs[i].default_value = v
                else:
                    L.new(v, nd.inputs[i])
            return nd.outputs[0]
        tc = n.new('ShaderNodeTexCoord')
        sep = n.new('ShaderNodeSeparateXYZ')
        L.new(tc.outputs['Object'], sep.inputs[0])
        x = M('DIVIDE', sep.outputs['X'], R)
        y = M('DIVIDE', sep.outputs['Y'], R)
        z = M('DIVIDE', sep.outputs['Z'], R)
        # hairline height: higher at the front (-Y), lower at the back, tilted for a parting, wavy
        line = M('ADD', base, M('MULTIPLY', M('MAXIMUM', M('MULTIPLY', y, -1.0), 0.0), front))
        line = M('SUBTRACT', line, M('MULTIPLY', M('MAXIMUM', y, 0.0), back))
        line = M('ADD', line, M('MULTIPLY', x, side))
        line = M('ADD', line, M('MULTIPLY', M('SINE', M('MULTIPLY', x, 9.0)), wave))
        d = M('SUBTRACT', z, line)
        hair = M('GREATER_THAN', d, 0.0)
        band = M('MULTIPLY', hair, M('LESS_THAN', d, 0.05))
        col = n.new('ShaderNodeBsdfPrincipled')
        col.inputs['Roughness'].default_value = 0.75
        nz = n.new('ShaderNodeTexNoise')
        nz.inputs['Scale'].default_value = 18
        nz.inputs['Distortion'].default_value = 2
        L.new(tc.outputs['Object'], nz.inputs[0])
        ramp = n.new('ShaderNodeValToRGB')
        ramp.color_ramp.elements[0].color = _rgba(tuple(v * 0.82 for v in c[:3]))
        ramp.color_ramp.elements[1].color = _rgba(c)
        L.new(nz.outputs['Fac'], ramp.inputs[0])
        L.new(ramp.outputs[0], col.inputs['Base Color'])
        inkm = n.new('ShaderNodeEmission')
        inkm.inputs[0].default_value = (0.012, 0.01, 0.012, 1)
        tr = n.new('ShaderNodeBsdfTransparent')
        m1 = n.new('ShaderNodeMixShader')
        L.new(hair, m1.inputs[0])
        L.new(tr.outputs[0], m1.inputs[1])
        L.new(col.outputs[0], m1.inputs[2])
        m2 = n.new('ShaderNodeMixShader')
        L.new(band, m2.inputs[0])
        L.new(m1.outputs[0], m2.inputs[1])
        L.new(inkm.outputs[0], m2.inputs[2])
        L.new(m2.outputs[0], out.inputs[0])
        mesh(self.name + '.hairm', _sphere(R, seg=64, rings=32), m, parent=self.head)

    def _hat(self):
        kind = self.cast.get('hat')
        if not kind:
            return
        col = self.cast.get('hatColor', {'hard': (240, 190, 40), 'chef': (250, 250, 250), 'cowboy': (150, 100, 60)}.get(kind, (40, 40, 45)))
        m = paint(self.name + '.hatm', col, rough=0.6, tex='noise', color2=tuple(v * 0.85 for v in col[:3]), scale=25)
        R = HEAD_R
        parts = []
        if kind == 'bowler':
            parts.append(mesh(self.name + '.crown', _sphere(1, (R * 0.86, R * 0.86, R * 0.62), off=(0, 0, R * 0.55)), m, parent=self.head))
            parts.append(mesh(self.name + '.brim', _cyl(R * 1.04, 0.04, 40, off=(0, 0, R * 0.62)), m, parent=self.head))
        elif kind == 'top':
            parts.append(mesh(self.name + '.crown', _cyl(R * 0.72, R * 1.3, 40, r2=R * 0.78, off=(0, 0, R * 1.25)), m, parent=self.head))
            parts.append(mesh(self.name + '.brim', _cyl(R * 1.15, 0.04, 40, off=(0, 0, R * 0.62)), m, parent=self.head))
        elif kind in ('cap', 'conductor'):
            parts.append(mesh(self.name + '.crown', _sphere(1, (R * 1.04, R * 1.04, R * 0.5), off=(0, 0, R * 0.62)), m, parent=self.head))
            parts.append(mesh(self.name + '.brim', _cyl(R * 0.55, 0.035, 32, off=(0, -R * 0.95, R * 0.6)), m, rot=(math.radians(-10), 0, 0), parent=self.head))
            if kind == 'conductor':
                parts.append(mesh(self.name + '.band', _cyl(R * 1.0, R * 0.25, 40, off=(0, 0, R * 0.72)), m, parent=self.head))
        elif kind == 'hard':
            parts.append(mesh(self.name + '.crown', _sphere(1, (R * 1.05, R * 1.08, R * 0.75), off=(0, 0, R * 0.42)), m, parent=self.head))
            parts.append(mesh(self.name + '.brim', _cyl(R * 1.18, 0.04, 40, off=(0, -0.02, R * 0.42)), m, parent=self.head))
        elif kind == 'chef':
            parts.append(mesh(self.name + '.crown', _sphere(1, (R * 0.95, R * 0.95, R * 0.75), off=(0, 0, R * 1.35)), m, parent=self.head))
            parts.append(mesh(self.name + '.band', _cyl(R * 0.85, R * 0.6, 40, off=(0, 0, R * 0.85)), m, parent=self.head))
        elif kind == 'cowboy':
            parts.append(mesh(self.name + '.crown', _sphere(1, (R * 0.8, R * 0.9, R * 0.6), off=(0, 0, R * 0.75)), m, parent=self.head))
            parts.append(mesh(self.name + '.brim', _sphere(1, (R * 1.6, R * 1.5, 0.05), off=(0, 0, R * 0.6)), m, parent=self.head))
        for p in parts:
            outline(p, 0.018)

    # -- acting -------------------------------------------------------------
    def at(self, t, loc=None, yaw=None, kind='BEZIER'):
        """Key the character's place/facing at time t."""
        if loc is not None:
            key(self.root, 'location', t, Vector(loc), kind)
        if yaw is not None:
            key(self.root, 'rotation_euler', t, (0, 0, yaw), kind)
        return self

    def pose(self, t, name='idle', hold=None, ease=0.2):
        """Arms into a pose by time t (blending from the previous key over `ease` seconds)."""
        for side in ('L', 'R'):
            el, ha = _side(POSES, name, side)
            sx = -1 if side == 'L' else 1
            sh = (SHOULDER[0] * sx, SHOULDER[1], SHOULDER[2])
            pts = self.arms[side].data.splines[0].points
            for p, co in zip(pts, (sh, el, ha)):
                p.co = (*co, 1)
                interp('BEZIER')
                p.keyframe_insert('co', frame=F(t))
            key(self.hands[side], 'location', t, Vector(ha))
        if hold:
            self.pose(t + hold, name)
        return self

    def stance(self, t, name='stand'):
        for side in ('L', 'R'):
            kn, ft = _side(LEGS, name, side)
            self._leg(F(t), side, kn, ft)
        return self

    def _leg(self, frame, side, kn, ft):
        sx = -1 if side == 'L' else 1
        hp = (HIP[0] * sx, HIP[1], HIP[2])
        pts = self.legs[side].data.splines[0].points
        for p, co in zip(pts, (hp, kn, ft)):
            p.co = (*co, 1)
            interp('BEZIER')
            p.keyframe_insert('co', frame=frame)
        keyf(self.feet[side], 'location', frame, Vector(ft))

    def walk(self, t0, t1, path, step=0.42, stride=0.2, swing=True):
        """Walk along a list of points (world space) from t0 to t1 with a stepping cycle."""
        pts = [Vector(p) for p in path]
        seg = [(pts[i + 1] - pts[i]).length for i in range(len(pts) - 1)]
        total = sum(seg) or 1
        f0, f1 = F(t0), F(t1)
        for f in range(f0, f1 + 1, 2):
            u = (f - f0) / max(1, f1 - f0)
            d = u * total
            i = 0
            while i < len(seg) - 1 and d > seg[i]:
                d -= seg[i]
                i += 1
            a, b = pts[i], pts[i + 1]
            p = a + (b - a) * (d / (seg[i] or 1))
            ph = 2 * math.pi * ((f - f0) / FPS) / (2 * step)
            bob = 0.035 * abs(math.sin(ph))
            keyf(self.root, 'location', f, Vector((p.x, p.y, p.z + bob)), 'LINEAR')
            dirv = b - a
            if dirv.length > 1e-4:
                keyf(self.root, 'rotation_euler', f, (0, 0, math.atan2(dirv.x, -dirv.y)), 'LINEAR')
            for side, sgn in (('L', 1), ('R', -1)):
                k = math.sin(ph) * sgn
                lift = max(0, math.cos(ph) * sgn) * 0.12
                sx = -1 if side == 'L' else 1
                ft = (0.13 * sx, -stride * k, 0.07 + lift)
                kn = (0.13 * sx, -stride * k * 0.5 - 0.12, 0.44 + lift * 0.8)
                self._leg(f, side, kn, ft)
                if swing:
                    sh = (SHOULDER[0] * sx, SHOULDER[1], SHOULDER[2])
                    ha = (0.4 * sx, 0.22 * k, 0.95)
                    el = (0.39 * sx, 0.1 * k, 1.16)
                    apts = self.arms[side].data.splines[0].points
                    for pp, co in zip(apts, (sh, el, ha)):
                        pp.co = (*co, 1)
                        pp.keyframe_insert('co', frame=f)
                    keyf(self.hands[side], 'location', f, Vector(ha))
        self.stance(t1 + 0.12, 'stand')
        return self

    def expr(self, t, name='neutral'):
        """Change the face (one of paint2d.EXPRESSIONS) at time t (an instant switch, like a cartoon)."""
        self.expr_keys.append((t, name))
        return self

    def colour(self, t, rgb, ease=0.25):
        """Skin colour change (e.g. purple with rage) by time t."""
        sk = self.face.node_tree.nodes['skin'].outputs[0]
        if not getattr(self, '_skin_keyed', False):
            interp('BEZIER')
            sk.keyframe_insert('default_value', frame=max(1, F(t - ease)))
            self._skin_keyed = True
        sk.default_value = _rgba(rgb)
        sk.keyframe_insert('default_value', frame=F(t))
        return self

    def lean(self, t, fwd=0.0, side=0.0):
        key(self.body, 'rotation_euler', t, (math.radians(fwd), math.radians(side), 0))
        return self

    def look(self, t, yaw=0.0, tilt=0.0, roll=0.0):
        """Turn the head (degrees): yaw left/right, tilt down(+)/up(-), roll."""
        key(self.neck, 'rotation_euler', t, (math.radians(tilt), math.radians(roll), math.radians(yaw)))
        return self

    def nod(self, t, n=2, amp=8):
        for i in range(n * 2 + 1):
            key(self.neck, 'rotation_euler', t + i * 0.12, (math.radians(amp if i % 2 else 0), 0, 0))
        return self

    def hop(self, t, h=0.35, dur=0.4):
        p = Vector(self.root.location)
        key(self.body, 'location', t, (0, 0, 0))
        key(self.body, 'location', t + dur / 2, (0, 0, h))
        key(self.body, 'location', t + dur, (0, 0, 0))
        return self

    # -- cartoon effects --------------------------------------------------------
    def _pop(self, ob, t, dur, s=1.0, ease=0.12):
        ob.scale = (0, 0, 0)
        key(ob, 'scale', max(0.0, t - 0.01), (0, 0, 0), 'CONSTANT')
        key(ob, 'scale', t + ease, (s, s, s))
        key(ob, 'scale', t + dur - ease, (s, s, s))
        key(ob, 'scale', t + dur, (0, 0, 0))

    def sweat(self, t, dur=1.2, side=1):
        """A blue sweat drop that appears by the head and slides down."""
        m = paint('sweat', (120, 190, 240), rough=0.15, spec=0.8)

        def drop(bm):
            bmesh.ops.create_uvsphere(bm, u_segments=20, v_segments=12, radius=0.06)
            for v in bm.verts:
                if v.co.z > 0:
                    k = 1 - v.co.z / 0.06
                    v.co.x *= k
                    v.co.y *= k
                    v.co.z *= 2.2
        d = mesh(self.name + '.sweat', drop, m, loc=(0.36 * side, -0.25, 0.22), parent=self.head)
        outline(d, 0.008)
        self._pop(d, t, dur)
        key(d, 'location', t, (0.36 * side, -0.25, 0.22))
        key(d, 'location', t + dur, (0.38 * side, -0.25, 0.02))
        return self

    def steam(self, t, n=3, dur=0.7):
        """Angry steam puffs from both sides of the head."""
        m = paint('steam', (250, 250, 250), rough=0.9)
        for i in range(n):
            for sx in (-1, 1):
                p = mesh(f'{self.name}.steam{i}{sx}', _ico(0.09, 2, 0.15, seed=i), m, loc=(0.42 * sx, 0, 0.25), parent=self.head)
                outline(p, 0.01)
                t0 = t + i * dur * 0.6
                self._pop(p, t0, dur, 1.0 + 0.3 * i, 0.15)
                key(p, 'location', t0, (0.42 * sx, 0, 0.25))
                key(p, 'location', t0 + dur, (0.7 * sx, 0, 0.55))
        return self

    def shades(self, t):
        """Sunglasses drop onto the face."""
        m = paint('shades', (15, 15, 20), rough=0.1, spec=1.0)
        g = _link(bpy.data.objects.new(self.name + '.shades', None), self.head)
        for sx in (-1, 1):
            mesh(f'{self.name}.lens{sx}', _cyl(0.12, 0.03, 24, axis='Y', off=(0.15 * sx, -0.4, 0.06)), m, rot=(0, 0, math.radians(-10 * sx)), parent=g)
        mesh(self.name + '.bridge', _box((0.1, 0.03, 0.03), off=(0, -0.42, 0.1)), m, parent=g)
        key(g, 'location', t - 0.25, (0, 0, 0.9), 'CONSTANT')
        key(g, 'location', t - 0.24, (0, 0, 0.9))
        key(g, 'location', t, (0, 0, 0))
        g.scale = (1, 1, 1)
        return self

    def alive(self, t0, t1, amount=1.0, seed=None):
        """Small continuous motion: breathing, head sway (the characters never freeze)."""
        rnd = random.Random(seed if seed is not None else hash(self.name) & 0xffff)
        t = t0
        while t <= t1:
            key(self.body, 'location', t, (0, 0, 0.012 * amount * math.sin(t * 2.4)))
            t += 0.7
        return self

    def finish(self, t0, t1, talk=(), seed=None):
        """Write the face keys: expressions, lip-sync on talk word spans [(s, e)], blinks."""
        self.finished = True
        rnd = random.Random(seed if seed is not None else hash(self.name) & 0xffff)
        mp = self.face.node_tree.nodes['cell']
        rows = self.rows
        keys = sorted(self.expr_keys) or [(t0, 'neutral')]

        def expr_at(t):
            e = keys[0][1]
            for kt, kn in keys:
                if kt <= t + 1e-6:
                    e = kn
            return e
        events = {}
        f0, f1 = F(t0), F(t1)
        for f in range(f0, f1 + 1):
            events[f] = 0
        for s, e in talk:
            a, b = F(s), F(s + max(0.08, 0.62 * (e - s)))
            for f in range(a, b):
                if f in events:
                    events[f] = 1
        t = t0 + rnd.uniform(0.8, 2.5)
        while t < t1:
            for f in range(F(t), F(t) + 3):
                if f in events and events[f] == 0:
                    events[f] = 2
            t += rnd.uniform(2.2, 4.0)
        last = None
        for f in range(f0, f1 + 1):
            e = expr_at((f - 1) / FPS)
            col = events[f]
            if e in ('happy', 'grin') and col == 2:
                col = 0
            state = (rows.index(e) if e in rows else 0, col)
            if state != last:
                r, c = state
                mp.inputs['Location'].default_value = ((0.5 + c) / paint2d.COLS, (0.5 + r) / len(rows), 0)
                interp('CONSTANT')
                mp.inputs['Location'].keyframe_insert('default_value', frame=f)
                last = state
        interp('BEZIER')
        return self


# --------------------------------------------------------------------------
# props
# --------------------------------------------------------------------------

def prop(name, build, color, loc=(0, 0, 0), rot=(0, 0, 0), parent=None, ol=0.02, tex=None, color2=None, rough=0.7, scale=4.0, mat=None):
    m = mat or paint(name, color, rough=rough, tex=tex, color2=color2, scale=scale)
    ob = mesh(name, build, m, loc=loc, rot=rot, parent=parent)
    if ol:
        outline(ob, ol)
    return ob


def picture(name, path, w, h, loc=(0, 0, 0), rot=(0, 0, 0), parent=None, emit=0.0, frame=None, thick=0.03, rough=0.7, alpha=False):
    """A flat painted board (sign, poster, check, newspaper) facing -Y; optional frame colour; alpha=True cuts the
    image's transparent parts out (a torn map, a flag's shape, bunting)."""
    m = image_mat(name, path, rough=rough, emit=emit, alpha=alpha)
    ob = mesh(name, _plane(w, h, vertical=True), m, loc=loc, rot=rot, parent=parent, smooth=False)
    if frame:
        fm = paint(name + '.fr', frame, rough=0.8, tex='wood', scale=3)
        mesh(name + '.back', _box((w + thick * 2, thick, h + thick * 2), off=(0, thick / 2 + 0.002, 0)), fm, parent=ob)
    return ob


def scatter(name, n, area, rmin, rmax, colors, seed=1, z=0.0, ol=0.008, flat=0.55, avoid=None):
    """Scatter n pebbles/rocks over area (x0, x1, y0, y1)."""
    rnd = random.Random(seed)
    mats = [paint(f'{name}.m{i}', c, rough=0.85, tex='noise', color2=tuple(v * 0.8 for v in c[:3]), scale=12) for i, c in enumerate(colors)]
    obs = []
    # one mesh per material: join pebbles to keep the scene light
    for mi, m in enumerate(mats):
        def build(bm, mi=mi):
            for i in range(n // len(mats)):
                x, y = rnd.uniform(area[0], area[1]), rnd.uniform(area[2], area[3])
                if avoid and avoid(x, y):
                    continue
                r = rnd.uniform(rmin, rmax)
                g = bmesh.ops.create_icosphere(bm, subdivisions=1, radius=r)
                rot = Matrix.Rotation(rnd.uniform(0, 6.3), 4, 'Z')
                for v in g['verts']:
                    j = 1 + rnd.uniform(-0.25, 0.25)
                    co = rot @ Vector((v.co.x * j, v.co.y * j * rnd.uniform(0.8, 1.2), v.co.z * flat * j))
                    v.co = co + Vector((x, y, z + r * flat * 0.4))
        ob = mesh(f'{name}{mi}', build, m, smooth=False)
        if ol:
            outline(ob, ol)
        obs.append(ob)
    return obs


# --------------------------------------------------------------------------
# light & world
# --------------------------------------------------------------------------

def sky(zenith=(120, 170, 230), horizon=(250, 220, 180), strength=1.0, ambient=None):
    """A painted gradient sky; lights the scene with `ambient` (defaults to a mix)."""
    SKY.update(zenith=zenith, horizon=horizon, strength=strength)
    w = bpy.data.worlds.new('sky')
    bpy.context.scene.world = w
    w.use_nodes = True
    nt = w.node_tree
    nt.nodes.clear()
    n, L = nt.nodes, nt.links
    out = n.new('ShaderNodeOutputWorld')
    geo = n.new('ShaderNodeNewGeometry')
    sep = n.new('ShaderNodeSeparateXYZ')
    L.new(geo.outputs['Incoming'], sep.inputs[0])
    neg = n.new('ShaderNodeMath')
    neg.operation = 'MULTIPLY'
    neg.inputs[1].default_value = -1.6
    L.new(sep.outputs['Z'], neg.inputs[0])
    ramp = n.new('ShaderNodeValToRGB')
    ramp.color_ramp.elements[0].color = _rgba(horizon)
    ramp.color_ramp.elements[1].color = _rgba(tuple(max(0, v * 0.82) for v in zenith))
    mid = ramp.color_ramp.elements.new(0.16)  # a pale band just over the horizon, then the deep blue overhead
    mid.color = _rgba(tuple(h * 0.45 + z * 0.55 + 18 for h, z in zip(horizon, zenith)))
    mid2 = ramp.color_ramp.elements.new(0.42)
    mid2.color = _rgba(zenith)
    L.new(neg.outputs[0], ramp.inputs[0])
    bg_cam = n.new('ShaderNodeBackground')
    bg_cam.inputs[1].default_value = strength
    L.new(ramp.outputs[0], bg_cam.inputs[0])
    amb = ambient or tuple((a + b) / 2 for a, b in zip(zenith, horizon))
    bg_light = n.new('ShaderNodeBackground')
    bg_light.inputs[0].default_value = _rgba(amb)
    bg_light.inputs[1].default_value = strength * 0.9
    lp = n.new('ShaderNodeLightPath')
    mx = n.new('ShaderNodeMixShader')
    L.new(lp.outputs['Is Camera Ray'], mx.inputs[0])
    L.new(bg_light.outputs[0], mx.inputs[1])
    L.new(bg_cam.outputs[0], mx.inputs[2])
    L.new(mx.outputs[0], out.inputs[0])
    return w


def sun(elev=40, azim=-35, energy=4.0, color=(255, 240, 220), angle=2.0):
    """Sun light: elev = degrees above the horizon, azim = degrees (0 = shining toward +Y from behind the camera)."""
    d = bpy.data.lights.new('sun', 'SUN')
    d.energy = energy
    d.color = _rgba(color)[:3]
    d.angle = math.radians(angle)
    ob = _link(bpy.data.objects.new('sun', d))
    ob.rotation_euler = (math.radians(90 - elev), 0, math.radians(azim))
    SUNS.append(math.radians(azim))
    return ob


def sun_disc(yaw=0.0, elev=6.0, size=9.0, color=(255, 214, 150), glow=(255, 170, 110), dist=480.0):
    """A visible sun low in the sky: a bright disc that melts into a soft halo of `glow` (no light, no
    transparency). yaw: degrees from straight ahead (+Y), positive to the left; elev: degrees up.
    It hides behind the far ridges when it is low — a real sunset."""
    a, e = math.radians(yaw), math.radians(elev)
    d = Vector((-math.sin(a) * math.cos(e), math.cos(a) * math.cos(e), math.sin(e)))
    m, nt, out = _nodes('sundisc')
    n, L = nt.nodes, nt.links
    tc = n.new('ShaderNodeTexCoord')
    gr = n.new('ShaderNodeTexGradient')
    gr.gradient_type = 'SPHERICAL'
    mp = n.new('ShaderNodeMapping')
    mp.inputs['Scale'].default_value = (1 / (size * 3), 1 / (size * 3), 1 / (size * 3))
    L.new(tc.outputs['Object'], mp.inputs[0])
    L.new(mp.outputs[0], gr.inputs[0])
    rp = n.new('ShaderNodeValToRGB')
    el = rp.color_ramp.elements
    k = SKY.get('strength', 1.0)
    hz = tuple(c * k for c in SKY.get('horizon', glow))
    el[0].position, el[0].color = 0.0, _rgba(hz)
    el[1].position, el[1].color = 0.72, _rgba((255, 250, 235))
    e2 = el.new(0.5)
    e2.color = _rgba(glow)
    e3 = el.new(0.68)
    e3.color = _rgba(color)
    L.new(gr.outputs['Fac'], rp.inputs[0])
    em = n.new('ShaderNodeEmission')
    em.inputs['Strength'].default_value = 1.0
    L.new(rp.outputs[0], em.inputs['Color'])
    L.new(em.outputs[0], out.inputs[0])
    m['nohaze'] = 1
    m.cycles.emission_sampling = 'NONE'
    ob = mesh('sundisc', _cyl(size * 3, 0.1, 64, axis='Y'), m, smooth=False)
    ob.location = d * dist
    ob.rotation_euler = (0, 0, a)
    for v in ('visible_shadow', 'visible_diffuse', 'visible_glossy', 'visible_transmission'):
        setattr(ob, v, False)
    return ob


def lamp(loc, energy=200, color=(255, 210, 150), size=0.3, kind='POINT'):
    d = bpy.data.lights.new('lamp', kind)
    d.energy = energy
    d.color = _rgba(color)[:3]
    if kind == 'POINT':
        d.shadow_soft_size = size
    elif kind == 'AREA':
        d.size = size
    ob = _link(bpy.data.objects.new('lamp', d))
    ob.location = loc
    return ob


def haze(start=16.0, end=280.0, amount=0.72, color=None):
    """Aerial perspective: things fade toward the horizon colour the further they are from the camera,
    so far hills, ridges and trees fall back in layers (applied to every material when the shot renders)."""
    HAZE.update(start=start, end=end, amount=amount, color=color or SKY.get('horizon', (235, 225, 205)),
                strength=SKY.get('strength', 1.0))


def apply_haze():
    """Insert the haze into every material of the scene (render.py calls this once the shot is built)."""
    if not HAZE:
        return 0
    n = 0
    col = _rgba(HAZE['color'])
    for m in list(bpy.data.materials):
        if not m.use_nodes or m.get('nohaze') or m.get('hazed'):
            continue
        nt = m.node_tree
        N, L = nt.nodes, nt.links
        out = next((x for x in N if x.type == 'OUTPUT_MATERIAL'), None)
        if out is None or not out.inputs['Surface'].links:
            continue
        cd = N.new('ShaderNodeCameraData')
        mr = N.new('ShaderNodeMapRange')
        mr.inputs['From Min'].default_value = HAZE['start']
        mr.inputs['From Max'].default_value = HAZE['end']
        mr.inputs['To Max'].default_value = HAZE['amount']
        L.new(cd.outputs['View Distance'], mr.inputs['Value'])
        m['hazed'] = 1
        n += 1
        if m.name.startswith('ink'):  # outlines: fade the ink colour itself (their front faces stay see-through)
            em = next(x for x in N if x.type == 'EMISSION')
            mx = N.new('ShaderNodeMix')
            mx.data_type = 'RGBA'
            mx.inputs[6].default_value = em.inputs[0].default_value
            mx.inputs[7].default_value = col
            L.new(mr.outputs['Result'], mx.inputs[0])
            L.new(mx.outputs[2], em.inputs[0])
            continue
        if any(x.type == 'BSDF_TRANSPARENT' for x in N):  # cut-outs (the 2D actors) stay as they are
            continue
        src = out.inputs['Surface'].links[0].from_socket
        lp = N.new('ShaderNodeLightPath')
        mu = N.new('ShaderNodeMath')
        mu.operation = 'MULTIPLY'
        L.new(mr.outputs['Result'], mu.inputs[0])
        L.new(lp.outputs['Is Camera Ray'], mu.inputs[1])
        em = N.new('ShaderNodeEmission')
        em.inputs[0].default_value = col
        em.inputs[1].default_value = HAZE['strength']
        mx = N.new('ShaderNodeMixShader')
        L.new(mu.outputs[0], mx.inputs[0])
        L.new(src, mx.inputs[1])
        L.new(em.outputs[0], mx.inputs[2])
        L.new(mx.outputs[0], out.inputs['Surface'])
        if not m.get('light'):  # the haze glow is for the camera only: don't make every surface a mesh light
            m.cycles.emission_sampling = 'NONE'
    return n


def is_interior():
    """Is the camera's subject inside? A roof over the camera (a ray straight up), or a K.room in the shot."""
    sc = bpy.context.scene
    tgt = bpy.data.objects.get('cam.tgt')
    cam = sc.camera
    if cam is None:
        return any(o.name.startswith('room') for o in bpy.data.objects)
    dg = bpy.context.evaluated_depsgraph_get()
    pts = []
    for ob in (cam,):  # the camera's own roof: the target may stand under a tree, an awning or a lamp
        if ob is not None:
            p = ob.matrix_world.translation.copy()
            pts.append(Vector((p.x, p.y, max(p.z, 0.8))))
    roof = sum(1 for p in pts if sc.ray_cast(dg, p, Vector((0, 0, 1)), distance=9.0)[0])
    # a street between buildings has walls all round but open sky: only a roof or a K.room makes it a room
    return roof > 0 or any(o.name.startswith('room') for o in bpy.data.objects)


def direct_light(interior=None, key=True):
    """The lighting pass (study of three Rick's Clips shorts, Dec 2026), run by render.py once a shot is built:
    a warmer, stronger sun against a cooler, purple-blue sky fill, so shadows read coloured instead of grey;
    inside a room (a K.room in the shot) the ambient is dimmed and the camera-side fill softened, the lamps
    get stronger, and a warm spot follows the camera's target — a pool of light on the action that falls off
    into a darker, cooler room. A shot can opt out: S.keep_light = True in its build (render.py checks it)."""
    sc = bpy.context.scene
    if interior is None:
        interior = is_interior()
    w = sc.world
    if w is not None and w.use_nodes:
        mix = next((n for n in w.node_tree.nodes if n.type == 'MIX_SHADER'), None)
        if mix is not None and mix.inputs[1].links:
            bl = mix.inputs[1].links[0].from_node
            if bl.type == 'BACKGROUND' and not bl.inputs[0].links:
                c = bl.inputs[0].default_value
                bl.inputs[0].default_value = (c[0] * 0.74, c[1] * 0.84, c[2] * 1.16, 1)
                bl.inputs[1].default_value *= 0.4 if interior else 0.85
    for ob in bpy.data.objects:
        if ob.type != 'LIGHT':
            continue
        d = ob.data
        if d.type == 'SUN':
            c = d.color
            d.color = (c[0], c[1] * 0.93, c[2] * 0.8)
            d.energy *= 0.4 if interior else 1.25  # inside, the sun only leaks in: the lamps and the pool light the room
        elif interior:
            # the fill that sits back by the camera flattens the room: soften it, strengthen the rest
            cam = sc.camera
            far = cam is not None and (ob.matrix_world.translation - cam.matrix_world.translation).length < 4.0
            d.energy *= 0.35 if (d.type == 'AREA' and ob.location.z < 2.2 and far) else 0.62
    tgt = bpy.data.objects.get('cam.tgt')
    if interior and key and tgt is not None:
        d = bpy.data.lights.new('poolkey', 'SPOT')
        d.energy = 1100
        d.color = (1.0, 0.78, 0.55)
        d.spot_size = math.radians(56)
        d.spot_blend = 0.85
        d.shadow_soft_size = 0.45
        ob = _link(bpy.data.objects.new('poolkey', d))
        ob.parent = tgt
        ob.location = (-1.3, -1.5, 2.9)
        tc = ob.constraints.new('TRACK_TO')
        tc.target = tgt
        tc.track_axis = 'TRACK_NEGATIVE_Z'
        tc.up_axis = 'UP_Y'
    print('light pass:', 'interior' if interior else 'exterior', ', '.join(f"{o.data.type.lower()} {o.data.energy:.0f}" for o in bpy.data.objects if o.type == 'LIGHT'), flush=True)
    return interior


def vcol(name='vcol', rough=0.85, glow=0.0, sheen=0.0):
    """A material painted by the mesh's vertex colours ('Col'): one shared material for many tinted parts."""
    m = bpy.data.materials.get(name)
    if m is not None:
        return m
    m, nt, out = _nodes(name)
    at = nt.nodes.new('ShaderNodeAttribute')
    at.attribute_name = 'Col'
    bs = nt.nodes.new('ShaderNodeBsdfPrincipled')
    bs.inputs['Roughness'].default_value = rough
    try:
        bs.inputs['Specular IOR Level'].default_value = 0.2
        if sheen:
            bs.inputs['Sheen Weight'].default_value = sheen
        if glow:
            nt.links.new(at.outputs['Color'], bs.inputs['Emission Color'])
            bs.inputs['Emission Strength'].default_value = glow
    except KeyError:
        pass
    nt.links.new(at.outputs['Color'], bs.inputs['Base Color'])
    nt.links.new(bs.outputs[0], out.inputs[0])
    return m


def paint_verts(bm, verts, col_fn, layer=None):
    """Colour every face corner of the faces around `verts` with col_fn(vert) → (r, g, b) 0–255."""
    col = layer or bm.loops.layers.color.get('Col') or bm.loops.layers.color.new('Col')
    vs = set(verts)
    for f in {f for v in vs for f in v.link_faces}:
        for lp in f.loops:
            c = col_fn(lp.vert)
            lp[col] = _rgba(c)
    return col


def clouds(n=18, seed=3, color=(255, 255, 255), glow=0.4, radius=(70, 160), z=(14, 42), size=(6, 14), arc=(-180, 180), shade=None):
    """Big puffy cartoon cumulus in a ring around the set: a flat-bottomed base row of puffs, a second row and a
    domed crown, white on top and a soft blue-grey underneath (vertex colours), lit by the sun (they throw no
    shadow). arc: degrees around the set, 0 = straight ahead (+Y)."""
    rnd = random.Random(seed)
    under = shade or tuple(int(c * f) for c, f in zip(color, (0.78, 0.82, 0.92)))
    m, nt, out = _nodes('clouds%d' % seed)
    N, L = nt.nodes, nt.links
    at = N.new('ShaderNodeAttribute')
    at.attribute_name = 'Col'
    bs = N.new('ShaderNodeBsdfPrincipled')
    bs.inputs['Roughness'].default_value = 1.0
    L.new(at.outputs['Color'], bs.inputs['Base Color'])
    try:
        bs.inputs['Specular IOR Level'].default_value = 0.0
        L.new(at.outputs['Color'], bs.inputs['Emission Color'])
        bs.inputs['Emission Strength'].default_value = glow
    except KeyError:
        pass
    L.new(bs.outputs[0], out.inputs[0])
    m['nohaze'] = 1
    m.cycles.emission_sampling = 'NONE'  # their glow is for looks; the sun lights the set
    top_c, low_c = _rgba(color), _rgba(under)

    def build(bm):
        col = bm.loops.layers.color.new('Col')
        for i in range(n):
            a = math.radians(arc[0] + (arc[1] - arc[0]) * (i + rnd.uniform(0.1, 0.9)) / n)
            r, h, s = rnd.uniform(*radius), rnd.uniform(*z), rnd.uniform(*size)
            c = Vector((r * math.sin(a), r * math.cos(a), h))
            tang = Vector((math.cos(a), -math.sin(a), 0))
            rad = Vector((math.sin(a), math.cos(a), 0))
            puffs = []
            k = rnd.randint(5, 8)
            for j in range(k):  # the base row
                u = j / (k - 1) * 2 - 1
                pr = s * (0.5 - 0.22 * abs(u)) * rnd.uniform(0.85, 1.15)
                puffs.append((tang * u * s * 1.05 + rad * rnd.uniform(-0.3, 0.3) * s + Vector((0, 0, pr * 0.3)), pr))
            k2 = max(2, k - 3)
            for j in range(k2):  # the second row
                u = (j / max(1, k2 - 1) * 2 - 1) * 0.7 + rnd.uniform(-0.1, 0.1)
                pr = s * (0.48 - 0.15 * abs(u)) * rnd.uniform(0.85, 1.1)
                puffs.append((tang * u * s * 0.85 + rad * rnd.uniform(-0.2, 0.2) * s + Vector((0, 0, s * 0.42 + pr * 0.2)), pr))
            if rnd.random() < 0.8:  # a domed crown
                pr = s * rnd.uniform(0.42, 0.55)
                puffs.append((tang * rnd.uniform(-0.3, 0.3) * s + Vector((0, 0, s * 0.78)), pr))
            for o, pr in puffs:
                g = bmesh.ops.create_icosphere(bm, subdivisions=3 if pr > 4 else 2, radius=pr)
                for v in g['verts']:
                    co = v.co.copy()
                    co.z = max(co.z, -pr * 0.3) * 0.9
                    v.co = c + o + co
                fs = {f for v in g['verts'] for f in v.link_faces}
                for f in fs:
                    for lp in f.loops:
                        hz = (lp.vert.co.z - c.z) / (s * 1.1)  # 0 at the flat base, 1 at the crown
                        kk = max(0.0, min(1.0, 0.25 + hz * 1.4))
                        lp[col] = tuple(low_c[q] + (top_c[q] - low_c[q]) * kk for q in range(3)) + (1.0,)
    ob = mesh('clouds', build, m, smooth=True)
    ob.visible_shadow = False
    # drift: the whole ring turns slowly, so clouds glide behind the set in every shot
    turn = math.radians(15) * (1 if seed % 2 else -1)
    key(ob, 'rotation_euler', 0.0, (0, 0, 0), 'LINEAR')
    key(ob, 'rotation_euler', 60.0, (0, 0, turn), 'LINEAR')
    return ob


def _grass_mat(name, color, color2, tall=0.35):
    """Blades dark at the root, light at the tip, with patches of yellower green."""
    m, nt, out = _nodes(name)
    N, L = nt.nodes, nt.links
    bs = N.new('ShaderNodeBsdfPrincipled')
    bs.inputs['Roughness'].default_value = 0.8
    tc = N.new('ShaderNodeTexCoord')
    sep = N.new('ShaderNodeSeparateXYZ')
    L.new(tc.outputs['Object'], sep.inputs[0])
    k = N.new('ShaderNodeMath')
    k.operation = 'MULTIPLY'
    k.inputs[1].default_value = 1.0 / tall
    L.new(sep.outputs['Z'], k.inputs[0])
    ramp = N.new('ShaderNodeValToRGB')
    ramp.color_ramp.elements[0].color = _rgba(color2)
    ramp.color_ramp.elements[1].color = _rgba(color)
    L.new(k.outputs[0], ramp.inputs[0])
    nz = N.new('ShaderNodeTexNoise')
    nz.inputs['Scale'].default_value = 0.12
    L.new(tc.outputs['Object'], nz.inputs[0])
    tint = N.new('ShaderNodeValToRGB')
    tint.color_ramp.elements[0].position = 0.4
    tint.color_ramp.elements[0].color = (1, 1, 1, 1)
    tint.color_ramp.elements[1].position = 0.65
    tint.color_ramp.elements[1].color = (1.25, 1.12, 0.55, 1)
    L.new(nz.outputs['Fac'], tint.inputs[0])
    mx = N.new('ShaderNodeMix')
    mx.data_type = 'RGBA'
    mx.blend_type = 'MULTIPLY'
    mx.inputs[0].default_value = 1.0
    L.new(ramp.outputs[0], mx.inputs[6])
    L.new(tint.outputs[0], mx.inputs[7])
    L.new(mx.outputs[2], bs.inputs['Base Color'])
    L.new(bs.outputs[0], out.inputs[0])
    return m


def tufts(name, n, area, color=(130, 175, 70), color2=(55, 95, 40), h=(0.14, 0.34), seed=1, avoid=None, blades=6, z=0.0,
          spread=0.09, keep=None):
    """n grass tufts (a few leaning blades each) over area (x0, x1, y0, y1), as one light mesh.
    avoid(x, y) → True skips a spot; keep(x, y) → False skips it."""
    rnd = random.Random(seed)
    m = _grass_mat(name, color, color2, tall=h[1])

    def build(bm):
        for i in range(n):
            x, y = rnd.uniform(area[0], area[1]), rnd.uniform(area[2], area[3])
            if (avoid and avoid(x, y)) or (keep and not keep(x, y)):
                continue
            hh = rnd.uniform(*h)
            for b in range(blades):
                a = rnd.uniform(0, math.tau)
                lean = rnd.uniform(0.15, 0.55) * hh
                bx, by = x + rnd.uniform(-spread, spread), y + rnd.uniform(-spread, spread)
                w = hh * rnd.uniform(0.07, 0.11)
                px, py = math.cos(a + math.pi / 2) * w, math.sin(a + math.pi / 2) * w
                v1 = bm.verts.new((bx - px, by - py, z))
                v2 = bm.verts.new((bx + px, by + py, z))
                v3 = bm.verts.new((bx + math.cos(a) * lean, by + math.sin(a) * lean, z + hh * rnd.uniform(0.75, 1.1)))
                bm.faces.new((v1, v2, v3))
    return mesh(name, build, m, smooth=False)


def flowers(name, n, area, colors=((255, 245, 235), (250, 210, 60), (240, 120, 150)), seed=2, avoid=None, keep=None, z=0.0, r=(0.03, 0.05)):
    """Little round flower heads on the grass (one mesh per colour)."""
    rnd = random.Random(seed)
    obs = []
    for ci, c in enumerate(colors):
        def build(bm, ci=ci):
            for i in range(n // len(colors)):
                x, y = rnd.uniform(area[0], area[1]), rnd.uniform(area[2], area[3])
                if (avoid and avoid(x, y)) or (keep and not keep(x, y)):
                    continue
                rr = rnd.uniform(*r)
                g = bmesh.ops.create_icosphere(bm, subdivisions=1, radius=rr)
                hh = rnd.uniform(0.1, 0.26)
                for v in g['verts']:
                    v.co = Vector((v.co.x + x, v.co.y + y, v.co.z * 0.6 + z + hh))
        obs.append(mesh(f'{name}{ci}', build, paint(f'{name}.m{ci}', c, rough=0.6), smooth=True))
    return obs


def lot_ground(size=160, dirt=(176, 150, 112), dirt2=(140, 115, 85), grass=(118, 160, 72), grass2=(86, 128, 52), center=(0, 1.5),
               r0=9.0, r1=14.0, scale=0.3, name='ground'):
    """A dirt lot that turns to grass with a ragged edge between r0 and r1 metres from `center`.
    Returns (ground, grassy(x, y)) — grassy tells tufts and flowers where the grass is."""
    m, nt, out = _nodes(name)
    N, L = nt.nodes, nt.links
    bs = N.new('ShaderNodeBsdfPrincipled')
    bs.inputs['Roughness'].default_value = 0.92
    try:
        bs.inputs['Specular IOR Level'].default_value = 0.15
    except KeyError:
        pass
    L.new(bs.outputs[0], out.inputs[0])
    tc = N.new('ShaderNodeTexCoord')
    vec = tc.outputs['Object']
    sub = N.new('ShaderNodeVectorMath')
    sub.operation = 'SUBTRACT'
    sub.inputs[1].default_value = (center[0], center[1], 0)
    L.new(vec, sub.inputs[0])
    ln = N.new('ShaderNodeVectorMath')
    ln.operation = 'LENGTH'
    L.new(sub.outputs[0], ln.inputs[0])
    wob = N.new('ShaderNodeTexNoise')
    wob.inputs['Scale'].default_value = 0.35
    wob.inputs['Detail'].default_value = 4
    L.new(vec, wob.inputs[0])
    wm = N.new('ShaderNodeMath')
    wm.operation = 'MULTIPLY_ADD'
    wm.inputs[1].default_value = (r1 - r0) * 1.4
    wm.inputs[2].default_value = -(r1 - r0) * 0.7
    L.new(wob.outputs['Fac'], wm.inputs[0])
    d = N.new('ShaderNodeMath')
    d.operation = 'ADD'
    L.new(ln.outputs['Value'], d.inputs[0])
    L.new(wm.outputs[0], d.inputs[1])
    mr = N.new('ShaderNodeMapRange')
    mr.interpolation_type = 'SMOOTHSTEP'
    mr.inputs['From Min'].default_value = r0
    mr.inputs['From Max'].default_value = r1
    L.new(d.outputs[0], mr.inputs['Value'])
    rd = N.new('ShaderNodeValToRGB')
    rd.color_ramp.elements[0].color = _rgba(dirt)
    rd.color_ramp.elements[1].color = _rgba(dirt2)
    rg = N.new('ShaderNodeValToRGB')
    rg.color_ramp.elements[0].color = _rgba(grass)
    rg.color_ramp.elements[1].color = _rgba(grass2)
    mix = N.new('ShaderNodeMix')
    mix.data_type = 'RGBA'
    L.new(mr.outputs['Result'], mix.inputs[0])
    gd = _ground_color(nt, vec, rd, scale, bs, out_socket=mix.inputs[6])
    gg = _ground_color(nt, vec, rg, scale * 1.3, bs, out_socket=mix.inputs[7])
    L.new(mix.outputs[2], bs.inputs['Base Color'])
    ob = mesh(name, _plane(size, size), m, smooth=False)

    def grassy(x, y, margin=1.5):
        return math.hypot(x - center[0], y - center[1]) > r1 + margin
    return ob, grassy


# --------------------------------------------------------------------------
# camera
# --------------------------------------------------------------------------

class Cam:
    """A camera on a rig that looks at a (moving) target. Keys: (t, eye, target, lens, roll°).

    The rig empty tracks the target; the camera is its child, so `roll` (a dutch angle)
    turns the picture around the view axis."""

    def __init__(self, lens=28, fstop=2.8, dof=True):
        cd = bpy.data.cameras.new('cam')
        cd.lens = lens
        cd.sensor_width = 36
        cd.clip_start = 0.05
        cd.clip_end = 900
        self.rig = _link(bpy.data.objects.new('cam.rig', None))
        self.ob = _link(bpy.data.objects.new('cam', cd), self.rig)
        self.tgt = _link(bpy.data.objects.new('cam.tgt', None))
        tr = self.rig.constraints.new('TRACK_TO')
        tr.target = self.tgt
        tr.track_axis = 'TRACK_NEGATIVE_Z'
        tr.up_axis = 'UP_Y'
        cd.dof.use_dof = dof
        cd.dof.focus_object = self.tgt
        cd.dof.aperture_fstop = fstop
        bpy.context.scene.camera = self.ob

    def key(self, t, eye, target, lens=None, roll=None, kind='BEZIER'):
        key(self.rig, 'location', t, Vector(eye), kind)
        key(self.tgt, 'location', t, Vector(target), kind)
        if lens is not None:
            self.ob.data.lens = lens
            interp(kind)
            self.ob.data.keyframe_insert('lens', frame=F(t))
            interp('BEZIER')
        if roll is not None:
            key(self.ob, 'rotation_euler', t, (0, 0, math.radians(roll)), kind)
        return self

    def fstop(self, f):
        self.ob.data.dof.aperture_fstop = f
        return self

    def zoom(self, t, lens, kind='BEZIER'):
        """A lens zoom (the camera stays put): key the focal length at t. Call once to start, once to land."""
        self.ob.data.lens = lens
        interp(kind)
        self.ob.data.keyframe_insert('lens', frame=F(t))
        interp('BEZIER')
        return self

    def vertigo(self, t0, t1, eye, target, lens0, lens1, steps=10):
        """Dolly zoom: the camera rolls along the eye→target line while the lens changes so the subject
        keeps its size and the world behind it stretches (lens1 > lens0: background swells in) or flattens."""
        eye, target = Vector(eye), Vector(target)
        d0 = (eye - target).length
        way = (eye - target).normalized()
        for i in range(steps + 1):
            u = i / steps
            u = u * u * (3 - 2 * u)
            lens = lens0 + (lens1 - lens0) * u
            t = t0 + (t1 - t0) * i / steps
            key(self.rig, 'location', t, target + way * d0 * lens / lens0, 'LINEAR')
            key(self.tgt, 'location', t, target, 'LINEAR')
            self.zoom(t, lens, 'LINEAR')
        return self

    def focus(self, t, point, kind='BEZIER'):
        """Rack focus: keep the framing, move the sharp plane to `point` (call again to pull focus)."""
        if not hasattr(self, 'foc'):
            self.foc = _link(bpy.data.objects.new('cam.focus', None))
            self.ob.data.dof.focus_object = self.foc
        key(self.foc, 'location', t, Vector(point), kind)
        return self

    def shake(self, amount=0.01, freq=1.3):
        """Hand-held drift: noise on the camera position (call after the keys)."""
        for fc in fcurves(self.rig):
            if fc.data_path == 'location':
                md = fc.modifiers.new('NOISE')
                md.scale = FPS / freq
                md.strength = amount
                md.phase = random.uniform(0, 100)
        return self


def shot_range(t0, t1, handle_after=0):
    sc = bpy.context.scene
    sc.frame_start = F(t0)
    sc.frame_end = F(t1) - 1 + handle_after
    return sc.frame_start, sc.frame_end


def ground(size=80, color=(200, 120, 70), color2=None, tex='noise', scale=1.5, z=0.0, name='ground'):
    m = paint(name, color, rough=0.9, tex=tex, color2=color2, scale=scale)
    return mesh(name, _plane(size, size, off=(0, 0, z)), m, smooth=False)


# --------------------------------------------------------------------------
# 2D cut-out actors: the channel's own character sheet (styles/toon/character.mjs), drawn
# frame by frame by sprites.mjs and stood in the 3D set on a card that always turns to the
# camera. The card takes the set's light; a second card, seen only by shadow rays, turns to
# the sun so the figure throws its full silhouette on the ground.
# --------------------------------------------------------------------------

SPRITE_UNITS = dict(w=480, h=460, footX=240, footY=420, height=282)
# the 3D rig's names → the 2D sheet's names (either kind works in a story)
POSE2D = {'pointup': 'pointUp', 'holdwide': 'beg', 'holdup': 'raise', 'carry': 'hold', 'reach': 'point',
          'work': 'write', 'headhold': 'cower', 'stop': 'halt', 'count': 'pointUp'}
MOOD2D = {'grin': 'laugh', 'shock': 'surprised', 'grumpy': 'angry', 'stars': 'starstruck', 'heart': 'love', 'money': 'greedy',
          'cry': 'crying', 'yell': 'shout', 'smirk': 'mischief', 'yuck': 'disgust'}


def _blob_mat():
    """A soft dark disc that fades to nothing at its rim (object space, radius 1)."""
    if 'contactblob' in bpy.data.materials:
        return bpy.data.materials['contactblob']
    m, nt, out = _nodes('contactblob')
    L = nt.links
    tc = nt.nodes.new('ShaderNodeTexCoord')
    gr = nt.nodes.new('ShaderNodeTexGradient')
    gr.gradient_type = 'SPHERICAL'
    L.new(tc.outputs['Object'], gr.inputs[0])
    ramp = nt.nodes.new('ShaderNodeValToRGB')
    ramp.color_ramp.elements[0].position = 0.0
    ramp.color_ramp.elements[0].color = (0, 0, 0, 1)
    ramp.color_ramp.elements[1].position = 0.75
    ramp.color_ramp.elements[1].color = (0.5, 0.5, 0.5, 1)
    L.new(gr.outputs['Fac'], ramp.inputs[0])
    dark = nt.nodes.new('ShaderNodeEmission')
    dark.inputs['Color'].default_value = (0.02, 0.015, 0.02, 1)
    dark.inputs['Strength'].default_value = 0.0
    tr = nt.nodes.new('ShaderNodeBsdfTransparent')
    mix = nt.nodes.new('ShaderNodeMixShader')
    L.new(ramp.outputs['Color'], mix.inputs[0])
    L.new(tr.outputs[0], mix.inputs[1])
    L.new(dark.outputs[0], mix.inputs[2])
    L.new(mix.outputs[0], out.inputs[0])
    try:
        m.blend_method = 'BLEND'
    except (AttributeError, TypeError):
        pass
    return m


class Actor:
    """A 2D character from the sheet in the 3D world.

        a = T.Actor('sanders', SANDERS, at=(0, 0, 0), h=1.75)      # who: character.mjs options
        a.pose(t, 'hips').mood(t, 'smug').look(t, 0.3).hold(t, 'check').talk(S.span())
        a.react(t, 'jump')  # jump | pop | shake | nod | tremble | flinch | lean | fist
        a.walk(t0, t1, [(x, y), (x2, y2)])  # moves the card; the legs scissor, it faces the way it goes
        T.Actor('back', SANDERS, at=(0.4, -1.2, 0), back=True)  # from behind: the foreground of an OTS shot
    Times are seconds on the voice's clock. h = height (feet to the top of the head) in metres."""

    def __init__(self, name, who, at=(0, 0, 0), h=2.2, face=None, seed=None, res=1.0, back=False):
        self.name, self.who, self.h, self.res = name, dict(who), h, res
        if back:  # seen from behind: the blurred head and shoulder in front of an over-the-shoulder shot
            self.who['back'] = True
        self.finished = True
        self.seed = seed if seed is not None else (len(ACTORS) + 1) * 1.618
        self.face = face
        self.tl = dict(poses=[], moods=[], looks=[], reacts=[], walks=[], turns=[], talk=[], holds=[], wear=[])
        self._walks = []
        k = h / SPRITE_UNITS['height']
        self.W, self.H = SPRITE_UNITS['w'] * k, SPRITE_UNITS['h'] * k
        foot_v = (SPRITE_UNITS['h'] - SPRITE_UNITS['footY']) / SPRITE_UNITS['h']
        off = (0, 0, self.H * (0.5 - foot_v))
        self.root = _link(bpy.data.objects.new(name, None))
        self.root.location = at
        self.card = mesh(name + '.card', _plane(self.W, self.H, off=off, vertical=True), None, parent=self.root, smooth=False)
        self.shadow = mesh(name + '.shadow', _plane(self.W, self.H, off=off, vertical=True), None, parent=self.root, smooth=False)
        for v in ('visible_camera', 'visible_diffuse', 'visible_glossy', 'visible_transmission', 'visible_volume_scatter'):
            setattr(self.shadow, v, False)
        if not back:  # a soft contact shadow on the floor, so the card stands in the set instead of floating over it
            r = 0.17 * h
            self.blob = mesh(name + '.blob', _plane(2, 2), _blob_mat(), loc=(0, 0, 0.008), parent=self.root, smooth=False)
            self.blob.scale = (r * 1.15, r * 0.8, 1)
            for v in ('visible_shadow', 'visible_glossy', 'visible_diffuse'):
                setattr(self.blob, v, False)
        ACTORS.append(self)

    # ---- acting ----
    def pose(self, t, name):
        self.tl['poses'].append([t, POSE2D.get(name, name) if isinstance(name, str) else name])
        return self

    def mood(self, t, name):
        self.tl['moods'].append([t, MOOD2D.get(name, name) if isinstance(name, str) else name])
        return self

    expr = mood

    def look(self, t, v):
        self.tl['looks'].append([t, v])
        return self

    def react(self, t, kind='pop', amt=1.0):
        self.tl['reacts'].append([t, kind, amt])
        return self

    def hop(self, t, amt=1.0):
        return self.react(t, 'jump', amt)

    def nod(self, t, amt=1.0):
        return self.react(t, 'nod', amt)

    def turn(self, t, face):
        self.tl['turns'].append([t, face])
        return self

    def hold(self, t, prop):
        self.tl['holds'].append([t, prop])
        return self

    def wear(self, t, **kw):
        self.tl['wear'].append([t, kw])
        return self

    def shades(self, t):
        return self.wear(t, glasses='shades')

    def talk(self, spans):
        self.tl['talk'].extend([list(x) for x in spans])
        return self

    def finish(self, t0=None, t1=None, talk=(), seed=None):  # the 3D Toon's call, for old stories
        return self.talk(talk)

    def at(self, t, loc, kind='BEZIER'):
        key(self.root, 'location', t, Vector(loc), kind)
        return self

    def walk(self, t0, t1, path, face=None):
        """Walk through path [(x, y[, z])…] between t0 and t1 (keys the card; the legs scissor)."""
        pts = [Vector((p[0], p[1], p[2] if len(p) > 2 else self.root.location.z)) for p in path]
        n = len(pts) - 1
        for i, p in enumerate(pts):
            key(self.root, 'location', t0 + (t1 - t0) * i / max(1, n), p, 'LINEAR' if 0 < i < n else 'BEZIER')
        self._walks.append([t0, t1, face, pts[0], pts[-1]])
        return self

    # ---- render.py calls these ----
    def resolve(self, cam_ob):
        """Face the way each walk goes on screen; face the camera's left/right otherwise."""
        sc = bpy.context.scene
        for t0, t1, face, a, b in self._walks:
            if face is None:
                sc.frame_set(F((t0 + t1) / 2))
                right = cam_ob.matrix_world.to_3x3() @ Vector((1, 0, 0))
                face = 1 if (b - a).dot(right) >= 0 else -1
            self.tl['walks'].append([t0, t1, face])
        if self.face is None:
            self.face = 1

    def job(self, f0, f1):
        return dict(name=self.name, who=self.who, frames=[f0, f1], seed=self.seed, face=self.face, res=self.res,
                    **{k: sorted(v, key=lambda x: x[0]) for k, v in self.tl.items()})

    def bind(self, seq_dir, f0, f1, cam_ob, emit=0.72):
        first = os.path.join(seq_dir, self.name, f'{f0:04d}.png')
        img = bpy.data.images.load(first)
        img.source = 'SEQUENCE'
        img.alpha_mode = 'STRAIGHT'
        m, nt, out = _nodes(self.name + '.sprite')
        tex = nt.nodes.new('ShaderNodeTexImage')
        tex.image = img
        tex.interpolation = 'Linear'
        tex.extension = 'CLIP'
        iu = tex.image_user
        iu.frame_start = f0
        iu.frame_offset = f0 - 1
        iu.frame_duration = f1 - f0 + 1
        iu.use_auto_refresh = True
        iu.use_cyclic = False
        L = nt.links
        dif = nt.nodes.new('ShaderNodeBsdfDiffuse')
        em = nt.nodes.new('ShaderNodeEmission')
        mix = nt.nodes.new('ShaderNodeMixShader')
        mix.inputs[0].default_value = emit
        tr = nt.nodes.new('ShaderNodeBsdfTransparent')
        cut = nt.nodes.new('ShaderNodeMixShader')
        L.new(tex.outputs['Color'], dif.inputs['Color'])
        L.new(tex.outputs['Color'], em.inputs['Color'])
        L.new(dif.outputs[0], mix.inputs[1])
        L.new(em.outputs[0], mix.inputs[2])
        L.new(tex.outputs['Alpha'], cut.inputs[0])
        L.new(tr.outputs[0], cut.inputs[1])
        L.new(mix.outputs[0], cut.inputs[2])
        L.new(cut.outputs[0], out.inputs[0])
        self.card.data.materials.append(m)
        self.shadow.data.materials.append(m)
        c = self.card.constraints.new('LOCKED_TRACK')
        c.target = cam_ob
        c.track_axis = 'TRACK_NEGATIVE_Y'
        c.lock_axis = 'LOCK_Z'
        if SUNS:
            self.card.visible_shadow = False
            self.shadow.rotation_euler = (0, 0, SUNS[0])
        else:
            self.shadow.hide_render = True


def portrait(who, mood='happy', pose='idle', scale=5.0, look=0.0):
    """One still of a 2D character (a PNG path), e.g. for a billboard or a poster."""
    import hashlib
    import json
    import subprocess
    key = hashlib.md5(json.dumps([who, mood, pose, scale, look], sort_keys=True).encode()).hexdigest()[:12]
    out = os.path.join(paint2d.CACHE, 'portrait-' + key)
    png = os.path.join(out, 'p', '0001.png')
    if not os.path.exists(png):
        os.makedirs(out, exist_ok=True)
        job = dict(fps=FPS, scale=scale, out=out, force=True, actors=[dict(name='p', who=who, frames=[1, 1], seed=0, blink=False,
                   poses=[[0, POSE2D.get(pose, pose)]], moods=[[0, MOOD2D.get(mood, mood)]], looks=[[0, look]])])
        jp = os.path.join(out, 'job.json')
        json.dump(job, open(jp, 'w'))
        subprocess.run(['node', os.path.join(HERE, 'sprites.mjs'), jp], check=True, cwd=os.path.dirname(HERE), stdout=subprocess.DEVNULL)
    return png
