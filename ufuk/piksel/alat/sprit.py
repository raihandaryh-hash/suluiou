# lukisan Ufuk -> sprit piksel + normal, satu palet bersama
import numpy as np, json
from PIL import Image
from scipy import ndimage as nd
S='/home/claude/agung/main/public/a/'; K='/home/claude/piksel/web/a/'
def lin(a): a=a/255.;return np.where(a<=.04045,a/12.92,((a+.055)/1.055)**2.4)
M1=np.array([[.4122214708,.5363325363,.0514459929],[.2119034982,.6806995451,.1073969566],[.0883024619,.2817188376,.6299787005]])
M2=np.array([[.2104542553,.793617785,-.0040720468],[1.9779984951,-2.428592205,.4505937099],[.0259040371,.7827717662,-.808675766]])
def ok(rgb): return np.cbrt(lin(np.asarray(rgb,float))@M1.T)@M2.T
def muat(n): return np.asarray(Image.open(S+n).convert('RGBA')).astype(float)
def kecil(a,h=None,w=None,tajam=.55):# rata-rata luas berbobot alfa
  H,W=a.shape[:2]; h=h or max(1,round(H*w/W)); w=w or max(1,round(W*h/H))
  al=a[...,3:]/255; p=np.concatenate([a[...,:3]*al,al*255],2)
  q=np.stack([np.asarray(Image.fromarray(p[...,i].astype('f4')).resize((w,h),Image.BOX)) for i in range(4)],2)
  A=q[...,3:]/255; c=q[...,:3]/np.maximum(A,1e-3)
  b=nd.gaussian_filter(c*A,(.8,.8,0))/np.maximum(nd.gaussian_filter(A,(.8,.8,0)),1e-3); c=np.clip(c+(c-b)*tajam,0,255)
  return c,A[...,0]
def palet(n=60):
  r=np.random.default_rng(3);px=[]
  for f,b in [('kamu.webp',.16),('eroh.webp',.08),('warga.webp',.12),('pohon2.webp',.14),('rumah.webp',.14),('padi.webp',.08),('flora.webp',.10),('benda.webp',.06),('gunung.webp',.10),('gunung-senja.webp',.08)]:
    a=muat(f)[::6,::6];a=a[a[...,3]>200][:,:3];px.append(a[r.integers(0,len(a),int(30000*b))])
  px=np.concatenate(px);X=ok(px)*[1,1.7,1.7];C=X[r.integers(0,len(X),n)]
  for _ in range(40):
    d=((X[:,None]-C[None])**2).sum(2).argmin(1)
    for i in range(n):
      m=X[d==i];C[i]=m.mean(0) if len(m) else X[r.integers(0,len(X))]
  d=((X[:,None]-C[None])**2).sum(2).argmin(1);P=np.array([np.median(px[d==i],0) for i in range(n)])
  l=ok(P);k=(l[:,1:]-0);P=np.clip(P+(P-P.mean(1,keepdims=True))*.22,0,255)
  return P[np.argsort(ok(P)[:,0])]
P=palet();PO=ok(P)*[1,1.7,1.7];np.save('/tmp/palet.npy',P)
def ke(c,PQ=None,PP=None):
  PQ=PO if PQ is None else PQ;PP=P if PP is None else PP
  s=c.shape;X=ok(c.reshape(-1,3))*[1,1.7,1.7];o=np.empty(len(X),int)
  for i in range(0,len(X),20000):o[i:i+20000]=((X[i:i+20000,None]-PQ[None])**2).sum(2).argmin(1)
  return PP[o].reshape(s)
def normal(m,c,r=5.,k=.5):
  p=np.pad(m,1);d=nd.distance_transform_edt(p)[1:-1,1:-1];t=np.sqrt(np.minimum(d,r)*(2*r-np.minimum(d,r)))
  L=ok(c)[...,0]*m;t=nd.gaussian_filter(t+L*2.2,.6);gy,gx=np.gradient(t);n=np.stack([-gx,gy,np.full_like(gx,1/k)],2);n/=np.linalg.norm(n,axis=2,keepdims=True);return n
def jadi(c,A,tepi=.56,r=5.,amb=.5):
  m=A>amb;l,n=nd.label(m,np.ones((3,3)));
  if n>1:
    z=nd.sum(m,l,range(1,n+1));m=np.isin(l,[i+1 for i,v in enumerate(z) if v>=3])
  q=ke(c);nr=normal(m,c,r);dal=nd.binary_erosion(m,np.ones((3,3)) if 0 else None)
  g=m&~dal;q=np.where(g[...,None],ke(c*tepi+np.array([6,8,16])),q)
  return np.dstack([q,m*255]).astype('u1'),np.dstack([nr*.5+.5]).clip(0,1)
