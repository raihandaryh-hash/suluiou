# Tokoh papan: perbandingan badan khas JRPG taktik, empat arah hadap, tanpa wajah dan kepalanya terpisah dari badan.
import sys; KE=sys.argv[1]; SPP=int(sys.argv[2]); PILIH=sys.argv[3].split(",") if len(sys.argv)>3 else None
src=open("/home/claude/ufuk/seni/papan.py").read(); i=src.index("# ---- Bahan\n"); sys.argv=["x",KE,str(SPP)]; exec(src[:i])
from mathutils import Matrix, Quaternion
V3=lambda *a:Vector(a); hx=lambda h:tuple(((int(h[i:i+2],16)/255)**2.2) for i in (1,3,5))
def polos(w,k=.9): return mat("m"+str(w),hx(w),k)
def batik(a,b,c):
    m=mat("batik",hx(a)); nt=m.node_tree; t=nt.nodes.new("ShaderNodeTexCoord"); v=nt.nodes.new("ShaderNodeTexVoronoi"); v.inputs["Scale"].default_value=15; r=nt.nodes.new("ShaderNodeValToRGB"); r.color_ramp.interpolation="CONSTANT"; nt.links.new(t.outputs["Object"],v.inputs["Vector"]); nt.links.new(v.outputs["Distance"],r.inputs[0]); e=r.color_ramp.elements; e[0].color=(*hx(c),1); e[1].position=.55; e[1].color=(*hx(b),1); e.new(.28).color=(*hx(a),1); nt.links.new(r.outputs[0],nt.nodes["Principled BSDF"].inputs["Base Color"]); return m
AKAR=bpy.data.objects.new("akar",None); sc.collection.objects.link(AKAR); ISI=[]
def tmb(o): o.parent=AKAR; ISI.append(o); return o
def btg(p,q,r1,r2,m,ujung=True):
    tmb(tabung(p,q,r1,r2,m,16)); ujung and bl(q,r2*1.03,m)
def bl(p,s,m,rot=None,potong=None):
    bm=bmesh.new(); bmesh.ops.create_uvsphere(bm,u_segments=28,v_segments=18,radius=1)
    if potong is not None: bmesh.ops.delete(bm,geom=[v for v in bm.verts if v.co.z<potong],context="VERTS")
    me=bpy.data.meshes.new("b"); bm.to_mesh(me); bm.free(); me.materials.append(m); me.polygons.foreach_set("use_smooth",[True]*len(me.polygons)); o=bpy.data.objects.new("b",me); o.location=p; o.scale=s if isinstance(s,tuple) else (s,s,s); 
    if rot: o.rotation_euler=rot
    sc.collection.objects.link(o); return tmb(o)
def krc(p,r1,r2,h,m,rot=None,n=28):
    o=obj("k",[V3(math.cos(i/n*6.283)*r,math.sin(i/n*6.283)*r,z) for r,z in ((r1,0),(r2,h)) for i in range(n)],[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)]+[tuple(range(n-1,-1,-1)),tuple(range(n,2*n))],m,True); o.location=p
    if rot: o.rotation_euler=rot
    return tmb(o)
