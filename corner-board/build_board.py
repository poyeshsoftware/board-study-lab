"""Corner study 1.0, Poyesh Software. MIT code. Model CC BY 4.0.
Blender 5.2. Run in a new background process as described in the guide.
The generator refuses to open a drawing or overwrite an existing output.
"""
import bpy
import bmesh
import math
from mathutils import Vector
from pathlib import Path
import sys
import json

# All dimensions in the design functions are millimetres.
PITCH = 30.0
DARK = 3.0
LIGHT = 2.0
LIFT = 17.0
BORDER = 14.0
WIDTH = 8*PITCH + 2*BORDER
ROOK_SQUARE = "b3"

def mm(values):
    return [value/1000 for value in values]

def group(name):
    col = bpy.data.collections.new("COL_" + name)
    scene.collection.children.link(col)
    return col

def mat(name, rgb, roughness=.47, metal=0.0):
    m = bpy.data.materials.new("MAT_" + name)
    m.use_nodes = True
    b = m.node_tree.nodes.get('Principled BSDF')
    b.inputs['Base Color'].default_value = (*rgb,1)
    b.inputs['Roughness'].default_value = roughness
    b.inputs['Metallic'].default_value = metal
    m.diffuse_color = (*rgb,1)
    return m

def locate(name, mesh, point, col):
    o = bpy.data.objects.new('SM_' + name, mesh)
    col.objects.link(o)
    o.location = mm(point)
    return o

def bevel(o, width, segments=2):
    if width:
        b = o.modifiers.new('Soften machined edges','BEVEL')
        b.width = width / 1000
        b.segments = segments
        b.harden_normals = True
        b.limit_method = 'ANGLE'
        b.angle_limit = math.radians(26)
        normal = o.modifiers.new('Weight planar faces','WEIGHTED_NORMAL')
        normal.keep_sharp = True

def part(name, point, verts, faces, material, col, rounding=0.0, smooth=False):
    mesh = bpy.data.meshes.new('SM_' + name)
    mesh.from_pydata([mm(v) for v in verts],[],faces)
    mesh.update()
    bm = bmesh.new()
    bm.from_mesh(mesh)
    bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
    bm.to_mesh(mesh)
    bm.free()
    if smooth:
        for p in mesh.polygons:
            p.use_smooth = len(p.vertices)==4
        mesh.set_sharp_from_angle(angle=math.radians(48))
    mesh.materials.append(material)
    obj = locate(name,mesh,point,col)
    bevel(obj,rounding)
    return obj

def block(name, centre, x, y, z, dims, material, col, rounding=.35):
    # Origin is the centre of the bottom face.
    w,d,h = dims
    verts=[(i*w/2,j*d/2,v) for v in (0,h) for i,j in [(-1,-1),(1,-1),(1,1),(-1,1)]]
    faces=[(3,2,1,0),(4,5,6,7)]+[(i,(i+1)%4,(i+1)%4+4,i+4) for i in range(4)]
    return part(name,(centre[0]+x,centre[1]+y,centre[2]+z),verts,faces,material,col,rounding)

def turn(name, base, profile, material, col, step=40, rounding=0):
    # Points run from foot to crown as height, radius pairs.
    p=[(math.cos(math.tau*j/step),math.sin(math.tau*j/step)) for j in range(step)]
    verts=[(x*r,y*r,h) for h,r in profile for x,y in p]
    faces=[tuple(reversed(range(step)))]
    for k in range(len(profile)-1):
        a=k*step
        for j in range(step):
            e=(j+1)%step
            faces.append((a+j,a+e,a+e+step,a+j+step))
    faces.append(tuple(range(len(verts)-step,len(verts))))
    return part(name,base,verts,faces,material,col,rounding,True)

def square(file,rank):
    return chr(97+file)+str(rank+1)

def whence(key):
    x=ord(key[0])-97
    y=int(key[1])-1
    assert 0<=x<8 and 0<=y<8
    return ((x-3.5)*PITCH,(y-3.5)*PITCH,
            9+(DARK if (x+y)%2==0 else LIGHT)+(LIFT if key=='h8' else 0))

