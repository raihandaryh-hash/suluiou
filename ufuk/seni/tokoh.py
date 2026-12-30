# Tokoh dan benda kisah: tinta dan cat air, proporsi manusia, tanpa wajah, kepala terpisah dari badan.
import re
src=open('/home/claude/agung/seni/flora.py').read().split('SEL=[')[0];exec(src)
def bentuk(c,P,atas,bawah,w=2.6,kaca=True):
    p=skia.Path();p.moveTo(*P[0])
    for q in P[1:]:
        if len(q)==2:p.lineTo(*q)
        elif len(q)==4:p.quadTo(*q)
        else:p.cubicTo(*q)
    p.close();b=p.getBounds();isi(c,p,atas,bawah,b.left(),b.top(),b.right()*.7+b.left()*.3,b.bottom());garis(c,p,w);return p
def lipat(c,x,y,x2,y2,b=0,w=2,a=110,h=TINTA):
    p=skia.Path();p.moveTo(x,y);p.quadTo((x+x2)/2+b,(y+y2)/2,x2,y2);c.drawPath(p,skia.Paint(AntiAlias=True,Style=skia.Paint.kStroke_Style,StrokeWidth=w,Color=rgb(h,a),StrokeCap=skia.Paint.kRound_Cap))
def kaki(c,hx,hy,a,l,gelap,sisi=0):
    k1=a;kx,ky=hx+math.sin(k1)*l*.5,hy+math.cos(k1)*l*.5;k2=a-max(0,-math.sin(a)*.0)-(.55 if a<-.05 else .08);fx,fy=kx+math.sin(k2)*l*.5,ky+math.cos(k2)*l*.5
    w=17
    for (x1,y1,x2,y2,w1,w2) in((hx,hy,kx,ky,w,w*.8),(kx,ky,fx,fy,w*.8,w*.62)):
        d=math.atan2(y2-y1,x2-x1);nx,ny=-math.sin(d),math.cos(d);bentuk(c,[(x1+nx*w1,y1+ny*w1),(x2+nx*w2,y2+ny*w2),(x2-nx*w2,y2-ny*w2),(x1-nx*w1,y1-ny*w1)],mix('#4a4640','#2c2f3a',gelap),'#24283a',2)
    s=1 if sisi else .35;bentuk(c,[(fx-12,fy-14),(fx+12,fy-14),(fx+12+18*s,fy+8),(fx+12+18*s,fy+15),(fx-14,fy+15)],'#7a5233','#3c281f',2)
