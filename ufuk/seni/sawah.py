# Tumbuhan Pasirkadu: padi, jerami, singkong, ilalang, kelapa, bambu, pisang, pohon hutan.
import re
src=open('/home/claude/agung/seni/tokoh.py').read().split("if __name__=='__main__':")[0];exec(src)
KR=('#6d6a34','#d8c27a');HJ=('#2f6a35','#a9d05c');MD=('#3f8a3a','#d3ea7e')
W=360
def rumpun(c,n,warna,tg,lb,seb,x0=None):
    for i in range(n):
        t=R.random();x=W/2+R.gauss(0,1)*(x0 or 46);bilah(c,x,W-6,-math.pi/2+R.gauss(0,seb),tg*R.uniform(.6,1.08),lb*R.uniform(.7,1.2),warna[0],mix(warna[1],'#ffffff',R.uniform(0,.12)),.55,R.gauss(0,.55))
def padi(c):rumpun(c,46,HJ,300,8.5,.24)
def muda(c):
    for k in(-92,-30,30,92):
        for i in range(9):bilah(c,W/2+k+R.gauss(0,8),W-6,-math.pi/2+R.gauss(0,.30),R.uniform(120,205),7,MD[0],MD[1],.55,R.gauss(0,.4))
def bulir(c):
    rumpun(c,34,('#5d8a35','#c9d862'),290,8,.24)
    for i in range(15):
        x=W/2+R.gauss(0,46);px,py=x,W-6;s=-math.pi/2+R.gauss(0,.13);ar=R.choice((-1,1));q=skia.Path();q.moveTo(px,py);tl=[]
        for k in range(30):
            px+=math.cos(s)*10.5;py+=math.sin(s)*10.5;s+=ar*(.012 if k<17 else .19);q.lineTo(px,py)
            if k>17:tl.append((px,py))
        c.drawPath(q,skia.Paint(AntiAlias=True,Style=skia.Paint.kStroke_Style,StrokeWidth=3,Color=rgb('#a5a24a')))
        for u,v in tl:
            for k in range(3):xx,yy=u+R.gauss(0,4),v+R.gauss(0,4);c.drawOval(skia.Rect.MakeXYWH(xx-5,yy-3.8,10,7.6),skia.Paint(AntiAlias=True,Color=rgb(TINTA,90)));c.drawOval(skia.Rect.MakeXYWH(xx-4,yy-3,8,6),skia.Paint(AntiAlias=True,Color=rgb(mix('#c98d2e','#f6d774',R.random()))))
def jerami(c):
    for k in(-96,-34,30,94):
        for i in range(8):bilah(c,W/2+k+R.gauss(0,7),W-6,-math.pi/2+R.gauss(0,.34),R.uniform(40,96),6.5,KR[0],KR[1],.6,R.gauss(0,.3))
def singkong(c):
    for k in(-40,34):
        x=W/2+k;tg=R.uniform(210,285);tangkai(c,x,W-6,x+R.uniform(-16,16),W-tg,7,'#8a6a4a')
        for j in range(8):
            y=W-tg+j*15;a0=R.uniform(-3.3,.2);sx,sy=x+math.cos(a0)*62,y+math.sin(a0)*30;tangkai(c,x,y,sx,sy,2.6,'#a5533f')
            for q in range(6):bilah(c,sx,sy,a0+(q-2.5)*.46,R.uniform(42,62),8,'#4a6b34','#a9b85a',.6,.1)
def ilalang(c):rumpun(c,40,('#8b8246','#e3d08c'),260,6,.36,60)
def simpanB(nama,w,h,fs,kol,lihat=False):
    im=simpan(nama,w,h,fs,kol);return im
def kelapa(c):
    x,y=LW/2+30,LH-4;P=[(x-13,y),(x-70,y-300,x-22,y-640),(x-10,y-640),(x-50,y-300,x+17,y)];bentuk(c,P,'#b7a48c','#5b4c40',3)
    for i in range(26):
        t=i/26;xx=x-(1-(1-t)**2)*0-70*math.sin(t*1.9)*.55-6*t;lipat(c,xx-11,y-t*630,xx+13,y-t*630+5,0,2,120)
    cx,cy=x-20,y-640
    for lp in(0,1):
        for i in range(11):
            a=-math.pi/2+(i-5)*.40+R.uniform(-.1,.1)+lp*.2;L=R.uniform(230,300);px,py=cx,cy;s=a;n=26;tl=[]
            for q in range(n):
                px+=math.cos(s)*L/n;py+=math.sin(s)*L/n;s+=(.040 if math.cos(a)>0 else -.040)*(1+q/n*1.3)*(1 if abs(math.cos(a))>.05 else .6);tl.append((px,py,s,q/n))
            for px,py,s,t in tl:
                for sg in(-1,1):bilah(c,px,py,s+sg*(1.0-.45*t)+.25*(1 if math.cos(s)>0 else -1),(74-40*t)*R.uniform(.85,1.1),5,'#24502f' if lp==0 else '#3f7a35','#6f9a45' if lp==0 else '#bcd069',.32,.12*sg)
            q=skia.Path();q.moveTo(cx,cy);[q.lineTo(u[0],u[1]) for u in tl];c.drawPath(q,skia.Paint(AntiAlias=True,Style=skia.Paint.kStroke_Style,StrokeWidth=4,Color=rgb('#d8d48a')))
    for i in range(7):
        a=i*.9;c.drawOval(skia.Rect.MakeXYWH(cx+math.cos(a)*24-15,cy+math.sin(a)*12+2,30,34),skia.Paint(AntiAlias=True,Color=rgb(TINTA)));c.drawOval(skia.Rect.MakeXYWH(cx+math.cos(a)*24-12.5,cy+math.sin(a)*12+4.5,25,29),skia.Paint(AntiAlias=True,Color=rgb(mix('#7c9a3f','#c9b25a',R.random()))))