def tokoh(D,S):
    """D: rupa. S: sikap (condong, turun, kaki, lengan, alat). Menghadap +x."""
    for o in ISI: bpy.data.objects.remove(o)
    ISI.clear(); c=S.get("condong",0); tr=S.get("turun",0); s=D.get("s",1); K=polos(D["kulit"]); B=polos(D["baju"]); W=D["_bawah"]; gd=S.get("gerak",0)
    pg=V3(0,0,.36-tr); atas=lambda h,x=0,y=0:V3(pg.x+x*math.cos(c)+h*math.sin(c),y,pg.z+h*math.cos(c)-x*math.sin(c))
    for sd,a in ((1,S.get("ki",0)),(-1,S.get("ka",0))):
        y=sd*.062; lt=V3(math.sin(a)*.17+tr*.4,y,max(.13,pg.z-math.cos(a)*.17)); kk=V3(math.sin(a)*.32-(.02 if a<0 else 0),y,.04+(.05 if a<-.25 else 0)); btg(V3(0,y,pg.z),lt,.062,.055,W); btg(lt,kk,.052,.04,W if D.get("celana") else K); bl(kk+V3(.025,0,-.01),(.065,.042,.032),polos(D.get("sepatu",D["kulit"])))
    if not D.get("celana"): krc(V3(math.sin((S.get("ki",0)+S.get("ka",0))/2)*.05,0,pg.z-.25),.155+abs(S.get("ki",0)-S.get("ka",0))*.04,.115,.29,W)
    rt=(0,c,0); krc(atas(-.02),.125,.128,.17,B,rt); krc(atas(.14),.128,.105,.14,B,rt); bl(atas(.27),(.115,.125,.06),B)
    if D.get("sabuk"): krc(atas(-.03),.134,.134,.05,polos(D["sabuk"]),rt)
    if D.get("tepi"): krc(atas(-.05),.142,.136,.035,polos(D["tepi"]),rt)
    tg=[]
    for sd,(ay,bk,tk) in ((1,S.get("li",(.1,.25,.35))),(-1,S.get("la",(-.1,.25,.35)))):
        bh=atas(.25,0,sd*.125); sk=bh+V3(math.sin(ay+c)*.15,sd*math.sin(bk)*.09,-math.cos(ay+c)*.15); t=sk+V3(math.sin(ay+c+tk)*.145,sd*math.sin(bk)*.02,-math.cos(ay+c+tk)*.145); btg(bh,sk,.05,.043,B); btg(sk,t,.036,.031,K); bl(t,.04,K); tg.append(t)
    if D.get("ransel"): r=polos(D["ransel"]); bl(atas(.15,-.15),(.085,.12,.15),r,rt); bl(atas(.09,-.225),(.035,.075,.065),r,rt)
    n=S.get("tunduk",0); kp=atas(.53+S.get("angguk",0),.015); rk=(0,c*.4+n,0); q=Quaternion((0,1,0),c*.4+n); at=lambda x,y,z:kp+q@V3(x,y,z)
    R0=.155; bl(kp,(R0*.98,R0*.98,R0*1.02),K); A=polos(D["atas"]); t=D["tutup"]
    if t=="kerudung":
        bl(at(-.03,0,.012),(R0*1.17,R0*1.16,R0*1.17),A); bl(at(.075,0,-.005),(R0*.80,R0*.80,R0*.92),K); krc(at(-.035,0,-.24),.185,.135,.17,A,rk); bl(at(-.155,0,-.20),(.06,.10,.15),A,rk)
    if t in("rambut","ikat","sanggul"):
        bl(at(-.022,0,.03),(R0*1.1,R0*1.09,R0*1.05),A,rk,-.25); bl(at(-.075,0,-.03),(R0*.72,R0*.98,R0*.8),A,rk)
        if t=="ikat": krc(at(-.012,0,.045),R0*1.12,R0*1.08,.05,polos(D["ikat"]),rk); bl(at(-.185,0,.05),(.04,.05,.035),polos(D["ikat"]),rk)
        if t=="sanggul": bl(at(-.19,0,.02),(.07,.085,.075),A,rk)
        if t=="rambut": bl(at(.055,.045,.125),(.085,.06,.045),A,rk); bl(at(.05,-.05,.13),(.08,.06,.04),A,rk)
    if t=="peci": bl(at(-.03,0,-.0),(R0*1.03,R0*1.05,R0*.95),polos("#2a2028"),rk,-.1); krc(at(0,0,.075),R0*.98,R0*.9,.105,A,rk)
    if t=="caping": bl(at(-.03,0,0),(R0*1.03,R0*1.05,R0*.95),polos("#2a2028"),rk,-.1); o=krc(at(0,0,.075),.30,.012,.17,A,rk); krc(at(0,0,.066),.305,.30,.012,polos("#a8763c"),rk)
    if D.get("selempang"): o=krc(atas(.0),.132,.112,.30,polos(D["selempang"]),(0.55,c,0)); o.scale=(1.03,.62,1)
    if "alat" in S:
        p=(tg[0]+tg[1])/2; a=S["alat"]; u=V3(math.sin(a),0,math.cos(a)); btg(p-u*.16,p+u*.42,.016,.018,polos("#9a6b3c"),False); e=V3(math.cos(a),0,-math.sin(a)); h=p+u*.40; o=obj("mata",[h+e*x+V3(0,yy,0)+u*z for x,yy,z in ((-.03,-.03,.02),(-.03,.03,.02),(-.03,.03,-.03),(-.03,-.03,-.03),(.17,-.055,-.03),(.17,.055,-.03),(.175,.055,-.055),(.175,-.055,-.055))],[(0,1,2,3),(7,6,5,4),(0,4,5,1),(1,5,6,2),(2,6,7,3),(3,7,4,0)],polos("#aab0bb",.35)); tmb(o)
    if S.get("bawa")=="lentera": p=tg[1]; krc(p-V3(0,0,.13),.035,.035,.075,LEN); krc(p-V3(0,0,.055),.042,.02,.03,polos("#3a2433"))
    for o in ISI: o.matrix_parent_inverse=Matrix()
    AKAR.scale=(s*1.14,)*3