AW,AH=300,420
def kembara(c,arah,f,n=8):
    c.saveLayer(None,None);c.translate(0,-10)
    t=2*math.pi*f/n;gerak=f>=0;b=abs(math.sin(t))*5 if gerak else 0;an=math.sin(t)*.42 if gerak else 0
    cx=150;kaki_y=285-b;lb=(1 if arah=='sisi' else .35)
    if arah=='sisi':
        kaki(c,cx-2,kaki_y,-an,132,.8,1);kaki(c,cx+4,kaki_y,an,132,0,1)
    else:
        for sg in(-1,1):
            u=math.sin(t)*sg*(14 if gerak else 0);kaki(c,cx+sg*17,kaki_y,sg*.03,132-max(0,u),.2)
    y=92-b;ay=math.sin(t+.8)*7 if gerak else 0
    kibar=[math.sin(t*1-i*.9)*(5+i*3) if gerak else i*i*2.6 for i in range(6)]
    def syal(x0,y0,arahx,pj,sudut):
        P=[];Q=[]
        for i in range(6):
            q=i/5;xx=x0+arahx*pj*q;yy=y0+pj*sudut*q*q+kibar[i]*q*1.6;w=11+6*q;P.append((xx,yy-w));Q.append((xx,yy+w))
        bentuk(c,P+Q[::-1],'#fff6dc','#e9b44c',2.4);lipat(c,P[1][0],P[1][1]+9,P[5][0],P[5][1]+12,4,1.6,90)
    B1,B2,B3='#2f62d8','#16327f','#5d8df2'
    if arah=='sisi':
        syal(cx-12,y+58,-1,112,.10)
        bentuk(c,[(cx-6,y+52),(cx-46,y+100,cx-58-ay,y+232+ay),(cx-20,y+248,cx+30+ay*.5,y+232),(cx+36,y+130,cx+18,y+54)],B1,B2,3)
        for q,w in((-30,3),(-10,2),(12,3)):lipat(c,cx+q*.35,y+80,cx+q*1.3-ay*.5,y+232,-6,w,95,'#0c1c55')
        lipat(c,cx+14,y+66,cx+28,y+200,8,6,90,'#a9c5ff')
        bentuk(c,[(cx-52,y+92),(cx-86,y+98,cx-80,y+150),(cx-72,y+176,cx-40,y+170),(cx-34,y+120,cx-38,y+92)],'#c58a50','#74472a',2.6);lipat(c,cx-74,y+124,cx-40,y+122,3,2.4)
        syal2=[(cx-20,y+44),(cx+2,y+36,cx+24,y+46),(cx+24,y+66),(cx,y+72,cx-22,y+64)];bentuk(c,syal2,'#fff6dc','#e7b85c',2.4)
        hy=y+6;c.save();c.translate(cx,hy+30);c.scale(.80,.82);c.translate(-cx,-hy-30);c.drawOval(skia.Rect.MakeLTRB(cx-25,hy-34,cx+27,hy+26),skia.Paint(AntiAlias=True,Color=rgb(TINTA)));c.drawOval(skia.Rect.MakeLTRB(cx-22.5,hy-31.5,cx+24.5,hy+23.5),skia.Paint(AntiAlias=True,Color=rgb('#c98d63')))
        bentuk(c,[(cx+20,hy-22),(cx+6,hy-46,cx-20,hy-38),(cx-42,hy-20,cx-30,hy+14),(cx-22,hy+24,cx-10,hy+16),(cx-6,hy-6,cx+20,hy-14)],'#3a3340','#15131f',2.4);lipat(c,cx-26,hy-14,cx-4,hy-34,-6,3,80,'#8b86a8');c.restore()
    else:
        blk=arah=='belakang'
        if not blk: syal(cx+14,y+60,1,96,.16)
        bentuk(c,[(cx-26,y+54),(cx-60,y+100,cx-66-ay*.6,y+232),(cx-30,y+250+ay*.4,cx,y+240),(cx+32,y+250-ay*.4,cx+66-ay*.6,y+232),(cx+60,y+100,cx+26,y+54),(cx,y+44,cx-26,y+54)],B1,B2,3)
        for q,w in((-40,3.4),(-20,2.2),(6,3),(26,2),(44,3)):lipat(c,cx+q*.5,y+84,cx+q*1.15-ay*.5,y+234,q*.12,w,95,'#0c1c55')
        lipat(c,cx-34,y+78,cx-52,y+210,-8,8,95,B3);lipat(c,cx-20,y+72,cx-30,y+190,-4,4,70,'#bcd2ff')
        if blk:
            bentuk(c,[(cx-34,y+92),(cx-40,y+88,cx-28,y+86),(cx+30,y+86),(cx+40,y+90,cx+36,y+104),(cx+40,y+168),(cx+30,y+182,cx,y+182),(cx-34,y+182,cx-40,y+166)],'#cf9358','#7b4c2c',2.8)
            bentuk(c,[(cx-37,y+90),(cx,y+82,cx+37,y+90),(cx+36,y+128),(cx,y+140,cx-37,y+128)],'#dba567','#96602f',2.4);bentuk(c,[(cx-44,y+74),(cx-44,y+94),(cx+44,y+94),(cx+44,y+74),(cx,y+66,cx-44,y+74)],'#e9e2cf','#a7a294',2.4)
            for q in(-18,18):lipat(c,cx+q,y+92,cx+q,y+150,0,4.4,150,'#5a3520')
            syal(cx+10,y+58,1,118,.05)
        else:
            lipat(c,cx,y+70,cx+2,y+238,3,3.4,140);bentuk(c,[(cx-30,y+66),(cx-24,y+62),(cx+30,y+180),(cx+20,y+186)],'#b57c46','#74472a',2)
        bentuk(c,[(cx-28,y+48),(cx,y+34,cx+28,y+48),(cx+29,y+68),(cx,y+80,cx-29,y+68)],'#fff6dc','#e7b85c',2.6);lipat(c,cx-22,y+60,cx+20,y+62,8,2,90)
        hy=y+4;c.save();c.translate(cx,hy+30);c.scale(.80,.82);c.translate(-cx,-hy-30)
        c.drawOval(skia.Rect.MakeLTRB(cx-28,hy-36,cx+28,hy+27),skia.Paint(AntiAlias=True,Color=rgb(TINTA)));c.drawOval(skia.Rect.MakeLTRB(cx-25.5,hy-33.5,cx+25.5,hy+24.5),skia.Paint(AntiAlias=True,Color=rgb('#c98d63')))
        if blk:bentuk(c,[(cx-29,hy+4),(cx-40,hy-44,cx,hy-46),(cx+40,hy-44,cx+29,hy+4),(cx+22,hy+24,cx+6,hy+18),(cx-4,hy+28,cx-12,hy+18),(cx-24,hy+22,cx-29,hy+4)],'#3f3846','#15131f',2.4)
        else:bentuk(c,[(cx-29,hy+0),(cx-40,hy-44,cx,hy-46),(cx+40,hy-44,cx+29,hy+0),(cx+22,hy-14,cx+8,hy-20),(cx-8,hy-10,cx-29,hy+0)],'#3f3846','#15131f',2.4)
        for q in(-14,2,14):lipat(c,cx+q*.5,hy-40,cx+q*1.4,hy-14,q*.3,2,80,'#8b86a8')
        c.restore()
    c.drawRect(skia.Rect.MakeWH(AW,AH+20),skia.Paint(BlendMode=skia.BlendMode.kSrcATop,Shader=skia.GradientShader.MakeLinear([(cx-52,0),(cx+58,60)],[skia.Color(255,236,196,40),skia.Color(16,28,80,0),skia.Color(14,24,70,92)],[0,.40,1])));c.restore()
