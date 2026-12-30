import sys; exec(open("/home/claude/ufuk/seni/langit.py").read().replace('if __name__=="__main__": pass',''))
import os, time; LAPIS=os.environ.get('LAPIS','semua'); T0=time.time(); rn=lambda a,b:R.uniform(a,b)
KABUT=(0.66,0.80,0.90)
def berkabut(m,D=9500,maks=0.9):
    """Udara di antara mata dan benda: makin jauh makin menyatu dengan langit."""
    nt=m.node_tree; o=nt.nodes["Material Output"]; s=o.inputs["Surface"].links[0].from_socket; c=nt.nodes.new("ShaderNodeCameraData"); k=nt.nodes.new("ShaderNodeMath"); k.operation="DIVIDE"; k.inputs[1].default_value=-D; e=nt.nodes.new("ShaderNodeMath"); e.operation="EXPONENT"; q=nt.nodes.new("ShaderNodeMath"); q.operation="SUBTRACT"; q.inputs[0].default_value=1; z=nt.nodes.new("ShaderNodeMath"); z.operation="MULTIPLY"; z.inputs[1].default_value=maks; em=nt.nodes.new("ShaderNodeEmission"); em.inputs[0].default_value=(*KABUT,1); em.inputs[1].default_value=0.8; x=nt.nodes.new("ShaderNodeMixShader")
    nt.links.new(c.outputs["View Distance"],k.inputs[0]); nt.links.new(k.outputs[0],e.inputs[0]); nt.links.new(e.outputs[0],q.inputs[1]); nt.links.new(q.outputs[0],z.inputs[0]); nt.links.new(z.outputs[0],x.inputs[0]); nt.links.new(s,x.inputs[1]); nt.links.new(em.outputs[0],x.inputs[2]); nt.links.new(x.outputs[0],o.inputs["Surface"]); return m
def ragam(m,C,sumber="Random"):
    """Warna yang berbeda sedikit di tiap salinan."""
    nt=m.node_tree; i=nt.nodes.new("ShaderNodeObjectInfo"); r=nt.nodes.new("ShaderNodeValToRGB"); nt.links.new(i.outputs[sumber],r.inputs[0]); e=r.color_ramp.elements; e[0].color=(*C[0],1); e[1].color=(*C[-1],1); 
    for j,c in enumerate(C[1:-1]): e.new((j+1)/(len(C)-1)).color=(*c,1)
    nt.links.new(r.outputs[0],nt.nodes["Principled BSDF"].inputs["Base Color"]); return m
def tembus(m,k=0.35): m.node_tree.nodes["Principled BSDF"].inputs["Transmission Weight"].default_value=0; m.node_tree.nodes["Principled BSDF"].inputs["Subsurface Weight"].default_value=0; return m
# ---- Bukit tempat kita berdiri
jalur=lambda y: 0.9*math.sin(y*0.16+0.4)+0.02*y-0.4
def bukit(x,y):
    n=noise.noise(Vector((x*0.05,y*0.05,1)))*1.6+noise.noise(Vector((x*0.21,y*0.21,5)))*0.32; dasar=15-0.0062*max(0,y)**2-0.02*y; dasar+= 0.0075*max(0,abs(x)-5)**1.7*(1 if x<0 else 0.75)*max(0,1-y/60); return dasar+n*min(1,0.35+abs(x-jalur(y))*0.2)-0.16*math.exp(-((x-jalur(y))/0.62)**2)
V=[];F=[];nx,ny=220,260
for j in range(ny):
    y=-6+72*(j/(ny-1))**1.35
    for i in range(nx): x=(i/(nx-1)*2-1)*(16+y*0.95); V.append((x,y,bukit(x,y)))
for j in range(ny-1):
    for i in range(nx-1): a=j*nx+i; F.append((a,a+1,a+nx+1,a+nx))
tanah=mat("tanah",(0.16,0.27,0.07)); O=objek("bukit",V,F,tanah); at=O.data.color_attributes.new("w","FLOAT_COLOR","POINT")
for i,(x,y,z) in enumerate(V):
    k=math.exp(-((x-jalur(y))/0.55)**4); n=0.5+noise.noise(Vector((x*0.6,y*0.6,9)))*0.5; h=(0.11+0.08*n,0.22+0.11*n,0.045); t=(0.46+0.1*n,0.36+0.08*n,0.24); at.data[i].color=(*[a*(1-k)+b*k for a,b in zip(h,t)],1)
