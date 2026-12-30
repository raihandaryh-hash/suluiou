# tekstur piksel bangunan dan tanaman, plus tokoh. Semua digambar dari kode, tanpa aset orang lain.
import numpy as np,json
from PIL import Image
from scipy import ndimage as nd
K='/home/claude/dunia/public/a/';r=np.random.default_rng(5)
def ns(w,h,s,seed):
  q=np.random.default_rng(seed);gw,gh=max(1,int(w/s)),max(1,int(h/s));g=q.random((gh,gw));y,x=np.mgrid[:h,:w];return nd.map_coordinates(g,[y/h*gh,x/w*gw],order=1,mode='grid-wrap')
def ramp(v,R):
  R=np.array(R,float);return R[np.clip((v*len(R)).astype(int),0,len(R)-1)]
T={}
S=64;y,x=np.mgrid[:S,:S]
# genteng tanah liat
bar=y//8;kx=(x+(bar%2)*4)%8;ky=y%8;t=np.sin((kx+.5)/8*np.pi);v=.30+.42*t-.05*ky*.5+.22*(np.random.default_rng(2).random((8,17))[bar,((x+(bar%2)*4)//8)]-.5)+.12*(r.random((S,S))-.5)
v=np.where(ky==7,.05,v);v=np.where(ky==0,v+.14,v);v=np.where(kx==7,v*.55,v);T['genteng']=ramp(v,[(70,34,34),(104,50,42),(136,66,50),(164,84,60),(190,108,76),(214,138,100)])
# ijuk/alang
bar=y//11;ky=y%11;st=np.random.default_rng(3).random((6,S))[bar%6,x];v=.34+.40*st+.10*ns(S,S,7,4)-.032*ky+.10*(r.random((S,S))-.5);v=np.where(ky>=9+(st*2).astype(int),.04,v);T['ijuk']=ramp(v,[(46,38,36),(72,58,48),(98,80,60),(124,104,74),(150,128,90),(174,152,110)])
# sirap kayu kelabu
bar=y//9;off=(bar*5)%13;kx=(x+off)%13;ky=y%9;st=np.random.default_rng(6).random((8,6))[bar%8,((x+off)//13)%6];v=.36+.34*st+.12*ns(S,S,4,7)-.02*ky+.1*(r.random((S,S))-.5);v=np.where((ky==8)|(kx==0),.02,v);T['sirap']=ramp(v,[(40,40,46),(62,62,68),(84,84,88),(104,104,106),(126,126,124)])
# papan tegak
kx=x%8;st=np.random.default_rng(8).random(8)[x//8];v=.36+.26*st+.22*ns(8,S,1,9)[y%S,(x//2+y//9)%8]*.8+.08*(r.random((S,S))-.5);v=np.where(kx==0,.03,v);T['papan']=ramp(v,[(44,32,30),(68,48,40),(94,68,52),(120,88,64),(146,110,78)])
# bilik anyaman bambu
a=((x//3+y//3)%2);b=((x+y)%3);v=.50+.26*a-.12*(b==0)+.16*ns(S,S,9,12)+.10*(r.random((S,S))-.5);v=np.where((x%3==0)&(a==0),v-.18,v);T['bilik']=ramp(v,[(120,96,66),(150,122,82),(178,150,104),(202,176,128),(220,198,152)])
# plester kapur
v=.62+.30*(ns(S,S,12,13)-.4)+.12*(r.random((S,S))-.5);v=np.where(y>56,v-.25*(y-56)/8,v);T['kapur']=ramp(v,[(150,146,142),(178,174,166),(202,198,188),(218,214,204),(232,228,218)])
# batu kali
P=np.random.default_rng(14).random((26,2))*S;d=np.stack([np.hypot((x-p[0]+32)%S-32,((y-p[1]+32)%S-32)*1.25) for p in P]);s=np.sort(d,0);id=d.argmin(0);e=s[1]-s[0];v=.30+.34*np.random.default_rng(15).random(26)[id]+.10*(r.random((S,S))-.5)-.012*s[0]*1.5+.16*((x+y)%5==0)*.4;v=np.where(e<1.5,.03,v);v=np.where((e>=1.5)&(e<3)&(((y-P[id,1]+32)%S-32)<0),v+.16,v);T['batu']=ramp(v,[(52,50,54),(82,78,78),(108,104,100),(134,130,122),(162,158,148)])
# balok kayu gelap
v=.35+.4*ns(S,S,3,16)[(y//1),(x//5)%S]+.12*(r.random((S,S))-.5);T['kayu']=ramp(v,[(38,28,28),(56,40,36),(76,54,44),(98,72,56)])
# kain bergaris
v=(x//8)%2;c=np.where(v[...,None]>0,(222,214,198),(178,58,52)).astype(float)*(1-.10*(r.random((S,S,1))));T['kain']=c
# daun palem dan pisang: alfa
def alfa(c,a):return np.dstack([c,a*255.])
w,h=64,24;yy,xx=np.mgrid[:h,:w];m=np.abs(yy-11.5);L=11.5*np.sin(np.clip((xx+5)/66,0,1)*np.pi)**.55;hel=((xx-m*.9).astype(int)%4)<3;a=(m<=L*(.80+.2*((xx*7)%5)/5))&hel|(m<1.2);v=.45+.35*((xx-m*.9).astype(int)%4==1)-.10*(yy>11)+.1*(r.random((h,w))-.5);v=np.where(m<1.2,.85,v);T['nyiur']=alfa(ramp(v,[(36,58,38),(54,84,46),(78,110,54),(106,138,64),(150,168,88)]),a)
a=(m<=L*.98)&~((xx%13==0)&(m>5));v=.45+.22*(((xx*2-m).astype(int)%7)<2)+.12*(yy<11)+.08*(r.random((h,w))-.5);v=np.where(m<1.2,.95,v);T['pisang']=alfa(ramp(v,[(42,78,42),(62,104,50),(88,132,60),(122,162,78),(172,194,112)]),a)
nm=['genteng','ijuk','sirap','papan','bilik','kapur','batu','kayu','kain']
for n in nm:Image.fromarray(T[n].clip(0,255).astype('u1')).save(K+n+'.png',optimize=True)
for n in('nyiur','pisang'):Image.fromarray(T[n].clip(0,255).astype('u1')).save(K+n+'.png',optimize=True)
# ---- atlas kartu: rumpun daun, semak, rumput, bunga, padi
AT=np.zeros((256,512,4));R={}
def tempel(n,q,X=[0,0,0]):
  h,w=q.shape[:2]
  if X[0]+w+2>512:X[0]=0;X[1]+=X[2]+2;X[2]=0
  AT[X[1]:X[1]+h,X[0]:X[0]+w]=q;R[n]=[X[0],X[1],w,h];X[0]+=w+2;X[2]=max(X[2],h)
def rumpun(sd,w=34,h=30,n=26,buah=None,R_=None):
  q=np.random.default_rng(sd);C=np.zeros((h,w));A=np.zeros((h,w),bool);yy,xx=np.mgrid[:h,:w];F=np.zeros((h,w),bool)
  P=[(q.normal(w/2,w*.19),q.normal(h/2,h*.18)) for _ in range(n)];P.sort(key=lambda p:p[1]*-1)
  for i,(px,py) in enumerate(P):
    rr=q.uniform(3,5.2);d=np.hypot(xx-px,(yy-py)*1.1);g=(d<rr)&(((xx*3+yy*5+i)%7)!=0);C[g]=.34+.50*(1-py/h)+.16*((yy[g]-py)<-1)-.20*((yy[g]-py)>rr*.45);A|=g
  C+=.18*(q.random((h,w))-.5)
  c=ramp(C,R_ or [(70,70,72),(104,104,104),(140,140,138),(178,178,174),(214,214,206),(244,244,234)])
  if buah:
    for _ in range(7):
      a_,b_=int(q.uniform(6,w-7)),int(q.uniform(6,h-7))
      if A[b_,a_]:c[b_:b_+2,a_:a_+2]=buah;A[b_:b_+2,a_:a_+2]=1
  return alfa(c,A)
for i in range(4):tempel(f'd{i}',rumpun(20+i))
tempel('db',rumpun(31,buah=(236,120,60)))
def rumput(sd,w,h,n,R_,bunga=None):
  q=np.random.default_rng(sd);c=np.zeros((h,w,3));A=np.zeros((h,w),bool);R_=np.array(R_,float)
  for i in range(n):
    x0=q.uniform(w*.32,w*.68);t=q.uniform(-1,1);H=q.uniform(.55,1)*h
    for k in range(int(H)):
      u=k/h;xx=int(x0+t*w*.44*u**1.5);yy=h-1-k
      if 0<=xx<w:A[yy,xx]=1;c[yy,xx]=R_[min(len(R_)-1,int((u*.9+.1*(i%3))*len(R_)))]
    if bunga and i%3==0:
      yy=max(1,h-int(H));xx=int(np.clip(x0+t*w*.44*(H/h)**1.5,1,w-2))
      for a,b in((0,0),(1,0),(-1,0),(0,1),(0,-1)):A[yy+b,xx+a]=1;c[yy+b,xx+a]=bunga[0]
      c[yy,xx]=bunga[1]
  return alfa(c,A)
H=[(52,68,42),(76,96,52),(104,124,62),(140,156,82)]
for i in range(3):tempel(f'g{i}',rumput(40+i,16,12,13,H))
tempel('pakis',rumput(47,26,18,22,[(44,62,44),(62,86,52),(86,112,62),(122,146,82)]))
for i,b in enumerate([((240,238,228),(232,186,70)),((70,98,206),(150,176,240)),((236,172,60),(180,104,40)),((214,120,140),(246,206,170))]):tempel(f'b{i}',rumput(50+i,16,15,10,H,b))
tempel('padi',rumput(60,12,13,12,[(58,92,46),(84,124,54),(122,158,68),(168,190,96)]));tempel('kuning',rumput(61,12,13,12,[(112,98,46),(156,134,58),(194,168,78),(224,202,118)]))
tempel('alang',rumput(62,18,22,16,[(96,92,58),(132,124,74),(168,158,98),(206,196,142)]))
asap=np.zeros((20,20,4));yy,xx=np.mgrid[:20,:20];d=np.hypot(xx-9.5,yy-9.5)+2*(r.random((20,20))-.5);asap[d<9]=(232,228,222,255);asap[(d<9)&(xx+yy>22)]=(198,196,196,255);tempel('asap',asap)
def tulis(n,B,W):
  h=len(B);q=np.zeros((h,len(B[0]),4))
  for j,l in enumerate(B):
    for i,ch in enumerate(l):
      if ch!='.':q[j,i]=(*W[ch],255)
  tempel(n,q)
AP={'a':(230,92,40),'b':(250,158,56),'c':(255,232,160),'k':(44,38,44),'t':(120,84,56),'d':(82,56,44)}
tulis('A0',['...a....','...ab...','..aab...','..abba..','.abcba..','.abccba.','abccccba','abcccbba','.bccccb.'],AP);tulis('A1',['....a...','..a.ab..','..abab..','..bbba..','.abcbba.','.abccba.','abccccba','abbcccba','.bccccb.'],AP)
tulis('T',['.kkk.','kbbbk','.ttt.','..t..','..t..','..d..','..d..','..d..','..d..','..d..'],AP)
# ---- tokoh: kekar, bergaris tepi, tanpa wajah, kepala terpisah dari badan
def tokoh(c,arah,f,anak=False):
  W,H=26,38;L=np.zeros((H,W,3));A=np.zeros((H,W),bool);yy,xx=np.mgrid[:H,:W];cx=12.5;G=[0,1,2,1,0][f] if f else 0
  lk=[(0,0),(3,-3),(0,0),(-3,3),(0,0)][f];nk=[0,1,0,1,0][f];sis=arah==2
  s=.72 if anak else 1.;dasar=36
  def isi(m,col,g=1.):
    col=np.array(col,float);v=np.where(xx<cx-2,1.10,np.where(xx>cx+2,.80,.97));q=col[None,None]*v[...,None]*g;L[m]=q[m].clip(0,255);A[m]=1
  def kot(x0,x1,y0,y1):return (xx>=round(x0))&(xx<=round(x1))&(yy>=round(y0))&(yy<=round(y1))
  kaki=9*s;bad=13*s;pin=dasar-kaki;bah=pin-bad
  rok=c.get('rok')
  if sis:
    for i,o in enumerate(lk):
      m=kot(cx-2+o*.9,cx+1+o*.9,pin-1,dasar-(1 if o and i else 0));isi(m,c['celana'] if not rok else c['kaki'],.8 if i else 1.);isi(m&(yy>=dasar-1),c['sepatu']);isi(kot(cx-2+o*.9-1,cx-2+o*.9,dasar-1,dasar)*(o!=99),c['sepatu'])
  else:
    for i,sg in enumerate((-1,1)):
      up=2 if (f==1 and i==0) or (f==3 and i==1) else 0;m=kot(cx+sg*2.6-1.5,cx+sg*2.6+1.5,pin-1,dasar-up);isi(m,c['celana'] if not rok else c['kaki']);isi(m&(yy>=dasar-up-1),c['sepatu'])
  if rok:
    t=(yy-(pin-3*s))/(kaki+1*s);le=(4.4+2.4*np.clip(t,0,1))*(s if anak else 1)+(.8 if anak else 0);m=(np.abs(xx-cx-(0 if not sis else lk[0]*.12*np.clip(t,0,1)))<le)&(yy>=pin-3*s)&(yy<=dasar-2+(0 if f in(0,2,4) else -1));isi(m,rok);isi(m&((xx+ (1 if f%2 else 0))%4==0)&(yy>pin),rok,.84);isi(m&(yy>=dasar-3),rok,.78)
  tb=pin+(1 if rok else 1);b0=bah+nk
  lb=(4.6 if not sis else 3.6)*(.86 if anak else 1);m=(np.abs(xx-cx)<lb+(.5*((yy-b0)/bad)))&(yy>=b0)&(yy<=tb);isi(m,c['baju']);isi(m&(yy==round(b0)),c['baju'],1.16);isi(m&(yy>=tb-1),c['baju'],.72)
  if c.get('rompi') is not None and arah!=0:isi(m&(np.abs(xx-cx)<1.2),c['rompi'])
  if c.get('tas') is not None:
    if arah==0:isi(kot(cx-3,cx+3,b0+2,b0+9*s),c['tas']);isi(kot(cx-3,cx+3,b0+5,b0+5),c['tas'],.6)
    elif sis:isi(kot(cx+3,cx+5,b0+1,b0+8*s),c['tas'])
    else:isi(m&((np.abs(xx-cx)>2.2)&(np.abs(xx-cx)<3.4)&(yy<b0+7)),c['tas'],.8)
  # lengan
  pl=9*s;ay=[0,1.6,0,-1.6,0][f]
  if sis:
    m=(np.abs(xx-(cx-.5-ay*1.3*np.clip((yy-b0-1)/pl,0,1)))<1.6)&(yy>=b0+1)&(yy<=b0+pl);isi(m,c['lengan'],.88);isi((np.abs(xx-(cx-.5-ay*1.3))<1.4)&(yy>b0+pl)&(yy<=b0+pl+2),c['kulit'])
  else:
    for i,sg in enumerate((-1,1)):
      o=ay*sg*.6;X=cx+sg*(lb+1.6);m=(np.abs(xx-X)<1.6)&(yy>=b0+1)&(yy<=b0+pl+o);isi(m,c['lengan']);isi((np.abs(xx-X)<1.4)&(yy>b0+pl+o)&(yy<=b0+pl+2+o),c['kulit'])
  B1=A.copy()
  # kepala
  ky=b0-6.6;R0=5.6 if not anak else 5.2;HD=np.zeros((H,W),bool)
  def kis(m,col,g=1.):
    nonlocal HD;isi(m,col,g);HD|=m
  d=np.hypot((xx-cx)/(1. if not sis else 1.),(yy-ky)*1.02);kp=d<R0
  kis(kp,c['kulit']);kis(kp&(yy>ky+2.6),c['kulit'],.86)
  if c.get('hijab') is not None:
    h=c['hijab'];muka=(np.hypot((xx-(cx if not sis else cx-2.6))/ (3.2 if not sis else 2.6),(yy-ky-.6)/3.7)<1)&(arah!=0)
    m=(d<R0+.9)&~muka;kis(m,h);kd=(np.abs(xx-cx)<R0-.5+(yy-ky)*.10)&(yy>ky)&(yy<b0+3.6*s)&~muka;kis(kd,h,.94);kis(kd&(yy>=b0+2.6*s),h,.76);kis(m&(yy<ky-3.6),h,1.12)
  else:
    h=c['rambut'];ge=np.where((xx%3)==0,1.,0.)
    m=(d<R0+.7)&((yy<ky-1.0+ge) if arah!=0 else (yy<ky+3.4+ge)|(d>R0-.6)&(yy<ky+3))
    if sis:m=(d<R0+.7)&((yy<ky-1.4+ge)|((xx>cx+.4)&(yy<ky+2.4)))
    kis(m,h);kis(m&(yy<ky-3.4)&(xx<cx+1),h,1.45)
    if c.get('peci') is not None:m=(np.abs(xx-cx)<5.2)&(yy>=ky-6.6)&(yy<=ky-2.6);kis(m,c['peci']);kis(m&(yy<ky-5.6),c['peci'],1.5)
  # celah tipis antara kepala dan badan
  if c.get('hijab') is None:
    celah=nd.binary_dilation(HD,np.ones((3,1)))&~HD&(yy>ky+3);L[celah]=(34,26,34);A[celah]=1
  O=nd.binary_dilation(A)&~A;L[O]=(34,26,34);A|=O
  tep=HD&nd.binary_dilation(B1&~HD)&(yy>ky);L[tep]*=.8
  return alfa(L,A)
KU=(176,124,88);K2=(150,100,70);RB=(44,34,38);bz=dict(kulit=KU,rambut=RB,sepatu=(70,48,44),celana=(58,62,84),kaki=(70,48,44))
TK={'k':dict(bz,baju=(58,104,184),lengan=(236,230,216),rompi=(236,230,216),tas=(156,98,58)),
'm':dict(bz,hijab=(240,186,66),baju=(236,226,206),lengan=(236,226,206),rok=(156,74,62)),
'n':dict(bz,hijab=(240,186,66),baju=(236,226,206),lengan=(236,226,206),rok=(156,74,62),_a=1),
'a':dict(bz,peci=(40,38,46),baju=(222,226,226),lengan=(222,226,226),celana=(94,112,96),_a=1),
'g':dict(bz,kulit=K2,hijab=(214,206,196),baju=(112,84,112),lengan=(112,84,112),rok=(96,74,62)),
'e':dict(bz,kulit=K2,hijab=(96,136,182),baju=(230,222,206),lengan=(230,222,206),rok=(134,72,58)),
'l':dict(bz,kulit=K2,peci=(40,38,46),baju=(196,150,92),lengan=(196,150,92),celana=(74,66,70))}
WR=[((92,132,112),None,(70,74,92)),((196,92,78),(232,214,190),(92,70,86)),((214,170,86),None,(66,82,98)),((122,108,164),(196,178,214),(78,72,104)),((84,142,168),None,(108,82,64)),((224,214,196),(118,156,132),(120,86,72))]
for i,(b,hj,c) in enumerate(WR):TK[f'c{i}']=dict(bz,kulit=[KU,K2][i%2],baju=b,lengan=b,celana=c,**({'hijab':hj,'rok':c} if hj else {}))
Q={};SH=np.zeros((len(TK)*40,3*5*28,4));
for j,(n,c) in enumerate(TK.items()):
  an=c.pop('_a',False)
  for ai,ar in enumerate((0,2,4)):
    for f in range(5):SH[j*40:j*40+38,(ai*5+f)*28:(ai*5+f)*28+26]=tokoh(c,ar,f,an)
  Q[n]=j
Image.fromarray(SH.clip(0,255).astype('u1')).save(K+'tokoh.png',optimize=True)
Image.fromarray(AT.clip(0,255).astype('u1')).save(K+'kartu.png',optimize=True)
json.dump({'kartu':R,'tokoh':Q,'tw':SH.shape[1],'th':SH.shape[0]},open('/home/claude/dunia/src/atlas.json','w'))
v=Image.new('RGB',(1260,900),(108,124,84));s=Image.fromarray(SH.clip(0,255).astype('u1'))
for j in range(13):
  for i,f in enumerate((0,1,3,5,6,8,10,11,13)):
    q=s.crop((f*28,j*40,f*28+26,j*40+38)).resize((78,114),0);v.paste(q,(i*72+(j//7)*640,(j%7)*126),q)
v.save('/tmp/l.png');w=Image.new('RGB',(1300,560),(108,124,84))
for i,n in enumerate(nm):w.paste(Image.open(K+n+'.png').resize((140,140),0),(i*143,0))
a=Image.open(K+'kartu.png').resize((1024,512),0).crop((0,0,1024,260));w.paste(a,(0,150),a)
for i,n in enumerate(('nyiur','pisang')):a=Image.open(K+n+'.png').resize((256,96),0);w.paste(a,(i*270,440),a)
w.save('/tmp/l2.png')