def penjaga(c,f):
    cx=140;b=math.sin(f*math.pi/2)*2.4;y=70+b
    c.drawPath(skia.Path().addRect(skia.Rect.MakeEmpty()),skia.Paint())
    p=skia.Path();p.moveTo(236,28);p.quadTo(232,220,240,404);c.drawPath(p,skia.Paint(AntiAlias=True,Style=skia.Paint.kStroke_Style,StrokeWidth=11,Color=rgb(TINTA)));c.drawPath(p,skia.Paint(AntiAlias=True,Style=skia.Paint.kStroke_Style,StrokeWidth=7,Color=rgb('#9a6b3f')))
    bentuk(c,[(cx-44,y+214),(cx-52,y+320),(cx,y+334,cx+50,y+320),(cx+44,y+214)],'#a43b34','#4e1c2a',3)
    for i in range(5):lipat(c,cx-44+i*21,y+222,cx-48+i*24,y+322,0,2,80,'#f0b9a0')
    for i in range(3):lipat(c,cx-46,y+246+i*26,cx+46,y+246+i*26,6,2,70,'#f0b9a0')
    for sg in(-1,1):bentuk(c,[(cx+sg*20-14,y+322),(cx+sg*20+14,y+322),(cx+sg*20+18,y+336),(cx+sg*20-18,y+336)],'#7a5233','#3c281f',2)
    bentuk(c,[(cx-26,y+54),(cx-62,y+80,cx-58,y+228),(cx,y+242,cx+56,y+228),(cx+60,y+80,cx+26,y+54),(cx,y+46,cx-26,y+54)],'#fbf6ea','#a9b2c4',3)
    for q in(-30,-10,16,34):lipat(c,cx+q*.6,y+90,cx+q*1.2,y+230,q*.1,2.2,85,'#52658c')
    bentuk(c,[(cx+34,y+76),(cx+70,y+100,cx+98,y+128),(cx+92,y+150),(cx+54,y+140,cx+30,y+124)],'#fbf6ea','#a9b2c4',2.6);c.drawCircle(cx+98,y+138,11,skia.Paint(AntiAlias=True,Color=rgb(TINTA)));c.drawCircle(cx+98,y+138,8.6,skia.Paint(AntiAlias=True,Color=rgb('#a9704a')))
    hy=y+4;c.drawOval(skia.Rect.MakeLTRB(cx-27,hy-34,cx+27,hy+28),skia.Paint(AntiAlias=True,Color=rgb(TINTA)));c.drawOval(skia.Rect.MakeLTRB(cx-24.5,hy-31.5,cx+24.5,hy+25.5),skia.Paint(AntiAlias=True,Color=rgb('#a9704a')))
    bentuk(c,[(cx-25,hy+2),(cx-20,hy+42,cx,hy+46),(cx+20,hy+42,cx+25,hy+2),(cx+12,hy+16,cx,hy+12),(cx-12,hy+16,cx-25,hy+2)],'#ffffff','#c3cad6',2.2)
    bentuk(c,[(cx-28,hy-10),(cx-27,hy-44),(cx,hy-52,cx+27,hy-44),(cx+28,hy-10),(cx,hy-2,cx-28,hy-10)],'#33384f','#12141f',2.6)
    # lentera
    bentuk(c,[(222,60),(256,60),(262,104),(216,104)],'#ffdf86','#ff9d2e',3);lipat(c,239,60,239,104,0,2,160);lipat(c,214,58,264,58,0,6,255);lipat(c,214,106,264,106,0,6,255)
    c.drawCircle(239,84,44,skia.Paint(AntiAlias=True,Shader=skia.GradientShader.MakeRadial((239,84),44,[skia.Color(255,200,90,130),skia.Color(255,190,80,0)])))
