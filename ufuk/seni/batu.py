# Ubin cadas: tinggi dari derau berlapis dan retakan, diberi cahaya, disapu, ditinta. Bisa disambung di semua sisi.
import numpy as np,cv2,sys
sys.path.insert(0,'.');from cat import kuwahara,ss
N=1536;r=np.random.default_rng(12)
def derau(fx,fy,al,sd):
    r=np.random.default_rng(sd);f=np.fft.fft2(r.standard_normal((N,N)));kx=np.fft.fftfreq(N)*N/fx;ky=np.fft.fftfreq(N)*N/fy;k=np.sqrt(kx[None]**2+ky[:,None]**2);g=np.fft.ifft2(f*np.where(k>0,1/(1+k)**al,0)).real;return ((g-g.mean())/g.std()).astype('f4')
def sel(n,ax,sd):# retakan voronoi memanjang tegak
    r=np.random.default_rng(sd);P=r.random((n,2))*N;y,x=np.mgrid[0:N,0:N].astype('f4');wx=derau(5,3,2.4,sd+1)*26;wy=derau(4,4,2.4,sd+2)*34;x=x+wx;y=y+wy;m1=np.full((N,N),1e9,'f4');m2=m1.copy();idv=np.zeros((N,N),'f4')
    for i,(a,b) in enumerate(P):
        dx=np.abs(x-a)%N;dx=np.minimum(dx,N-dx);dy=np.abs(y-b)%N;dy=np.minimum(dy,N-dy);d=dx*dx+(dy*ax)**2;c=d<m1;m2=np.where(c,m1,np.minimum(m2,d));m1=np.where(c,d,m1);idv=np.where(c,(i*.618)%1,idv)
    return np.sqrt(m2)-np.sqrt(m1),idv
e1,i1=sel(46,.42,1);e2,i2=sel(230,.55,9)
h=derau(3,2,2.2,3)*30+derau(9,3,1.7,4)*16+derau(34,7,1.5,5)*7+derau(80,30,1.3,6)*2.4
h+=i1*70+ss(0,30,e1)*26+i2*16+ss(0,13,e2)*9
rl=lambda a,s:np.roll(a,s,(0,1))
gx=(rl(h,(0,-1))-rl(h,(0,1)))*.5;gy=(rl(h,(-1,0))-rl(h,(1,0)))*.5
n=np.dstack([-gx,-gy,np.full_like(gx,3.4)]);n/=np.linalg.norm(n,axis=2,keepdims=True);L=np.array([-.55,-.62,.56]);l=(n@L).astype('f4')
B=lambda a,s:cv2.GaussianBlur(np.pad(a,64,mode='wrap'),(0,0),s)[64:-64,64:-64]
ao=np.clip((B(h,14)-h)/26,-1,1);t=np.clip(.52+.62*(l-.42)-.20*ao+.05*derau(4,4,2,8),0,1)[...,None]
gelap=np.array([.40,.37,.42]);tengah=np.array([.70,.63,.56]);terang=np.array([.95,.90,.80]);a=np.where(t<.5,gelap+(tengah-gelap)*t*2,tengah+(terang-tengah)*(t*2-1))
a=a*(1+.07*(i1-.5)[...,None]*np.array([1.4,.9,.2]));a=a+(np.array([.66,.52,.40])-a)*(ss(.7,1.9,derau(5,2,2,20))*.35)[...,None]
a=np.pad(a.astype('f4'),((64,64),(64,64),(0,0)),mode='wrap');a=kuwahara(a,np.full(a.shape[:2],6,'i4'))[64:-64,64:-64]
E=np.clip(ss(5,0,e1)*.62+ss(2.4,0,e2)*.34+ss(.34,.05,l)*.22,0,.8)*(.45+.55*ss(-1.2,1,derau(9,9,1.6,31)));a=a*(1-E[...,None])+np.array([.17,.17,.26])*E[...,None]
a=np.clip(a*(1+derau(200,200,1,40)[...,None]*.018),0,1);cv2.imwrite('/tmp/batu.png',(cv2.resize(a,(1024,1024),interpolation=cv2.INTER_AREA)[...,::-1]*255).astype('u1'))
from PIL import Image;Image.open('/tmp/batu.png').save('/home/claude/agung/main/public/a/batu.webp',quality=84,method=6)