nt=tanah.node_tree; a=nt.nodes.new("ShaderNodeVertexColor"); a.layer_name="w"; nt.links.new(a.outputs[0],nt.nodes["Principled BSDF"].inputs["Base Color"])
# ---- Rumput dan bunga
def rumpun(nama,n,t,m,lebar=0.012,sebar=0.12):
    V=[];F=[]
    for _ in range(n):
        a=rn(0,6.28); x,y=rn(-sebar,sebar),rn(-sebar,sebar); h=t*rn(0.55,1.1); l=h*rn(0.12,0.55); dx,dy=math.cos(a),math.sin(a); k=len(V)
        for s in range(4): q=s/3; w=lebar*(1-q*0.95); cx,cy,cz=x+dx*l*q*q,y+dy*l*q*q,h*q*(1-0.12*q); V+=[(cx-dy*w,cy+dx*w,cz),(cx+dy*w,cy-dx*w,cz)]
        F+=[(k+2*s,k+2*s+1,k+2*s+3,k+2*s+2) for s in range(3)]
    me=bpy.data.meshes.new(nama); me.from_pydata(V,[],F); me.materials.append(m); return me
hijau=ragam(mat("rumput",(0.2,0.4,0.08),0.8),[(0.10,0.24,0.04),(0.19,0.36,0.06),(0.33,0.47,0.09),(0.46,0.50,0.14)]); RP=[rumpun(f"r{i}",20,0.34,hijau) for i in range(5)]
def taruh(me,x,y,s,rz=None,z=None):
    o=bpy.data.objects.new(me.name,me); o.location=(x,y,(bukit(x,y) if z is None else z)-0.01); o.rotation_euler=(rn(-.12,.12),rn(-.12,.12),rn(0,6.28) if rz is None else rz); o.scale=(s,s,s*rn(0.85,1.2)); sc.collection.objects.link(o); return o
def bunga(nama,kelopak,n,r,tangkai,wk,pusat=(0.85,0.55,0.05),mangkuk=0.25,banyak=1,lebar=0.42):
    mk=mat(nama+"k",wk,0.7); mp=mat(nama+"p",pusat,0.9); mt=mat(nama+"t",(0.14,0.3,0.06),0.9); V=[];F=[];M=[]
    for b in range(banyak):
        ox,oy=(rn(-1,1)*r*2.4,rn(-1,1)*r*2.4) if banyak>1 else (0,0); h=tangkai*rn(0.8,1.1); tx,ty=rn(-.35,.35),rn(-.5,.1); k=len(V); w=0.005; V+=[(-w,0,0),(w,0,0),(ox+w,oy,h),(ox-w,oy,h),(0,-w,0),(0,w,0),(ox,oy+w,h),(ox,oy-w,h)]; F+=[(k,k+1,k+2,k+3),(k+4,k+5,k+6,k+7)]; M+=[1,1]
        P=lambda x,y,z:(ox+x,oy+y*math.cos(ty)-z*math.sin(ty),h+y*math.sin(ty)+z*math.cos(ty)+x*tx)
        for i in range(n):
            a=i/n*6.283; c,s=math.cos(a),math.sin(a); k=len(V); wd=r*lebar*3.2/n*1.6; V+=[P(c*r*.12,s*r*.12,0),P(c*r*.6-s*wd,s*r*.6+c*wd,r*mangkuk*.6),P(c*r,s*r,r*mangkuk),P(c*r*.6+s*wd,s*r*.6-c*wd,r*mangkuk*.6)]; F.append((k,k+1,k+2,k+3)); M.append(0)
        k=len(V); q=r*0.24; V.append(P(0,0,q*.9)); V+=[P(math.cos(i/8*6.283)*q,math.sin(i/8*6.283)*q,q*.25) for i in range(8)]; F+=[(k,k+1+i,k+1+(i+1)%8) for i in range(8)]; M+=[2]*8
    me=bpy.data.meshes.new(nama); me.from_pydata(V,[],F); [me.materials.append(x) for x in (mk,mt,mp)]; me.polygons.foreach_set("material_index",M); return me