sprit={}
def tambah(n,c,A,**k): sprit[n]=jadi(c,A,**k)
def KUNING(a):# kerudung biru -> kuning, supaya Nisa selalu dikenali
  c=a[...,:3];L=c.mean(2);bl=(c[...,2]>c[...,0]*1.18)&(c[...,2]>60)
  g=np.clip(L/150,0,1.35)[...,None]*np.array([246,196,74]);a[...,:3]=np.where(bl[...,None],np.clip(g,0,255),c);return a
def orang(f,kol,bar,nm,sel=None,tinggi=47,olah=None):
  a=muat(f)
  if olah:a=olah(a)
  cw,ch=a.shape[1]//kol,a.shape[0]//bar
  for i in range(kol*bar):
    if sel is not None and i not in sel:continue
    r,k=divmod(i,kol);b=a[r*ch:(r+1)*ch,k*cw:(k+1)*cw]
    al=b[...,3]>120;ys=np.where(al.sum(1)>14)[0]
    if len(ys)<100: continue
    # kepala dibesarkan supaya terbaca di ukuran kecil; badan sedikit dipendekkan
    dasar=int(.965*ch);atas=ys[0];lehr=None
    isi=al[atas:atas+90].sum(1)
    besar=(f=='kamu.webp' and r<5) or (f=='eroh.webp' and r<5)
    if besar:
      hK=46;kep=b[atas-4:atas+hK].copy();xs=np.where((kep[:34,:,3]>120).sum(0)>2)[0];cx=int(xs.mean())
      R=30;kk=kep[:,cx-R:cx+R];z=1.55;kb=np.asarray(Image.fromarray(kk.astype('u1')).resize((int(2*R*z),int(kk.shape[0]*z)),Image.LANCZOS)).astype(float)
      o=np.zeros_like(b);bd=b.copy();bd[:atas+hK-6]=0
      o[:]=bd;y1=atas+hK+3;y0=y1-kb.shape[0];x0=cx-kb.shape[1]//2;d=o[y0:y1,x0:x0+kb.shape[1]];aa=kb[...,3:]/255
      # masker lonjong: hanya kepala, bukan bahu
      yy,xx=np.mgrid[:kb.shape[0],:kb.shape[1]];e=((xx-kb.shape[1]/2)/(kb.shape[1]*.40))**2+((yy-kb.shape[0]*.46)/(kb.shape[0]*.50))**2<1
      aa=aa*e[...,None];o[y0:y1,x0:x0+kb.shape[1],:3]=d[...,:3]*(1-aa)+kb[...,:3]*aa;o[y0:y1,x0:x0+kb.shape[1],3:]=np.maximum(d[...,3:],aa*255);b=o
    c,A=kecil(b,h=tinggi);tambah(f'{nm}{i}',c,A,r=4.)
orang('kamu.webp',9,6,'k',sel=range(45));orang('eroh.webp',9,6,'e',sel=range(45));orang('warga.webp',8,5,'w',sel=list(range(32,40))+[0,1,2,3,4,5,8,9,10,11,12,13])
orang('eroh.webp',9,6,'n',sel=range(45),tinggi=33,olah=KUNING);orang('eroh.webp',9,6,'m',sel=range(45),tinggi=46,olah=KUNING)
def benda(f,kol,bar,nm,ts,**k):
  a=muat(f);cw,ch=a.shape[1]//kol,a.shape[0]//bar
  for i,t in ts.items():
    r,q=divmod(i,kol);b=a[r*ch:(r+1)*ch,q*cw:(q+1)*cw];m=b[...,3]>90;y=np.where(m.any(1))[0];x=np.where(m.any(0))[0];b=b[y[0]:y[-1]+1,x[0]:x[-1]+1]
    c,A=kecil(b,h=t);tambah(f'{nm}{i}',c,A,**k)
benda('pohon2.webp',4,1,'p',{0:104,1:74,2:46,3:92},r=6.,amb=.42)
benda('rumah.webp',2,1,'r',{0:78,1:62},r=3.)
benda('padi.webp',4,2,'pd',{0:15,1:10,2:17,3:6,4:22,5:12,6:15,7:12},r=3.,amb=.36,tepi=.8)
benda('flora.webp',4,3,'f',{0:13,1:13,2:12,3:14,4:13,5:12,6:10,7:8,8:11,9:6,10:11,11:12},r=3.,amb=.38,tepi=.74)
benda('benda.webp',5,1,'b',{0:104,1:86,2:84,3:84},r=5.,amb=.45)
# kembang digambar langsung: di ukuran ini lukisan tidak terbaca
def gambar(n,b,w):
  h=len(b);A=np.array([[0 if c=='.' else 1 for c in l] for l in b],float);c=np.array([[w.get(x,(0,0,0)) for x in l] for l in b],float);sprit[n]=((np.dstack([c,A*255])).astype('u1'),np.full((h,len(b[0]),3),.5)+[0,.2,.4])
