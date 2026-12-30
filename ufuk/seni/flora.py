# Bunga, rumput, dan batu dilukis: sapuan cat air + garis tinta. Satu atlas.
import skia, numpy as np, random, math
from PIL import Image, ImageFilter
R=random.Random(7); C=640
def rgb(h,a=255): h=h.lstrip('#'); return skia.Color(int(h[:2],16),int(h[2:4],16),int(h[4:],16),a)
def mix(a,b,t):
    a=a.lstrip('#');b=b.lstrip('#');return '#'+''.join('%02x'%max(0,min(255,round(int(a[i:i+2],16)*(1-t)+int(b[i:i+2],16)*t))) for i in(0,2,4))
TINTA='#22304a'
def isi(c,p,atas,bawah,x0,y0,x1,y1,blur=0):
    pt=skia.Paint(AntiAlias=True,Shader=skia.GradientShader.MakeLinear([(x0,y0),(x1,y1)],[rgb(atas),rgb(bawah)]))
    c.drawPath(p,pt)
def garis(c,p,w=2.2,warna=TINTA,a=210):
    pt=skia.Paint(AntiAlias=True,Style=skia.Paint.kStroke_Style,StrokeWidth=w,Color=rgb(warna,a),StrokeCap=skia.Paint.kRound_Cap,StrokeJoin=skia.Paint.kRound_Join)
    pt.setPathEffect(skia.DiscretePathEffect.Make(9,.9,R.randrange(9999))); c.drawPath(p,pt)
def bilah(c,x,y,sud,pj,lb,gelap,terang,tinta=.8,lk=None):
    # sehelai daun atau rumput dari (x,y)
    lk=R.uniform(-.5,.5) if lk is None else lk
    n=9;ki=[];ka=[];px,py=x,y;s=sud
    for i in range(n+1):
        t=i/n;w=lb*(math.sin(min(1,t*1.5+.28)*math.pi*.5))*(1-t)**.75
        nx,ny=-math.sin(s),math.cos(s);ki.append((px+nx*w,py+ny*w));ka.append((px-nx*w,py-ny*w));s+=lk/n;px+=math.cos(s)*pj/n;py+=math.sin(s)*pj/n
    p=skia.Path();p.moveTo(*ki[0])
    for q in ki[1:]:p.lineTo(*q)
    for q in ka[::-1]:p.lineTo(*q)
    p.close();isi(c,p,terang,gelap,px,py,x,y)
    if tinta: garis(c,p,1.5*tinta+.4,mix(TINTA,gelap,.35),int(170*tinta))
    return px,py,s
def tangkai(c,x,y,x2,y2,w=6,h='#4c6b33'):
    p=skia.Path();p.moveTo(x,y);mx=(x+x2)/2+R.uniform(-18,18);p.quadTo(mx,(y+y2)/2,x2,y2)
    c.drawPath(p,skia.Paint(AntiAlias=True,Style=skia.Paint.kStroke_Style,StrokeWidth=w+2.4,Color=rgb(TINTA,190)));c.drawPath(p,skia.Paint(AntiAlias=True,Style=skia.Paint.kStroke_Style,StrokeWidth=w,Color=rgb(h)))
    c.drawPath(p,skia.Paint(AntiAlias=True,Style=skia.Paint.kStroke_Style,StrokeWidth=w*.35,Color=rgb(mix(h,'#d9e39a',.6))))
def kelopak(pj,lb,ujung=.0):
    p=skia.Path();p.moveTo(0,0);p.cubicTo(-lb*.6,-pj*.25,-lb*1.05,-pj*.72,-lb*(.12+ujung),-pj*.97);p.quadTo(0,-pj*(1.02-ujung*.18),lb*(.12+ujung),-pj*.97);p.cubicTo(lb*1.05,-pj*.72,lb*.6,-pj*.25,0,0);p.close();return p