BG={"putih":[bunga(f"p{i}",9,9,0.055,rn(.22,.36),(0.92,0.92,0.88)) for i in range(3)],"kuning":[bunga(f"k{i}",10,10,0.062,rn(.26,.42),(0.95,0.58,0.03),(0.55,0.25,0.02)) for i in range(3)],"biru":[bunga(f"b{i}",6,6,0.062,rn(.2,.34),(0.09,0.17,0.78),(0.9,0.85,0.5),0.75) for i in range(3)],"edel":[bunga(f"e{i}",7,7,0.026,rn(.26,.36),(0.95,0.93,0.82),(0.8,0.6,0.2),0.3,9) for i in range(3)],"merah":[bunga(f"m{i}",7,7,0.05,rn(.24,.36),(0.85,0.07,0.04),(0.2,0.1,0.05),0.5) for i in range(2)]}
n=0
while n<13500:
    y=1.0+46*R.random()**2.1; x=(R.random()*2-1)*(3.2+y*0.95); d=abs(x-jalur(y))
    if d<0.42+0.2*R.random(): continue
    taruh(R.choice(RP),x,y,rn(0.7,1.25)*(1+y*0.02)); n+=1
n=0
while n<3400:
    y=1.5+34*R.random()**1.9; x=(R.random()*2-1)*(2.6+y*0.85); d=abs(x-jalur(y)); q=noise.noise(Vector((x*0.35,y*0.3,3))); q2=noise.noise(Vector((x*0.3,y*0.35,40)))
    if d<0.6: continue
    j="biru" if q>0.22 else "kuning" if q<-0.24 else "edel" if q2>0.18 else "merah" if q2<-0.34 else "putih"
    if R.random()<0.25: j=R.choice(["putih","kuning","putih","edel"])
    taruh(R.choice(BG[j]),x,y,rn(0.85,1.5)); n+=1
import bmesh
bm=bmesh.new(); bmesh.ops.create_icosphere(bm,subdivisions=3,radius=1); 
for v in bm.verts: v.co*=1+0.22*noise.noise(v.co*1.3)+0.07*noise.noise(v.co*4)
bt=bpy.data.meshes.new("batu"); bm.to_mesh(bt); bm.free(); bt.materials.append(ragam(mat("batu",(0.5,0.47,0.42),0.95),[(0.36,0.34,0.32),(0.62,0.58,0.51)]))
for i in range(150): y=1.8+30*R.random()**1.5; x=jalur(y)+rn(-0.62,0.62); s=rn(0.04,0.15); o=taruh(bt,x,y,s); o.scale=(s*rn(1,1.7),s,s*0.5)
for x,y,s in ((-4.6,7.5,0.75),(-3.8,8.2,0.42),(5.4,9.5,0.95),(6.5,9,0.55),(3.1,5.2,0.3),(-9,15,1.3)): o=taruh(bt,x,y,s); o.scale=(s*1.3,s,s*0.75)
DEPAN=set(sc.objects)
# ---- Danau
air=mat("air",(0.03,0.10,0.14),0.035); air.node_tree.nodes["Principled BSDF"].inputs["Specular IOR Level"].default_value=0.9; nt=air.node_tree; nz=nt.nodes.new("ShaderNodeTexNoise"); mp=nt.nodes.new("ShaderNodeMapping"); g=nt.nodes.new("ShaderNodeNewGeometry"); mp.inputs["Scale"].default_value=(0.02,0.11,1); bp=nt.nodes.new("ShaderNodeBump"); bp.inputs["Strength"].default_value=0.05; bp.inputs["Distance"].default_value=1.0; nt.links.new(g.outputs["Position"],mp.inputs[0]); nt.links.new(mp.outputs[0],nz.inputs[0]); nt.links.new(nz.outputs[0],bp.inputs["Height"]); nt.links.new(bp.outputs[0],nt.nodes["Principled BSDF"].inputs["Normal"]); berkabut(air,16000,0.8); objek("air",[(-26000,20,0),(26000,20,0),(26000,30000,0),(-26000,30000,0)],[(0,1,2,3)],air,False)
# ---- Sawah berundak dan bukit di seberang
def undak(nama,cx,cy,rx,ry,tinggi,benih,langkah,n=230):
    V=[];F=[];tz=[]
    for j in range(n):
        for i in range(n):
            u,v=i/(n-1)*2-1,j/(n-1)*2-1; d=u*u+v*v; h=max(0,1-d)**0.8; q=h*tinggi*(0.72+0.5*noise.noise(Vector((u*1.9,v*1.9,benih))))+(noise.noise(Vector((u*5,v*5,benih+3)))*tinggi*0.09 if h>0 else 0)-1.2; k=q/langkah; f=k-math.floor(k); z=(math.floor(k)+max(0,(f-0.8)/0.2)**0.7)*langkah if q>0 else q; V.append((cx+u*rx,cy+v*ry,z)); tz.append((f,q))
    for j in range(n-1):
        for i in range(n-1): a=j*n+i; F.append((a,a+1,a+n+1,a+n))
    m=mat(nama,(0.3,0.45,0.1),0.85); o=objek(nama,V,F,m,False); c=o.data.color_attributes.new("w","FLOAT_COLOR","POINT")
    for i,(f,q) in enumerate(tz):
        l=int(q/langkah); r=noise.noise(Vector((V[i][0]*0.02,l*3.1,benih)))*0.5+0.5; w=(0.10,0.21,0.05) if f>0.8 else [(0.42,0.55,0.10),(0.27,0.46,0.09),(0.62,0.62,0.18),(0.20,0.38,0.09)][int(r*3.99)]; 
        if q>tinggi*0.7: w=(0.12,0.26,0.08)
        c.data[i].color=(*w,1)
    a=m.node_tree.nodes.new("ShaderNodeVertexColor"); a.layer_name="w"; m.node_tree.links.new(a.outputs[0],m.node_tree.nodes["Principled BSDF"].inputs["Base Color"]); berkabut(m); return V