def bambu(c):
    r=random.Random(4);bt=[]
    for i in range(24):
        x=LW/2+r.gauss(0,62);a=(x-LW/2)/LW*1.15+r.gauss(0,.06);tg=r.uniform(560,850);bt.append((x,a,tg))
    dn=[]
    for x,a,tg in bt:
        n=15;px,py=x,LH-4;s=-math.pi/2+a*.4;h=r.choice(('#7d9a45','#a3b45a','#5f7f3c','#c0b766'))
        for q in range(n):
            nx,ny=px+math.cos(s)*tg/n,py+math.sin(s)*tg/n;bentuk(c,[(px-6+q*.2,py),(nx-5.5+q*.2,ny),(nx+5.5-q*.2,ny),(px+6-q*.2,py)],mix(h,'#ffffff',.22),h,1.6);lipat(c,px-6,py,px+6,py,0,2,150);px,py=nx,ny;s+=a*.055+(.02 if q>9 else 0)*(1 if a>0 else -1)
            if q>4:dn+=[(px,py)]*3
    r.shuffle(dn)
    for x,y in dn:
        for k in range(6):bilah(c,x+r.gauss(0,34),y+r.gauss(0,24),r.uniform(.1,3.0),r.uniform(34,62),6,'#2c5a33',r.choice(('#6c9a42','#a9c45a','#d4da7e','#4f8240')),.35,.1)
def pisang(c):
    x,y=LW/2,LH-4;bentuk(c,[(x-30,y),(x-22,y-330),(x+22,y-330),(x+32,y)],'#b9bd72','#6b6f3f',3)
    for i in range(5):lipat(c,x-22+i*11,y-10,x-16+i*8,y-320,4,2,90)
    for i in(0,7,1,6,2,5,3,4):
        a=-math.pi/2+(i-3.5)*.36;px,py,s=x,y-320,a;L=330;K=[];A=[];n=18
        for q in range(n+1):
            t=q/n;w=44*max(0,math.sin((t*.93+.05)*math.pi))**.55*(1 if t<.95 else .5);nx,ny=-math.sin(s),math.cos(s);K.append((px+nx*w,py+ny*w));A.append((px-nx*w,py-ny*w));px+=math.cos(s)*L/n;py+=math.sin(s)*L/n;s+=(.055 if math.cos(a)>0 else -.055)*(1+2.2*t)*(1 if abs(math.cos(a))>.3 else .5)
        d=.5-.5*math.cos(a-2.4);bentuk(c,K+A[::-1],mix('#d3dd77','#6f9f45',d),mix('#6f9a40','#275a35',d),2.6)
        for q in range(2,n-1):lipat(c,(K[q][0]+A[q][0])/2,(K[q][1]+A[q][1])/2,K[q+1][0],K[q+1][1],0,1.3,70);lipat(c,(K[q][0]+A[q][0])/2,(K[q][1]+A[q][1])/2,A[q+1][0],A[q+1][1],0,1.3,70)
def hutan(c):
    global LW,LH
    r=random.Random(11);T=[]
    bentuk(c,[(300,LH-4),(306,LH-420),(340,LH-420),(352,LH-4)],'#a59580','#4d4239',3)
    for k in range(9):
        cx,cy,rr=320+r.uniform(-190,190),LH-470+r.uniform(-300,150),r.uniform(90,170)
        for i in range(90):a=r.uniform(0,6.28);q=math.sqrt(r.random())*rr;T.append((cx+math.cos(a)*q,cy+math.sin(a)*q*.7,cy))
    T.sort(key=lambda q:q[1]+r.uniform(-60,60),reverse=True)
    for x,y,cy in T:
        te=min(1,max(0,.62-(x-160)/900-(y-cy)/230+r.uniform(-.2,.2)));w=mix(mix('#1c3d33','#3f7040',min(1,te*1.6)),'#a8c364',max(0,te-.55)*1.8)
        for k in range(6):
            c.save();c.translate(x+r.uniform(-18,18),y+r.uniform(-12,12));c.rotate(r.uniform(0,360));c.drawOval(skia.Rect.MakeLTRB(-12,-5,12,5),skia.Paint(AntiAlias=True,Color=rgb(TINTA,50)));c.drawOval(skia.Rect.MakeLTRB(-10.4,-4.2,10.4,4.2),skia.Paint(AntiAlias=True,Color=rgb(w)));c.restore()
if __name__=='__main__':
    simpan('padi',W,W,[padi,muda,bulir,jerami,singkong,ilalang,padi,ilalang],4);simpan('pohon2',LW,LH,[kelapa,bambu,pisang,hutan],4)
    a=Image.open('/tmp/padi.png');b=Image.open('/tmp/pohon2.png');q=Image.open('/tmp/rumah.png');w=Image.new('RGB',(2560,2200),(190,205,215));w=Image.new('RGB',(2560,2200),(150,175,150));w.paste(a,(0,0),a);w.paste(b.resize((1920,675)),(0,730),b.resize((1920,675)));w.paste(q,(0,1420),q);w.save('/tmp/l.png')