G={'g':(54,110,48),'h':(96,152,58)}
gambar('B0',['.w...','wyw.w','.w.wy','.g..w','gh.g.','.ghg.'],{**G,'w':(240,240,228),'y':(236,184,62)})
gambar('B1',['.b...','bbb.b','.g.bb','.g..g','gh.g.','.ghg.'],{**G,'b':(64,92,214)})
gambar('B2',['..o..','o.oo.','oo.g.','.g.g.','.ghg.'],{**G,'o':(240,158,46)})
gambar('B3',['.p..p','pp.pp','.g.g.','.hgg.'],{**G,'p':(214,110,140)})
gambar('A0',['...a...', '...ab..', '..aab..', '..abba.', '.abcba.', '.abccba', 'abccccb', 'abcccba', '.bccca.'],{'a':(236,104,44),'b':(252,172,64),'c':(255,238,170)})
gambar('A1',['....a..', '..a.a..', '..aba..', '.abbb..', '.abcba.', 'abcccb.', 'abcccba', '.bcccba', '..bccb.'],{'a':(236,104,44),'b':(252,172,64),'c':(255,238,170)})
gambar('A2',['..a....', '..ab.a.', '..abba.', '..bbba.', '.abccb.', '.bcccba', 'abccccb', 'abcccb.', '..ccca.'],{'a':(236,104,44),'b':(252,172,64),'c':(255,238,170)})
gambar('O0',['...kk...', '..kttk..', '...tt...', '...tt...', '...tt...', '...td...', '...td...', '...td...', '...td...', '...td...', '...td...', '..dtdd..'],{'k':(60,52,60),'t':(126,90,60),'d':(84,58,46)})
gambar('O1',['....a...', '...ab...', '..abba..', '..bccb..', '..bccb..', '...kk...', '..kttk..', '...tt...', '...tt...', '...tt...', '...td...', '...td...', '...td...', '...td...', '...td...', '...td...', '..dtdd..'],{'k':(60,52,60),'t':(126,90,60),'d':(84,58,46),'a':(236,104,44),'b':(252,172,64),'c':(255,238,170)})
gambar('T0',['...a..', '..ab..', '.abba.', '.bccb.', '.bccb.', '..kk..', '..tt..', '..tt..', '..td..', '..td..'],{'k':(60,52,60),'t':(126,90,60),'d':(84,58,46),'a':(236,104,44),'b':(252,172,64),'c':(255,238,170)})
gambar('T1',['..a...', '..ab..', '..bba.', '.abcb.', '.bccb.', '..kk..', '..tt..', '..tt..', '..td..', '..td..'],{'k':(60,52,60),'t':(126,90,60),'d':(84,58,46),'a':(236,104,44),'b':(252,172,64),'c':(255,238,170)})
def NYALA(n,q):
  if n in('T0','T1'):q[:5,:,2]=255
  if n=='O1':q[:5,:,2]=255
  if n[0]=='A':q[...,2]=255
  h,w=q.shape[:2]
  if n=='r0':
    for a,b,c,d in((.335,.445,.505,.66),(.735,.83,.46,.615)):q[int(c*h):int(d*h),int(a*w):int(b*w),2]=255
  if n=='w32':q[:5,-7:,2]=255
if __name__=='__main__':
  # atlas
  L=1024;it=sorted(sprit.items(),key=lambda t:-t[1][0].shape[0]);x=y=b=0;pos={}
  for n,(s,_) in it:
    h,w=s.shape[:2]
    if x+w+1>L:x=0;y+=b+1;b=0
    pos[n]=(x,y,w,h);x+=w+1;b=max(b,h)
  T=y+b;A=np.zeros((T,L,4),'u1');N=np.zeros((T,L,3),'u1');N[:]=128;D={}
  for n,(s,nr) in it:
    x,y,w,h=pos[n];A[y:y+h,x:x+w]=s;N[y:y+h,x:x+w]=(nr*255).astype('u1');N[y:y+h,x:x+w,2]=0;NYALA(n,N[y:y+h,x:x+w]);yy=np.where(s[...,3].any(1))[0];D[n]=[x,y,w,h,int(yy[-1])+1]
  A[A[...,3]==0]=0
  Image.fromarray(A).save(K+'sprit.png',optimize=True);Image.fromarray(N).save(K+'sprit-n.png',optimize=True);json.dump(D,open(K+'sprit.json','w'),separators=(',',':'))
  print(T,len(D));v=Image.new('RGB',(1000,560),(92,130,84));X=6;Y=6;bh=0
  for n in ['k44','k8','k19','k22','k0','e44','e20','w32','w33','w34','w36','w37','w38','p0','p1','p2','p3','r0','r1','pd0','pd2','pd4','f0','f1','f3','f8','f10','b3','b1']:
    s=Image.fromarray(sprit[n][0]);s=s.resize((s.width*3,s.height*3),0)
    if X+s.width>1000:X=6;Y+=bh;bh=0
    v.paste(s,(X,Y),s);X+=s.width-(60 if n[0] in 'kew' else -4);bh=max(bh,s.height)
  v.save('/tmp/l.png')
