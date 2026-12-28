// @ts-nocheck
// Mesin penanggalan sekolah: tahun berapa pun dihitung dari riwayat tanggal resmi, tanpa AI.
// Mesin yang sama dipakai peta kunjungan sekolah; isinya di src/data/penanggalanData.ts. Ujinya di src/test/penanggalan.test.ts.
/* eslint-disable */
// Penanggalan: menghitung kapan setiap peristiwa jatuh, tahun berapa pun, tanpa AI dan tanpa tanggal yang ditulis di kode.
// Urutannya: tanggal yang dipastikan orang di layar, lalu tanggal resmi yang sudah terbit, lalu hitungan dari riwayatnya.
export const buatPenanggalan=(P: any): any=>{const H=864e5,U=s=>Date.UTC(+s.slice(0,4),s.slice(5,7)-1,+s.slice(8,10)),I=t=>new Date(t).toISOString().slice(0,10),tambah=(s,n)=>I(U(s)+n*H),beda=(a,b)=>Math.round((U(b)-U(a))/H),hr=s=>new Date(U(s)).getUTCDay(),ps=t=>I(Date.UTC(+t.slice(0,4),t.slice(5,7)-1,+t.slice(8)))
let pasti={},memo=new Map;const ingat=(k,f)=>{if(!memo.has(k))memo.set(k,f());return memo.get(k)}
// hijriah: kalender Ummul Qura bawaan peramban; keputusan pemerintah bisa berbeda satu hari
const fh=(()=>{try{const f=new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn',{day:'numeric',month:'numeric',year:'numeric',timeZone:'UTC'});return f.resolvedOptions().calendar.startsWith('islamic')?f:null}catch{return null}})()
const hijri=s=>ingat('h'+s,()=>{if(fh){const o={};for(const p of fh.formatToParts(U(s)))o[p.type]=+p.value;return[o.year??o.relatedYear,o.month,o.day]}
const j=Math.floor(U(s)/H)+2440588-1948440+10632,n=Math.floor((j-1)/10631),l0=j-10631*n+354,q=Math.floor((10985-l0)/5316)*Math.floor(50*l0/17719)+Math.floor(l0/5670)*Math.floor(43*l0/15238),l=l0-Math.floor((30-q)/15)*Math.floor(17719*q/50)-Math.floor(q/16)*Math.floor(15238*q/43)+29,m=Math.floor(24*l/709);return[30*n+q-30,m,l-Math.floor(709*m/24)]})
const cariH=(y,m,d)=>ingat(`c${y}-${m}-${d}`,()=>{for(let t=`${y}-01-01`;t.slice(0,4)==y;t=tambah(t,1)){const h=hijri(t);if(h[1]==m&&h[2]==d)return t}return null})
const paskah=y=>{const a=y%19,b=Math.floor(y/100),c=y%100,d=Math.floor(b/4),e=b%4,g=Math.floor((8*b+13)/25),h=(19*a+b-d-g+15)%30,i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451),n=h+l-7*m+114;return`${y}-${String(Math.floor(n/31)).padStart(2,'0')}-${String(n%31+1).padStart(2,'0')}`}
// aturan dicari sendiri dari riwayat: "tanggal tetap" atau "hari tertentu pertama sejak tanggal sekian", dipilih yang paling dekat, dengan tahun terbaru paling menentukan
const pakaiA=(a,y)=>{let t=ps(`${y}-${a.md}`);if(a.w!=null)while(hr(t)!=a.w)t=tambah(t,1);return t}
function aturan(R){const Y=R.map(d=>+d.slice(0,4)),md=R.map(d=>d.slice(5)).sort(),C=[];const dasar=Y.at(-1),dari=beda(`${dasar}-01-01`,ps(`${dasar}-${md[0]}`))-6,sampai=beda(`${dasar}-01-01`,ps(`${dasar}-${md.at(-1)}`));const W=[...new Set(R.map(hr)),null];for(let i=Math.max(0,dari);i<=sampai;i++){const m=tambah(`${dasar}-01-01`,i).slice(5);if(m=='02-29')continue;for(const w of W)C.push({md:m,w})}
let b=null;for(const c of C){const e=R.map((d,i)=>Math.abs(beda(pakaiA(c,Y[i]),d))),n=[Math.round(100*e.reduce((x,y,i)=>x+y*.5**(dasar-Y[i]),0)),Math.max(...e),c.w==null?1:0];if(!b||n[0]<b.n[0]||n[0]==b.n[0]&&(n[1]<b.n[1]||n[1]==b.n[1]&&n[2]<b.n[2]))b={...c,n}}return b}
// galatnya diukur jujur: tiap tahun ditebak dari tahun-tahun lainnya
const galat=R=>R.length<2?14:Math.max(3,...R.map((d,i)=>{const L=R.filter((_,j)=>j!=i);return Math.abs(beda(pakaiA(aturan(L),+d.slice(0,4)),d))}))
const riwayat=k=>{const e=P.peristiwa[k],o={};for(const d of e.r||[])o[d.slice(0,4)]=d;for(const[y,d]of Object.entries(pasti[k]||{}))o[y]=d;return o}
function kapan(k,y){return ingat(`k${k}${y}`,()=>{if(k=='naik'){const t=kapan('ta',y);return{...t,d:tambah(t.d,-21),st:'hitung',g:t.g||3}}const e=P.peristiwa[k];if(!e)return null;const ps_=pasti[k]?.[y];if(ps_)return{d:ps_,st:'pasti',g:0};const r=(e.r||[]).find(d=>+d.slice(0,4)==y);if(r)return{d:r,st:'resmi',g:0};if(e.h){const d=cariH(y,...e.h);return d&&{d,st:'hitung',g:1}}if(e.sekali)return null;const R=Object.values(riwayat(k)).sort();if(!R.length)return null;return{d:pakaiA(aturan(R),y),st:'hitung',g:galat(R)}})}
// ungkapan seperti "snbpU'-1": peristiwa, tahun kedua dalam tahun ajaran, geser hari
const urai=(x,T)=>{const m=/^(\w+?)('?)([+-]\d+)?$/.exec(x),y=T+(m[2]?1:0),o=kapan(m[1],y);return o&&{...o,d:tambah(o.d,+(m[3]||0))}}
const taSaat=s=>{const y=+s.slice(0,4);return s>=kapan('ta',y).d?y:y-1}
const semuaM=(K,T)=>ingat(`m${K}${T}`,()=>P.momen[K].map(m=>{const a=urai(m[1],T),b=urai(m[2],T);return a&&b&&a.d<=b.d?{id:K+m[0],K,T,kunci:`${K}${m[0]}_${T}`,mulai:a.d,akhir:b.d,g:Math.max(a.g,b.g),cocok:m[3],n:m[4],keadaan:m[5],bantu:m[6],hindari:m[7]}:null}).filter(Boolean))
const momen=(K,s)=>{for(const T of[taSaat(s)+1,taSaat(s),taSaat(s)-1])for(const m of semuaM(K,T))if(s>=m.mulai&&s<=m.akhir&&(K!=12||T==taSaat(s)))return m;return null}
const berikut=(K,s)=>[taSaat(s),taSaat(s)+1].flatMap(T=>semuaM(K,T)).filter(m=>m.mulai>s).sort((a,b)=>a.mulai<b.mulai?-1:1)[0]
// libur
const liburN=y=>ingat('l'+y,()=>{if(P.libur[y])return P.libur[y];const o={[`${y}-01-01`]:'Tahun Baru',[`${y}-05-01`]:'Hari Buruh',[`${y}-06-01`]:'Hari Lahir Pancasila',[`${y}-08-17`]:'Hari Kemerdekaan',[`${y}-12-25`]:'Natal'},E=paskah(y);o[tambah(E,-2)]='Wafat Yesus Kristus';o[tambah(E,39)]='Kenaikan Yesus Kristus';for(let t=`${y}-01-01`;t.slice(0,4)==y;t=tambah(t,1)){const[,m,d]=hijri(t),n=m==7&&d==27?'Isra Mikraj':m==10&&d<3?'Idulfitri':m==12&&d==10?'Iduladha':m==1&&d==1?'Tahun Baru Islam':m==3&&d==12?'Maulid Nabi':'';if(n)o[t]=n}return o})
const puasa=s=>hijri(s)[1]==9
const jedaS=(y,p)=>ingat(`j${y}${p}`,()=>{const g=P.peristiwa.smt2.geser?.[p]||0,o=[];for(const t of[y-1,y]){const a=kapan('lib1',t),b=kapan('smt2',t+1);o.push([a.d,tambah(b.d,g-1),'libur semester'])}o.push([kapan('naik',y).d,tambah(kapan('ta',y).d,-1),'libur kenaikan kelas']);for(const q of[y-1,y]){const r=cariH(q,9,1);if(r)o.push([r,tambah(r,4),'libur awal Ramadan']);const s=cariH(q,10,1);if(s)o.push([tambah(s,-2),tambah(s,9),'libur Idulfitri'])}return o})
const libur=(s,p='')=>hr(s)%6==0?'akhir pekan':liburN(+s.slice(0,4))[s]||jedaS(+s.slice(0,4),p).find(r=>s>=r[0]&&s<=r[1])?.[2]||''
// setahun ke depan, per pekan: cocok = nilai momennya dikali bagian hari sekolah yang benar-benar buka
function pekan(s,p){let m=s;while(hr(m)!=1)m=tambah(m,-1);const D=[0,1,2,3,4].map(i=>tambah(m,i)),B=D.filter(d=>!libur(d,p)),o={mulai:m,buka:B.length,puasa:D.some(puasa),nilai:{}};for(const K of[10,11,12,'bk']){const M=B.map(d=>momen(K,d)?.cocok??0);o.nilai[K]=B.length?M.reduce((a,b)=>a+b,0)/5*(o.puasa?.7:1):null}return o}
const setahun=(s,p,n=52)=>Array.from({length:n},(_,i)=>pekan(tambah(s,7*i),p))
// jendela terbaik: pekan-pekan berturut dengan nilai tinggi
function jendela(K,s,p,n=52){const W=setahun(s,p,n),mx=Math.max(...W.map(w=>w.nilai[K]||0)),o=[];let c=null;for(const w of W){if((w.nilai[K]||0)>=Math.max(1.4,mx*.6)){c?c.akhir=tambah(w.mulai,4):o.push(c={mulai:w.mulai,akhir:tambah(w.mulai,4)})}else c=null}return o.map(j=>({...j,mulai:j.mulai<s?s:j.mulai,m:momen(K,j.mulai<s?s:j.mulai)}))}
const fokus=s=>[10,11,12].map(K=>({K,m:momen(K,s)})).filter(x=>x.m).sort((a,b)=>b.m.cocok-a.m.cocok||a.K-b.K)
// siswa naik kelas sendiri tiap tahun ajaran
const kelasKini=(k,d,s)=>{const n=k+taSaat(s)-taSaat(d);return n>12?0:n}
const agenda=(s,n=365)=>{const y=+s.slice(0,4),e=tambah(s,n);return Object.keys(P.peristiwa).flatMap(k=>[y,y+1].map(t=>({k,...P.peristiwa[k],...kapan(k,t)}))).filter(x=>x.d&&x.d>=s&&x.d<=e).sort((a,b)=>a.d<b.d?-1:1)}
return{kapan,agenda,momen,berikut,semuaM,libur,puasa,hijri,pekan,setahun,jendela,fokus,kelasKini,taSaat,tambah,beda,aturan,galat,riwayat,layanan:id=>P.layanan[id]||P.layanan[P.pakai[id]],pastikan:o=>{pasti=o;memo=new Map}}}

import { PENANGGALAN } from "@/data/penanggalanData";
export const KAL = buatPenanggalan(PENANGGALAN);
/** Hari ini menurut jam pemakai, YYYY-MM-DD. */
export const hariIni = (d: Date = new Date()): string => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
