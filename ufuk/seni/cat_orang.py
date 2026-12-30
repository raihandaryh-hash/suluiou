import sys,numpy as np,cv2,math,subprocess
sys.path.insert(0,'/home/claude/agung/seni');from cat import baca,kuwahara,ss,awan
S=2;CW,CH=300,330;pi=math.pi
def lukis(raw,out,mutu=88):
    d=baca(raw);h,w,_=d.shape;a=d[...,:3].copy();al=d[...,3];n=d[...,4:6];z=d[...,6];m=d[...,7]
    # isi warna tepi ke luar supaya sapuan tidak menggelapkan garis luar
    A=cv2.GaussianBlur(al,(0,0),4)[...,None];B=cv2.GaussianBlur(a*al[...,None],(0,0),4)/np.maximum(A,1e-3);a=np.where(al[...,None]>.5,a,B)
    a=np.where(a>.8,.8+(1-np.exp(-np.maximum(0,a-.8)*2.2))*.22,a).astype('f4');k=kuwahara(a,np.full((h,w),5,'i4'));a=k*.88+a*.12
    sil=np.abs(cv2.GaussianBlur(al,(0,0),1.0)-cv2.GaussianBlur(al,(0,0),2.2))*(al>.01)
    dz=np.maximum(0,cv2.dilate(np.where(al>0,z,9).astype('f4'),np.ones((3,3)))-np.where(al>0,z,9));e1=ss(.012,.05,dz)*(al>0)
    mm=(cv2.dilate(m.astype('f4'),np.ones((3,3)))!=cv2.erode(m.astype('f4'),np.ones((3,3)))).astype('f4')*(al>0)
    gn=np.hypot(cv2.Sobel(n[...,0],cv2.CV_32F,1,0),cv2.Sobel(n[...,0],cv2.CV_32F,0,1))+np.hypot(cv2.Sobel(n[...,1],cv2.CV_32F,1,0),cv2.Sobel(n[...,1],cv2.CV_32F,0,1));e2=ss(.8,2.6,cv2.GaussianBlur(gn,(0,0),.9))
    E=np.clip(cv2.GaussianBlur((np.maximum(e1,mm*.85)).astype('f4'),(0,0),.9)*.98+e2*.20,0,.74)*(.55+.9*(awan(h,w,18,3)+.3));E=E[...,None];t=np.array([.11,.14,.25],'f4');a=a*(1-E)+t*E
    a=a*(1+(awan(h,w,3,1)*.06+awan(h,w,9,2)*.10+awan(h,w,44,5)*.16)[...,None]);a=np.clip(a,0,1)
    o=np.dstack([a[...,::-1],np.clip(cv2.GaussianBlur(al,(0,0),.7),0,1)]).astype('f4');o[...,:3]*=o[...,3:];o=cv2.resize(o,(w//S,h//S),interpolation=cv2.INTER_AREA);o[...,:3]/=np.maximum(o[...,3:],1e-3)
    cv2.imwrite(out+'.png',(np.clip(o,0,1)*255).astype('u1'));return o.shape
if __name__=='__main__':
    uji=len(sys.argv)>1
    kl=(.76,.58,.45);kt=(.66,.48,.36)
    def r(j,a,g=0,t=0,al=0,ay=0,dk=0,baju=(.5,.5,.5),kain=(.4,.3,.25),kep=(.15,.12,.14),kul=kl,cor=0,cap=0,tg=1):return ' '.join(map(str,(j,round(a,4),g,round(t,4),al,round(ay,3),dk,*baju,*kain,*kep,*kul,cor,cap,tg)))
    AR=[pi,pi*.75,pi*.5,pi*.25,0] # belakang .. depan, menghadap kanan layar
    EROH=dict(baju=(.90,.86,.76),kain=(.56,.29,.23),kep=(.36,.48,.66),cor=1,kul=kt,tg=.95);KAMU=dict(baju=(.16,.33,.72),kep=(.13,.11,.15),tg=.98)
    AY=[0,.10,.55,1,.92,.45]
    L=[]
    for j,K in((0,EROH),(1,KAMU)):
        for q in AR:L+=[r(j,q,1,2*pi*f/8,**K) for f in range(8)]+[r(j,q,**K)]
        L+=[r(j,pi*.72,al=1,ay=x,**K) for x in AY]+[r(j,pi*.25,dk=2,**K),r(j,0,al=3,**K),r(j,pi*.25,al=3,**K)]
    LK=[dict(baju=(.68,.42,.36),kain=(.40,.40,.45),cap=1,kul=kt),dict(baju=(.88,.85,.78),kain=(.38,.43,.52),cap=0,kul=kl),dict(baju=(.45,.57,.50),kain=(.46,.38,.30),cap=1,kul=kt),dict(baju=(.80,.68,.46),kain=(.36,.35,.40),cap=0,kul=kt)]
    M=[]
    for K in LK:M+=[r(3,pi*.72,al=1+(i0:=LK.index(K))%2,ay=x,**K) for x in AY]+[r(3,pi*.25,**K),r(3,pi*.72,**K)]
    M+=[r(2,.12,al=4,t=i*.0,baju=(.93,.93,.90),kain=(.58,.28,.27),kep=(.14,.15,.20),kul=kt) for i in range(1)]+[r(6,.35,dk=1,baju=(.74,.74,.70),kain=(.24,.34,.44),kep=(.45,.43,.44),kul=kl),r(4,-.3,baju=(.90,.72,.62),kain=(.8,.5,.5),tg=.66),r(4,.4,al=3,baju=(.90,.72,.62),kain=(.8,.5,.5),tg=.66),r(5,.5,baju=(.70,.52,.56),kain=(.36,.38,.48),kep=(.86,.82,.74),cor=1,tg=.94),r(3,.3,baju=(.62,.60,.44),kain=(.30,.28,.26),kul=kl),r(5,pi*.72,baju=(.72,.74,.62),kain=(.44,.31,.30),kep=(.80,.74,.62),cor=1,tg=.94),r(2,pi*.75,al=4,baju=(.93,.93,.90),kain=(.58,.28,.27),kep=(.14,.15,.20),kul=kt)]
    if uji:L=[L[i] for i in(0,2,10,12,20,22,29,38,40,46,47,48,52,54+2,54+11,54+20,54+29,54+38,54+44,54+45,54+52)];M=M[:4]+M[32:]
    for n,l,k in((('orang',L,7),('warga',M,6)) if uji else (('eroh',L[:54],9),('kamu',L[54:],9),('warga',M,8))):
        open(f'/tmp/{n}.txt','w').write('\n'.join(l));subprocess.run(['./orang',f'/tmp/{n}.txt',f'/tmp/{n}.raw',str(k)],check=True);print(n,len(l),lukis(f'/tmp/{n}.raw',f'/tmp/{n}'))
