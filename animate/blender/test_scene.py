"""Blender test: builds a small scene in the channel's colours, renders one vertical picture with Cycles (CPU) and
exports the same objects as a .glb model the 2.5D engine (three.js) can load.

  blender -b -P animate/blender/test_scene.py
Writes animate/blender/out/test_scene.png and animate/blender/out/test_scene.glb.
"""
import os, math, bpy

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'out'); os.makedirs(OUT, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene

def mat(name, rgb, rough=.6):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (*rgb, 1); b.inputs['Roughness'].default_value = rough
    return m

def add(obj, m): obj.data.materials.append(m); return obj

# the ground, a column, a pedestal and a gold coin: a small "origin story" set
bpy.ops.mesh.primitive_plane_add(size=20); add(bpy.context.object, mat('ground', (.55, .42, .28)))
bpy.ops.mesh.primitive_cylinder_add(radius=.35, depth=4, location=(-1.4, -1.5, 2)); col = add(bpy.context.object, mat('marble', (.92, .88, .80), .35))
bpy.ops.object.modifier_add(type='BEVEL'); col.modifiers['Bevel'].width = .03
bpy.ops.mesh.primitive_cube_add(size=1, location=(.6, 0, .5)); add(bpy.context.object, mat('stone', (.56, .16, .19)))
bpy.ops.mesh.primitive_cylinder_add(radius=.38, depth=.08, location=(.6, 0, 1.25), rotation=(math.radians(70), 0, 0)); add(bpy.context.object, mat('gold', (.89, .71, .29), .25))
for o in bpy.context.scene.objects:
    if o.type == 'MESH': bpy.context.view_layer.objects.active = o; o.select_set(True); bpy.ops.object.shade_smooth(); o.select_set(False)

# light, sky and camera (9:16)
bpy.ops.object.light_add(type='SUN', location=(3, -3, 6)); sun = bpy.context.object; sun.data.energy = 4; sun.rotation_euler = (math.radians(50), math.radians(10), math.radians(35))
w = bpy.data.worlds.new('sky'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs['Color'].default_value = (.45, .62, .85, 1); w.node_tree.nodes['Background'].inputs['Strength'].default_value = .8
bpy.ops.object.camera_add(location=(4.2, -6.2, 2.6)); cam = bpy.context.object; sc.camera = cam
tgt = bpy.data.objects.new('target', None); tgt.location = (0, 0, 1.1); sc.collection.objects.link(tgt)
c = cam.constraints.new('TRACK_TO'); c.target = tgt; c.track_axis = 'TRACK_NEGATIVE_Z'; c.up_axis = 'UP_Y'; cam.data.lens = 40

sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = 48; sc.cycles.use_denoising = True
sc.render.resolution_x, sc.render.resolution_y = 540, 960; sc.render.filepath = os.path.join(OUT, 'test_scene.png')
bpy.ops.render.render(write_still=True)

# the same set as a .glb for three.js (no camera or light: the engine brings its own)
for o in sc.objects: o.select_set(o.type == 'MESH')
bpy.ops.export_scene.gltf(filepath=os.path.join(OUT, 'test_scene.glb'), use_selection=True, export_apply=True)
print('Blender', bpy.app.version_string, '→', os.listdir(OUT))
