import json,re,glob,pandas as pd
B='/home/claude/seratus/b/'; S='/tmp/sm/public/data/kartu/'
def muat(f):
    d=json.load(open(B+f)); v=d['var'][0]['val']; th=d['tahun'][0]['val']; tt=d['turtahun']
    def g(w,tv=0,t=None):
        for x in ([t] if t is not None else [y['val'] for y in tt]):
            k=f"{w}{v}{tv}{th}{x}"
            if k in d['datacontent']: return d['datacontent'][k]
        return None
    return {str(w['val']):(w['label'],g,w['val']) for w in d['vervar']},d
N=lambda s:re.sub(r'[^a-z]','',re.sub(r'<.*?>','',s).lower().replace('kabupaten','').replace('adm.','').replace('administrasi','').replace('kab.','').replace('kota ','kota '))
air,_=muat('bps/0000_airminum_2830_2025.json'); san,_=muat('bps/0000_sanitasi_2748_2025.json')
print(list((k,v[0]) for k,v in air.items())[:5],len(air))
# miskin
mis={};nama={}
for f in glob.glob(S+'prov_*.json'):
    p=json.load(open(f))
    for k in p['kartu']:
        c=k['wilayah']['kode_bps']; nama[c]=k['wilayah']['nama']
        if k['jenis_kebutuhan'].startswith('kemiskinan'): mis[c]=(k['angka']['nilai'],k['angka']['tahun_data'])
print('miskin',len(mis), 'nama',len(nama))
duk=pd.read_pickle('/home/claude/peta/duk.pkl')
def norm(n,kota=None):
    n=n.upper().replace('KABUPATEN','KAB.').replace('KAB. ADM. ','KAB. ').replace('KOTA ADM. ','KOTA ').replace('ADM. ','').replace('ADMINISTRASI ','')
    k='kota' if n.startswith('KOTA') else 'kab'; n=re.sub(r'^(KAB\.?|KOTA)\s*','',n)
    return k+re.sub(r'[^A-Z]','',n)
bps={}
for c,v in air.items():
    n=v[0]; bps[c]=n
print([ (c,n) for c,n in bps.items() if c[:2] in('31','94','95','96','97','91','92')][:60])
dk=duk.groupby(['no_prop','no_kab']).nama_kab.first(); print(len(dk)); 
idx={}
for c,n in nama.items(): idx[(norm(n))]=idx.get(norm(n),[])+[c]
mis_=[(k,n) for k,n in dk.items() if norm(n) not in idx]; print(len(mis_),mis_)
print([k for k,v in idx.items() if len(v)>1])
# ---- susun akhir
import os,unicodedata
def nm2(c): 
    n=bps[c].strip(); return n if n.startswith('Kota ') else 'Kab. '+n
key={norm(nm2(c)):c for c in bps}; assert len(key)==514,len(key)
alias={'kabTOBA':'kabTOBASAMOSIR','kabKOTABARU':'kotaBARU','kabPASANGKAYU':'kabMAMUJUUTARA','kabKEPULAUANTANIMBAR':'kabMALUKUTENGGARABARAT','kotaPADANGSIDEMPUAN':'kotaPADANGSIDIMPUAN','kabKEPSERIBU':'kabKEPULAUANSERIBU','kabKEPSIAUTAGULANDANGBIARO':'kabSIAUTAGULANDANGBIARO'}
def cari(n):
    a=norm(n)
    for x in (a,alias.get(a,''),a.replace('KEP','KEPULAUAN'),a.replace('KEPULAUAN','')):
        if x in key: return key[x]
