import json,glob,struct,pandas as pd,numpy as np
exec(open('susun.py').read().split("# stunting kab")[0].replace('print(','(lambda *a,**k:None)('))
k=pd.read_parquet('/home/claude/peta/kodepos.parquet',columns=['kdepum','center_lon','center_lat']); k['k']=k.kdepum.astype(str).str.replace('.','',regex=False); k=k.drop_duplicates('k').set_index('k')
d=duk[duk.jumlah_penduduk.fillna(0)>=100].copy(); d['lon']=k.center_lon.reindex(d.index.astype(str)).values; d['lat']=k.center_lat.reindex(d.index.astype(str)).values
def judul(n):
    n=re.sub(r'^KAB\.? (ADM\. )?','Kab. ',n.strip()); n=re.sub(r'^KOTA (ADM\. )?','Kota ',n)
    o=' '.join(w if w in('Kab.',) else w.capitalize() if not re.fullmatch(r'[IVX]+',w) else w for w in n.split())
    return re.sub(r"([\-/\(\.'])([a-z])",lambda m:m.group(1)+m.group(2).upper() if m.group(1)!="'" else m.group(0),o).replace('Kep. ','Kepulauan ').replace('Dki','DKI')
D={}
for r in d.itertuples(): D.setdefault(peta[(r.no_prop,r.no_kab)],[]).append((judul(r.nama_kel),r.lon,r.lat,int(r.jumlah_penduduk)))
O='/tmp/sm/public/data/seratus/'; urut=[]; X=[];Y=[];P=[];beda=0;kos=0
for f in sorted(glob.glob(O+'desa_*.json')):
    J=json.load(open(f))
    for c in J:
        a=sorted(D[c],key=lambda x:x[0]); assert len(a)==len(J[c])
        beda+=sum(1 for u,v in zip(a,J[c]) if u[0]!=v[0] or u[3]!=v[2])
        lo=np.array([x[1] for x in a],float); la=np.array([x[2] for x in a],float); kos+=int(np.isnan(lo).sum()); lo=np.where(np.isnan(lo),np.nanmedian(lo),lo); la=np.where(np.isnan(la),np.nanmedian(la),la)
        urut.append([c,len(a)]); X+=list(lo);Y+=list(la);P+=[x[3] for x in a]
X=np.array(X);Y=np.array(Y);P=np.array(P)
import builtins; builtins.print('beda',beda,'kosong',kos,len(X),X.min(),X.max(),Y.min(),Y.max())
x=np.round((X-94)/(142-94)*65535).astype('<u2'); y=np.round((Y+12)/(7+12)*65535).astype('<u2'); p=np.clip(np.round(np.log10(P)*40),0,255).astype('u1')
open(O+'titik.bin','wb').write(x.tobytes()+y.tobytes()+p.tobytes()); json.dump(urut,open(O+'titik.json','w'),separators=(',',':'))
