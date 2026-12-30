# Dari potretan Blender ke gambar siap pakai: warna akhir, sapuan kuas, garis tepi tokoh, dan lembar gambar.
import sys, json, glob, os; import numpy as np; from PIL import Image, ImageFilter; from scipy import ndimage as nd
A="/home/claude/ufuk/main/public/a/"; D="/home/claude/ufuk/main/src/data/"; B="/tmp/papan/"; os.makedirs(A,exist_ok=True); apa=sys.argv[1:] or ["papan","hero"]
def warna(a,jenuh=1.12,kontras=1.07,hangat=.02):
    c=a[...,:3].astype(np.float32)/255; l=(c@np.array([.3,.59,.11],np.float32))[...,None]; c=l+(c-l)*jenuh; c=np.clip((c-.5)*kontras+.5+.015,0,1); k=np.clip(l,0,1); c=c*(1+np.array([hangat,0,-hangat])*k+np.array([-.012,0,.02])*(1-k)); a=a.copy(); a[...,:3]=np.clip(c*255,0,255).astype(np.uint8); return a
def kuas(im,r=2):
    """Kuwahara: tiap titik mengikuti sudut yang paling tenang di sekitarnya, sehingga tampak seperti sapuan kuas."""
    a=np.asarray(im).astype(np.float32); c=a[...,:3]; l=c.mean(-1); k=2*r+1; best=None
    for dy in (-r//1,r):
        for dx in (-r,r):
            s=lambda q:nd.uniform_filter(q,(r+1,r+1)+((1,) if q.ndim==3 else ()),origin=(int(-np.sign(dy)*((r+1)//2-0)) if False else 0,0)+((0,) if q.ndim==3 else ()))
            m=np.roll(s(c),(dy//2 or np.sign(dy),dx//2 or np.sign(dx)),(0,1)); v=np.roll(s(l*l)-s(l)**2,(dy//2 or np.sign(dy),dx//2 or np.sign(dx)),(0,1))
            if best is None: best,bv=m,v
            else: q=v<bv; best=np.where(q[...,None],m,best); bv=np.where(q,v,bv)
    o=a.copy(); o[...,:3]=best*.72+c*.28; return Image.fromarray(np.clip(o,0,255).astype(np.uint8),im.mode)
if "hero" in apa:
    for s in "LP":
        for n in ("latar","depan"):
            f=f"/tmp/hero-{n}-{s}.png"
            if not os.path.exists(f): print("belum",f); continue
            im=Image.open(f).convert("RGBA"); a=warna(np.asarray(im),1.17,1.09,.03)
            if n=="latar":
                h=a.shape[0]; yy=np.linspace(0,1,h)[:,None,None]; g=np.exp(-((yy-.58)/.16)**2)*.13; c=a[...,:3]/255.; c=1-(1-c)*(1-g*np.array([1.0,.72,.38])); a=a.copy(); a[...,:3]=(c*255).clip(0,255)
            im=kuas(Image.fromarray(a.astype(np.uint8),"RGBA"),2); im=im.resize((im.width*6//5,im.height*6//5),3).filter(ImageFilter.UnsharpMask(1.2,60,2)); (im.convert("RGB") if n=="latar" else im).save(A+f"{n}-{s.lower()}.webp",quality=86 if n=="latar" else 84,method=6); print(n,s,im.size,os.path.getsize(A+f"{n}-{s.lower()}.webp"))
def tepi(im,w=(38,26,40),k=.85):
    a=np.asarray(im).copy(); m=a[...,3]>110; luar=nd.binary_dilation(m)&~m; o=np.zeros_like(a); o[m]=a[m]; o[m,3]=255; o[luar]=(*w,int(255*k)); return Image.fromarray(o,"RGBA")
def lembar(G,nama,W=2048,q=None):
    G=sorted(G,key=lambda g:-g[1].height); x=y=t=0; F={}; T=[]
    for n,im,(ox,oy) in G:
        if x+im.width>W: x=0; y+=t+2; t=0
        T.append((im,x,y)); F[n]={"frame":{"x":x,"y":y,"w":im.width,"h":im.height},"rotated":False,"trimmed":False,"sourceSize":{"w":im.width,"h":im.height},"spriteSourceSize":{"x":0,"y":0,"w":im.width,"h":im.height},"pivot":{"x":ox/im.width,"y":oy/im.height}}; x+=im.width+2; t=max(t,im.height)
    S=Image.new("RGBA",(W,y+t)); [S.paste(im,(a,b)) for im,a,b in T]
    if q: S.save(A+nama+".webp",quality=q,method=6,alpha_quality=95); f=nama+".webp"
    else: S.quantize(255,method=Image.Quantize.FASTOCTREE,dither=0).save(A+nama+".png",optimize=True); f=nama+".png"
    json.dump({"frames":F,"meta":{"image":f,"size":{"w":W,"h":S.height},"scale":"1"}},open(D+nama+".json","w"),separators=(",",":")); print(nama,S.size,len(F),os.path.getsize(A+f))
def potong(im,p):
    b=im.getchannel("A").point(lambda v:255 if v>20 else 0).getbbox(); return None if not b else (im.crop(b),(p[0]-b[0],p[1]-b[1]))
if "papan" in apa:
    P=json.load(open(B+"papan.json")); T=P["titik"]; U=P["ubin"]
    halus=lambda f:kuas(Image.fromarray(warna(np.asarray(Image.open(B+f).convert("RGBA")),1.18,1.1,.02),"RGBA"),1)
    K,H=halus("kering.png"),halus("hijau.png"); K.save(A+"kering.webp",quality=90,method=6,alpha_quality=95); print("kering",os.path.getsize(A+"kering.webp"))
    # Dunia hijau dipotong per ubin, supaya menghijau petak demi petak mengikuti airnya.
    from PIL import ImageDraw
    G=[]; ha=np.asarray(H); hh,ww=ha.shape[:2]; I=Image.new("I",(ww,hh),-1); dr=ImageDraw.Draw(I); a,b=U/2+1,U/4+1
    for q in sorted(range(144),key=lambda q:q%12+q//12): cx,cy=T[q//12][q%12]; dr.polygon([(cx,cy-b),(cx+a,cy),(cx+a,cy+64),(cx,cy+b+64),(cx-a,cy+64),(cx-a,cy)],fill=q)
    bagi=np.asarray(I)
    for i in range(144):
        cx,cy=T[i//12][i%12]; x0,y0,x1,y1=[int(v) for v in (max(0,cx-60),max(0,cy-60),min(ww,cx+60),min(hh,cy+110))]; m=nd.binary_dilation(bagi[y0:y1,x0:x1]==i,iterations=3); f=nd.gaussian_filter(m.astype(float),1.6); c=ha[y0:y1,x0:x1].copy(); c[...,3]=(c[...,3]*np.clip(f*1.25,0,1)).astype(np.uint8); r=potong(Image.fromarray(c,"RGBA"),(-x0,-y0))
        if r: G.append((f"h{i%12}_{i//12}",r[0],r[1]))
    lembar(G,"hijau",2048,88)
    G=[]; ka=np.asarray(K)
    for n,(x,y) in P["benda"].items():
        m=np.asarray(Image.open(B+f"t_{n}.png").convert("RGBA"))[...,3]; a=ka.copy(); a[...,3]=m; r=potong(Image.fromarray(a,"RGBA"),(0,0)); G.append((n,r[0],r[1]))
    lembar(G,"benda",1024,92)
    G=[]
    for f in sorted(glob.glob(B+"u_*.png")):
        im=Image.fromarray(warna(np.asarray(Image.open(f).convert("RGBA")),1.15,1.08),"RGBA"); r=potong(im,(im.width/2,im.height/2)); r and G.append((os.path.basename(f)[2:-4],*r))
    lembar(G,"ubin",1024,92); json.dump(P,open(D+"papan.json","w"),separators=(",",":"))
if "tokoh" in apa or "papan" in apa:
    G=[]
    for f in sorted(glob.glob("/tmp/tokoh/*_*_*.png")): im=tepi(Image.fromarray(warna(np.asarray(Image.open(f).convert("RGBA")),1.16,1.1),"RGBA")); r=potong(im,(64,96.3)); G.append((os.path.basename(f)[:-4],*r))
    lembar(G,"tokoh",2048)
    for f in glob.glob("/tmp/tokoh/*_potret.png"): im=tepi(kuas(Image.fromarray(warna(np.asarray(Image.open(f).convert("RGBA")),1.16,1.1),"RGBA"),1),k=1); im.save(A+os.path.basename(f)[:-4]+".webp",quality=88,method=6)
if "awan" in apa or "papan" in apa:
    for f in glob.glob("/tmp/awan_l/awan*.png"): im=Image.open(f).convert("RGBA"); r=potong(im,(0,0))[0]; r.save(A+os.path.basename(f)[:-4]+".webp",quality=84,method=6)
