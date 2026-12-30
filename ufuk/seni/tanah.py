import re
src=open('/home/claude/agung/seni/flora.py').read().split('SEL=[')[0];exec(src)
def ubin(W,f):
    s=skia.Surface(W,W);c=s.getCanvas()
    f(c,W);a=s.toarray(colorType=skia.kRGBA_8888_ColorType);return Image.fromarray(a[...,:3])
def rumputan(c,W):
    c.clear(rgb('#6f8d3e'));r=random.Random(3)
    def ulang(x,y,g):
        for ox in(-W,0,W):
            for oy in(-W,0,W):
                if -90<x+ox<W+90 and -90<y+oy<W+90:c.save();c.translate(x+ox,y+oy);g();c.restore()
    for n,sz,wr,al in((260,70,('#5d7d35','#86a24a','#4d7036','#9bb158'),90),(2600,26,('#4f7332','#8aa94c','#a5b95c','#3f6433','#b9c56d'),130),(5200,13,('#456a30','#9cb556','#c9cf7c','#7f9f45'),150)):
        for i in range(n):
            x,y=r.uniform(0,W),r.uniform(0,W);a=-math.pi/2+r.gauss(0,.55);w=r.choice(wr);l=sz*r.uniform(.6,1.4)
            def g():
                p=skia.Path();p.moveTo(0,0);p.quadTo(math.cos(a)*l*.5+4,math.sin(a)*l*.5,math.cos(a+.2)*l,math.sin(a+.2)*l);c.drawPath(p,skia.Paint(AntiAlias=True,Style=skia.Paint.kStroke_Style,StrokeWidth=sz*.16+1,Color=rgb(w,al),StrokeCap=skia.Paint.kRound_Cap))
            ulang(x,y,g)
def jalan(c,W):
    c.clear(rgb('#c9b48f'));r=random.Random(8)
    def ulang(x,y,g):
        for ox in(-W,0,W):
            for oy in(-W,0,W):
                if -90<x+ox<W+90 and -90<y+oy<W+90:c.save();c.translate(x+ox,y+oy);g();c.restore()
    for i in range(700):
        x,y=r.uniform(0,W),r.uniform(0,W);q=r.uniform(14,60);w=r.choice(('#b49b75','#dccaa8','#a88f6d','#e6d8ba'));ulang(x,y,lambda:c.drawOval(skia.Rect.MakeLTRB(-q,-q*.3,q,q*.3),skia.Paint(AntiAlias=True,Color=rgb(w,60))))
    for i in range(330):
        x,y=r.uniform(0,W),r.uniform(0,W);q=r.uniform(4,24)*r.uniform(.5,1);P=[(math.cos(k)*q*r.uniform(.8,1.2),math.sin(k)*q*.72*r.uniform(.8,1.2)) for k in [j*math.pi/3.5 for j in range(7)]];w=r.choice(('#f3eee2','#ddd6c8','#c2c3c6','#eae2d0'))
        def g():
            p=skia.Path();p.moveTo(*P[0]);[p.lineTo(*z) for z in P[1:]];p.close();c.save();c.translate(2,4);c.drawPath(p,skia.Paint(AntiAlias=True,Color=rgb('#5a4a3c',120)));c.restore();isi(c,p,w,mix(w,'#7f8494',.55),-q,-q,q,q);garis(c,p,1.5,TINTA,120)
        ulang(x,y,g)
ubin(1024,rumputan).save('/tmp/t_rumput.png');ubin(1024,jalan).save('/tmp/t_jalan.png')