peta={k:cari(n) for k,n in dk.items()}
print('desa->kab gagal',[(k,dk[k]) for k,v in peta.items() if not v], 'bps tanpa desa',[bps[c] for c in bps if c not in set(peta.values())])
# stunting kab: baris pertama tiap nama dalam bab 4.2, menurut provinsi
T=open(B+'ssgi-2024/ssgi.txt',encoding='latin-1').read().split('\n'); st={}; prov=None; mulai=False
P={'ACEH':'11'}
pj=json.load(open(S+'indeks.json'))['provinsi']; pn={re.sub('[^a-z]','',v['nama'].lower()):k for k,v in pj.items()}
print(pn)
for i,l in enumerate(T[2080:],2080):
    m=re.search(r'Tabel 4\.\d+ Prevalensi Balita Provinsi (.+?) Bermasalah',l)
    if m: prov=re.sub('[^a-z]','',m.group(1).lower()); mulai=True; continue
    if re.match(r'\s*(Bab 5|5\.1|Tabel 5)',l): mulai=False
    m=re.match(r"^\s*([A-Z][A-Za-z'’\-\. ]+?)\s{2,}(\d{1,2}(?:,\d)?)\s+\d[\d,\.]*\s*-\s*\d",l) 
    if mulai and m: st.setdefault((prov,m.group(1).strip()),float(m.group(2).replace(',','.')))
print(len(st), sorted({a for a,_ in st}))
stk={}; gagal=[]
al={'diyogyakarta':'34','dkijakarta':'31','kepulauanbangkabelitung':'19','kepulauanriau':'21','papuabaratdaya':'92','papuaselatan':'95','papuatengah':'96','papuapegunungan':'97','papuabarat':'91','papua':'94'}
for (p,n),v in st.items():
    pc=al.get(p) or pn.get(p); a=norm(n if n.startswith('Kota') else 'Kab. '+n)
    c=key.get(a) or key.get(a.replace('KEP','KEPULAUAN')) or cari(n if n.startswith('Kota') else 'Kab. '+n)
    if c and (not pc or c[:2]==pc): stk[c]=v
    else: gagal.append((p,n,v))
print('stunting kab',len(stk),'gagal',gagal)
print('tanpa',[bps[c] for c in bps if c not in stk])
json.dump({'stk':stk},open('st.json','w'))
for n,v in {'Kota Sibolga':18.1,'Kotawaringin Barat':16.5,'Kotawaringin Timur':21.6,'Maluku Tenggara Barat':29.5,'Kota Tidore Kepulauan':16.6}.items():
    stk[[c for c in bps if bps[c]==n][0]]=v
def judul(n):
    n=re.sub(r'^KAB\.? (ADM\. )?','Kab. ',n.strip()); n=re.sub(r'^KOTA (ADM\. )?','Kota ',n)
    o=' '.join(w if w in('Kab.',) else w.capitalize() if not re.fullmatch(r'[IVX]+',w) else w for w in n.split())
    return re.sub(r"([\-/\(\.'])([a-z])",lambda m:m.group(1)+m.group(2).upper() if m.group(1)!="'" else m.group(0),o).replace('Kep. ','Kepulauan ').replace('Dki','DKI')
sup,_=muat('prov/0000_supas-kab_2790_2025.json'); U=[x['val'] for x in _['turvar']]; UL=[x['label'].strip() for x in _['turvar']]; print(list(zip(U,UL)))
ns=[(k,v[0]) for k,v in sup.items()]; print(ns[:4],len(ns))
def umur(c,L):
    v=sup.get(c) or sup.get(c+'000') 
    if not v: return None
    return sum((v[1](v[2],U[UL.index(l)]) or 0) for l in L)
print('supas cocok',sum(1 for c in bps if umur(c,['TOTAL'])))
def pv(f,tv=0):
    d,_=muat(f); return {k[:2]:v[1](v[2],tv) for k,v in d.items()}
