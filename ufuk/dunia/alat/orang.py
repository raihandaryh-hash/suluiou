# tokoh lukisan Ufuk dibawa ke desa: orang yang sama di padang dan di kampung
import sys,re,numpy as np
from PIL import Image
sys.argv=['x'];s=open('/home/claude/piksel/alat/sprit.py').read().split("if __name__=='__main__':")[0]
s=s.replace("z=1.55","z=1.22").replace("tinggi=47,olah=None","tinggi=84,olah=None");s=re.sub(r"^(orang|benda|gambar)\(.*$","",s,flags=re.M);exec(s)
K='/home/claude/dunia/public/a/'
def rona(baju,kulit=None):
  def f(a):# jubah biru kamu -> warna lain
    c=a[...,:3];m=(c[...,2]>c[...,0]*1.25)&(c[...,2]>50);L=(c.max(2)/200)[...,None];a[...,:3]=np.where(m[...,None],np.clip(L*np.array(baju,float),0,255),c);return a
  return f
def kerudung(w,rok=None):
  def f(a):
    c=a[...,:3];L=c.mean(2);bl=(c[...,2]>c[...,0]*1.18)&(c[...,2]>60);o=np.where(bl[...,None],np.clip((np.clip(L/150,0,1.35))[...,None]*np.array(w,float),0,255),c)
    if rok is not None:
      m=(c[...,0]>c[...,2]*1.45)&(c[...,0]>50)&~bl&(np.arange(a.shape[0])[:,None]%(a.shape[0]//6)>a.shape[0]//6*.52);o=np.where(m[...,None],np.clip((c[...,0]/150)[...,None]*np.array(rok,float),0,255),o)
    a[...,:3]=o;return a
  return f
kun=kerudung((246,196,74));SEL=[a*9+f for a in(0,2,4) for f in(8,0,2,4,6)]
TK=[('k','kamu.webp',None),('m','eroh.webp',kun),('n','eroh.webp',kun),('e','eroh.webp',None),('c0','kamu.webp',rona((92,148,120))),('c1','eroh.webp',kerudung((236,226,208),(120,92,150))),('c2','kamu.webp',rona((214,150,72))),('c3','eroh.webp',kerudung((196,170,214),(84,96,150))),('c4','kamu.webp',rona((170,82,78))),('c5','eroh.webp',kerudung((132,176,150),(150,104,72)))]
cw,ch=80,86;R=len(TK)+3;SH=np.zeros((R*ch,15*cw,4),'u1');Q={}
def taruh(j,i,q):
  h,w=q.shape[:2];x=i*cw+(cw-w)//2;x0=max(0,-(cw-w)//2)
  q=q[:, max(0,(w-cw)//2):max(0,(w-cw)//2)+min(w,cw)];w=q.shape[1];x=i*cw+(cw-w)//2;SH[j*ch+ch-h:j*ch+ch,x:x+w]=q
for j,(n,f,o) in enumerate(TK):
  sprit.clear();orang(f,9,6,'z',sel=SEL,olah=o)
  for i,q in enumerate(SEL):
    if f'z{q}' in sprit:taruh(j,i,sprit[f'z{q}'][0])
  Q[n]=j
sprit.clear();orang('warga.webp',8,5,'w',sel=[34,36,37,38])
for j,(n,q) in enumerate([('a',34),('l',37),('g',38)]):
  for i in range(15):taruh(len(TK)+j,i,sprit[f'w{q}'][0])
  Q[n]=len(TK)+j
Image.fromarray(SH).save(K+'tokoh.webp',lossless=True,quality=100,method=6,exact=True);import json
A=json.load(open('/home/claude/dunia/src/atlas.json'));A['tokoh']=Q;A['tw'],A['th'],A['cw'],A['ch']=15*cw,R*ch,cw,ch;json.dump(A,open('/home/claude/dunia/src/atlas.json','w'))
im=Image.open('/home/claude/agung/main/public/a/eroh.webp').convert('RGBA');a=kun(np.asarray(im).astype(float));Image.fromarray(a.clip(0,255).astype('u1')).save(K+'nisa.webp',quality=88,method=6)
v=Image.new('RGB',(1200,R*ch),(120,140,100));s=Image.fromarray(SH);v.paste(s,(0,0),s);v.save('/tmp/l.png')
