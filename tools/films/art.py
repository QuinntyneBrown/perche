"""Blender studio render of a different embossed enamel pin for each opening."""
import bpy as b, math as m, os
from mathutils import Vector
from pathlib import Path
b.ops.wm.read_factory_settings(use_empty=True)
s=b.context.scene
s.render.engine='CYCLES'
s.cycles.samples=12
s.cycles.use_denoising=True
s.render.resolution_x=s.render.resolution_y=1080
s.render.resolution_percentage=100
s.render.film_transparent=True
s.render.image_settings.color_mode='RGBA'
s.view_settings.view_transform='AgX'
s.view_settings.look='AgX - Medium High Contrast'
s.world=b.data.worlds.new('Daylight')
s.world.color=(.55,.54,.5)

def enamel(color,metal=0,rough=.24):
    material=b.data.materials.new('Enamel')
    material.use_nodes=True
    node=material.node_tree.nodes['Principled BSDF']
    for key,value in [('Base Color',(*color,1)),('Metallic',metal),('Roughness',rough),('Coat Weight',.42)]:
        node.inputs[key].default_value=value
    return material

brass=enamel((.94,.49,.105),.84,.21)
ivory=enamel((1,.89,.64))
leaf=enamel((.008,.097,.065),.23)
sun=enamel((1,.54,.028),.15)
mint=enamel((.15,.69,.46),.22)
ink=enamel((.007,.032,.022))
def aim(obj,point=(0,0,0)):
    obj.rotation_euler=(Vector(point)-obj.location).to_track_quat('-Z','Y').to_euler()
b.ops.object.camera_add(location=(0,0,9))
s.camera=b.context.object
s.camera.data.type='ORTHO'
s.camera.data.ortho_scale=5.5
for loc,power,size in [((-4,5,5),720,4),((4,2,1),450,2),((0,-4,3),160,3)]:
    b.ops.object.light_add(type='AREA',location=loc)
    ob=b.context.object
    ob.data.energy=power
    ob.data.shape='RECTANGLE'
    ob.data.size=size
    ob.data.size_y=1.8
    aim(ob)
b.ops.object.empty_add()
pin=b.context.object
def finish(mat,bevel=0):
    ob=b.context.object
    ob.parent=pin
    ob.data.materials.append(mat)
    if bevel:
        mod=ob.modifiers.new('Polish','BEVEL')
        mod.width=bevel
        mod.segments=5
        ob.modifiers.new('Normals','WEIGHTED_NORMAL')
    return ob
def cylinder(r,z,h,mat,x=0,y=0):
    b.ops.mesh.primitive_cylinder_add(vertices=160,radius=r,depth=h,location=(x,y,z))
    return finish(mat,min(h*.38,.08))
def ring(r,t,z,mat,x=0,y=0):
    b.ops.mesh.primitive_torus_add(major_radius=r,minor_radius=t,major_segments=160,minor_segments=16,location=(x,y,z))
    finish(mat)
def line(coords,mat,w=.114,z=.29):
    curve=b.data.curves.new('Stroke','CURVE')
    curve.dimensions='3D'
    curve.bevel_depth=w
    curve.bevel_resolution=5
    spline=curve.splines.new('POLY')
    spline.points.add(len(coords)-1)
    for p,(x,y) in zip(spline.points,coords):p.co=(x,y,z,1)
    obj=b.data.objects.new('Stroke',curve)
    s.collection.objects.link(obj)
    obj.parent=pin
    curve.materials.append(mat)
    for x,y in coords:
        b.ops.mesh.primitive_uv_sphere_add(radius=w,location=(x,y,z),segments=24,ring_count=12)
        finish(mat)
# Coordinates in tenths, with a separate stroke for each pen lift.
icons=[
'-7,-1 -7,-8 7,-8 7,1 -7,1 -7,-1|-4,1 -4,6 -2,9 2,9 4,6 4,1|0,-3 0,-5',
'-4,9 4,9|-2,9 -2,3 -9,-8 9,-8 2,3 2,9|-5,-2 5,-2',
'-8,6 8,6|-5,0 5,0|-2,-6 2,-6',
'-9,0 -3,-6 9,7',
'-8,-8 -8,-3 7,7|-1,8 8,8 8,0',
'-9,0|-3,0|3,0|9,0',
'-9,-6 -9,6 -3,9 3,6 9,9 9,-4 3,-8 -3,-5 -9,-8 -9,-6|-3,9 -3,-5|3,6 3,-8',
'-8,8 8,8|-8,2 2,2|-8,-4 -4,-4|-2,-5 1,-8 9,0',
'-9,-9 -7,-3 5,9 9,5 -3,-7 -9,-9|2,6 6,2',
'-3,4 -3,-8 8,-8 8,4 -3,4|-8,-3 -8,9 3,9',
'-8,1 -5,7 2,8 8,3 8,-3 3,-8 -4,-7|-9,7 -8,1 -2,2',
'-8,8 7,8|-8,2 7,2|-8,-4 1,-4|6,0 6,-8',
'-9,-3 -9,8 9,8 9,-3 -9,-3|0,-3 0,-8|-5,-8 5,-8',
'0,9 0,-4|-6,2 0,-4 6,2|-8,-9 8,-9',
'8,1 5,7 -2,8 -8,3 -8,-3 -3,-8 4,-7|9,7 8,1 2,2',
'-9,3 8,3 3,8|-3,-8 -8,-3 9,-3',
'-4,7 -4,-7|4,7 4,-7',
'-9,-6 -9,6 9,6 9,-6 -9,-6|-5,2|0,2|5,2|-4,-2 4,-2',
'-9,2 -9,-2|-4,6 -4,-6|1,9 1,-9|6,5 6,-5|10,1 10,-1',
'-5,9 5,9 5,-9 -5,-9 -5,9|-1,-6 1,-6',
'0,9 0,-9|-9,0 9,0|-6,6 6,-6|-6,-6 6,6',
'7,7 -3,7 -8,2 -3,-3 7,-3|-4,-9 -4,-3 2,-3',
'-8,-7 -8,7 -3,7 0,5 3,7 8,7 8,-7 3,-7 0,-9 -3,-7 -8,-7|0,5 0,-9']
for i,icon in enumerate(icons):
    file=Path.cwd()/'.cache/films'/f'pin{i+1}.png'
    if file.exists():continue
    for ob in list(pin.children):b.data.objects.remove(ob,do_unlink=True)
    pin.rotation_euler=(.22+(i%3)*.08,(-1)**i*.48,(-1)**i*.16)
    face=[leaf,sun,mint,ink][i%4]
    relief=ivory if face in [leaf,ink] else ink
    cylinder(2.26,-.09,.47,brass)
    cylinder(2.19,.14,.18,face)
    ring(2.17,.058,.21,brass)
    ring(1.7,.022,.235,brass)
    for k in range(48):
        a=k*m.pi/24
        cylinder(.058 if k%4==0 else .027,.24,.044,brass,1.94*m.cos(a),1.94*m.sin(a))
    for part in icon.split('|'):
        coords=[tuple(float(v)/10 for v in xy.split(',')) for xy in part.split()]
        if len(coords)==1:cylinder(.174,.29,.2,relief,*coords[0])
        else:line(coords,relief)
    s.render.filepath=str(file)
    b.ops.render.render(write_still=True)