neet=pv('bps/0000_neet_1186_2025.json'); kawin=pv('bps/0000_kawinanak_1360_2025.json'); kerja=pv('bps/0000_OT2-pekerjaanak_2658_2025.json'); lapar=pv('bps/0000_OT-pou_1473_2025.json')
_,a=muat('prov/0000_aps-umur_2211_2025.json'); aps=pv('prov/0000_aps-umur_2211_2025.json',[x['val'] for x in a['turvar'] if x['label']=='16-18'][0])
_,m=muat('bps/0000_OT-mitigasi_971_2025.json'); print([(x['val'],x['label']) for x in m['turvar']]); sis=pv('bps/0000_OT-mitigasi_971_2025.json',[x['val'] for x in m['turvar'] if 'Peringatan Dini Bencana' in x['label']][0])
print({k:(neet[k],kawin.get(k),kerja.get(k),lapar.get(k),aps.get(k),sis.get(k)) for k in ['32','99','96'] if k in neet})
airn=pv('bps/0000_OT-airminum_845_2025.json'); sann=pv('bps/0000_OT-sanitasi_847_2025.json')
mk,mm=muat('bps/0000_OT-miskin_185_2025.json'); tv=[x['val'] for x in mm['turvar'] if x['label'].strip()=='Jumlah'][0]
nk=[k for k in mk if k.startswith('99')][0]; print('miskin rb',{t['label']:mk[nk][1](mk[nk][2],tv,t['val']) for t in mm['turtahun']})
O='/tmp/sm/public/data/seratus/'; os.makedirs(O,exist_ok=True)
r1=lambda x:None if x in(None,'') else round(float(x),1)
nm={v:judul(dk[k]) for k,v in peta.items()}
K={}
for c in sorted(bps):
    P_=umur(c,['TOTAL']); 
    K[c]=[nm[c],int(P_),r1(100*umur(c,['0-4'])/P_),r1(100*umur(c,['15-19','20-24'])/P_),r1(100*umur(c,['60-64','65-69','70-74','75+'])/P_),r1(mis[c][0]) if c in mis else None,mis[c][1] if c in mis else None,None if air[c][1](air[c][2]) is None else r1(100-air[c][1](air[c][2])),None if san[c][1](san[c][2]) is None else r1(100-san[c][1](san[c][2])),stk.get(c)]
tot=sum(v[1] for v in K.values()); w=lambda i:round(sum(v[1]*v[i] for v in K.values() if v[i] is not None)/sum(v[1] for v in K.values() if v[i] is not None),1)
print('tertimbang: balita %s muda %s lansia %s miskin %s air %s san %s stunting %s'%tuple(w(i) for i in (2,3,4,5,7,8,9)),'tot',tot,'resmi air',airn['99'],'san',sann['99'])
desaN=duk.groupby([duk.no_prop,duk.no_kab]).size(); dp={}
for k,c in peta.items(): dp[c[:2]]=dp.get(c[:2],0)+int(desaN[k])
pjn={k:v['nama'] for k,v in pj.items()}
PR={p:[pjn.get(p,p),r1(neet[p]),r1(100-aps[p]),r1(kawin.get(p)),r1(kerja.get(p)),r1(lapar.get(p)),int(sis[p]),dp[p]] for p in sorted({c[:2] for c in bps})}
NAS=['Indonesia',tot,w(2),w(3),w(4),8.1,2026,r1(100-airn['99']),r1(100-sann['99']),19.8]
PN=['Indonesia',r1(neet['99']),r1(100-aps['99']),r1(kawin['99']),r1(kerja['99']),r1(lapar['99']),int(sis['99']),sum(dp.values())]
json.dump({'v':1,'nas':NAS,'pnas':PN,'prov':PR,'kab':K},open(O+'kab.json','w'),ensure_ascii=False,separators=(',',':'))
D={}
d=duk[duk.jumlah_penduduk.fillna(0)>=100]
for r in d.itertuples():
    c=peta[(r.no_prop,r.no_kab)]; i=lambda x:0 if x!=x else int(x)
    D.setdefault(c[:2],{}).setdefault(c,[]).append([judul(r.nama_kel),judul(r.nama_kec),i(r.jumlah_penduduk),i(r.u0),i(r.u60)+i(r.u65)+i(r.u70)+i(r.u75),i(r.u15),i(r.d1_dan_d2)+i(r.d3)+i(r.s1)+i(r.s2)+i(r.s3)])
for p,x in D.items():
    for c in x: x[c].sort(key=lambda a:a[0])
    json.dump(x,open(O+f'desa_{p}.json','w'),ensure_ascii=False,separators=(',',':'))
print(sum(len(y) for x in D.values() for y in x.values()),PR['32'],K['3202'],D['32']['3202'][:3]); print(PN,NAS)