def king(side, key, material):
    col=group('King_'+side+'_'+key)
    centre=whence(key)
    prefix='King_'+side+'_'
    profile=[(0,10.4),(.45,11.15),(1.2,11.5),(2.8,11.5),(3.3,11.15),(3.6,10.55),
             (3.95,9.3),(4.55,9.3),(5.5,10.1),(6.1,10.2),(6.75,9.85),(7.2,8.35),
             (9,7.3),(11,6.6),(14,5.75),(18,5.2),(21.5,5.1),(24,5.4),(26.5,6.4),
             (27.5,7.6),(28,8.45),(28.7,8.6),(29.4,8.4),(29.9,7.4),(30,6.4),
             (31,6.4),(31.6,7.2),(36,9.25),(37.4,9.25),(38,8.8),(38.4,7.6),
             (38.8,6),(39.1,4.2)]
    turn(prefix+'Body',centre,profile,material,col,48)
    turn(prefix+'Collar',centre,[(30,6.4),(30.15,7),(30.85,7),(31,6.4)],brass,col,40)
    if side=='Black':
        turn(prefix+'RecognitionBand',centre,[(3.7,10.55),(3.95,11.8),(4.45,11.8),(4.85,10.55)],vermilion,col)
    # Extruded cross with a continuous silhouette.
    contour=[(-1.6,39.1),(1.6,39.1),(1.6,42.5),(5.2,42.5),(5.2,45.4),(1.6,45.4),
             (1.6,49.5),(-1.6,49.5),(-1.6,45.4),(-5.2,45.4),(-5.2,42.5),(-1.6,42.5)]
    verts=[(x,y,z) for y in (-1.6,1.6) for x,z in contour]
    faces=[tuple(range(12)),tuple(reversed(range(12,24)))]
    faces += [(j,12+j,12+(j+1)%12,(j+1)%12) for j in range(12)]
    part(prefix+'Finial',centre,verts,faces,material,col,.27)

def rook(key):
    centre=whence(key)
    col=group('Rook_White_'+key)
    turn('Rook_Body',centre,[(0,10.1),(.4,10.7),(1,11),(2.8,11),(3.4,10.3),(3.6,9.25),
        (4.4,9.25),(5.1,9.9),(5.6,9.9),(6.2,9.3),(6.8,8.4),(10,7.85),(17,7.25),
        (21.5,7.45),(22,7.9),(22.5,8.4),(23,8.4),(24.4,9.85),(25,10),(28.5,10),
        (28.5,6.9),(26.6,6.9)],ivory,col,48)
    turn('Rook_Brass',centre,[(3.6,9.25),(3.8,10.35),(4.2,10.35),(4.4,9.25)],brass,col)
    for k in range(6):
        verts=[]
        for z in (28.5,33.5):
            for r in (6.9,10):
                for i in range(5):
                    a=math.radians(60*k-19+9.5*i)
                    verts.append((r*math.cos(a),r*math.sin(a),z))
        faces=[]
        for j in range(4):
            for a,b in [(0,5),(5,15),(15,10),(10,0)]:
                faces.append((a+j,a+j+1,b+j+1,b+j))
        faces += [(0,5,15,10),(4,9,19,14)]
        part('Rook_Crenel_%02d'%(k+1),centre,verts,faces,ivory,col,.23)

def validate():
    bpy.context.view_layer.update()
    dg=bpy.context.evaluated_depsgraph_get()
    stats={}
    for ob in scene.objects:
        if ob.type!='MESH' or ob.hide_render:
            continue
        assert ob.name.startswith('SM_') and len(ob.data.materials)==1
        assert all(abs(q-1)<1e-6 for q in ob.scale) and ob.rotation_euler.to_matrix().is_identity
        data=ob.evaluated_get(dg).data
        bm=bmesh.new()
        bm.from_mesh(data)
        assert all(e.is_manifold and e.is_contiguous for e in bm.edges),ob.name
        assert all(v.link_edges for v in bm.verts) and bm.calc_volume(signed=True)>0,ob.name
        assert min(face.calc_area() for face in bm.faces)>1e-15,ob.name
        bm.free()
        stats[ob.name]=sum(len(p.vertices)-2 for p in data.polygons)
    print('QA',len(stats),'objects',sum(stats.values()),'triangles')
    assert sum(stats.values())<50000
    return stats