def mahkota(c,x,y,r,n,lb,pangkal,ujung,miring=.8,putar=0,uj=.0,urat=None,lapis=1):
    for l in range(lapis):
        ur=sorted(range(n),key=lambda i:-math.cos(2*math.pi*i/n+putar))
        for i in ur:
            a=2*math.pi*(i+l*.5)/n+putar+R.uniform(-.05,.05);k=r*(1-.22*l)*R.uniform(.92,1.06)
            c.save();c.translate(x,y);c.scale(1,miring);c.rotate(math.degrees(a));p=kelopak(k,lb,uj);d=.5+.5*math.cos(a-.7)
            isi(c,p,mix(ujung,'#ffffff',.18*d),mix(pangkal,ujung,.35*d),0,-k,0,-k*.08)
            if urat:
                for q in(-.33,0,.33):
                    u=skia.Path();u.moveTo(q*lb*.3,-k*.15);u.quadTo(q*lb*1.1,-k*.5,q*lb*.9,-k*.84);c.drawPath(u,skia.Paint(AntiAlias=True,Style=skia.Paint.kStroke_Style,StrokeWidth=1.3,Color=rgb(urat,120)))
            garis(c,p,1.9);c.restore()
def inti(c,x,y,r,t,g,miring=.8):
    for i in range(46):
        a=R.uniform(0,6.28);q=math.sqrt(R.random())*r;px,py=x+math.cos(a)*q,y+math.sin(a)*q*miring;s=r*.17;w=mix(g,t,min(1,.5-(py-y)/r*.6+R.uniform(-.2,.2)))
        c.drawCircle(px,py,s+1,skia.Paint(AntiAlias=True,Color=rgb(TINTA,90)));c.drawCircle(px,py,s,skia.Paint(AntiAlias=True,Color=rgb(w)))
def mahkota2(c,x,y,r):
    for i in range(6):
        a=i*1.047+R.random()*.4;c.drawCircle(x+math.cos(a)*r*.52,y+math.sin(a)*r*.44,r*.40,skia.Paint(AntiAlias=True,Color=rgb('#6d7f9c',150)));
    for i in range(6):
        a=i*1.047+R.random()*.4;c.drawCircle(x+math.cos(a)*r*.50,y+math.sin(a)*r*.42-1,r*.37,skia.Paint(AntiAlias=True,Color=rgb(mix('#ffffff','#dfe4ea',.5+.5*math.sin(a)))))
def gentian(c,x,y,s,a):
    c.save();c.translate(x,y);c.rotate(math.degrees(a));c.scale(s,s)
    p=skia.Path();p.moveTo(-13,120);p.cubicTo(-24,70,-44,40,-50,2);p.lineTo(50,2);p.cubicTo(44,40,24,70,13,120);p.close();isi(c,p,'#2f62e0','#16308f',0,0,0,120)
    for q in(-26,-9,9,26):
        u=skia.Path();u.moveTo(q*1.3,6);u.quadTo(q,60,q*.35,116);c.drawPath(u,skia.Paint(AntiAlias=True,Style=skia.Paint.kStroke_Style,StrokeWidth=5,Color=rgb('#7fa6f7',90)));c.drawPath(u,skia.Paint(AntiAlias=True,Style=skia.Paint.kStroke_Style,StrokeWidth=1.6,Color=rgb('#0c1d5c',150)))
    garis(c,p,2.6)
    mahkota(c,0,0,74,5,30,'#1b3cae','#3f78f2',.52,math.pi/5+.1,.05,'#122a80')
    c.drawOval(skia.Rect.MakeLTRB(-20,-11,20,10),skia.Paint(AntiAlias=True,Color=rgb('#0f2168')));
    for q in(-7,0,7):c.drawLine(q*.4,2,q,-13,skia.Paint(AntiAlias=True,StrokeWidth=3,Color=rgb('#f3e6a4')))
    c.restore()
G='#33522c';H='#7f9f45'
def rumputkecil(c,n=16,x0=170,x1=470,t0=90,t1=250):
    for i in range(n): bilah(c,R.uniform(x0,x1),C-6,-math.pi/2+R.uniform(-.55,.55),R.uniform(t0,t1),R.uniform(4,7),G,mix(H,'#c6cf7a',R.random()*.6),.8)
def s_gentian(c):
    rumputkecil(c,10)
    for x,y,x2,s,a in((300,C-8,215,.86,-.34),(330,C-8,430,.95,.30),(318,C-8,322,1.12,.02)):
        yt={215:300,430:270,322:150}[x2];tangkai(c,x,y,x2-math.sin(-a)*-90*s,yt+108*s,8,'#466a35')
        for q in(.45,.75):
            for sg in(-1,1):bilah(c,x+(x2-x)*q,y+(yt+100-y)*q,-math.pi/2+sg*.85,80,13,'#38602f','#7ea34f')
        gentian(c,x2,yt,s*1.12,a)
    rumputkecil(c,9,t0=60,t1=140)