UA=undak("undakA",-330,520,300,260,88,1,3.4); UB=undak("undakB",470,760,420,300,120,5,4.2); undak("undakC",-900,1500,700,420,210,8,7,160); undak("undakD",1500,2100,1100,500,300,12,10,160)
# ---- Gunung api
def gunung(nama,cx,cy,r,h,benih,kawah,w1,w2,n=200):
    V=[];F=[]
    for j in range(n):
        for i in range(n):
            u,v=i/(n-1)*2-1,j/(n-1)*2-1; d=math.hypot(u,v); a=math.atan2(v,u); z=h*max(0,1-d)**1.75; z+=h*0.05*noise.noise(Vector((math.cos(a)*5,math.sin(a)*5,benih)))*min(1,d*5)*max(0,1-d)*3; z+=h*0.035*noise.noise(Vector((u*7,v*7,benih)))*max(0,1-d)
            if d<kawah: z=h*max(0,1-kawah)**1.75-h*0.05*(1-d/kawah)-(h*0.05 if v<0 and abs(u)<kawah*0.6 else 0)
            V.append((cx+u*r,cy+v*r,z-4))
    for j in range(n-1):
        for i in range(n-1): a=j*n+i; F.append((a,a+1,a+n+1,a+n))
    m=mat(nama,w1); o=objek(nama,V,F,m); c=o.data.color_attributes.new("w","FLOAT_COLOR","POINT")
    for i,p in enumerate(V): q=min(1,max(0,(p[2]/h-0.32+noise.noise(Vector((p[0]*0.004,p[1]*0.004,2)))*0.2)*2.4)); c.data[i].color=(*[a*(1-q)+b*q for a,b in zip(w1,w2)],1)
    a=m.node_tree.nodes.new("ShaderNodeVertexColor"); a.layer_name="w"; m.node_tree.links.new(a.outputs[0],m.node_tree.nodes["Principled BSDF"].inputs["Base Color"]); berkabut(m,12500,0.8)