def simpan(nama,w,h,fs,kol):
    br=-(-len(fs)//kol);s=skia.Surface(w*kol,h*br);cv=s.getCanvas();cv.clear(0)
    for i,f in enumerate(fs):cv.save();cv.translate(i%kol*w,i//kol*h);cv.clipRect(skia.Rect.MakeWH(w,h));f(cv);cv.restore()
    a=s.toarray(colorType=skia.kRGBA_8888_ColorType).astype('f4');rg=np.random.default_rng(2);H_,W_=a.shape[:2]
    g=sum(k*(np.asarray(Image.fromarray((rg.random((H_//n+2,W_//n+2))*255).astype('u1')).resize((W_,H_),3),'f4')/255-.5) for n,k in((2,.10),(9,.13),(40,.10)));a[...,:3]=np.clip(a[...,:3]*(1+g[...,None]),0,255)
    im=Image.fromarray(a.astype('u1'),'RGBA');im.save(f'/tmp/{nama}.png');return im
LW,LH=640,900
def pohon(c):
    r=random.Random(5);c.save();c.translate(320,LH-4);c.scale(.74,.80);c.translate(-320,-(LH-4))
    def cabang(x,y,a,p,w,d):
        x2,y2=x+math.cos(a)*p,y+math.sin(a)*p;n=(-math.sin(a),math.cos(a));bentuk(c,[(x+n[0]*w,y+n[1]*w),(x2+n[0]*w*.66,y2+n[1]*w*.66),(x2-n[0]*w*.66,y2-n[1]*w*.66),(x-n[0]*w,y-n[1]*w)],'#a08a72','#4b4038',2.2)
        if d==0:U.append((x2,y2));return
        for k in range(r.choice((2,3))):cabang(x2,y2,a+r.uniform(-.75,.75),p*r.uniform(.62,.82),w*.62,d-1)
        U.append((x2,y2))
    U=[];cabang(320,LH-8,-1.56,250,34,4);cabang(320,LH-150,-2.3,170,16,2);cabang(322,LH-190,-.8,180,16,2)
    T=[]
    for x,y in U:
        for i in range(26):
            a=r.uniform(0,6.28);q=math.sqrt(r.random())*104;T.append((320+(x-320)*.86+math.cos(a)*q*.90,y+math.sin(a)*q*.74-20))
    T.sort(key=lambda q:q[1]*.4+r.uniform(0,300))
    for lp in range(3):
        for x,y in T[lp::3]:
            if y>LH-250:continue
            terang=min(1,max(0,.95-(x-150)/560-(y-120)/900+r.uniform(-.25,.25)-.18*(2-lp)));w=mix(mix('#1f3f35','#4f7a3a',min(1,terang*1.6)),'#cfd977',max(0,terang-.55)*1.7)
            for k in range(7):
                a=r.uniform(0,6.28);px,py=x+r.uniform(-20,20),y+r.uniform(-13,13);c.save();c.translate(px,py);c.rotate(r.uniform(0,360));c.drawOval(skia.Rect.MakeLTRB(-11,-4.6,11,4.6),skia.Paint(AntiAlias=True,Color=rgb(TINTA,60)));c.drawOval(skia.Rect.MakeLTRB(-9.6,-3.8,9.6,3.8),skia.Paint(AntiAlias=True,Color=rgb(mix(w,'#ffffff',r.uniform(0,.10)))));c.restore()
    c.restore()
    bentuk(c,[(392,LH-196),(560,LH-190),(558,LH-84),(390,LH-90)],'#3c4a55','#1d2733',4);bentuk(c,[(384,LH-204),(568,LH-198),(568,LH-186),(384,LH-192)],'#c08a52','#7a4e2c',2.4);bentuk(c,[(384,LH-94),(568,LH-88),(568,LH-74),(384,LH-80)],'#c08a52','#7a4e2c',2.4)
    for q in(400,548):bentuk(c,[(q,LH-78),(q+13,LH-78),(q+15,LH-6),(q-2,LH-6)],'#a9743f','#5d3a20',2.2)
    ft=skia.Font(skia.Typeface('DejaVu Serif'),50);c.drawString('a b c',414,LH-124,ft,skia.Paint(AntiAlias=True,Color=rgb('#f4efe2',235)))
    for i in range(20):bilah(c,r.uniform(230,600),LH-3,-math.pi/2+R.uniform(-.5,.5),R.uniform(40,100),5,G,H)
def menara(c):
    K=('#d8b483','#6d4a2e')
    def kayu(x,y,x2,y2,w):
        d=math.atan2(y2-y,x2-x);n=(-math.sin(d)*w,math.cos(d)*w);bentuk(c,[(x+n[0],y+n[1]),(x2+n[0]*.8,y2+n[1]*.8),(x2-n[0]*.8,y2-n[1]*.8),(x-n[0],y-n[1])],*K,2.4)
    for a,b in((372,330),(268,310)):kayu(a+(40 if a>320 else -40)*.4,LH-30,b,210,8)
    kayu(180,LH-6,300,200,11);kayu(460,LH-6,340,200,11)
    for i in range(6):
        y=LH-70-i*112;q=(LH-6-y)/(LH-206);kayu(182+120*q,y,458-120*q,y-8,6.5)
        if i<5:q2=(LH-6-(y-112))/(LH-206);kayu(182+120*q,y,458-120*q2,y-112,4.4)
    bentuk(c,[(286,176),(388,170),(392,212),(284,214)],'#8c97a6','#3d4657',3);bentuk(c,[(388,184),(520,150),(556,120),(560,214),(520,206),(388,204)],'#e8ddc4','#a8906a',3)
    for i in range(18):bilah(c,R.uniform(120,520),LH-3,-math.pi/2+R.uniform(-.5,.5),R.uniform(40,110),5,G,H)
def baling(c):
    for i in range(4):
        c.save();c.translate(320,320);c.rotate(i*90+8);bentuk(c,[(-10,-20),(-16,-60),(-40,-90,-34,-290),(-8,-304,12,-292),(24,-120,12,-60),(10,-20)],'#f4f7fb','#8aa2c4',4);lipat(c,-14,-80,-16,-280,-6,3,120);c.restore()
    c.save();c.translate(320,320)
    for i in range(9):c.rotate(40);bentuk(c,[(-6,-18),(-14,-62,6,-78),(16,-50,8,-18)],'#c9694a','#7c2f2a',2.4)
    c.drawCircle(0,0,26,skia.Paint(AntiAlias=True,Color=rgb(TINTA)));c.drawCircle(0,0,21,skia.Paint(AntiAlias=True,Color=rgb('#b9c2cf')));c.drawCircle(0,0,7,skia.Paint(AntiAlias=True,Color=rgb('#33405c')));c.restore()
def cadas(c):
    r=random.Random(23)
    def bongkah(x0,x1,ya,yb,t1,t2,sd):
        q=random.Random(sd);P=[(x0,yb),(x0+q.uniform(0,20),ya+60)]
        x=x0+20
        while x<x1-60:x+=q.uniform(40,95);P.append((min(x,x1-20),ya+q.uniform(-34,46)))
        P+=[(x1,ya+90),(x1+q.uniform(-10,14),yb)];p=bentuk(c,P,t1,t2,4);c.save();c.clipPath(p,True)
        for i in range(int((x1-x0)/9)):
            x=q.uniform(x0,x1);y=q.uniform(ya,yb);h=q.uniform(40,190);w=q.uniform(8,40);sh=skia.Path();sh.moveTo(x,y);sh.lineTo(x+w,y+q.uniform(-10,20));sh.lineTo(x+w*.7,y+h);sh.lineTo(x-w*.2,y+h*.8);sh.close()
            c.drawPath(sh,skia.Paint(AntiAlias=True,Color=rgb('#56688a' if x>(x0+x1)/2 else '#ffffff',q.randint(26,70))));lipat(c,x,y,x+q.uniform(-14,14),y+h,q.uniform(-8,8),q.uniform(1,2.8),q.randint(60,150))
        c.restore()
    bongkah(40,330,330,LH-4,'#f7f4ec','#8b97ab',1);bongkah(300,610,420,LH-4,'#f1eee6','#7f8ca3',2);bongkah(150,470,LH-250,LH-4,'#fbf8f0','#98a3b4',3)
    # alur air dan pahat
    p=skia.Path();p.moveTo(290,352);p.cubicTo(300,470,250,560,300,640);p.cubicTo(340,720,250,780,282,LH-6)
    for w,h,a in((24,'#5b7ba6',120),(17,'#8fc0e4',235),(9,'#dcf1fb',240),(3,'#ffffff',250)):c.drawPath(p,skia.Paint(AntiAlias=True,Style=skia.Paint.kStroke_Style,StrokeWidth=w,Color=rgb(h,a),StrokeCap=skia.Paint.kRound_Cap))
    for i in range(16):c.drawCircle(282+r.uniform(-46,46),LH-14+r.uniform(-12,4),r.uniform(5,13),skia.Paint(AntiAlias=True,Color=rgb('#ffffff',215)))
    c.save();c.translate(420,LH-250);c.rotate(20);bentuk(c,[(-6,-130),(6,-130),(8,60),(-8,60)],'#c89a63','#6f4a2b',3);bentuk(c,[(-52,-150),(40,-156),(62,-134),(40,-116),(-46,-120)],'#c3ccd8','#4b566a',3);c.restore()
    for i in range(26):bilah(c,r.uniform(30,620),LH-3,-math.pi/2+R.uniform(-.5,.5),R.uniform(40,120),5.4,G,H)
def suar(c):
    r=random.Random(9);y=LH-4;w=250;
    lap=0
    while y>250:
        h=r.uniform(46,66);n=max(2,round(w/90))+lap%2;x=320-w
        gs=(lap%2)*w/n*.5
        for i in range(n):
            q=(2*w)/n;x=max(320-w,x) ;bentuk(c,[(x+3,y),(x+r.uniform(0,8),y-h+r.uniform(-4,6)),(x+q/2,y-h-r.uniform(2,12),x+q-r.uniform(0,8),y-h+r.uniform(-4,6)),(x+q-3,y)],mix('#fdfaf2','#d6d9de',i/n),mix('#b3bccb','#66748f',i/n),3.4);x+=q
        y-=h-3;w*=.90;lap+=1
    bentuk(c,[(190,y+6),(170,y-54),(320,y-34,470,y-54),(450,y+6),(320,y+24,190,y+6)],'#7b87a0','#2b344c',4);bentuk(c,[(164,y-62),(320,y-38,476,y-62),(474,y-44),(320,y-18,166,y-44)],'#c4cddb','#5b6781',3)
    for i in range(26):bilah(c,r.uniform(50,600),LH-3,-math.pi/2+R.uniform(-.5,.5),R.uniform(40,120),5.4,G,H)
if __name__=='__main__':
    im=simpan('benda',LW,LH,[pohon,menara,cadas,suar,baling],5);bg=Image.new('RGBA',im.size,'#b9d3e6');bg.alpha_composite(im);bg.convert('RGB').resize((im.width//2,im.height//2),1).save('/tmp/benda_lihat.png')
    fs=[]
    for ar in('belakang','depan','sisi'):
        fs+=[(lambda c,ar=ar,f=f:kembara(c,ar,f)) for f in range(8)]
    fs+=[(lambda c,ar=ar:kembara(c,ar,-1)) for ar in('belakang','depan','sisi')]+[(lambda c,f=f:penjaga(c,f)) for f in range(4)]
    im=simpan('tokoh',AW,AH,fs,8);bg=Image.new('RGBA',im.size,'#b9d3e6');bg.alpha_composite(im);bg.convert('RGB').resize((im.width*2//3,im.height*2//3),1).save('/tmp/tokoh_lihat.png');print(im.size)
