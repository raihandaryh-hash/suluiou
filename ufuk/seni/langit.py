# Ufuk: gambar utama Sulu. Dibuat di Blender (Cycles). Jalankan: python langit.py <lebar> <tinggi> <sampel> <keluaran>
import bpy, math, random, sys
from mathutils import Vector, noise
W,H,SPP,OUT=int(sys.argv[1]),int(sys.argv[2]),int(sys.argv[3]),sys.argv[4]; TEGAK=H>W
bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene; R=random.Random(7)
def mat(nama,warna,kasar=1.0,**k):
    m=bpy.data.materials.new(nama); m.use_nodes=True; b=m.node_tree.nodes["Principled BSDF"]; b.inputs["Base Color"].default_value=(*warna,1); b.inputs["Roughness"].default_value=kasar
    for a,v in k.items(): b.inputs[a.replace("_"," ")].default_value=v
    return m
def objek(nama,verts,faces,m,halus=True):
    me=bpy.data.meshes.new(nama); me.from_pydata(verts,[],faces); me.update(); o=bpy.data.objects.new(nama,me); sc.collection.objects.link(o); me.materials.append(m)
    if halus: me.polygons.foreach_set("use_smooth",[True]*len(me.polygons))
    return o
# ---- Awan kumulus: gumpalan di atas gumpalan, disatukan, lalu dikasarkan.
putih=mat("awan",(0.95,0.945,0.94),1.0); b=putih.node_tree.nodes["Principled BSDF"]; b.inputs["Subsurface Weight"].default_value=0.0; b.inputs["Specular IOR Level"].default_value=0.0; b.inputs["Emission Color"].default_value=(0.62,0.74,0.95,1); b.inputs["Emission Strength"].default_value=0.11
def awan(nama,pusat,lebar,tinggi,benih,vox,tebal=0.55,condong=0.0):
    r=random.Random(benih); mb=bpy.data.metaballs.new(nama); mb.resolution=vox; mb.threshold=0.35; o=bpy.data.objects.new(nama,mb); bola=[]
    n=int(26)
    for i in range(n):
        u=r.uniform(-1,1); puncak=math.exp(-(u*1.5-condong)**2)*r.uniform(0.55,1.0); h=r.random()**0.8*puncak; x=u*lebar*0.5*(1-0.35*h); z=h*tinggi; s=lebar*0.13*(1.25-0.6*h)*r.uniform(0.75,1.25); bola.append((x,r.uniform(-1,1)*lebar*0.13*tebal,z,s))
    semua=list(bola)
    for (x,y,z,s) in bola:
        for j in range(9):
            a=r.uniform(0,6.28); e=r.uniform(-0.25,1.35); q=s*r.uniform(0.32,0.55); d=s*0.86; X=(x+math.cos(a)*math.cos(e)*d,y-abs(math.sin(a)*math.cos(e))*d,z+math.sin(e)*d,q); semua.append(X)
            for k in range(4): a2=r.uniform(0,6.28); e2=r.uniform(-0.1,1.4); q2=q*r.uniform(0.3,0.5); semua.append((X[0]+math.cos(a2)*math.cos(e2)*q*.9,X[1]-abs(math.sin(a2)*math.cos(e2))*q*.9,X[2]+math.sin(e2)*q*.9,q2))
    V=[];F=[]; 
    import bmesh
    bm=bmesh.new(); bmesh.ops.create_icosphere(bm,subdivisions=2,radius=1); dasar=[v.co.copy() for v in bm.verts]; muka=[[v.index for v in f.verts] for f in bm.faces]; bm.free()
    for (x,y,z,s) in semua:
        k=len(V); V+= [(x+c.x*s,y+c.y*s,max(-s*0.12,z+c.z*s*0.92)) for c in dasar]; F+=[[a+k for a in f] for f in muka]
    o=objek(nama,V,F,putih); o.location=pusat; bpy.data.metaballs.remove(mb)
    m=o.modifiers.new("satu","REMESH"); m.mode="VOXEL"; m.voxel_size=vox; m.use_smooth_shade=True
    s=o.modifiers.new("lembut","SMOOTH"); s.iterations=2
    for q,st in ((lebar*0.05,lebar*0.022),(lebar*0.018,lebar*0.011),(lebar*0.007,lebar*0.005)):
        t=bpy.data.textures.new(nama+str(q),"CLOUDS"); t.noise_scale=q; t.noise_depth=2; d=o.modifiers.new("kasar","DISPLACE"); d.texture=t; d.texture_coords="LOCAL"; d.strength=st*2; d.mid_level=0.5
    return o
if __name__=="__main__": pass
