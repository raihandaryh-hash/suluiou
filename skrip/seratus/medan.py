# Bentang tiap desa: pesisir, kota padat, atau desa; dan apakah warga muslimnya kurang dari separuh.
import glob,json,re,pickle,numpy as np,pandas as pd,geopandas as gp
from PIL import Image,ImageDraw
from scipy import ndimage as nd
R=0.004;X0,Y0,X1,Y1=94,-12,142,7;W,H=int((X1-X0)/R),int((Y1-Y0)/R)
G=pd.concat([pickle.load(open(f,'rb')) for f in sorted(glob.glob('/home/claude/peta/geo_*.pkl'))],ignore_index=True)
geo='geometry' if 'geometry' in G else [c for c in G if 'geo' in c or c=='g'][0]; print(list(G.columns),len(G))
im=Image.new('I',(W,H),0);d=ImageDraw.Draw(im); px=lambda c:[((x-X0)/R,(Y1-y)/R) for x,y,*_ in c]
for i,s in enumerate(G[geo]):
    if s is None or s.is_empty: continue
    for p in (s.geoms if hasattr(s,'geoms') else [s]):
        if p.geom_type=='Polygon': d.polygon(px(p.exterior.coords),fill=i+1,outline=i+1)
A=np.array(im); laut=A==0
N=gp.read_file('/tmp/gpx/geopandas/datasets/naturalearth_lowres/naturalearth_lowres.shp'); N=N[N.name.isin(['Malaysia','Brunei','Papua New Guinea','Timor-Leste','Singapore'])]
asing=Image.new('1',(W,H),0);e=ImageDraw.Draw(asing)
for s in N.geometry.buffer(0.12):
    for p in (s.geoms if hasattr(s,'geoms') else [s]): e.polygon(px(p.exterior.coords),fill=1)
laut&=~np.array(asing); lab,n=nd.label(laut); u=np.bincount(lab.ravel()); u[0]=0; laut=lab==u.argmax()
dekat=nd.binary_dilation(laut,iterations=2)&(A>0); c=np.bincount(A[dekat],minlength=len(G)+1)[1:]
G['pesisir']=c>=3; print('pesisir',int(G.pesisir.sum()))
G[['k','n','luas','pesisir']].to_pickle('/home/claude/seratus/medan.pkl')
