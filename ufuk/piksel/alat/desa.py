# satu desa = satu daftar bentuk; tanah, teras, air, tabrakan, dan letak benda dihitung dari situ
import numpy as np,json,sys
from PIL import Image
from scipy import ndimage as nd
K='web/a/';P=np.load('/tmp/palet.npy')
W,D=1040,900;r=np.random.default_rng(11)
def ns(s,seed,o=3,w=W,d=D):
  q=np.random.default_rng(seed);v=0;a=1;t=0
  for i in range(o):
    g=q.random((int(d/s)+4,int(w/s)+4));z=nd.map_coordinates(g,np.mgrid[:d,:w]/s+1,order=1 if 0 else 3,mode='nearest');v=v+a*z;t+=a;a*=.5;s/=2
  return v/t
yy,xx=np.mgrid[:D,:W].astype(float)
jl=[(470,900),(476,800),(520,720),(512,640),(440,560),(410,480),(470,400),(560,330),(580,250),(520,170),(500,95),(505,20)]
jy=np.array([p[1] for p in jl][::-1]);jx=np.array([p[0] for p in jl][::-1])
from scipy.interpolate import PchipInterpolator as Pc
fx=Pc(jy,jx);JX=fx(np.clip(np.arange(D),20,899));
dj=np.abs(xx-JX[:,None]);
jalan2=np.hypot(np.maximum(np.abs(xx-560)-210,0),(yy-(716+10*np.sin(xx/60)))*1.25)
# ---- tinggi: punggung bukit di utara, teras, lalu desa datar
baw=np.clip((560-yy+40*np.sin(xx/150+.6)+46*(ns(150,4)-.5)*2)/470,0,1)
h0=baw**.92*150;N=13;st=150/N
q=h0/st;hT=np.floor(q)*st
puncak=yy<96+18*np.sin(xx/90);hT=np.where(puncak,150,hT);hT=np.minimum(hT,150)
jk=dj<15;hh=nd.gaussian_filter(h0,5);hj=np.minimum(hh,150);hj=np.where(yy<110,np.minimum(150,hj+(110-yy)*1.),hj)
b=np.clip((22-dj)/8,0,1);h=np.where(b>0,np.where(b>=1,hj,hT*(1-b)+hj*b),hT);h=np.round(h).astype(int)
# ---- jenis
gal=nd.binary_dilation(np.abs(np.diff(np.floor(q),axis=0,prepend=np.floor(q)[:1]))>0,iterations=1)
sekat=np.zeros((D,W),bool);pt=ns(46,9,1)
kot=np.floor(q)*7.3;sx=np.abs(((xx+kot*37+12*np.sin(yy/20+kot))%(118+14*np.sin(kot)))-0)<3;sekat=sx
sawah=(~puncak)&(q>1.0)&(b<=.05)&(yy>96)&(xx>14)&(xx<W-14)&(~gal)&(~sekat)
sawah=nd.binary_opening(sawah,np.ones((5,5)))
# jarak dari dinding di belakang supaya pematang terlihat
l,n=nd.label(sawah);z=nd.sum(sawah,l,range(1,n+1));sawah=np.isin(l,np.where(z>300)[0]+1);l,n=nd.label(sawah)
u=np.random.default_rng(2).random(n+1);jn=np.where(u<.42,1,np.where(u<.8,2,3));J=np.where(sawah,jn[l],0)# 1 air, 2 hijau, 3 kuning
kolam=(((xx-250)/92)**2+((yy-812)/38)**2+.24*(ns(40,8)-.5)*2)<1
par=np.abs(yy-(608+13*np.sin(xx/70)+6*np.sin(xx/23)))<6;par&=~(dj<15)
air=(J==1)|kolam|par
tanahj=(dj+5*(ns(9,5)-.5)*2<11)|(jalan2+6*(ns(9,6)-.5)*2<11)|(np.hypot((xx-560)/64,(yy-716)/34)+.25*(ns(14,7)-.5)*2<1)
tanahj&=~kolam
# ---- warna dasar
RAMP={'rumput':[(38,74,44),(54,98,46),(74,122,50),(98,146,56),(130,170,70)],'tanah':[(104,72,52),(134,98,66),(164,126,84),(190,154,108)],'lumpur':[(46,58,66),(58,74,82),(74,92,98)],'dinding':[(46,38,46),(74,54,50),(100,74,58),(126,96,70)],'padi':[(40,92,44),(58,120,44),(86,150,52),(124,178,70)],'kuning':[(126,96,40),(168,128,44),(204,164,62),(230,198,100)]}
def ramp(n,v):
  R=np.array(RAMP[n],float);i=np.clip((v*len(R)).astype(int),0,len(R)-1);return R[i]