LEN=mat("len",(1,.7,.3)); LEN.node_tree.nodes["Principled BSDF"].inputs["Emission Color"].default_value=(1,.62,.2,1); LEN.node_tree.nodes["Principled BSDF"].inputs["Emission Strength"].default_value=3
JALAN=[]
for i in range(6): a=i/6*6.283; q=math.sin(a); JALAN.append(dict(ki=q*.62,ka=-q*.62,li=(-q*.6,.2,.5),la=(q*.6,.2,.5),condong=.07,turun=.012+.022*abs(math.sin(a)),angguk=.012*abs(math.cos(a))))
GALI=[dict(condong=-.05,li=(1.3,.05,.7),la=(1.1,.05,.8),alat=.1,ki=.25,ka=-.25),dict(condong=-.2,li=(2.3,.05,.6),la=(2.0,.05,.7),alat=-.75,ki=.3,ka=-.3,tunduk=-.15),dict(condong=.2,li=(1.6,.05,.3),la=(1.4,.05,.3),alat=1.0,ki=.38,ka=-.34,turun=.03),dict(condong=.5,li=(1.0,.05,.15),la=(.85,.05,.2),alat=1.95,ki=.45,ka=-.38,turun=.06,tunduk=.15),dict(condong=.4,li=(1.0,.05,.3),la=(.85,.05,.35),alat=1.75,ki=.42,ka=-.36,turun=.05,tunduk=.1)]
SIKAP={"diam":[dict(),dict(angguk=-.008,turun=.004)],"jalan":JALAN,"gali":GALI,"bicara":[dict(la=(1.0,.2,.7),tunduk=-.05),dict(la=(1.2,.25,.6),tunduk=.03)]}
RUPA={
 "eroh":dict(baju="#b5533c",tepi="#e9b872",kulit="#b87a50",tutup="kerudung",atas="#f0dcb0",batik=("#5a3a52","#2e2140","#d9a85c")),
 "w0":dict(baju="#3f7396",kulit="#c48a5e",tutup="peci",atas="#23293f",batik=("#7a3b34","#4c2228","#d8b070"),selempang="#d9a441"),
 "w1":dict(baju="#5f9250",kulit="#a86b46",tutup="caping",atas="#e8c176",celana="#5a4632",sabuk="#c8402f"),
 "w2":dict(baju="#c9803c",kulit="#a86b46",tutup="ikat",atas="#2b2430",ikat="#a3322b",celana="#3d3a4a",s=1.04),
 "w3":dict(baju="#8a8fa3",kulit="#c48a5e",tutup="peci",atas="#4a2a26",batik=("#355a52","#1f3a38","#cfc08a")),
 "ibu":dict(baju="#4f8f8a",tepi="#f0dcb0",kulit="#b87a50",tutup="kerudung",atas="#c76b57",batik=("#7a5a34","#3f2c24","#e6c98c"),s=.98),
 "anak":dict(baju="#e07a9a",kulit="#b87a50",tutup="sanggul",atas="#2b2430",batik=("#6a4a8a","#3f2c5c","#f0c0d0"),s=.78),
 "aku":dict(baju="#f7f3e8",kulit="#c48a5e",tutup="rambut",atas="#1f2030",celana="#2c3a5c",ransel="#d9392b",sepatu="#f4f1e6",s=.96)}