gunung("gunungA",-1500,6600,3500,1950,3,0.05,(0.07,0.19,0.09),(0.40,0.30,0.27)); gunung("gunungB",-6200,8900,3600,1250,9,0.03,(0.13,0.27,0.16),(0.3,0.34,0.32)); gunung("gunungC",3900,9400,3600,1050,14,0.03,(0.13,0.27,0.16),(0.3,0.34,0.32))
# ---- Pohon: flamboyan, dan hijau
def pohon(nama,W,payung=1.0,n=15000,ub=0.092):
    kulit=mat(nama+"b",(0.20,0.13,0.09)); d=ragam(mat(nama+"d",W[0],0.75),W); V=[];F=[];M=[]; ujung=[]
    def ranting(p,a,l,r,k):
        q=p+a*l; z=a.to_track_quat("Z","Y"); b=len(V)
        for s,(c,rr) in enumerate(((p,r),(q,r*0.66))): V.extend([tuple(c+z@Vector((math.cos(i/7*6.283)*rr,math.sin(i/7*6.283)*rr,0))) for i in range(7)])
        F.extend([(b+i,b+(i+1)%7,b+7+(i+1)%7,b+7+i) for i in range(7)]); M.extend([0]*7)
        if k==0: ujung.append(q); return
        for _ in range(3): ranting(q,(a+Vector((rn(-1,1),rn(-1,1),rn(-0.1,0.55)/payung))*0.85).normalized(),l*rn(0.62,0.86),r*0.6,k-1)
    ranting(Vector((0,0,0)),Vector((0.08,0,1)).normalized(),1.5,0.2,3)
    for i in range(n):
        c=ujung[i%len(ujung)]+Vector((R.gauss(0,0.46),R.gauss(0,0.46),R.gauss(0,0.22)+0.1)); a=Vector((R.gauss(0,1),R.gauss(0,1),R.gauss(0.6,0.7))).normalized(); q=a.to_track_quat("Z","Y"); k=len(V); s=ub*rn(0.6,1.25); V.extend([tuple(c+q@Vector(p)) for p in ((-s,0,0),(0,-s*.6,0),(s,0,s*.25),(0,s*.6,0))]); F.append((k,k+1,k+2,k+3)); M.append(1)
    me=bpy.data.meshes.new(nama); me.from_pydata(V,[],F); me.materials.append(berkabut(kulit)); me.materials.append(berkabut(d)); me.polygons.foreach_set("material_index",M); return me
api=[pohon(f"api{i}",[(0.62,0.05,0.02),(0.86,0.13,0.02),(0.95,0.30,0.03)],1.5) for i in range(2)]; hj=[pohon(f"hj{i}",[(0.08,0.19,0.04),(0.16,0.32,0.06),(0.30,0.42,0.08)],0.9) for i in range(2)]; ksg=[pohon("ksg",[(0.75,0.42,0.04),(0.85,0.55,0.08)],1.2)]
_n=set(sc.objects); taruh(api[0],12.6,21,1.5,1.0); taruh(hj[0],-21,30,1.7); taruh(hj[1],-27,34,1.9); taruh(ksg[0],19.5,29,1.35); taruh(api[1],25,36,1.5); DEPAN|=set(sc.objects)-_n
def tebar(V,n,C,s0,s1,zmin):
    k=0
    while k<n:
        x,y,z=R.choice(V)
        if z<zmin or z>70 or y>850: continue
        o=taruh(R.choice(C),x,y,rn(s0,s1),z=z-0.2); k+=1
tebar(UA,70,hj+hj+api+ksg,2.2,4.2,1); tebar(UB,90,hj+hj+api+ksg,2.6,5,1)
# ---- Rumah panggung dan dermaga
kayu=berkabut(mat("kayu",(0.42,0.25,0.12))); atap=berkabut(mat("atap",(0.36,0.12,0.07))); bilik=berkabut(mat("bilik",(0.72,0.55,0.32)))
def kotak(x,y,z,a,b,c,m,rz=0):
    P=[(i*a/2,j*b/2,k*c) for k in (0,1) for i,j in ((-1,-1),(1,-1),(1,1),(-1,1))]; o=objek("k",P,[(0,1,2,3),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],m,False); o.location=(x,y,z); o.rotation_euler=(0,0,rz); return o
def rumah(x,y,z,s,rz):
    q=lambda a,b:(x+(a*math.cos(rz)-b*math.sin(rz))*s,y+(a*math.sin(rz)+b*math.cos(rz))*s)
    for a in (-1.6,0,1.6):
        for b in (-1,1): X,Y=q(a,b); kotak(X,Y,z-2*s,0.16*s,0.16*s,3*s,kayu,rz)
    kotak(x,y,z+0.9*s,4*s,2.8*s,0.14*s,kayu,rz); kotak(x,y,z+1.0*s,3.4*s,2.2*s,1.5*s,bilik,rz); X,Y=q(0,-1.12); kotak(X,Y,z+1.0*s,0.7*s,0.06*s,1.2*s,kayu,rz)
    P=[(-2.3,-1.9,0),(2.3,-1.9,0),(2.3,1.9,0),(-2.3,1.9,0),(-1.8,0,1.6),(1.8,0,1.6)]; o=objek("atap",[(a*s,b*s,c*s) for a,b,c in P],[(0,1,5,4),(2,3,4,5),(0,4,3),(1,2,5)],atap,False); o.location=(x,y,z+2.4*s); o.rotation_euler=(0,0,rz)