def s_edelweis(c):
    rumputkecil(c,9)
    for x2,y2,r in((190,330,92),(455,300,100),(322,170,122)):
        tangkai(c,320,C-6,x2,y2,8,'#8b9a72')
        for sg in(-1,1):bilah(c,(320+x2)/2,(C+y2)/2+20,-math.pi/2+sg*.8,95,12,'#7d9070','#cdd6b6')
        mahkota(c,x2,y2,r,9,r*.20,'#cfd4c4','#fbfaf3',.72,R.random(),0,None,2)
        for i in range(7):
            a=i/6*6.28;q=0 if i==6 else r*.17;inti(c,x2+math.cos(a)*q,y2+math.sin(a)*q*.72,r*.10,'#f2e39a','#a99a4a')
    rumputkecil(c,7,t0=60,t1=130)
def s_aster(c):
    rumputkecil(c,10)
    for x2,y2,r in((180,350,84),(450,330,92),(300,190,108),(395,120,70)):
        tangkai(c,320,C-6,x2,y2,6,'#587a3a');mahkota(c,x2,y2,r,15,r*.155,'#dfe3ea','#ffffff',.70,R.random(),.05);inti(c,x2,y2,r*.27,'#ffd84d','#d58a12',.72)
    rumputkecil(c,8,t0=60,t1=140)
def s_arnika(c):
    rumputkecil(c,9)
    for i in range(6):bilah(c,320+R.uniform(-20,20),C-10,-math.pi/2+(-1)**i*R.uniform(.5,1.1),R.uniform(150,230),24,'#37582d','#86a64c')
    for x2,y2,r in((195,300,100),(450,270,108),(325,140,126)):
        tangkai(c,320,C-6,x2,y2,8,'#5b7c38');mahkota(c,x2,y2,r,13,r*.17,'#e58a10','#ffc62e',.72,R.random(),.10,'#c06c08');inti(c,x2,y2,r*.28,'#f0a41c','#8e4a0c',.72)
def s_putihkecil(c): # edelweis jawa: gerombol kecil
    rumputkecil(c,8)
    for x2,y2 in((170,360),(250,240),(345,170),(430,250),(490,350),(320,330)):
        tangkai(c,320,C-6,x2,y2+20,5,'#7f9468')
        for i in range(15):
            a=R.uniform(0,6.28);q=math.sqrt(R.random())*52;px,py=x2+math.cos(a)*q,y2+math.sin(a)*q*.62;r=R.uniform(14,20)
            mahkota2(c,px,py,r);c.drawCircle(px,py,3.6,skia.Paint(AntiAlias=True,Color=rgb('#e8c04c')))
def s_mentega(c):
    rumputkecil(c,14)
    for i in range(9):
        x2,y2=R.uniform(130,510),R.uniform(150,400);tangkai(c,R.uniform(290,350),C-6,x2,y2,4,'#5f8238');mahkota(c,x2,y2,R.uniform(34,44),5,19,'#f0a512','#ffdb3f',.72,R.random()*3,.12);inti(c,x2,y2,9,'#fff0a0','#c98a10')
def rumpun(w1,w2,n,tinggi,kering=0):
    def f(c):
        for i in range(n):
            t=i/n;bl=t;bilah(c,320+R.gauss(0,78),C-4,-math.pi/2+R.gauss(0,.30),R.uniform(.5,1)*tinggi*(1-.35*t),R.uniform(5,10),mix(w1,'#27452a',.30*(1-t)),mix(w2,'#eee79a',R.random()*(.35+kering)),.22,R.gauss(0,.8))
    return f