if __name__=='__main__':
    args=sys.argv[sys.argv.index('--')+1:]
    if len(args)!=1 or bpy.data.filepath or not bpy.app.background:
        raise SystemExit('Use the background command in the guide.')
    directory=Path(args[0]).resolve()
    directory.mkdir(parents=True,exist_ok=True)
    file=directory/'corner-study.blend'
    if file.exists() or (directory/'metrics.json').exists():
        raise FileExistsError('Choose an empty output directory.')
    assert 26<=PITCH<=40 and 0<LIGHT<DARK<4 and LIFT>=0
    assert ROOK_SQUARE in ('b3','b2','a3')
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene=bpy.context.scene
    scene.unit_settings.system='METRIC'
    scene.unit_settings.length_unit='MILLIMETERS'
    scene['Credit']='Corner study by Poyesh Software. AI-assisted model. CC BY 4.0.'
    blockout=group('Blockout')
    reference=group('Reference')
    base=group('Frame')
    tiles=group('Squares')
    marks=group('EdgeCues')
    pine=mat('Jade_Deep',(.024,.118,.112))
    clay=mat('Linen',(.82,.625,.375))
    ink=mat('Midnight',(.016,.029,.045),.38)
    brass=mat('Copper',(.66,.305,.083),.29,.70)
    ivory=mat('Porcelain',(.94,.857,.665),.36)
    vermilion=mat('Enamel',(.82,.103,.028),.34)
    mid=(0,0,0)
    for col,name,w in [(reference,'Gauge_100mm',100),(blockout,'Envelope',WIDTH)]:
        hidden=block(name,mid,0,0,0,(w,w,14),ink,col,0)
        hidden.hide_render=True
        col.hide_render=True
        col.hide_viewport=True
    block('Frame_Foot',mid,0,0,0,(WIDTH-8,WIDTH-8,3),ink,base,1.1)
    block('Frame_Inlay',mid,0,0,3,(WIDTH-3,WIDTH-3,1.2),brass,base,.38)
    block('Frame_Deck',mid,0,0,4.2,(WIDTH,WIDTH,4.8),ink,base,1.1)
    edge=4*PITCH+BORDER/2
    for side,v in [('Front',-edge),('Back',edge)]:
        block('Rail_'+side,mid,0,v,9,(WIDTH,BORDER,5),pine,base,.85)
    for side,v in [('Left',-edge),('Right',edge)]:
        block('Rail_'+side,mid,v,0,9,(BORDER,PITCH*8,5),pine,base,.85)
    templates={}
    for i in range(8):
        for j in range(8):
            key=square(i,j)
            dark=(i+j)%2==0
            name='Tile_'+key
            x,y,z=whence(key)
            h=DARK if dark else LIGHT
            if dark not in templates:
                tile=block(name,mid,x,y,z-h,(PITCH-.5,PITCH-.5,h),pine if dark else clay,tiles,.32)
                templates[dark]=tile
            else:
                tile=templates[dark].copy()
                tile.name='SM_'+name
                tile.location=mm((x,y,z-h))
                tiles.objects.link(tile)
    for i in range(8):
        x=(i-3.5)*PITCH
        if i==0:
            block('Edge_Start',mid,x,-edge,14,(15,3.8,1.35),vermilion,marks,.55)
        else:
            block('Edge_File_%02d'%(i+1),mid,x,-edge,14,(7,2.4,.8),brass,marks,.35)
        for k in range(2 if i==0 else 1):
            turn('Edge_Rank_%02d_%d'%(i+1,k+1),(-edge+(k-.5)*5 if not i else -edge,x,14),
                 [(0,1.7),(.4,1.7),(.8,1.4),(1,1)],brass,marks,20)
    king('Black','a1',ink)
    king('White','c1',ivory)
    rook(ROOK_SQUARE)
    # A piece can be moved by its body. The trim and finial follow it.
    for col in scene.collection.children:
        if col.name.startswith(('COL_King_', 'COL_Rook_')):
            lead = next(o for o in col.objects if o.name.endswith('Body'))
            for o in col.objects:
                if o != lead:
                    assert (o.location-lead.location).length < 1e-8
                    o.parent=lead
                    o.location=(0,0,0)
    stats=validate()
    (directory/'metrics.json').write_text(json.dumps(stats,indent=2))
    bpy.ops.wm.save_as_mainfile(filepath=str(file))