def z_di(V,x,y): return min(V,key=lambda p:(p[0]-x)**2+(p[1]-y)**2)[2]
for x,y,s,rz in ((-215,372,4.2,0.3),(-245,395,3.6,-0.2),(-190,405,3.8,0.6),(-268,430,3.6,0.1),(-150,372,3.6,0.5)): rumah(x,y,z_di(UA,x,y),s,rz)
for x,y,s,rz in ((300,560,4.6,-0.3),(338,585,4.2,0.2),(262,575,4,0.4)): rumah(x,y,z_di(UB,x,y),s,rz)
def tabung(p,q,r1,r2,m,n=14):
    p,q=Vector(p),Vector(q); z=(q-p).to_track_quat('Z','Y'); V=[tuple(c+z@Vector((math.cos(i/n*6.283)*r,math.sin(i/n*6.283)*r,0))) for c,r in ((p,r1),(q,r2)) for i in range(n)]; return objek('t',V,[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)]+[tuple(range(n-1,-1,-1)),tuple(range(n,2*n))],m)
# ---- Perahu kecil di danau, dan jejaknya
for x,y,s in ((14,170,1.5),(-38,250,1.6),(72,330,1.8)):
    P=[(-2.6,0,.75),(-1.6,-.5,.35),(1.6,-.5,.35),(2.6,0,.75),(1.6,.5,.35),(-1.6,.5,.35),(-1.5,0,-.05),(1.5,0,-.05)]; o=objek("perahu",[(a*s,b*s,c*s) for a,b,c in P],[(0,1,6),(1,2,7,6),(2,3,7),(3,4,7),(4,5,6,7),(5,0,6)],kayu,False); o.location=(x,y,0.1); o.rotation_euler=(0,0,rn(-.4,.4)); kotak(x,y,0.2,0.35*s,0.3*s,1.25*s,atap)
zq=lambda y: 0.9
for i in range(16): kotak(0.6+rn(-.03,.03),49+i*1.15,1.05,2.3,0.95,0.12,kayu)
for i in range(5):
    for q in (-1,1): kotak(0.6+q*1.1,50+i*4,-1,0.2,0.2,2.9,kayu)
P=[(-3.4,0,1.15),(-2,-.75,.6),(2,-.75,.6),(3.4,0,1.15),(2,.75,.6),(-2,.75,.6),(-1.8,0,-.1),(1.8,0,-.1)]; o=objek("perahuku",P,[(0,1,6),(1,2,7,6),(2,3,7),(3,4,7),(4,5,6,7),(5,0,6)],mat("perahuku",(0.80,0.10,0.05)),False); o.location=(3.6,63,0.1); o.rotation_euler=(0,0,1.35)
o=objek("layar",[(0,-.05,1),(0,-.05,6.4),(0,2.5,1.6)],[(0,1,2)],mat("layar",(0.95,0.9,0.78)),False); o.location=(3.6,63,0.1); tabung((3.6,62.95,0.4),(3.6,62.95,6.7),.06,.04,kayu)
# ---- Anak itu: membelakangi kita, ransel merah, menghadap ufuk
def tabung(p,q,r1,r2,m,n=14):
    p,q=Vector(p),Vector(q); z=(q-p).to_track_quat("Z","Y"); V=[tuple(c+z@Vector((math.cos(i/n*6.283)*r,math.sin(i/n*6.283)*r,0))) for c,r in ((p,r1),(q,r2)) for i in range(n)]; return objek("t",V,[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)]+[tuple(range(n-1,-1,-1)),tuple(range(n,2*n))],m)
def bola(p,s,m):
    bm=bmesh.new(); bmesh.ops.create_uvsphere(bm,u_segments=24,v_segments=16,radius=1); me=bpy.data.meshes.new("b"); bm.to_mesh(me); bm.free(); me.materials.append(m); me.polygons.foreach_set("use_smooth",[True]*len(me.polygons)); o=bpy.data.objects.new("b",me); o.location=p; o.scale=s if isinstance(s,tuple) else (s,s,s); sc.collection.objects.link(o); return o
