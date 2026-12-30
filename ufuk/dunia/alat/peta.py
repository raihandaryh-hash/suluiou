# denah desa dari daftar bentuk yang sama dengan desa lama; tabrakan disesuaikan dengan rumah tiga dimensi
import re,json,os
import numpy as np
from PIL import Image
os.chdir('/home/claude/piksel');s=open('alat/desa.py').read();exec(s[:s.index('# ---- warna dasar')])
K='/home/claude/dunia/public/a/'
dalam=lambda m:nd.zoom(nd.gaussian_filter(m.astype(float),1.2),.5,order=1).clip(0,1)
hijau=(J==2);kuning=(J==3)
M=np.dstack([dalam(tanahj),dalam(air),dalam(hijau),dalam(kuning)])
Image.fromarray((M[...,:3]*255).astype('u1')).save(K+'denah.png',optimize=True)
Image.fromarray((M[...,3]*255).astype('u1')).save(K+'denah2.png',optimize=True)
RM=[(330,668,0),(690,656,1),(800,712,2),(400,790,3),(640,806,4),(900,640,5),(168,690,6)]
g=4;Lr=(air|sawah)[::g,::g].copy();Hk=h[::g,::g]
def tutup(x0,x1,z0,z1):Lr[max(0,int(z0/g)):int(z1/g)+1,max(0,int(x0/g)):int(x1/g)+1]=1
for x,z,_ in RM:tutup(x-60,x+60,z-70,z+3)
tutup(538,582,26,56);tutup(716,748,372,396);tutup(284,316,452,474)
V=json.loads(open('p4/data.js').read().split(',DESA=')[1].rstrip(';\n'));P=[]
def dekat_rumah(x,z,a=78,b=96,c=22):return any(abs(x-r[0])<a and -b<z-r[1]<c for r in RM)
for n,x,z,hh,b in V['o']:
  if re.match(r'p\d$',n) and not dekat_rumah(x,z,84,84,16):P.append([n,x,z]);tutup(x-5,x+5,z-5,z+3)
q2=np.random.default_rng(8);B=[]
while len(B)<34:
  x,z=q2.integers(20,1020),q2.integers(110,890)
  if not dekat_rumah(x,z,80,90,20) and not tanahj[z-14:z+14,max(0,x-14):x+14].any() and not (air|sawah)[z,x] and all(abs(x-p[1])>18 or abs(z-p[2])>14 for p in P):B.append([int(x),int(z)]);tutup(x-7,x+7,z-6,z+5)
Image.fromarray(np.dstack([Hk,Lr*255,Hk*0]).astype('u1')).save(K+'jalan.png')
Zi=np.where(sawah)
json.dump({'w':W,'d':D,'g':g,'rumah':RM,'pohon':P,'batu':B,'lampu':[[330+20,672],[690-20,660],[800+20,716],[400-20,794],[640+20,810],[900-20,644],[168+20,694],[560,14]]},open('/home/claude/dunia/src/desa.json','w'),separators=(',',':'))
print(len(P),len(B),h.max())
