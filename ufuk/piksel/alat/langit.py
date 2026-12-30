import sys;sys.argv=['x'];exec(open('alat/sprit.py').read().split("if __name__")[0].split("orang('kamu.webp'")[0])
B=np.array([[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]])/16-.47
def pl(c,n=44):
  X=ok(c.reshape(-1,3))*[1,1.8,1.8];r=np.random.default_rng(1);X=X[r.integers(0,len(X),16000)];px=c.reshape(-1,3)[np.random.default_rng(1).integers(0,c.size//3,16000)];C=X[:n].copy()
  for _ in range(30):
    d=((X[:,None]-C[None])**2).sum(2).argmin(1)
    for i in range(n):
      if (d==i).any():C[i]=X[d==i].mean(0)
  Q=np.array([px[d==i].mean(0) if (d==i).any() else px[i] for i in range(n)]);return Q
W=760
def plat(n):
  a=muat(n);c,_=kecil(a,w=W,tajam=.7);return c
s=plat('gunung.webp');f=plat('gunung-senja.webp');H=s.shape[0];HOR=int(H*.757);print(H,HOR)
f=np.clip(f*[1.10,1.0,.98]+[6,0,0],0,255)
# malam: dari senja, dibirukan; tepi awan kena bulan
yy,xx=np.mgrid[:H,:W]
L=np.clip(((f*.55+s*.45)@[.3,.55,.15])/255,0,1)[...,None]
biru=np.clip((s[...,2]-s[...,0]-34)/30,0,1);langit=nd.gaussian_filter((biru>.5)*(yy<HOR-24)*1.,1.2)[...,None]
t=np.clip(yy/HOR,0,1)[...,None];g=np.array([10,17,46])*(1-t**1.5)+np.array([46,70,122])*t**1.5
aw=np.where(L<.5,np.array([16,24,58])+(np.array([58,78,132])-[16,24,58])*(L/.5),np.array([58,78,132])+(np.array([176,196,226])-[58,78,132])*((L-.5)/.5)**1.3)
bw=np.array([8,17,36])+L*np.array([70,104,140])
kb=np.clip((yy-HOR+14)/10,0,1)[...,None]
m=(aw*(1-kb)+bw*kb)*(1-langit)+g*langit
r=np.random.default_rng(5)
for _ in range(330):
  x,y=r.integers(0,W),int(r.random()**1.4*(HOR-60))
  if langit[y,x,0]>.95:
    k=r.random();m[y,x]=[150+80*k,170+70*k,215+30*k]
    if k>.93:
      for a,b in((0,1),(0,-1),(1,0),(-1,0)):
        if 0<=y+a<H and 0<=x+b<W:m[y+a,x+b]=[96,112,160]
for _ in range(46):# lampu rumah jauh
  x,y=r.integers(0,W),r.integers(HOR+16,H-8);m[y,x]=[255,196,110]
for n,c,k in(('siang',s,40),('senja',f,44),('malam',m,36)):
  Q=pl(c,k);d=np.tile(B,(H//4+1,W//4+1))[:H,:W][...,None]
  q=ke(np.clip(c+d*13,0,255),ok(Q)*[1,1.8,1.8],Q).astype('u1')
  Image.fromarray(q).quantize(k+8,dither=0).save(K+f'langit-{n}.png',optimize=True)
w=Image.new('RGB',(1520,H));w.paste(Image.open(K+'langit-siang.png').convert('RGB'),(0,0));w.paste(Image.open(K+'langit-malam.png').convert('RGB'),(760,0));w.save('/tmp/l.png')
