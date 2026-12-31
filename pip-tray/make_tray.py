"""Generate two pocket sizes and a fit gauge. All numbers are millimetres.
Run with Python 3.12 after installing the dependencies in requirements.txt.
"""
from pathlib import Path
import numpy as np
from manifold3d import Manifold as M
import trimesh

patterns=[[(0,0)],[(-1,-1),(1,1)],[(-1,-1),(0,0),(1,1)],
          [(-1,-1),(-1,1),(1,-1),(1,1)],
          [(-1,-1),(-1,1),(1,-1),(1,1),(0,0)],
          [(-1,-1),(-1,0),(-1,1),(1,-1),(1,0),(1,1)]]

def disk(x,y,z,r,h):
    return M.cylinder(h,r,quality=64).translate([x,y,z])

def base(w,h,z,r):
    return M.batch_hull([disk(x,y,0,r,z) for x in [r,w-r] for y in [r,h-r]])

def make(d=24,k=6):
    if not 16<=d<=36 or k not in [1,6]:
        raise ValueError('Choose a pocket diameter of 16 to 36 mm and either 1 or 6 pockets')
    pitch=d+5
    width=pitch*k+5
    height=d+23
    plate=base(width,height,4.0,4)
    for i in range(k):
        x=5+d/2+i*pitch
        y=5+d/2
        # A recess and an intersecting finger scoop are open to the top.
        plate-=disk(x,y,2,d/2,3)
        plate-=disk(x,4,2,4.8,3)
        for dx,dy in patterns[i]:
            plate+=disk(x+3.8*dx,d+14+3.8*dy,3.8,1.15,1.0)
    assert plate.volume()>0 and len(plate.decompose())==1
    mesh=plate.to_mesh()
    out=trimesh.Trimesh(mesh.vert_properties[:,:3],mesh.tri_verts)
    assert out.is_watertight and out.is_volume and out.euler_number==2
    return out, [width,height,4.8]

def write(d,k,stem):
    mesh,size=make(d,k)
    mesh.export(stem+'.stl')
    checked=trimesh.load(stem+'.stl',force='mesh')
    assert checked.is_watertight and checked.is_volume and checked.body_count==1
    assert checked.euler_number==2 and np.allclose(checked.extents,size)
    assert np.isclose(checked.volume,mesh.volume)
    print(stem, size,len(checked.faces),round(checked.volume,1),'mm³')

if __name__=='__main__':
    for diameter in (22,26):
        for count,name in [(1,'gauge'),(6,'tray')]:
            write(diameter,count,f'{name}-{diameter}')
