# Pelat menjadi lukisan: sapuan, tinta, pigmen, kertas.
import sys,numpy as np,cv2
from numba import njit,prange
def baca(p):
    f=open(p,'rb');w,h,c=np.fromfile(f,'i4',3);return np.fromfile(f,'f4').reshape(h,w,c)
@njit(parallel=True,fastmath=True)
def kuwahara(a,R):
    h,w,_=a.shape;o=np.empty_like(a)
    for y in prange(h):
        for x in range(w):
            r=R[y,x]
            if r<1:o[y,x]=a[y,x];continue
            W=0.;c0=c1=c2=0.
            for q in range(8):
                an=q*np.pi/4;m=v=0.;n=0;s0=s1=s2=0.
                for i in range(1,r+1):
                    for t in(-.30,0.,.30):
                        yy=min(h-1,max(0,int(y+np.sin(an+t)*i+.5)));xx=min(w-1,max(0,int(x+np.cos(an+t)*i+.5)));p=a[yy,xx];l=p[0]*.3+p[1]*.6+p[2]*.1;s0+=p[0];s1+=p[1];s2+=p[2];m+=l;v+=l*l;n+=1
                m/=n;v=max(v/n-m*m,0.);g=1./(1e-5+v)**3.0;W+=g;c0+=g*s0/n;c1+=g*s1/n;c2+=g*s2/n
            o[y,x,0]=c0/W;o[y,x,1]=c1/W;o[y,x,2]=c2/W
    return o
def ss(a,b,x):x=np.clip((x-a)/(b-a),0,1);return x*x*(3-2*x)
def awan(h,w,n,sd):
    r=np.random.default_rng(sd);return cv2.resize(r.random((h//n+3,w//n+3)).astype('f4'),(w,h),interpolation=cv2.INTER_CUBIC)-.5
def lukis(src,out,mode):
    d=baca(src);h,w,_=d.shape;a=d[...,:3];al=d[...,3];z=d[...,4];b=d[...,5];N=d[...,6:9]
    darat=((b==1)|(b==2)|(b==4)).astype('f4');air=(b==3).astype('f4');langit=1-np.clip(al,0,1)
    a=np.clip(a,0,1.6);a=np.where(a>.8,.8+(1-np.exp(-(a-.8)*2.6))*.22,a)
    l=(a*[.3,.6,.1]).sum(-1).astype('f4')
    if mode=='siang':
        # sorot krem, bayang biru; putih awan dibuka
        t=ss(.45,.98,l)[...,None];aw=ss(.72,.93,cv2.GaussianBlur((a.min(-1)/np.maximum(a.max(-1),1e-3)).astype('f4'),(0,0),5))[...,None]*(1-darat[...,None])
        a=a*(1-t*aw)+a*np.array([1.075,1.03,.955])*t*aw;a=a*(1-(1-t)*aw*.55)+a*np.array([.86,.97,1.13])*(1-t)*aw*.55
        a=.5+(a-.5)*(1+.16*aw)+.035*aw
        a=np.where(langit[...,None]>.5,a*np.array([1.03,1.03,.985])+.012,a)
    if mode=='siang':
        bt=((b==1).astype('f4'))[...,None];a=a*(1-bt)+np.clip(a*np.array([1.17,1.165,1.15])+.02,0,1)*bt;y=np.linspace(1,0,h)[:,None,None]**1.5;a=a+(1-a)*(.10*langit[...,None]*(1-aw)+.05*air[...,None])
    a=a.astype('f4')
    R=np.full((h,w),4,'i4');R[darat>.5]=3;R[air>.5]=3
    k=kuwahara(a,R);a=k*.72+a*.28
    g=cv2.cvtColor(np.clip(a,0,1).astype('f4'),cv2.COLOR_RGB2GRAY)
    # tinta: siluet dan patahan batu; awan hanya disentuh tipis
    lz=np.log(z+1);e1=np.abs(cv2.Laplacian(lz.astype('f4'),cv2.CV_32F,ksize=3));e1=ss(.02,.12,e1)*np.maximum(darat,cv2.dilate(darat,np.ones((3,3))))
    gn=sum(np.hypot(cv2.Sobel(N[...,i],cv2.CV_32F,1,0),cv2.Sobel(N[...,i],cv2.CV_32F,0,1)) for i in range(3));e2=ss(.9,3.0,cv2.GaussianBlur(gn,(0,0),.8))*(b==1)
    dog=cv2.GaussianBlur(g,(0,0),1.0)-cv2.GaussianBlur(g,(0,0),2.6);e3=ss(.012,.045,-dog)*(langit)*.34
    jauh=np.exp(-np.maximum(z-6,0)*.035);tx=.65+.7*(awan(h,w,14,3)+.3)
    E=np.clip((e1*.62*jauh+e2*.34*jauh)*tx+e3*tx,0,.8)[...,None]
    tinta=np.array([.13,.20,.33]) if mode=='siang' else np.array([.20,.13,.27]);a=a*(1-E)+tinta*E
    # genangan pigmen di tepi bidang, butir, kertas
    kt=awan(h,w,2,1)*.030+awan(h,w,5,2)*.022+awan(h,w,38,4)*.034+awan(h,w,150,5)*.030
    a=a*(1+kt[...,None]*(1.0+.6*darat[...,None]))+cv2.GaussianBlur(-dog,(0,0),1)[...,None]*-.25
    a=np.clip(a,0,1);cv2.imwrite(out+'.png',(a[...,::-1]*255+np.random.default_rng(0).random(a.shape)*.8).astype('u1'))
    m=np.zeros((h,w,3),'u1');m[...,2]=np.clip(np.maximum(darat,(b==5))*255,0,255);m[...,1]=air*255;m[...,0]=0;cv2.imwrite(out+'_m.png',m)
if __name__=='__main__':lukis(sys.argv[1],sys.argv[2],sys.argv[3])