AKSI={"eroh":["diam","jalan","gali","bicara"],"aku":["diam","jalan","gali","bicara"],"anak":["diam","jalan"],"ibu":["diam","bicara"]}
w=bpy.data.worlds.new("w"); sc.world=w; w.use_nodes=True; w.node_tree.nodes["Background"].inputs[0].default_value=(0.60,0.72,0.95,1); w.node_tree.nodes["Background"].inputs[1].default_value=0.85
sl=bpy.data.lights.new("s","SUN"); sl.energy=4.4; sl.angle=0.05; sl.color=(1,0.90,0.74); so=bpy.data.objects.new("s",sl); so.rotation_euler=(math.radians(50),0,math.radians(-28)); sc.collection.objects.link(so)
c0=bpy.data.cameras.new("c"); co=bpy.data.objects.new("c",c0); sc.collection.objects.link(co); sc.camera=co; r=sc.render; r.engine="CYCLES"; yy=sc.cycles; yy.device="CPU"; yy.samples=SPP; yy.use_denoising=False; yy.max_bounces=3; r.film_transparent=True; r.filter_size=0.7; r.image_settings.color_mode="RGBA"; sc.view_settings.view_transform="AgX"; sc.view_settings.look="AgX - Punchy"; sc.view_settings.exposure=0.5; r.use_persistent_data=True
e,a=math.radians(30),math.radians(-45); d=Vector((math.cos(e)*math.cos(a),math.cos(e)*math.sin(a),math.sin(e))); PX=UB/math.sqrt(2); U=128
def iso(): c0.type="ORTHO"; co.location=Vector((0,0,.55))+d*20; co.rotation_euler=(math.radians(60),0,math.radians(45)); c0.ortho_scale=U/PX; r.resolution_x=r.resolution_y=U
HADAP={"tg":0,"bd":-90,"bl":90,"ut":180}   # layar: tg=kanan-bawah (+x), bd=kiri-bawah (-y), bl=kanan-atas (+y), ut=kiri-atas (-x)
os.makedirs(KE,exist_ok=True)
for nm,D in RUPA.items():
    if PILIH and nm not in PILIH: continue
    D["_bawah"]=polos(D["celana"]) if D.get("celana") else batik(*D["batik"]); iso(); yy.samples=SPP
    for ak in ([] if os.environ.get("POTRET") else AKSI.get(nm,["diam","jalan","gali"])):
        for i,S in enumerate(SIKAP[ak]):
            tokoh(D,S)
            for h,g in HADAP.items(): AKAR.rotation_euler=(0,0,math.radians(g)); r.filepath=f"{KE}/{nm}_{ak}{i}_{h}.png"; bpy.ops.render.render(write_still=True)
    # potret untuk kotak bicara
    tokoh(D,dict(la=(.1,.2,.4))); AKAR.rotation_euler=(0,0,0); c0.type="PERSP"; c0.lens=72; co.location=Vector((1.5,-1.15,1.12)); co.rotation_euler=((Vector((0,.0,.86))*D.get("s",1)-co.location).to_track_quat("-Z","Y")).to_euler(); r.resolution_x=r.resolution_y=320; yy.samples=SPP*3; r.filepath=f"{KE}/{nm}_potret.png"; bpy.ops.render.render(write_still=True)
print("LAYAR",(U/2,U/2+0.55*math.cos(e)*PX))