_n=set(sc.objects); ay=15.5; ax=jalur(ay); az=bukit(ax,ay); kln=mat("celana",(0.07,0.10,0.22)); bj=mat("baju",(0.93,0.91,0.86)); kl=mat("kulit",(0.42,0.22,0.12)); rb=mat("rambut",(0.02,0.018,0.022),0.6); ran=mat("ransel",(0.78,0.05,0.035),0.7); sp=mat("sepatu",(0.9,0.9,0.88))
P=lambda x,y,z:(ax+x,ay+y,az+z)
for s,d in ((-1,0.0),(1,0.14)): tabung(P(s*.09,d,.06),P(s*.075,d*.3,.78),.062,.085,kln); bola(P(s*.09,d+.04,.05),(.06,.12,.055),sp)
tabung(P(0,0,.74),P(0,.02,1.24),.16,.19,bj); bola(P(0,.02,1.24),(.19,.13,.09),bj); bola(P(0,-.17,1.03),(.165,.12,.235),ran); bola(P(0,-.27,.95),(.11,.05,.11),ran)
for s in (-1,1): tabung(P(s*.2,.02,1.25),P(s*.27,.02,.98),.058,.05,bj); tabung(P(s*.27,.02,.98),P(s*.22,-.06 if s>0 else .06,.78),.042,.036,kl)
bola(P(0,.02,1.52),(.115,.125,.135),kl); bola(P(0,-.008,1.55),(.128,.135,.13),rb)
DEPAN|=set(sc.objects)-_n
# ---- Langit raksasa
awan("a",(5600,15500,1300),12500,9800,3,52,condong=0.2); awan("b",(-9800,15000,900),11500,3000 if not TEGAK else 7000,5,50,condong=-0.2); awan("c",(-1200,19000,1400),11000,4600,9,64); awan("d",(12800,17000,1300),9000,5200,21,58);
berkabut(putih,36000,0.62)
w=bpy.data.worlds.new("w"); sc.world=w; w.use_nodes=True; nt=w.node_tree; bg=nt.nodes["Background"]; tc=nt.nodes.new("ShaderNodeTexCoord"); sx=nt.nodes.new("ShaderNodeSeparateXYZ"); cr=nt.nodes.new("ShaderNodeValToRGB"); nt.links.new(tc.outputs["Generated"],sx.inputs[0]); nt.links.new(sx.outputs["Z"],cr.inputs[0]); nt.links.new(cr.outputs[0],bg.inputs[0]); e=cr.color_ramp.elements; e[0].position=0.0; e[0].color=(1.0,0.86,0.66,1); e[1].position=0.62; e[1].color=(0.045,0.19,0.52,1)
for p,c in ((0.05,(0.86,0.90,0.86)),(0.14,(0.50,0.74,0.90)),(0.32,(0.17,0.45,0.78))): e.new(p).color=(*c,1)
bg.inputs[1].default_value=0.85
s=bpy.data.lights.new("s","SUN"); s.energy=6.0; s.angle=0.015; s.color=(1,0.83,0.58); so=bpy.data.objects.new("s",s); so.rotation_euler=(math.radians(60),0,math.radians(-66)); sc.collection.objects.link(so)
c=bpy.data.cameras.new("c"); c.clip_end=90000; c.clip_start=0.05; c.sensor_fit="VERTICAL"; c.sensor_height=24; c.lens=15 if TEGAK else 18.5; co=bpy.data.objects.new("c",c); co.location=(0.1,0,bukit(0,0)+1.75); co.rotation_euler=(math.radians(101 if TEGAK else 101),0,math.radians(-2)); sc.collection.objects.link(co); sc.camera=co
r=sc.render; r.engine="CYCLES"; y=sc.cycles; y.device="CPU"; y.samples=SPP; y.use_denoising=True; y.max_bounces=4; y.diffuse_bounces=2; y.use_adaptive_sampling=True; r.resolution_x=W; r.resolution_y=H; r.use_persistent_data=False; sc.view_settings.view_transform="AgX"; sc.view_settings.look="AgX - Punchy"; sc.view_settings.exposure=0.62; r.filepath=OUT
if LAPIS!="semua":
    for o in sc.objects:
        if o.type=="MESH": o.hide_render=(o in DEPAN)!=(LAPIS=="depan")
    r.film_transparent=LAPIS=='depan'; r.image_settings.color_mode='RGBA'
print("siap",time.time()-T0,len(sc.objects)); bpy.ops.render.render(write_still=True); print("selesai",time.time()-T0)