B=np.array([[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]])/16-.47;Bd=np.tile(B,(D//4+1,W//4+1))[:D,:W]
g1=ns(70,1);g2=ns(16,2,2);dt=r.random((D,W))
v=.10+g1*.62+g2*.30-.05+Bd*.16;C=ramp('rumput',v)
tuf=(r.random((D,W))<.022);C[tuf]=np.array(RAMP['rumput'][4]);C[np.roll(tuf,1,0)]=np.array(RAMP['rumput'][1]);
v=.12+ns(12,3,2)*.8+Bd*.2;C=np.where(tanahj[...,None],ramp('tanah',v),C)
kr=tanahj&(r.random((D,W))<.012);C[kr]=(206,190,160);C[np.roll(kr,1,0)&tanahj]=(96,70,56)
tp=tanahj&~nd.binary_erosion(tanahj);C[tp]=np.array(RAMP['rumput'][1])
for k,nm in((2,'padi'),(3,'kuning')):
  bar=((xx+2*np.sin(yy/7))%6<3.2);v=.18+.55*bar+.25*ns(5,20+k,1)+Bd*.25;C=np.where((J==k)[...,None],ramp(nm,v),C)
C=np.where(air[...,None],ramp('lumpur',.2+ns(20,12,2)*.7),C)
pem=nd.binary_dilation(sawah,iterations=3)&~sawah&~tanahj&(q>1);C=np.where((pem&(dt<.8))[...,None],ramp('rumput',.45+g2*.6+Bd*.2),C)
ta=nd.binary_dilation(kolam,iterations=3)&~kolam;C[ta]=np.array(RAMP['tanah'][1]);C[nd.binary_dilation(kolam,iterations=1)&~kolam]=np.array(RAMP['dinding'][0])
ta=nd.binary_dilation(par,iterations=2)&~par&~tanahj;C=np.where(ta[...,None],ramp('dinding',.3+dt*.7),C)
# ---- proyeksi miring: layar y = z - tinggi
T=150;HL=D+T;G=np.zeros((HL,W,3));Nn=np.zeros((HL,W,2));Wm=np.zeros((HL,W));Zd=np.full((HL,W),-1)
gy,gx=np.gradient(nd.gaussian_filter(C@[.3,.55,.15],.5)/255);
for x in range(W):
  pr=None
  for z in range(D):
    hz=h[z,x];sy=z-hz+T
    if pr is not None and sy>pr+1:# dinding menghadap kita
      n=sy-pr-1
      for k in range(n):
        y=pr+1+k;t=k/max(1,n-1);bt=((x+(y//4)*5)%11==0) or y%4==0
        w=.62-.5*t+.16*((x*7+y*13)%5)/5-(.26 if bt else 0);G[y,x]=np.array(RAMP['dinding'])[int(np.clip(w*4,0,3))]
        if k<2 and not tanahj[z,x]:G[y,x]=np.array(RAMP['rumput'])[2-k+(x*3%2)]
        elif k==2 and (x*5+z)%3==0 and not tanahj[z,x]:G[y,x]=np.array(RAMP['rumput'])[1]
        Wm[y,x]=0;Nn[y,x]=(0,-.75);Zd[y,x]=z
    if 0<=sy<HL:
      G[sy,x]=C[z,x];Wm[sy,x]=1. if air[z,x] else 0;Zd[sy,x]=z
      Nn[sy,x]=(-gx[z,x]*2.2,.42+gy[z,x]*2.2)
    pr=sy if pr is None else max(pr,sy)
# bibir punggung bukit: rumput tidak rata, supaya tepinya hidup
for x in range(W):
  e=int(5+4*np.sin(x/37)+3*np.sin(x/11+1)+r.integers(0,3));e=max(1,e)
  if not tanahj[0,x]:
    Zd[:e,x]=-1;G[e:e+2,x]=np.array(RAMP['rumput'])[3+(x%3==0)]
  else:Zd[:3,x]=-1
kosong=Zd<0
# bayang di kaki dinding
wal=np.zeros((HL,W),bool)
for x in range(W):
  d=np.diff(h[:,x]);zz=np.where(d<-2)[0]
  for z in zz:
    y=z+1-h[z+1,x]+T
    if y+4<HL:G[y:y+2,x]*=.62;G[y+2:y+4,x]*=.8
q8=np.dstack([G,np.where(kosong,0,255)]).clip(0,255).astype('u1')
Image.fromarray(q8).save(K+'tanah.png',optimize=True)
Image.fromarray(8*(np.dstack([(Nn[...,0].clip(-1,1)*.5+.5)*255,(Nn[...,1].clip(-1,1)*.5+.5)*255,Wm*255])//8).astype('u1')|0).save(K+'tanah-n.png',optimize=True)
# ---- benda
O=[];pakai=np.zeros((D,W),bool)
def t(n,x,z,**k):
  o=[n,int(x),int(z)];O.append(o);return o
Tb=[]# tabrakan [x,z,rx,rz]
for x,z,b_ in[(330,668,0),(690,656,1),(800,712,0),(400,790,1),(640,806,0),(900,640,1),(168,690,0)]:
  O.append(['r0',x,z,b_]);Tb.append([x-4,z-13,52,15]);pakai[max(0,z-60):z+14,max(0,x-66):x+66]=1
for x,z in[(300,470),(724,392)]:O.append(['r1',x,z,0]);Tb.append([x,z-9,30,10]);pakai[z-34:z+8,x-40:x+40]=1
O.append(['b3',560,44,0]);Tb.append([560,40,17,7]);pakai[10:60,520:600]=1
O.append(['b0',640,742,0]);Tb.append([632,738,8,4]);pakai[700:752,590:690]=1
def bebas(x,z,ra):return 6<x<W-6 and 6<z<D-3 and not pakai[int(z),int(x)] and not tanahj[int(max(0,z-ra)):int(z+ra),int(max(0,x-ra)):int(x+ra)].any() and not air[int(max(0,z-3)):int(z+3),int(max(0,x-6)):int(x+6)].any() and not sawah[int(z),int(x)]
nn=0
for _ in range(2600):
  x,z=r.integers(10,W-10),r.integers(100,D-4);tepi=min(x,W-x)
  pil=r.random();
  if z<590 and not(tepi<60 or pil<.10):continue
  if not bebas(x,z,17):continue
  if any(abs(x-o[1])<30 and abs(z-o[2])<20 for o in O if o[0][0] in 'pb' and len(o[0])==2):continue
  n=['p0','p1','p2','p3','p3','p1','p2'][r.integers(0,7)]
  if z>610 and nn>74 and tepi>90:continue
  O.append([n,int(x),int(z),int(r.integers(0,2))]);Tb.append([int(x),int(z)-2,7 if n!='p1' else 14,3]);pakai[max(0,z-8):z+6,max(0,x-14):x+14]=1;nn+=1
for x,z,n in[(150,60,'p3'),(905,66,'p3'),(985,74,'p1'),(60,72,'p1'),(330,30,'p2')]:O.append([n,x,z,0]);Tb.append([x,z-2,7,3])
# rumpun
for _ in range(5200):
  x,z=r.integers(3,W-3),r.integers(8,D-1)
  if pakai[z,x] or tanahj[z,x] or (air[z,x] and not sawah[z,x]) :continue
  if sawah[z,x]:
    if J[z,x]==1:
      if r.random()<.16:O.append(['pd3' if r.random()<.0 else 'pd1',x,z,int(r.integers(0,2))])
    continue
  if q[z,x]>1 and yy[z,x]>96 and r.random()<.62:continue
  k=r.random();pn=z<100
  O.append([('f6','f7','f9','f8')[r.integers(0,4)] if k<(.55 if pn else .72) else ('B0','B1','B2','B3')[r.integers(0,4)] if k<.97 else 'f10',x,z,int(r.integers(0,2))])
for k,nm in((2,'pd0'),(3,'pd2')):
  zs,xs=np.where((J==k));
  for z,x in zip(zs,xs):
    if z%6==0 and (x+(z//6%3)*4)%11==0 and r.random()<.9:O.append([nm,int(x+r.integers(-2,3)),int(z+r.integers(-2,3)),int(r.integers(0,2))])
for a in np.linspace(0,6.28,46):
  x,z=250+97*np.cos(a),812+41*np.sin(a)
  if r.random()<.55 and 0<x<W:O.append(['f8' if r.random()<.6 else 'pd4',int(x),int(z),int(r.integers(0,2))])
for x in range(4,W,5):
  if not tanahj[8,x] and r.random()<.75:O.append([('f6','f7','f9','pd5')[r.integers(0,4)],x+int(r.integers(-2,3)),int(7+4*np.sin(x/37)+3*np.sin(x/11+1)+r.integers(1,4)),int(r.integers(0,2))])
O=[[o[0],int(o[1]),int(o[2]),int(h[min(D-1,o[2]),min(W-1,max(0,o[1]))]),int(o[3]) if len(o)>3 else 0] for o in O];O.sort(key=lambda o:o[2])
# peta jalan tiap 4 px: tinggi, terlarang
g=4;Hk=h[::g,::g];Lr=air[::g,::g]|sawah[::g,::g]
for x,z,a,c in Tb:Lr[max(0,int((z-c)/g)):int((z+c)/g)+1,max(0,int((x-a)/g)):int((x+a)/g)+1]=1
Image.fromarray(np.dstack([Hk,Lr*255,Hk*0]).astype('u1')).save(K+'jalan.png')
json.dump({'w':W,'d':D,'t':T,'g':g,'o':O,'mulai':[560,722],'lampu':[[330+22,672],[690-22,660],[800+22,716],[400-22,794],[640+22,810],[900-22,644],[560,14]]},open(K+'desa.json','w'),separators=(',',':'))
print(len(O),nn,G.shape);Image.fromarray(q8).convert('RGB').save('/tmp/l.png')