def batu(sd):
    def f(c):
        r=random.Random(sd);cx,cy=320,C-128;sx,sy=(250,150) if sd%2 else (215,185);N=11
        luar=[(cx+math.cos(2*math.pi*i/N)*sx*r.uniform(.84,1.05),cy+math.sin(2*math.pi*i/N)*(sy if math.sin(2*math.pi*i/N)<0 else 112)*r.uniform(.88,1.06)) for i in range(N)]
        dalam=[(cx-40+math.cos(2*math.pi*i/6+.3)*sx*.46*r.uniform(.8,1.2),cy-46+math.sin(2*math.pi*i/6+.3)*sy*.40*r.uniform(.8,1.2)) for i in range(6)]
        p=skia.Path();p.moveTo(*luar[0]);[p.lineTo(*q) for q in luar[1:]];p.close();c.save();c.clipPath(p,True);isi(c,p,'#dfe0e0','#6d7b93',cx-140,cy-170,cx+170,cy+120)
        muka=[]
        for i in range(N):
            a=luar[i];b=luar[(i+1)%N];k=lambda q:min(range(6),key=lambda j:(dalam[j][0]-q[0])**2+(dalam[j][1]-q[1])**2);u,v=dalam[k(a)],dalam[k(b)];muka.append([a,b,v,u])
        muka.append(dalam)
        for m in muka:
            mx=sum(q[0] for q in m)/len(m);my=sum(q[1] for q in m)/len(m);t=max(0,min(1,.5-(mx-cx)/sx*.62-(my-cy)/sy*.46+r.uniform(-.10,.10)))
            if m is dalam:t=.97
            q=skia.Path();q.moveTo(*m[0]);[q.lineTo(*z) for z in m[1:]];q.close();w=mix(mix('#4f5f7c','#a9afb9',min(1,t*1.8)),'#fbf8f0',max(0,t-.42)*1.75);isi(c,q,w,mix(w,'#76839a',.34),mx-60,my-60,mx+60,my+70);garis(c,q,1.7,TINTA,120)
        for i in range(40):
            x,y=r.uniform(70,570),r.uniform(cy-170,cy+110);lipat_(c,x,y,x+r.uniform(-16,16),y+r.uniform(14,62),r.uniform(.8,1.8),r.randint(50,120))
        c.restore();garis(c,p,3.0)
        for i in range(34):bilah(c,r.uniform(50,590),C-5,-math.pi/2+R.uniform(-.5,.5),R.uniform(50,150),5.4,G,H)
    return f
def lipat_(c,x,y,x2,y2,w,a):
    p=skia.Path();p.moveTo(x,y);p.quadTo((x+x2)/2+3,(y+y2)/2,x2,y2);c.drawPath(p,skia.Paint(AntiAlias=True,Style=skia.Paint.kStroke_Style,StrokeWidth=w,Color=rgb(TINTA,a)))
SEL=[s_gentian,s_edelweis,s_aster,s_arnika,s_putihkecil,s_mentega,rumpun('#4f7a34','#a5c953',105,420),rumpun('#578536','#b6d05c',130,300),rumpun('#66893a','#cfd270',90,480,.30),rumpun('#4a773a','#92bd52',140,240),batu(3),batu(11)]
KOL=4;BAR=3;W,Hh=C*KOL,C*BAR
s=skia.Surface(W,Hh);cv=s.getCanvas();cv.clear(0)
for i,f in enumerate(SEL):
    cv.save();cv.translate((i%KOL)*C,(i//KOL)*C);cv.clipRect(skia.Rect.MakeWH(C,C));f(cv);cv.restore()
a=s.toarray(colorType=skia.kRGBA_8888_ColorType).astype('f4')
# pigmen: butir kertas dan genangan warna
rg=np.random.default_rng(1)
def awan(n):
    im=Image.fromarray((rg.random((Hh//n+2,W//n+2))*255).astype('u1')).resize((W,Hh),3);return np.asarray(im,'f4')/255-.5
g=awan(2)*.10+awan(9)*.14+awan(40)*.12
a[...,:3]=np.clip(a[...,:3]*(1+g[...,None]),0,255)
im=Image.fromarray(a.astype('u1'),'RGBA')
# warna meluber di bawah alfa supaya tepinya tidak menghitam saat diperkecil
rgbx=np.asarray(im,'f4').copy();al=rgbx[...,3:]/255;pm=rgbx[...,:3]*al
o=pm.copy();w=al.copy()
for r in(2,5,14):
    k=np.stack([np.asarray(Image.fromarray(np.clip(pm[...,i],0,255).astype('u1')).filter(ImageFilter.GaussianBlur(r)),'f4') for i in range(3)],-1);kw=np.asarray(Image.fromarray((al[...,0]*255).astype('u1')).filter(ImageFilter.GaussianBlur(r)),'f4')[...,None]/255
    m=(w<.02);o=np.where(m,k,o);w=np.where(m,np.maximum(kw,1e-4),w)
rgbx[...,:3]=np.clip(np.where(al>.5,rgbx[...,:3],o/np.maximum(w,1e-3)),0,255)
Image.fromarray(rgbx.astype('u1'),'RGBA').save('/tmp/flora.png')
bg=Image.new('RGBA',(W,Hh),'#b9d3e6');bg.alpha_composite(im);bg.convert('RGB').resize((W//2,Hh//2),1).save('/tmp/flora_lihat.png')
