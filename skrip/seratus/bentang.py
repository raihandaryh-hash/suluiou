import json,glob,pickle,pandas as pd,numpy as np
src=open('titik.py').read().split("O='/tmp/sm")[0]
exec(src)
m=pd.read_pickle('medan.pkl').drop_duplicates('k'); m['k']=m.k.astype(str); m=m.set_index('k')
O='/tmp/sm/public/data/seratus/'; D={}; idx=d.index.astype(str)
luas=m.luas.reindex(idx).values; pes=m.pesisir.reindex(idx).fillna(False).values.astype(bool)
for r,l,p in zip(d.itertuples(),luas,pes):
    padat=(r.jumlah_penduduk/l) if l and l>0.02 else 0
    kota=padat>=5000 or (str(r.nama_kab).startswith('KOTA') and padat>=2500)
    kec=(r.islam or 0)<r.jumlah_penduduk*0.5 if r.islam==r.islam else False
    D.setdefault(peta[(r.no_prop,r.no_kab)],[]).append((judul(r.nama_kel),int(r.jumlah_penduduk),int(p)+2*int(kota)+4*int(kec)))
n=np.zeros(8,int); beda=0; KB={}
for f in sorted(glob.glob(O+'desa_*.json')):
    J=json.load(open(f))
    for c in J:
        a=sorted(D[c],key=lambda x:x[0]); assert len(a)==len(J[c])
        for u,v in zip(a,J[c]):
            beda+=u[0]!=v[0] or u[1]!=v[2]; v[7:]=[u[2]]; n[u[2]]+=1
        w=np.array([v[2] for v in J[c]],float); b=np.array([v[7] for v in J[c]]); s=w.sum()
        KB[c]=int((w*(b&1)).sum()>s*.4)+2*int((w*((b>>1)&1)).sum()>s*.5)+4*int((w*((b>>2)&1)).sum()>s*.5)
    json.dump(J,open(f,'w'),ensure_ascii=False,separators=(',',':'))
K=json.load(open(O+'kab.json')); K['medan']={k:v for k,v in KB.items() if v}; json.dump(K,open(O+'kab.json','w'),ensure_ascii=False,separators=(',',':'))
print('beda',beda,'hitungan per bendera',n.tolist(),len(K['medan']))
def cari(n): 
    for f in glob.glob(O+'desa_*.json'):
        for c,L in json.load(open(f)).items():
            for v in L:
                if v[0]==n: print(n,c,K['kab'][c][0],v[1],v[2],v[7])
for x in ['Cicadas','Pangandaran','Muara Angke','Dago','Ubud','Bajawa','Penjaringan','Cihideung']: cari(x)
