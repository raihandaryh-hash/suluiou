# Papan Pasirkadu: diorama isometrik 12 x 12, dipotret dari Blender dengan cahaya yang sungguh jatuh dan memantul.
# Keluaran: dasar.png (dunia kering), hijau.png (dunia sesudah berair), potongan benda tinggi supaya tokoh bisa berjalan di belakangnya, dan ubin saluran.
import bpy, bmesh, math, random, sys, os, json
from mathutils import Vector, noise
KE=sys.argv[1]; SPP=int(sys.argv[2]); BAGIAN=sys.argv[3] if len(sys.argv)>3 else "semua"; os.makedirs(KE,exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene; R=random.Random(11); rn=R.uniform
N=12; UB=96; TG=0.42   # ubin 96 x 48 titik; satu tingkat = 0.42 satuan
TINGGI=["666655544433","666555544333","665555444333","665554443322","655544433322","555444333222","554443332221","544433322211","443332221111","433322211111","333222111111","322211111111"]
JENIS=["CCCRRTTTTTPP","CSCRRTTTTTTP","CCRRRRTTTTTT","RRRRRTTTTTTT","TRRTTTRRTTTT","TTTTTRRRTTTT","TPTTTRRTTTTP","TTTTTTTTTTTT","TTTRTTTTTKKK","PTTTTTTTTKKK","TTTHTTTTTKKK","TTTTTTTPTTTT"]
H=lambda x,y:int(TINGGI[y][x]); J=lambda x,y:JENIS[y][x]
def P3(x,y,h=0.0): return Vector((x-N/2+.5,-(y-N/2+.5),h))
def mat(n,w,k=1.0):
    m=bpy.data.materials.new(n); m.use_nodes=True; b=m.node_tree.nodes["Principled BSDF"]; b.inputs["Base Color"].default_value=(*w,1); b.inputs["Roughness"].default_value=k; b.inputs["Specular IOR Level"].default_value=0.15; return m
def derau(m,A,B,skala,tajam=(0.35,0.65),kasar=3):
    nt=m.node_tree; n=nt.nodes.new("ShaderNodeTexNoise"); n.inputs["Scale"].default_value=skala; n.inputs["Detail"].default_value=kasar; g=nt.nodes.new("ShaderNodeNewGeometry"); r=nt.nodes.new("ShaderNodeValToRGB"); nt.links.new(g.outputs["Position"],n.inputs["Vector"]); nt.links.new(n.outputs[0],r.inputs[0]); e=r.color_ramp.elements; e[0].position,e[1].position=tajam; e[0].color=(*A,1); e[1].color=(*B,1); nt.links.new(r.outputs[0],nt.nodes["Principled BSDF"].inputs["Base Color"]); return m
def ragam(m,C):
    nt=m.node_tree; i=nt.nodes.new("ShaderNodeObjectInfo"); r=nt.nodes.new("ShaderNodeValToRGB"); nt.links.new(i.outputs["Random"],r.inputs[0]); e=r.color_ramp.elements; e[0].color=(*C[0],1); e[1].color=(*C[-1],1)
    for j,c in enumerate(C[1:-1]): e.new((j+1)/(len(C)-1)).color=(*c,1)
    nt.links.new(r.outputs[0],nt.nodes["Principled BSDF"].inputs["Base Color"]); return m
def obj(n,V,F,m,halus=False,M=None):
    me=bpy.data.meshes.new(n); me.from_pydata([tuple(v) for v in V],[],F); [me.materials.append(q) for q in (m if isinstance(m,list) else [m])]
    if M: me.polygons.foreach_set("material_index",M)
    if halus: me.polygons.foreach_set("use_smooth",[True]*len(me.polygons))
    o=bpy.data.objects.new(n,me); sc.collection.objects.link(o); return o
def salin(me,p,s=1,rz=None): o=bpy.data.objects.new(me.name,me); o.location=p; o.scale=s if isinstance(s,tuple) else (s,s,s); o.rotation_euler=(0,0,rn(0,6.28) if rz is None else rz); sc.collection.objects.link(o); return o
def kotak(p,a,b,c,m,rz=0): o=obj("k",[(i*a/2,j*b/2,k*c) for k in (0,1) for i,j in ((-1,-1),(1,-1),(1,1),(-1,1))],[(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],m); o.location=p; o.rotation_euler=(0,0,rz); return o
def tabung(p,q,r1,r2,m,n=10): p,q=Vector(p),Vector(q); z=(q-p).to_track_quat("Z","Y"); return obj("t",[c+z@Vector((math.cos(i/n*6.283)*r,math.sin(i/n*6.283)*r,0)) for c,r in ((p,r1),(q,r2)) for i in range(n)],[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)]+[tuple(range(n-1,-1,-1)),tuple(range(n,2*n))],m,True)
def lapis(m):
    """Tanah berlapis: humus gelap, tanah merah, lalu batu."""
    nt=m.node_tree; g=nt.nodes.new("ShaderNodeNewGeometry"); n=nt.nodes.new("ShaderNodeTexNoise"); n.inputs["Scale"].default_value=2.6; n.inputs["Detail"].default_value=6; nt.links.new(g.outputs["Position"],n.inputs["Vector"]); sx=nt.nodes.new("ShaderNodeSeparateXYZ"); nt.links.new(g.outputs["Position"],sx.inputs[0]); a=nt.nodes.new("ShaderNodeMath"); a.operation="MULTIPLY_ADD"; a.inputs[1].default_value=0.13; a.inputs[2].default_value=0.40; nt.links.new(sx.outputs["Z"],a.inputs[0]); b=nt.nodes.new("ShaderNodeMath"); b.operation="MULTIPLY_ADD"; b.inputs[1].default_value=0.34; nt.links.new(n.outputs[0],b.inputs[0]); nt.links.new(a.outputs[0],b.inputs[2]); r=nt.nodes.new("ShaderNodeValToRGB"); nt.links.new(b.outputs[0],r.inputs[0]); e=r.color_ramp.elements; e[0].position=0.0; e[0].color=(0.20,0.19,0.20,1); e[1].position=1.0; e[1].color=(0.42,0.24,0.12,1)
    for p,c in ((.18,(.34,.31,.30)),(.27,(.17,.14,.14)),(.36,(.40,.35,.31)),(.44,(.24,.13,.08)),(.62,(.36,.19,.10)),(.72,(.22,.11,.06))): e.new(p).color=(*c,1)
    nt.links.new(r.outputs[0],nt.nodes["Principled BSDF"].inputs["Base Color"]); return m
# ---- Bahan
KERING,HIDUP=[],[]
tanahK=derau(mat("tanahK",(.5,.4,.2)),(0.36,0.25,0.12),(0.62,0.48,0.25),1.7); rumputK=derau(mat("rumputK",(.5,.45,.2)),(0.40,0.34,0.11),(0.60,0.53,0.21),2.3); rumputH=derau(mat("rumputH",(.2,.4,.1)),(0.12,0.33,0.04),(0.34,0.56,0.09),2.1); sisi=lapis(mat("sisi",(.3,.2,.1))); cadas=derau(mat("cadas",(.5,.45,.4)),(0.30,0.27,0.25),(0.66,0.60,0.52),3,(0.3,0.68),6); air=mat("air",(0.05,0.34,0.44),0.08); air.node_tree.nodes["Principled BSDF"].inputs["Emission Color"].default_value=(0.05,0.42,0.55,1); air.node_tree.nodes["Principled BSDF"].inputs["Emission Strength"].default_value=0.22; busa=mat("busa",(0.95,0.98,1)); busa.node_tree.nodes["Principled BSDF"].inputs["Emission Strength"].default_value=0.35; busa.node_tree.nodes["Principled BSDF"].inputs["Emission Color"].default_value=(0.9,0.97,1,1); lumpurK=derau(mat("lumpurK",(.4,.3,.2)),(0.36,0.27,0.17),(0.56,0.44,0.29),5); lumpurH=mat("lumpurH",(0.13,0.24,0.20),0.1)
kayu=mat("kayu",(0.36,0.21,0.10)); kayu2=mat("kayu2",(0.55,0.36,0.18)); atap=derau(mat("atap",(.4,.2,.1)),(0.34,0.13,0.06),(0.58,0.26,0.12),7); bilik=derau(mat("bilik",(.7,.6,.4)),(0.62,0.45,0.23),(0.80,0.63,0.37),14); gelap=mat("gelap",(0.05,0.035,0.03))
# ---- Tanah berundak: tiap ubin sebuah balok dengan tepi yang sedikit membulat
def ubin(x,y):
    j=J(x,y); h=H(x,y)*TG; b=0.035; V=[];F=[];M=[]; g=5
    for a in range(g+1):
        for c in range(g+1):
            u,v=c/g-.5,.5-a/g; e=max(abs(u),abs(v)); z=h-(0.03 if e>.47 else 0)+(noise.noise(Vector((x+u,y-v,3))*2.3)*0.035 if e<.47 else 0)
            if j in "RC": z+=(noise.noise(Vector((x+u,y-v,8))*2.6)*0.16+0.05) if e<.47 else 0
            V.append(P3(x,y,z)+Vector((u,v,0)))
    for a in range(g):
        for c in range(g): i=a*(g+1)+c; F.append((i,i+g+1,i+g+2,i+1)); M.append(0)
    dasar=-0.3
    for (p,q) in (((-.5,-.5),(.5,-.5)),((.5,-.5),(.5,.5)),((.5,.5),(-.5,.5)),((-.5,.5),(-.5,-.5))):
        n=6; k=len(V); m=5
        for a in range(m+1):
            for c in range(n+1): t=c/n; X=p[0]+(q[0]-p[0])*t; Y=p[1]+(q[1]-p[1])*t; z=h-0.03+(dasar-h)*(a/m); w=noise.noise(Vector(((x+X)*2.6,(y-Y)*2.6,z*2.6)))*0.10*(a>0 and a<m and 0<c<n); luar=(p[1]==q[1]==-.5 and y==N-1) or (p[0]==q[0]==.5 and x==N-1) or (p[1]==q[1]==.5 and y==0) or (p[0]==q[0]==-.5 and x==0); dl=max(0,-z-.05)/1.6 if luar else 0; susut=min(.85,dl**1.25*(.75+.9*abs(noise.noise(Vector(((x+X)*1.7,(y-Y)*1.7,4)))))); V.append(P3(x,y,z)+Vector((X*(1+w)*(1-(susut if abs(p[0]-q[0])<.01 else 0)),Y*(1+w)*(1-(susut if abs(p[1]-q[1])<.01 else 0)),0)))
        for a in range(m):
            for c in range(n): i=k+a*(n+1)+c; F.append((i,i+n+1,i+n+2,i+1)); M.append(1)
    if j in "RC": o=obj("ubin",V,F,[cadas,cadas],False,M)
    else:
        for w,mm,D in (("K",rumputK if (x*7+y*3)%5 else tanahK,KERING),("H",rumputH,HIDUP)): o=obj("ubin"+w,V,F,[lumpurK if j=="K" and w=="K" else lumpurH if j=="K" else mm,sisi],False,M); D.append(o)
for y in range(N):
    for x in range(N): ubin(x,y)
# ---- Batu di bawah pulau: satu kulit utuh yang mengerucut
KL=[]; q=N/2; ps=6*N
for s0,(ax,ay),(bx,by) in ((0,(-q,-q),(q,-q)),(1,(q,-q),(q,q)),(2,(q,q),(-q,q)),(3,(-q,q),(-q,-q))):
    for i in range(ps): t=i/ps; KL.append((ax+(bx-ax)*t,ay+(by-ay)*t))
V=[];F=[];br=26; nk=len(KL)
for b in range(br+1):
    t=b/br
    for (X,Y) in KL:
        g=noise.noise(Vector((X*.55,Y*.55,t*2.2)))*.5+.5; g2=noise.noise(Vector((X*1.6,Y*1.6,t*5))); dalam=3.1+1.5*noise.noise(Vector((X*.35,Y*.35,7)))
        k=1-(t**1.55)*(.62+.42*g)-.045*g2*min(1,t*6)-.02*(b%4==0)*(t>.1); k=max(.02,k); V.append(Vector((X*k,Y*k,-.22-dalam*t-.12*g2*min(1,t*4))))
for b in range(br):
    for i in range(nk): F.append((b*nk+i,(b+1)*nk+i,(b+1)*nk+(i+1)%nk,b*nk+(i+1)%nk))
obj("kulit",V,F,sisi)
# ---- Tumbuhan
def rumpun(n,t,m,l=0.014,sb=0.16):
    V=[];F=[]
    for _ in range(n):
        a=rn(0,6.28); x,y=rn(-sb,sb),rn(-sb,sb); h=t*rn(.55,1.1); q0=h*rn(.1,.5); k=len(V)
        for s in range(4): q=s/3; w=l*(1-q*.95); cx=x+math.cos(a)*q0*q*q; cy=y+math.sin(a)*q0*q*q; V+=[(cx-math.sin(a)*w,cy+math.cos(a)*w,h*q),(cx+math.sin(a)*w,cy-math.cos(a)*w,h*q)]
        F+=[(k+2*s,k+2*s+1,k+2*s+3,k+2*s+2) for s in range(3)]
    me=bpy.data.meshes.new("rumpun"); me.from_pydata(V,[],F); me.materials.append(m); return me
gK=ragam(mat("gK",(.6,.5,.2)),[(0.42,0.32,0.09),(0.62,0.50,0.16),(0.74,0.62,0.27)]); gH=ragam(mat("gH",(.2,.5,.1)),[(0.08,0.27,0.03),(0.20,0.46,0.05),(0.42,0.60,0.10)]); RK=[rumpun(16,.2,gK) for _ in range(4)]; RH=[rumpun(18,.24,gH) for _ in range(4)]; PD=[rumpun(16,.42,ragam(mat("pd",(.3,.6,.1)),[(0.16,0.44,0.05),(0.42,0.62,0.09),(0.70,0.68,0.18)]),.014,.11) for _ in range(3)]; SK=[rumpun(7,.24,ragam(mat("sk",(.4,.4,.2)),[(0.36,0.32,0.12),(0.5,0.42,0.18)]),.02,.1)]
def bungaan(w):
    V=[];F=[]; 
    for _ in range(3):
        ox,oy=rn(-.1,.1),rn(-.1,.1); k=len(V); h=rn(.1,.18); V.append((ox,oy,h)); V+=[(ox+math.cos(i/6*6.28)*.045,oy+math.sin(i/6*6.28)*.045,h+.012) for i in range(6)]; F+=[(k,k+1+i,k+1+(i+1)%6) for i in range(6)]
    me=bpy.data.meshes.new("bunga"); me.from_pydata(V,[],F); me.materials.append(mat("b",w)); return me
BG=[bungaan(w) for w in ((.95,.95,.9),(.98,.68,.05),(.16,.25,.85),(.9,.14,.1))]
bm=bmesh.new(); bmesh.ops.create_icosphere(bm,subdivisions=2,radius=1)
for v in bm.verts: v.co*=1+0.28*noise.noise(v.co*1.4)
bt=bpy.data.meshes.new("batu"); bm.to_mesh(bt); bm.free(); bt.materials.append(cadas)
KOSONG={(2,10),(3,10),(4,10),(2,9),(3,9),(4,9)}
KHUSUS={(3,10),(1,1),(1,6),(11,6),(0,9),(7,11),(10,0),(11,0),(11,1)}
for y in range(N):
    for x in range(N):
        j=J(x,y); p=P3(x,y,H(x,y)*TG)
        if j=="T" or j=="P":
            if (x,y) in KOSONG: continue
            for _ in range(9 if (x*5+y*3)%4 else 20): q=p+Vector((rn(-.44,.44),rn(-.44,.44),-.01)); KERING.append(salin(R.choice(RK),q,rn(.5,1.0)))
            for _ in range(26): q=p+Vector((rn(-.44,.44),rn(-.44,.44),-.01)); HIDUP.append(salin(R.choice(RH),q,rn(.5,1.05)))
            for _ in range(3 if (x+y*2)%3 else 6): q=p+Vector((rn(-.42,.42),rn(-.42,.42),.02)); HIDUP.append(salin(R.choice(BG),q,rn(.8,1.3)))
            if R.random()<.35: s=rn(.04,.08); salin(bt,p+Vector((rn(-.4,.4),rn(-.4,.4),.01)),(s,s,s*.7))
        if j=="K":
            for a in range(4):
                for b in range(4): q=p+Vector((-.375+a*.25,-.375+b*.25,0)); HIDUP.append(salin(R.choice(PD),q,rn(.7,.95))); (a+b)%3==0 and KERING.append(salin(SK[0],q,rn(.6,.9)))
        if j in "RC" and (x,y)!=(1,1):
            for _ in range(3): s=rn(.07,.17); salin(bt,p+Vector((rn(-.36,.36),rn(-.36,.36),.03)),(s*1.2,s,s*.8))
TINGGIAN={}  # nama -> (x,y,[objek])
def catat(n,x,y,f): a=set(sc.objects); f(); TINGGIAN[n]=(x,y,list(set(sc.objects)-a))
def pohon(x,y,C,s=1.0,payung=1.0,n=3600):
    d=ragam(mat("daun",C[0],.8),C); p0=P3(x,y,H(x,y)*TG-.03); V=[];F=[];M=[];U=[]
    def rt(p,a,l,r,k):
        q=p+a*l; z=a.to_track_quat("Z","Y"); b=len(V)
        for c,rr in ((p,r),(q,r*.68)): V.extend([c+z@Vector((math.cos(i/7*6.283)*rr,math.sin(i/7*6.283)*rr,0)) for i in range(7)])
        F.extend([(b+i,b+(i+1)%7,b+7+(i+1)%7,b+7+i) for i in range(7)]); M.extend([0]*7)
        if k==0: U.append(q); return
        for _ in range(3): rt(q,(a+Vector((rn(-1,1),rn(-1,1),rn(-.1,.6)/payung))*.8).normalized(),l*rn(.6,.82),r*.62,k-1)
    rt(Vector((0,0,0)),Vector((.05,0,1)).normalized(),.62*s,.085*s,2)
    o=obj("batang",[p0+v for v in V],F,kayu,True); 
    for c in range(5):
        V=[];F=[]
        for i in range(n//5):
            q=U[R.randrange(len(U))]+Vector((R.gauss(0,.2),R.gauss(0,.2),R.gauss(0,.13)+.06))*s; a=Vector((R.gauss(0,1),R.gauss(0,1),R.gauss(.6,.7))).normalized(); z=a.to_track_quat("Z","Y"); k=len(V); t=.062*s*rn(.6,1.2); V.extend([p0+q+z@Vector(e) for e in ((-t,0,0),(0,-t*.6,0),(t,0,t*.25),(0,t*.6,0))]); F.append((k,k+1,k+2,k+3))
        obj("daun",V,F,d)
HJ=[(0.07,0.20,0.04),(0.14,0.33,0.05),(0.30,0.46,0.08)]; API=[(0.62,0.05,0.02),(0.88,0.15,0.02),(0.96,0.36,0.04)]; KN=[(0.72,0.40,0.03),(0.88,0.60,0.08)]
catat("pohon1",1,6,lambda:pohon(1,6,API,1.25,1.4)); catat("pohon2",11,6,lambda:pohon(11,6,HJ,1.05)); catat("pohon3",0,9,lambda:pohon(0,9,HJ,1.15)); catat("pohon4",7,11,lambda:pohon(7,11,KN,.95,1.2)); catat("pohon5",10,0,lambda:pohon(10,0,HJ,1.2)); catat("pohon6",11,1,lambda:pohon(11,1,API,1.05,1.4))
def nyiur(x,y,l,m):
    p0=P3(x,y,H(x,y)*TG-.03); a=p0.copy()
    for i in range(1,11): q=i/10; b=p0+Vector((m*q*q,m*.3*q*q,l*q)); tabung(a,b,.075-.03*q,.072-.03*q,kayu2,8); a=b
    d=ragam(mat("ny",(.2,.4,.1)),[(0.12,0.32,0.05),(0.28,0.48,0.09)])
    for i in range(12):
        f=i/12*6.283; r=rn(.75,.95); up=rn(.2,.45); V=[];F=[]
        for j in range(1,12):
            t=j/11; c=a+Vector((math.cos(f)*r*t,math.sin(f)*r*t,up*math.sin(t*2.1)-t*t*.62)); w=.2*math.sin(min(1,t*1.2+.12)*2.7)
            for s in (-1,1): e=Vector((-math.sin(f)*s,math.cos(f)*s,0)); k=len(V); V+=[c,c+Vector((math.cos(f),math.sin(f),0))*.045,c+e*w+Vector((0,0,-w*.75))]; F.append((k,k+1,k+2))
        obj("pelepah",V,F,d)
catat("nyiur",11,0,lambda:nyiur(11,0,1.9,-.35))
def rumah():
    p=Vector((0,0,0)); _a=set(sc.objects)
    for a in (-.4,.4):
        for b in (-.3,.3): kotak(p+Vector((a,b,-.02)),.06,.06,.34,kayu)
    kotak(p+Vector((0,0,.3)),1.06,.86,.05,kayu2); kotak(p+Vector((0,0.03,.35)),.9,.68,.52,bilik)
    for x in (-.45,-.15,.15,.45): kotak(p+Vector((x,-.315,.35)),.028,.02,.52,kayu)
    kotak(p+Vector((.0,-.32,.35)),.2,.03,.4,gelap); kotak(p+Vector((-.29,-.32,.52)),.15,.03,.16,gelap); kotak(p+Vector((.46,.02,.54)),.03,.16,.16,gelap); 
    for i in range(3): kotak(p+Vector((0,-.5-i*.07,.22-i*.09)),.26,.09,.03,kayu2)
    V=[(-.66,-.56,0),(.66,-.56,0),(.66,.6,0),(-.66,.6,0),(-.54,.02,.52),(.54,.02,.52)]; o=obj("atap",V,[(0,1,5,4),(2,3,4,5),(0,4,3),(1,2,5)],atap); o.location=p+Vector((0,0,.82)); s=o.modifiers.new("t","SOLIDIFY"); s.thickness=.05
    for i in range(9): x=-.6+i*.15; tabung(p+Vector((x,-.57,.85)),p+Vector((x*.84,.02,1.37)),.014,.014,kayu,5)
    ind=bpy.data.objects.new('induk',None); sc.collection.objects.link(ind)
    for o in set(sc.objects)-_a-{ind}: o.parent=ind
    ind.scale=(1.55,1.55,1.5); ind.location=P3(3,10,H(3,10)*TG)+Vector((-.05,.12,0)); bpy.context.view_layer.update()
catat("rumah",3,10,rumah)
# ---- Curug: mata air di puncak
p=P3(1,1,H(1,1)*TG)
for a,s in ((0,.34),(.9,.42),(1.7,.36),(2.5,.44),(3.3,.36),(4.0,.3)): salin(bt,p+Vector((math.cos(a)*.42,math.sin(a)*.42,.1)),(s*.7,s*.7,s*1.1))
o=obj("mata",[p+Vector((math.cos(i/18*6.283)*.33,math.sin(i/18*6.283)*.33,.10)) for i in range(18)],[tuple(range(18))],air)
# pagar pematang sawah
for y in (8,9,10):
    for k in (0,1):
        a=P3(9,y,H(9,y)*TG)+Vector((-.5,.5-k*.5,0)); tabung(a,a+Vector((0,0,.2)),.018,.015,kayu2,6)
# ---- Cahaya, kamera
w=bpy.data.worlds.new("w"); sc.world=w; w.use_nodes=True; w.node_tree.nodes["Background"].inputs[0].default_value=(0.50,0.68,0.95,1); w.node_tree.nodes["Background"].inputs[1].default_value=0.62
s=bpy.data.lights.new("s","SUN"); s.energy=4.6; s.angle=0.03; s.color=(1,0.88,0.68); so=bpy.data.objects.new("s",s); so.rotation_euler=(math.radians(50),0,math.radians(-28)); sc.collection.objects.link(so)
c=bpy.data.cameras.new("c"); c.type="ORTHO"; co=bpy.data.objects.new("c",c); e,a=math.radians(30),math.radians(-45); d=Vector((math.cos(e)*math.cos(a),math.cos(e)*math.sin(a),math.sin(e))); PX=UB/math.sqrt(2)
def kamera(tengah,W,Hh): co.location=tengah+d*60; co.rotation_euler=(math.radians(60),0,math.radians(45)); c.clip_end=200; c.ortho_scale=max(W,Hh)/PX; r.resolution_x=W; r.resolution_y=Hh
sc.collection.objects.link(co); sc.camera=co; r=sc.render; r.engine="CYCLES"; y=sc.cycles; y.device="CPU"; y.samples=SPP; y.use_denoising=True; y.max_bounces=4; r.film_transparent=True; r.filter_size=0.8; r.image_settings.color_mode="RGBA"; sc.view_settings.view_transform="AgX"; sc.view_settings.look="AgX - Punchy"; sc.view_settings.exposure=0.45
LB,TB=12*UB+72,1300; TENGAH=Vector((0,0,-0.75)); kamera(TENGAH,LB,TB)
def layar(p): q=Vector(p)-TENGAH; kanan=Vector((math.cos(math.radians(45)),math.sin(math.radians(45)),0)); atas=d.cross(kanan)*1; atas=Vector((-math.sin(e)*math.cos(a),-math.sin(e)*math.sin(a),math.cos(e))); return (round(LB/2+q.dot(kanan)*PX,1),round(TB/2-q.dot(atas)*PX,1))
def potret(n): r.filepath=f"{KE}/{n}.png"; bpy.ops.render.render(write_still=True)
if __name__=="__main__":
    lihat=lambda L,v:[setattr(o,"hide_render",not v) for o in L]
    json.dump({"W":LB,"H":TB,"ubin":UB,"tinggi":TINGGI,"jenis":JENIS,"titik":[[layar(P3(x,y,H(x,y)*TG)) for x in range(N)] for y in range(N)],"benda":{k:[v[0],v[1]] for k,v in TINGGIAN.items()}},open(f"{KE}/papan.json","w"))
    if BAGIAN in("semua","kering"): lihat(HIDUP,False); lihat(KERING,True); potret("kering")
    if BAGIAN in("semua","hijau"): lihat(HIDUP,True); lihat(KERING,False); potret("hijau")
    if BAGIAN in("semua","topeng"):
        y.samples=6; y.use_denoising=False; lihat(HIDUP,False); lihat(KERING,False)
        for k,(a,b,L) in TINGGIAN.items():
            for o in sc.objects:
                if o.type=="MESH": o.hide_render=o not in L
            potret("t_"+k)

    if BAGIAN in("semua","ubin"):
        for o in list(sc.objects):
            if o.type=="MESH": o.hide_render=True
        y.samples=16; y.use_denoising=False; r.filter_size=0.7; W0,H0=112,96
        gali=derau(mat("gali",(.3,.2,.1)),(0.13,0.075,0.04),(0.30,0.19,0.10),6); bibir=derau(mat("bibir",(.5,.4,.3)),(0.40,0.31,0.21),(0.66,0.55,0.38),7)
        def kisi(k,basah,fr):
            """k: bit 1 kanan(+x) 2 bawah(-y) 4 kiri(-x) 8 atas(+y)."""
            L=[]; n=28; V=[];F=[];M=[]; idx={}; lb=.19; DL=.20
            def jarak(u,v):
                a=math.hypot(u,v)-lb*1.12
                for b,(dx,dy) in enumerate(((1,0),(0,-1),(-1,0),(0,1))):
                    if k>>b&1: t=max(0,u*dx+v*dy); a=min(a,math.hypot(u-dx*min(t,.6),v-dy*min(t,.6))-lb)
                return a+noise.noise(Vector((u*5,v*5,k)))*.022*(max(abs(u),abs(v))<.44)
            for a in range(n+1):
                for c in range(n+1): u,v=c/n-.5,a/n-.5; q=jarak(u,v); z=-DL if q<-.045 else -DL*(1-(q+.045)/.055) if q<.01 else .045*max(0,1-abs(q-.035)/.035); V.append(Vector((u,v,z))); idx[(a,c)]=q
            for a in range(n):
                for c in range(n):
                    q=min(idx[(a,c)],idx[(a+1,c)],idx[(a,c+1)],idx[(a+1,c+1)])
                    if q<.05: i=a*(n+1)+c; F.append((i,i+1,i+n+2,i+n+1)); M.append(0 if q<-.005 else 1)
            L.append(obj("alur",V,F,[gali,bibir],True,M))
            if basah:
                V=[];F=[];M=[]
                for a in range(n):
                    for c in range(n):
                        u,v=(c+.5)/n-.5,(a+.5)/n-.5; q=jarak(u,v)
                        if q<.0: h=.5/n; b=len(V); V+=[Vector((u+e*h,v+g*h,-.055)) for e,g in ((-1,-1),(1,-1),(1,1),(-1,1))]; F.append((b,b+1,b+2,b+3)); ww=noise.noise(Vector((u*7+math.cos(fr/4*6.283)*.5,v*7+math.sin(fr/4*6.283)*.5,3))); M.append(1 if (ww>.34 or (q>-.035 and ww>-.05)) else 0)
                L.append(obj("airnya",V,F,[air,busa],False,M))
            return L
        def jepret(nm,L): potret(nm); [bpy.data.objects.remove(o) for o in L]
        kamera(Vector((0,0,0)),W0,H0)
        for k in range(16): jepret(f"u_g{k}",kisi(k,False,0))
        for k in range(16):
            for f in range(4): jepret(f"u_a{k}_{f}",kisi(k,True,f))
        for ar,(dx,dy) in (("x",(1,0)),("y",(0,-1))):
            for dh in (1,2,3):
                for f in range(4):
                    V=[];F=[];M=[]; h=dh*TG; nn=14; mm=int(10*dh)
                    for a in range(mm):
                        for c in range(nn):
                            t0=(c/nn-.5)*.36; t1=((c+1)/nn-.5)*.36; z0=-.05-h*a/mm; z1=-.05-h*(a+1)/mm; o0=.51+.05*math.sin(min(1,a/mm*3)*1.57); o1=.51+.05*math.sin(min(1,(a+1)/mm*3)*1.57); b=len(V)
                            for tt,oo,zz in ((t0,o0,z0),(t1,o0,z0),(t1,o1,z1),(t0,o1,z1)): V.append(Vector((dx*oo-dy*tt*0+(tt if dy else 0),dy*oo+(tt if dx else 0),zz)))
                            F.append((b,b+1,b+2,b+3)); q=noise.noise(Vector((c*.55,(a*.28-f*.7),dh)))+(.35 if a>mm-4 else 0); M.append(1 if q>.12 else 0)
                    jepret(f"u_j{ar}{dh}_{f}",[obj("jatuh",V,F,[air,busa],False,M)])
