# Melukis ulang cadas dan suar dengan batu yang sama seperti tebing, dan menambah cangkul yang tertancap.
src=open('/home/claude/agung/seni/tokoh.py').read().split("if __name__=='__main__':")[0];exec(src)
BT=skia.Image.open('/tmp/batu.png')
def lapis(c,p,sk=.55,k=235,ox=0,oy=0):
    m=skia.Matrix();m.setScale(sk,sk);m.postTranslate(ox,oy);c.save();c.clipPath(p,True);c.drawPaint(skia.Paint(Shader=BT.makeShader(skia.TileMode.kRepeat,skia.TileMode.kRepeat,skia.SamplingOptions(skia.FilterMode.kLinear,skia.MipmapMode.kLinear),m),Alphaf=k/255));c.restore()
_b=bentuk
def cadas2(c):
    r=random.Random(23)
    def bongkah(x0,x1,ya,yb,sd,g):
        q=random.Random(sd);P=[(x0,yb),(x0+q.uniform(4,26),ya+(yb-ya)*.45),(x0+q.uniform(20,40),ya+50)];x=x0+30
        while x<x1-60:x+=q.uniform(26,62);P.append((min(x,x1-16),ya+q.uniform(-40,40)))
        P+=[(x1-q.uniform(4,18),ya+110),(x1+q.uniform(-8,12),yb)];p=skia.Path();p.moveTo(*P[0]);[p.lineTo(*z) for z in P[1:]];p.close();lapis(c,p,.62,255,sd*70,sd*40)
        c.save();c.clipPath(p,True);c.drawPaint(skia.Paint(Shader=skia.GradientShader.MakeLinear([(x0,ya),(x1,yb)],[skia.Color(255,248,228,120),skia.Color(255,248,228,0),skia.Color(40,48,84,150)],[0,.42,1])));c.drawPaint(skia.Paint(Shader=skia.GradientShader.MakeLinear([(0,yb-120),(0,yb)],[skia.Color(40,60,50,0),skia.Color(36,56,44,150)])));c.restore();garis(c,p,3.2,TINTA,190);return p
    bongkah(46,330,300,LH-4,1,0);bongkah(300,606,400,LH-4,2,0)
    p=skia.Path();p.moveTo(286,330);p.cubicTo(292,440,262,540,290,640);p.cubicTo(306,700,280,760,284,LH-60)
    for w,h,a in((40,'#5b7ba6',70),(30,'#9cc8e6',225),(18,'#dcf1fb',235),(7,'#ffffff',250)):c.drawPath(p,skia.Paint(AntiAlias=True,Style=skia.Paint.kStroke_Style,StrokeWidth=w,Color=rgb(h,a),StrokeCap=skia.Paint.kRound_Cap,PathEffect=skia.DiscretePathEffect.Make(14,3.2,w)))
    bongkah(150,470,LH-210,LH-4,3,0)
    for i in range(24):c.drawCircle(284+r.uniform(-60,60),LH-196+r.uniform(-16,10),r.uniform(5,15),skia.Paint(AntiAlias=True,Color=rgb('#ffffff',170)))
    for i in range(46):bilah(c,r.uniform(30,620),LH-3,-math.pi/2+R.uniform(-.5,.5),R.uniform(40,120),5.4,G,H)
def suar2(c):
    r=random.Random(9);y=LH-4;w=250;lap=0
    while y>250:
        h=r.uniform(40,60);n=max(2,round(w/70))+lap%2;x=320-w;q0=(2*w)/n
        for i in range(n):
            q=q0*r.uniform(.94,1.06) if i<n-1 else 320+w-x;p=skia.Path();e=r.uniform(3,9);p.moveTo(x+2,y-1);p.lineTo(x+r.uniform(1,7),y-h+e);p.quadTo(x+q/2,y-h-r.uniform(0,7),x+q-r.uniform(1,7),y-h+r.uniform(2,8));p.lineTo(x+q-2,y-1);p.close();lapis(c,p,.40,255,r.uniform(0,400),r.uniform(0,400))
            t=(x+q/2-(320-w))/(2*w);c.drawPath(p,skia.Paint(AntiAlias=True,Color=skia.Color(255,250,236,int(120*(1-t)))));c.drawPath(p,skia.Paint(AntiAlias=True,Color=skia.Color(38,46,88,int(135*t))));garis(c,p,2.8,TINTA,185);x+=q
        y-=h-2;w*=.905;lap+=1
    _b(c,[(190,y+6),(170,y-54),(320,y-34,470,y-54),(450,y+6),(320,y+24,190,y+6)],'#6d7486','#262c3e',4);_b(c,[(164,y-62),(320,y-38,476,y-62),(474,y-44),(320,y-18,166,y-44)],'#a9b0bd','#4a5266',3)
    for i in range(46):bilah(c,r.uniform(50,600),LH-3,-math.pi/2+R.uniform(-.5,.5),R.uniform(40,120),5.4,G,H)
def cangkul(c):
    c.save();c.translate(160,470);c.rotate(9);K=('#d2a871','#74502f');_b(c,[(-9,-440),(8,-440),(10,-10),(-10,-10)],*K,3)
    for i in range(7):lipat(c,-5+i%3*4,-420+i*55,-4+i%3*4,-380+i*55,1,1.4,110)
    _b(c,[(-16,-40),(18,-44),(20,-10),(-14,-8)],'#8b95a4','#3f4859',3);_b(c,[(-12,-30),(-92,-22),(-104,34),(-60,52,-8,20)],'#aeb8c6','#4b566a',3.4);c.restore()
    for i in range(26):bilah(c,R.uniform(20,290),476,-math.pi/2+R.uniform(-.6,.6),R.uniform(30,90),5,'#8b8246','#e3d08c')
if __name__=='__main__':
    simpan('benda',LW,LH,[pohon,menara,cadas2,suar2,baling],5).save('/home/claude/agung/main/public/a/benda.webp',quality=86,method=6);im=simpan('cangkul',320,480,[cangkul],1);im.save('/home/claude/agung/main/public/a/cangkul.webp',quality=86)
    a=Image.open('/tmp/benda.png');w=Image.new('RGB',(1600,460),(150,185,160));q=a.resize((1600,450));w.paste(q,(0,0),q);k=im.resize((200,300));w.paste(k,(1380,150),k);w.save('/tmp/l.png')
