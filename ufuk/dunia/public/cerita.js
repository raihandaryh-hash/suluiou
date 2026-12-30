"use strict";
// Cerita perjumpaan. N = Nisa, E = Nenek, A = anak kecil, "" = suara cerita.
(async()=>{
const K=KATA,kosongD=()=>({nama:"",cita:"",jam:5,lihat:0,pesan:"",pegang:"",hanyut:"",orang:"",perkara:"",siapa:"",kapan:"",jejak:[],bab:0});
let D=kosongD();const N=t=>bilang("N",t),E=t=>bilang("E",t),A=t=>bilang("A",t),_=(t,q)=>bilang("",t,q),kutip=s=>"“"+(/[?!…]$/.test(s)?s:s.replace(/[.\s]+$/,"")+".")+"”",besar=s=>s&&s[0].toUpperCase()+s.slice(1),simpanBab=n=>{D.bab=n;simpan(D)};

// ---------- 1. Sebuah cahaya
async function jumpa(){
 // hari masih terang; makin jauh berjalan, makin senja, dan satu api kecil kelihatan di depan
 const X=PIKSEL.UF.jalanX;if(!ST.ufuk)padang();UK.nisa={x:X(-62)+.9,z:-62,arah:4};UK.jauh=1.6;ST.kunci=0;kata("Jalan terus ke depan. (Tombol panah, atau geser layar)");
 let g=UK.gerak;await tunggu(()=>{if(UK.gerak-g>1.2)kata("");const q=Math.max(0,Math.min(1,(-14-UK.z)/34)),e=q*q*(3-2*q);UK.fajar=Math.max(UK.fajar,e);UK.malam=Math.max(UK.malam,e*.5);return UK.z<-52});
 kata("");ST.kunci=1;UK.jauh=1;const n0=UK.nisa;n0.ke=[X(UK.z-.5)+.95,UK.z-.5];n0.v=4;naik(UK,"x",X(UK.z)-.95,1200);const pt=innerHeight>innerWidth;Object.assign(UK,{tj:pt?10:8.5,tn:2.1});await tunggu(()=>!n0.ke);n0.arah=4;n0.balik=1;await J(900);
 const nm=await tanya("N","Siapa di sana?",{contoh:"Namamu",tombol:"Jawab",maks:24});D.nama=besar(nm.replace(/^(aku|saya|namaku|nama saya|ini)?\s*(kak|kakak)?\s+/i,"").replace(/[.!]+$/,""))||"Teman";
 await N(`Oh, Kak ${D.nama}. Kirain siapa.`);
 await _("Nisa, tetanggamu. Umurnya delapan. Baru pulang mengaji.");
 await N("Sebentar lagi gelap, Kak. Lampu jalan di kampung mati lagi. Rumah Nenek masih jauh.");
 if(await pilih("N","Temani aku, ya?",["Ayo","Kamu dari tadi berani sendirian?"],{sama:1})){await N("Nggak.");await N("Tapi kalau bilang takut, nanti tambah takut.")}
 ST.kunci=1;n0.ke=[X(-74),-74];n0.v=3.4;Object.assign(UK,{tj:26,tn:4.2});naik(UK,"malam",.8,2600);await J(2300);await gelap(1100);const n=mulaiDi(560,728,540,716);await buka(1200);
 simpanBab(1);await sekolah(n)}
async function sekolah(n){
 await ikuti(n,628,822,"Ikuti Nisa. (Tombol panah, atau geser layar)");
 await N("Ini sekolahku. Kalau malam jelek, ya.");
 await N("Aku kalau besar mau jadi guru gambar. Di sini belum ada guru gambar.");
 D.cita=await tanya("N","Waktu Kakak seumur aku, Kakak mau jadi apa?",{contoh:"Dulu aku mau jadi …",lewat:"Rahasia",maks:90});
 D.cita=D.cita.replace(/^(dulu\s+)?(aku|saya|gue|gw)?\s*(mau|ingin|pengen|pengin|kepingin)?\s*(jadi|menjadi)\s+/i,"");
 if(D.cita){await _(`${kutip(besar(D.cita))} Nisa mengulangnya pelan, supaya tidak lupa.`);await N("Nanti kalau sudah jadi, Kakak aku gambar.")}else{await N("Ya sudah. Tapi nanti kasih tahu aku duluan.")}
 await J(500);await _("HP-mu bergetar.");
 const i=await pilih("N","Itu bunyi terus ya, Kak. Sehari, Kakak lihat itu berapa lama?",["Sebentar, kok","Tiga jam","Lima jam","Delapan jam, mungkin"],{sama:1});D.jam=[2,3,5,8][i];
 await N(i?"Lama juga.":"Oh.");
 D.lihat=await pilih("","Bergetar lagi.",["Lihat sebentar","Matikan"],{sama:1})?0:1;simpanBab(2);
 if(D.lihat)await layarHP(n);else{await N("Yang lain biasanya lihat dulu.");await gelap();await _("Kamu mematikannya. Di rumah-rumah lain, layarnya menyala sampai pagi.",{tengah:1});await _("Besoknya juga. Besoknya lagi juga.",{tengah:1})}
 await suar()}

// ---------- 2. Sebentar
async function layarHP(n){
 ST.kunci=1;const th=new Date().getFullYear(),Z=["20.14","20.16","20.41","22.30","01.12","Selasa","Juli",String(th+3)],S={2:"Kak?",4:"Kak, obornya kecil lagi.",6:"Aku duluan, ya."};hpE.innerHTML='<div class="z"><span id="zt"></span><span id="zb"></span></div><div class="g">Ketuk untuk lanjut</div>';hpE.hidden=false;naik(n,"api",.12,9000);
 for(let i=0;i<K.hp.length;i++){const q=document.createElement("div");q.className="q";q.style.background=K.hp[i][0];q.textContent=K.hp[i][1];q.style.transform="translateY(100%)";hpE.append(q);q.offsetWidth;q.style.transform="none";$("#zt").textContent=Z[i];$("#zb").textContent=Math.max(1,64-i*9)+"%";if(S[i]){sv.textContent=S[i];sv.style.opacity=[0,0,.95,0,.75,0,.5][i];if(i==6)n.ke={x:400,z:806}}else sv.style.opacity=0;if(i==1)hpE.querySelector(".g").textContent="";
  await J(260);await new Promise(r=>{const f=()=>{hpE.onclick=null;removeEventListener("keydown",g);r()},g=e=>{if(e.key==" "||e.key=="Enter"||e.key=="ArrowUp"||e.key=="ArrowDown"){e.preventDefault();f()}};hpE.onclick=f;addEventListener("keydown",g)})}
 h.style.transition="none";h.classList.add("ya");hpE.hidden=true;sv.style.opacity=0;h.offsetWidth;h.style.transition="";await J(1500);
 const L={2:"Sepuluh bulan",3:"Satu tahun tiga bulan",5:"Dua tahun lebih",8:"Tiga tahun lebih"}[D.jam];
 await _(`${{2:"Dua",3:"Tiga",5:"Lima",8:"Delapan"}[D.jam]} jam sehari, selama sepuluh tahun.`,{tengah:1});await _(`${L} kamu menunduk. Siang malam, tanpa tidur.`,{tengah:1})}

// ---------- 3. Suar
async function suar(){
 await gelap(500);panggung({kamera:{x:546,z:744},sembunyi:1,wk:0,gelap:1.12,suar:1,yaw:-.12,zoom:innerHeight>innerWidth?.80:.86});ST.kunci=1;
 const B=[];for(let r=0;r<5;r++)for(let c=0;c<6;c++)B.push({n:"k44",x:478+c*25+(r%2)*8,z:704+r*21,w:1+(r*6+c)%9,b:(r+c)%2,d:0});fokus=false;const X=[2,9,13,16,23,27],m=B[16];m.n="m44";m.w=0;ST.orang.push(...B);ST.lampu.push({x:546,z:744,r:60,i:0});
 w.style.transition="opacity .06s";w.style.opacity=1;await J(650);h.classList.remove("ya");w.style.transition="opacity 1.7s";w.style.opacity=0;await J(1900);
 await _("Sepuluh tahun kemudian. Tiga puluh anak dari kampung-kampung sini, sudah besar.");
 ST.kunci=1;for(const i of X){naik(B[i],"d",i==16?.72:.94,600);await J(520)}await J(300);
 await _("Enam tidak sekolah, tidak bekerja, dan tidak ikut pelatihan apa pun.",{src:K.neet});
 ST.kunci=1;for(let i=0;i<30;i++)if(i!=16)naik(B[i],"d",1,1500);PIKSEL.waktu=2;ST.laju=1.1;naik(ST,"gelap",.42,1800);naik(ST,"suar",0,2600);naik(ST.lampu[1],"i",1.1,1800);naik(ST.lampu[1],"r",70,1800);naik(ST.lampu[1],"x",m.x,1800);naik(ST.lampu[1],"z",m.z,1800);await kameraKe(m.x,m.z,1900);ST.orang=ST.orang.filter(q=>!B.includes(q)||q==m);naik(m,"d",.3,1200);await J(700);fokus=m;
 await _("Kamu kenal kerudung kuning itu.");
 NAMA.N="Nisa, delapan belas";
 await bilang("N",`Kak ${D.nama}?`,{jeda:400});
 await N(D.lihat?"Ini Nisa. Yang malam itu pulang duluan.":"Ini Nisa. Yang dulu Kakak temani lewat sekolah.");
 await N("Sekolahku sampai kelas sembilan saja. Nggak apa-apa, Kak. Di sini banyak yang begitu.");
 await N("Dulu aku pernah mau jadi sesuatu. Apa, ya. Lupa.");
 if(D.cita){await N(`Kalau Kakak, aku masih ingat. ${kutip(besar(D.cita))}`);const j=await pilih("N","Jadi, nggak?",["Jadi","Belum","Aku juga hampir lupa"],{sama:1});await bilang("N",["Alhamdulillah. Satu orang jadi.","Oh.","Sama, ya, kita."][j],{jeda:700})}
 else await bilang("N","Kakak dulu nggak pernah cerita mau jadi apa. Sekarang sudah boleh tahu, belum?",{jeda:700});
 ST.kunci=1;naik(ST.lampu[1],"i",0,1800);await naik(ST,"gelap",.08,1900);await gelap();NAMA.N="Nisa";
 await _("Tidak ada yang jahat malam itu. Semua orang cuma sibuk sebentar.",{tengah:1,jeda:500});
 await bilang("","Itu belum terjadi.",{tengah:1,jeda:500,laju:60});simpanBab(3);await sulu()}

// ---------- 4. Sulu
async function sulu(){
 h.classList.add("ya");panggung({gelap:.36,kamu:[612,826]});const n=tokoh("n",638,820,{api:.3});hadir(n);await buka(1300);
 await N("Kak?");await N(`Kak ${D.nama}? Kok diam?`);
 await _("Nisa masih delapan tahun. Obornya masih menyala.");
 D.pesan=await tanya("","Apa yang mau kamu bilang ke dia?",{contoh:"Nis, …",lewat:"Aku tidak tahu harus bilang apa",maks:160});
 if(D.pesan){await N("Kakak kenapa, sih?");await _("Tapi ia tersenyum.");await N("Iya. Aku ingat-ingat.")}else{D.pesan="";await N("Nggak apa-apa. Aku juga suka begitu.")}
 await N("Gelapnya bukan salah Kakak, kok. Waktu aku lahir juga sudah gelap.");
 await tahan("N","Tapi aku pegal. Gantian, ya?","Tahan untuk memegang obornya",q=>{n.api=.3*(1-q);pegang=.34*q;ST.gelap=.36+.04*q});
 await N("Nenek bilangnya ‘suluh’. Aku dulu belum bisa bilang ‘h’. Jadi sulu.");simpanBab(4);
 n.v=78;await ikuti(n,686,672,"");await rani(n)}
const tambah=async()=>{naik(ST,"gelap",ST.gelap+.09,1600);await naik(null||{get v(){return pegang},set v(x){pegang=x}},"v",pegang+.2,1500)};
async function rani(n){
 await bilang("N","Ini rumah Kak Rani. Dia yang ngajarin aku naik sepeda.");await N("Sekarang nggak pernah keluar kamar. Kata orang, jangan ditanya.");
 await _("Satu dari tiga remaja Indonesia menanggung masalah kesehatan mental. Yang pernah dapat layanan: 2,6 persen.",{src:K.jiwa});
 D.pegang=await tanya("N","Kak, kalau lagi capek banget, apa yang bikin Kakak tetap jalan?",{contoh:"Yang bikin aku tetap jalan …",lewat:"Aku belum mau cerita",berat:1,terus:"Kenapa itu?",maks:150});
 const l={x:690,z:660,r:54,i:0};ST.lampu.push(l);
 if(D.pegang){await _("Nisa mengulang jawabanmu di depan pintu Kak Rani, pelan-pelan, seperti menaruh makanan.");tambah();naik(l,"i",.8,2200);await J(900);await N("Siapa tahu dia dengar.");await _("Lampu di dalam menyala sedikit.")}
 else{await N("Nggak apa-apa. Kita ketuk saja, ya.");naik(l,"i",.45,2200);await _("Tidak ada yang menjawab. Tapi lampu di dalam menyala sedikit.")}
 simpanBab(5);await ikuti(n,400,806);await balai(n)}
async function balai(n){
 await N("Balai desa. Kata Bapak, anak pintar pasti nanti ke kota.");await N("Terus yang di sini siapa, Kak?");
 await _("Di Indonesia, 56,4 persen kepala desa dan lurah tamatan SMA.",{src:K.desa});
 await N("Aku kalau gambar sampai lupa mandi.");
 D.hanyut=await tanya("N","Kakak kalau ngapain sampai lupa waktu?",{contoh:"Kalau aku lagi …",lewat:"Belum ketemu",terus:"Terus, bagian mana yang paling seru?",maks:150});
 if(D.hanyut){tambah();await N("Suara Kakak beda kalau cerita itu.");D.orang=await tanya("N","Siapa yang pertama bilang Kakak bagus? Bilangnya gimana?",{contoh:"Dulu … pernah bilang …",lewat:"Belum pernah ada",maks:150})}
 else{await N("Aku juga dulu belum ketemu. Terus Ibu beli kapur.");D.orang=await tanya("N","Pernah nggak, ada yang bilang Kakak bagus dalam sesuatu? Bilangnya gimana?",{contoh:"Dulu … pernah bilang …",lewat:"Belum pernah ada",maks:150})}
 if(D.orang){tambah();await N("Kalau aku, Bu Guru. Katanya gambarku hidup.");await N("Bilangnya cuma sekali. Tapi aku ingat terus.")}
 else{await N("Ya sudah, aku saja.");await N("Kakak bagus nemenin orang jalan.");tambah()}
 simpanBab(6);await ikuti(n,336,686);await nenek(n)}

// ---------- 5. Rumah Nenek
async function nenek(n){
 const e={n:"w38",x:352,z:676,b:0};ST.orang.push(e);const l={x:340,z:672,r:80,i:0};ST.lampu.push(l);await naik(l,"i",1,900);
 await E("Nisa? Malam sekali. Itu siapa?");await N(`Kak ${D.nama}, Nek. Kakak yang pegang sulunya.`);await E("Kok bisa sebesar itu apinya.");
 await N(D.pegang||D.hanyut||D.orang?"Dari tadi Kakak cerita yang baik-baik, Nek.":"Dari tadi Kakak nemenin aku, Nek.");await E("Pantas.");
 await bilang("E",K.syukur.tr,{ar:K.syukur.ar,src:K.syukur.r});
 await E("Jalan itu gelap sudah lama. Semua orang tahu. Semua orang kira sudah ada yang mengurus.");
 await N("Di tempat lain juga ada yang begitu, Nek?");
 D.perkara=await tanya("E",`Tanya ${D.nama}. Di sekitar rumahnya, apa yang semua orang tahu, tapi tidak ada yang mengurus?`,{contoh:"Di tempatku …",lewat:"Aku belum tahu",maks:110});
 if(D.perkara){await E("Nah. Sejak kapan begitu?");await _("Kamu sadar, kamu tidak tahu.");D.siapa=await tanya("E","Siapa yang paling tahu?",{contoh:"Seseorang yang bisa kamu temui",maks:50});await E("Tanya dia dulu. Jangan bawa jawaban.")}
 else{await E("Kalau belum tahu, berarti belum dilihat. Tidak apa-apa.");D.siapa=await tanya("E","Siapa yang paling lama tinggal di sekitar rumahmu?",{contoh:"Seseorang yang bisa kamu temui",maks:50});await E("Tanya dia: dulu di sini bagaimana? Nanti kelihatan sendiri.")}
 D.kapan=await tanya("E","Kapan?",{contoh:"Besok sore",maks:40});
 await tahan("N","Janji, Kak?","Tahan: insyaallah, aku tanya",q=>{l.r=80+q*50});
 await N("Sulunya bawa saja. Besok bawa lagi ke sini.");simpanBab(7);await tahun()}

// ---------- 6. Tahun-tahun
const gambar=async(q,t,o)=>{await gelap(700);panggung(q);if(q.isi)q.isi();await buka(900);await _(t,o)};
async function tahun(){
 const sp=innerHeight>innerWidth?40:30,C={x:560,z:730+sp};
 await gambar({kamu:[560,732],gelap:.45,rumah:0,pegang:.6},`${besar(D.kapan)||"Besoknya"}, kamu bertanya. ${besar(D.siapa)||"Orang itu"} bercerita lebih lama daripada dugaanmu.`);
 await _("Kamu mencatat semuanya.");ST.kunci=1;naik(ST,"rumah",1,1400);await J(1500);
 const o=[[534,740],[588,744]].map(([x,z],i)=>({n:"k44",x,z,w:3+i*3,b:i}));ST.orang.push(o[0]);await _("Satu orang ikut. Lalu satu lagi.");ST.orang.push(o[1]);naik(ST,"rumah",2,1200);await J(1300);
 ST.kunci=1;ST.orang=ST.orang.filter(q=>!o.includes(q));naik(ST,"rumah",0,2200);const v={get v(){return pegang},set v(x){pegang=x}};naik(v,"v",.12,2400);await naik(ST,"gelap",.26,2400);
 await _("Lalu macet. Ada yang menertawakan. Ada yang janji datang, dan tidak datang.");await _("Suatu malam kamu berdiri di sini dan mau berhenti.");
 if(D.pegang){await _("Kamu teringat ucapanmu sendiri.");await bilang("",kutip(besar(D.pegang)),{jeda:500})}
 const n=tokoh("n",512,662);hadir(n);n.v=60;n.ke={x:540,z:728};ST.kunci=1;await tunggu(()=>n.tiba);await _("Nisa lewat membawa teh. Ia tidak bilang apa-apa. Ia berdiri saja di situ, menemani.");
 ST.kunci=1;fokus=false;ST.dekat=null;ST.laju=.7;PIKSEL.waktu=0;ST.kamera={x:560,z:728};tween({zoom:1.9,sudut:-.08},5200);naik(v,"v",.8,2200);naik(ST,"rumah",5,4200);naik(ST,"gelap",1,2600);await J(3000);ST.ramai=1;await J(1600);
 await _("Paginya kamu berdiri lagi. Rumah demi rumah.");
 // berangkat
 await gelap(900);panggung({kamu:[486,764],wk:1,gelap:1,rumah:5,pegang:.8,ramai:1});NAMA.N="Nisa, dua belas";const m=tokoh("n",512,756);hadir(m);await buka(1000);
 await N("Kakak jadi berangkat?");await N("Belum semua rumah nyala, Kak.");
 await tahan("N","Kalau Kakak pergi, siapa yang pegang ini?","Tahan untuk memberikannya",q=>{pegang=.8*(1-q);m.api=.8*q});
 await N("Berat, ya.");await N("Catatan Kakak aku simpan. Biar nggak mulai dari awal.");NAMA.N="Nisa";simpanBab(8);await lagi()}

// ---------- 7. Siapa di sana
async function lagi(){
 await gelap(1000);await bilang("","Sepuluh tahun sesudah malam itu.",{tengah:1,jeda:300});
 panggung({kamera:{x:470,z:610},sembunyi:1,gelap:.55,rumah:4});const m=tokoh("m",438,562,{api:.75});m.v=70;hadir(m);const a={n:"w34",x:566,z:732,b:0};ST.orang.push(a);m.lihat=a;fokus={x:549,z:724};await buka(900);
 m.ke={x:532,z:716};kameraKe(545,745,3600);await tunggu(()=>m.tiba);await J(500);NAMA.N="Nisa, delapan belas";
 await bilang("N","Siapa di sana?",{jeda:500});await A("Aku, Kak. Aku nggak berani pulang.");await N("Ayo, Kakak temani.");
 await A("Kakak nggak takut gelap?");await N("Dulu takut. Terus ada yang nemenin aku, di jalan ini.");await A("Siapa?");
 await bilang("N",`Namanya ${D.nama}.`,{jeda:400});
 if(D.pesan){await A("Dia bilang apa?");await bilang("N",kutip(D.pesan),{jeda:900})}else await bilang("N","Dia nggak bilang apa-apa. Dia cuma nggak pergi.",{jeda:700});
 await N("Sekarang Kakak guru gambar. Satu-satunya di sini.");await A("Boleh aku yang pegang obornya?");
 ST.kunci=1;const la={x:a.x-6,z:a.z,r:60,i:0},ta={n:"T0",x:a.x-7,z:a.z+1,y:8};ST.orang.push(ta);ST.lampu.push(la);naik(la,"r",120,1500);naik(m,"api",0,1500);await naik(la,"i",1.2,1500);await J(900);
 fokus=false;ST.dekat=null;ST.dialog=0;ST.kamera={x:549,z:724};naik(ST,"rumah",7,3600);naik(ST,"gelap",.9,3600);tween({zoom:1.7,sudut:-.1},4200);await kameraKe(500,640,4200);await gelap(1100);
 // kembali ke padang yang sama, menjelang fajar: suar dinyalakan bersama
 padang({x:3,z:-143,fajar:1,malam:.62,obor:2,dewasa:{x:4.8,z:-146,v:2.6,ke:[5.6,-162]},anak:{x:6.2,z:-146.4}});const jl=setInterval(()=>{const q=UK.dewasa;if(q&&UK.anak){UK.anak.x=q.x+1.3;UK.anak.z=q.z-.3}},16);await buka(1600);await tunggu(()=>!UK.dewasa.ke);await J(500);
 await naik(UK,"suar",1,1600);UK.obor=0;clearInterval(jl);await J(700);await _("Apinya kelihatan sampai ke kampung seberang.");
 ST.kunci=1;UK.gel=0;const t0=performance.now();for(;;){const q=Math.min(1,(performance.now()-t0)/7500);UK.gel=q;if(q>=1)break;await J(16)}Object.assign(UK,{fajar:0,malam:0,gel:-1});await J(900);
 await bilang("",K.buih.tr,{ar:K.buih.ar,src:K.buih.r,laju:20});
 ST.kunci=1;await gelap(900);NAMA.N="Nisa";padang({x:3,z:-143,suar:1});await buka(1400);
 await bilang("","Nisa tidak pernah ada.",{tengah:1,jeda:700,laju:50});await bilang("","Kamu ada.",{tengah:1,jeda:500,laju:70});
 if(D.siapa)await bilang("",`${besar(D.siapa)} juga ada. ${besar(D.kapan)||"Besok"}, insyaallah.`,{tengah:1,jeda:400});await gelap();
  D.tamat=Date.now();simpanBab(9);await kampung()}

// ---------- Rumah sesudah cerita: jalan obor
const kartu=()=>{const b=(a,c)=>c?`<dt>${a}</dt><dd>${esc(besar(c))}</dd>`:"";return`<h2>${esc(D.nama||"Kamu")}</h2><dl>${b("Dulu mau jadi",D.cita)}${b("Lupa waktu kalau",D.hanyut)}${b("Kata orang",D.orang)}${b("Yang membuatnya tetap jalan",D.pegang)}${b("Yang ia lihat",D.perkara)}</dl>${D.jejak.length?`<dl>${D.jejak.map(j=>`<dt>${esc(j.siapa)} bercerita</dt><dd>${esc(besar(j.kata))}</dd>`).join("")}</dl>`:""}`};
const pesanWA=()=>`${D.perkara?`Di sekitarku: ${D.perkara}.\n`:""}${besar(D.kapan)||"Besok"}, insyaallah aku mau tanya ${D.siapa||"seseorang"}.\nTanyakan kabarnya ke aku, ya.`;
async function kirim(){const t=pesanWA();ST.kunci=1;k.innerHTML=`<h2>Beri tahu satu orang, supaya ada yang menagih.</h2><p id="x">${esc(t)}</p><div class="r"><button id="wa">Kirim lewat WhatsApp</button><button class="s" id="sa">Salin</button><button class="s" id="ul">Nanti saja</button></div>`;k.hidden=false;$("#wa").onclick=()=>open("https://wa.me/?text="+encodeURIComponent(t),"_blank","noopener");$("#sa").onclick=async e=>{try{await navigator.clipboard.writeText(t);e.target.textContent="Tersalin"}catch{const r=document.createRange();r.selectNodeContents($("#x"));getSelection().removeAllRanges();getSelection().addRange(r);e.target.textContent="Sudah dipilih, tinggal salin"}};await new Promise(r=>$("#ul").onclick=r);k.hidden=true;ST.kunci=0}
const K0=()=>D.karya??={tahap:D.perkara?1:0,saksi:"",bukti:"",suar:""};
const TH=["Lihat","Tanya","Coba kecil","Dibenarkan"];
let bukaMeja=null;
async function kampung(){
 const kr=K0();panggung({kamu:[548,772],wk:0,gelap:1,rumah:7,ramai:1,suar:kr.suar?1:0,karya:kr.tahap>=3?2:1});await buka();
 const m=$("#m");m.hidden=false;document.body.classList.add("adaM");const pilihMeja=()=>new Promise(r=>bukaMeja=r);m.onclick=()=>bukaMeja&&bukaMeja("karya");
 if(!D.sapaK){D.sapaK=1;simpan(D);fokus={x:556,z:704};await _(D.perkara?`Ini kampungmu. Cahaya biru di sana baru rancangan: ${kutip(besar(D.perkara))}`:"Ini kampungmu. Cahaya biru di sana menunggu hal pertama yang kamu lihat.");await _("Ia menjadi bangunan sungguhan hanya kalau ada yang benar-benar kamu lakukan, dan ada orang yang membenarkannya.");fokus=null}
 for(;;){ST.kunci=0;kata("Dekati cahaya biru, atau naik ke jalan obor.");const T={x:556,z:714};let v=null;const mj=pilihMeja().then(x=>v=x);let lepas=jarak(T,kamu)>40;
  while(!v){await J(80);const j=jarak(T,kamu);if(j>46)lepas=true;if(lepas&&j<26)v="karya";if(kamu.z<54&&kamu.x>455&&!ST.sudahObor)v="obor"}
  bukaMeja=null;kata("");if(v=="obor"){ST.sudahObor=1;await obor()}else await meja(v)}}
const tab=(a)=>`<div class="r tb">${[["karya","Karya"],["bekal","Bekal"],["paspor","Paspor"]].map(([k,t])=>`<button class="${k==a?"":"s"}" data-v="t-${k}">${t}</button>`).join("")}<button class="s tt" data-v="x" aria-label="Tutup">Tutup</button></div>`;
async function meja(a="karya"){const kr=K0();for(;;){let v;
 if(a=="karya"){const l=kr.tahap;v=await papan(`${tab(a)}<h2>${D.perkara?esc(besar(D.perkara)):"Belum ada perkara"}</h2><ol class="th4">${TH.map((t,i)=>`<li class="${i<l||l>=3?"ok":i==l?"kini":""}">${t}</li>`).join("")}</ol>${D.jejak.map(j=>`<p><b>${esc(j.siapa)}</b> bercerita: ${esc(besar(j.kata))}</p>`).join("")}${kr.bukti?`<p><b>Yang kucoba:</b> ${esc(besar(kr.bukti))}<br><small>${l>=3?`Dibenarkan oleh ${esc(kr.saksi)}`:`Menunggu ${esc(kr.saksi)} membenarkan`}</small></p>`:""}<div class="r">${l==0?'<button data-v="lihat">Aku melihat sesuatu</button>':l==1?`<button data-v="tanya">Aku sudah tanya ${esc(D.siapa||"seseorang")}</button><button class="s" data-v="tagih">Beri tahu satu orang</button>`:l==2&&!kr.bukti?'<button data-v="coba">Aku sudah mencoba sesuatu</button>':l==2?`<button data-v="saksi">Minta ${esc(kr.saksi)} membenarkan</button><button class="s" data-v="sah">Anggap sudah (percobaan)</button>`:kr.suar?'<button data-v="suar">Lihat suarku</button><button class="s" data-v="baru">Perkara baru</button>':'<button data-v="suar">Nyalakan suar</button>'}</div>${l==2&&kr.bukti?"<small>Di purwarupa ini saksi belum bisa menjawab sendiri lewat tautannya.</small>":""}`)}
 else if(a=="bekal")v=await papan(`${tab(a)}${K.bekal.map(([j,L])=>`<h2>${j}</h2>${L.map(([n,t,u])=>`<p><a href="${u}" target="_blank" rel="noopener">${n}</a><br>${t}</p>`).join("")}`).join("")}<small>Syarat beasiswa bisa berubah tiap tahun. Selalu baca laman resminya.</small>`);
 else v=await papan(`${tab(a)}${kartu()}${D.karyaLama?.length?`<h2>Yang sudah berdiri</h2>${D.karyaLama.map(q=>`<p>${esc(besar(q.perkara))}<br><small>Dibenarkan oleh ${esc(q.saksi)}</small></p>`).join("")}`:""}<small>${kr.tahap>=3?"Karyamu sudah punya saksi.":"Belum ada karya yang dibenarkan orang lain. Tidak apa-apa. Semua orang mulai dari sini."}</small>`);
 if(v=="x")return;if(v.startsWith("t-")){a=v.slice(2);continue}
 fokus={x:556,z:704};
 if(v=="lihat"){D.perkara=await tanya("","Apa yang semua orang tahu, tapi tidak ada yang mengurus?",{contoh:"Di sekitar rumahku …",lewat:"Nanti dulu",maks:110});if(D.perkara){kr.tahap=1;if(!D.siapa)D.siapa=await tanya("","Siapa yang paling tahu?",{contoh:"Seseorang yang bisa kamu temui",maks:50})}}
 else if(v=="tagih")await kirim();
 else if(v=="tanya"){const c=await tanya("","Apa katanya?",{contoh:"Katanya …",lewat:"Belum jadi kutanya",terus:"Terus?",maks:220});if(c){D.jejak.push({siapa:besar(D.siapa),kata:c,pada:Date.now()});kr.tahap=2;await _("Satu orang sudah kamu dengar.")}else D.kapan=await tanya("","Tidak apa-apa. Kapan mau dicoba lagi?",{contoh:"Sabtu pagi",maks:40})}
 else if(v=="coba"){const c=await tanya("","Apa hal kecil yang kamu coba, dan apa yang terjadi?",{contoh:"Aku membersihkan … lalu …",lewat:"Belum mencoba",maks:220});if(c){kr.bukti=c;kr.saksi=await tanya("","Siapa yang melihatnya?",{contoh:"Orang yang ada di situ",maks:50})}}
 else if(v=="saksi"){const t=`Assalamu’alaikum. Aku ${D.nama}. Aku mencoba ini: ${kr.bukti}\nApakah benar begitu yang Anda lihat? Balas “benar”, atau ceritakan yang sebenarnya.`;open("https://wa.me/?text="+encodeURIComponent(t),"_blank","noopener")}
 else if(v=="sah"){kr.tahap=3;simpan(D);ST.kamera={x:kamu.x,z:kamu.z};await kameraKe(556,700,1200);ST.kunci=1;await naik(ST,"karya",2,3600);await J(500);await _("Sekarang ia berdiri. Orang lain bisa berteduh di bawahnya, dan melihat caramu.");ST.kamera=null}
 else if(v=="suar"){if(!kr.suar)kr.suar=await tanya("","Apa yang masih kamu butuhkan dari orang lain?",{contoh:"Dua orang yang bisa … / alat … / orang yang paham …",lewat:"Nanti dulu",maks:140});if(kr.suar){simpan(D);fokus=false;ST.dekat=null;ST.kamera={x:kamu.x,z:kamu.z};await kameraKe(560,300,1800);await kameraKe(520,70,1800);if(innerHeight>innerWidth)naik(ST,"geser",-.62,1400);await naik(ST,"suar",1,1400);await J(700);const t=`${besar(D.perkara)}.\nSudah dicoba: ${kr.bukti||"-"}\nMasih butuh: ${kr.suar}`;await papan(`<h2>Suarmu menyala.</h2><p id="x">${esc(t)}</p><p>Yang disorot perkaranya. Orang bisa ikut membantu, membawa ilmu atau alat, atau meniru caramu di tempatnya.</p><div class="r"><button data-v="y">Kembali ke kampung</button><button class="s" data-v="w">Kirim ke satu grup</button></div>`).then(q=>q=="w"&&open("https://wa.me/?text="+encodeURIComponent(t),"_blank","noopener"));ST.kamera=null;ST.geser=0;simpan(D);fokus=null;return}}
 else if(v=="baru"){(D.karyaLama??=[]).push({perkara:D.perkara,saksi:kr.saksi,bukti:kr.bukti});D.perkara="";D.siapa="";D.jejak=[];D.karya={tahap:0,saksi:"",bukti:"",suar:""};simpan(D);ST.karya=1;ST.suar=0;return}
 fokus=null;simpan(D)}}
async function obor(){const T=K.obor.map(q=>({...q}));T.forEach(q=>{ST.orang.push({n:q.mati?"O0":"O1",x:q.x,z:q.z});if(!q.mati)ST.lampu.push({x:q.x,z:q.z+2,r:62,i:.95})});kata("Jalan obor. Mereka sungguhan.");while(T.some(q=>!q.sudah)){const Q=T.filter(q=>!q.sudah);tuju=Q.reduce((a,b)=>jarak(a,kamu)<jarak(b,kamu)?a:b);let q;await tunggu(()=>q=Q.find(q=>jarak(q,kamu)<18)||(kamu.z>110&&{pergi:1}));if(q.pergi)break;q.sudah=1;kata("");await papan(`<h2>${q.n}</h2><p>${q.i}</p><p><b>${q.e}</b></p><small>${q.s}</small><button data-v="y">${q.mati?"Obor ini padam":"Terus"}</button>`)}tuju=null}

// ---------- Pembuka
const BAB=[["Dari awal",jumpa],["Sekolah",async()=>{const n=mulaiDi(560,728,540,716);await buka();return sekolah(n)}],["Suar",suar],["Sulu",sulu],["Rumah Kak Rani",async()=>{const n=mulaiDi(664,690,686,672,.34);await buka();return rani(n)}],["Balai desa",async()=>{const n=mulaiDi(424,812,400,806,.54);await buka();return balai(n)}],["Rumah Nenek",async()=>{const n=mulaiDi(316,690,336,686,.8);await buka();return nenek(n)}],["Tahun-tahun",tahun],["Siapa di sana",lagi],["Kampungmu",kampung]];
const mulaiDi=(x,z,a,b,pg=0)=>{panggung({kamu:[x,z],gelap:.4+pg*.3,pegang:pg});const n=tokoh("n",a,b,{api:pg?0:.6});n.v=78;hadir(n);return n};
async function pembuka(){const tg0=$("#tg0");if(tg0)tg0.remove();
 const s=baca();padang();await J(400);await buka(1400);h.style.cssText="";document.body.style.background="";
 const lanjut=s&&s.nama;o.innerHTML=`<header>Sulu</header><section><h1>Berjalanlah ke ufukmu</h1><p>Sebentar lagi hari gelap. Di jalan ini ada anak kecil yang sedang mencari teman pulang.</p><div class="r"><button data-v="${lanjut?s.bab:0}">${lanjut?(s.bab>8?"Pulang ke kampungmu":"Lanjutkan"):"Mulai berjalan"}</button>${lanjut?'<button class="s" data-v="0">Dari awal</button>':""}</div></section><details><summary>Lompat ke bagian</summary><div class="r">${BAB.map((b,i)=>`<button class="s" data-v="${i}">${b[0]}</button>`).join("")}</div><small>Purwarupa. Tulisanmu hanya tersimpan di perangkat ini.</small></details>`;o.style.opacity=1;o.hidden=false;
 const v=await new Promise(r=>o.onclick=e=>{const b=e.target.closest("button[data-v]");if(b)r(+b.dataset.v)});o.style.opacity=0;await J(900);o.hidden=true;
 D=lanjut&&v?{...kosongD(),...s}:kosongD();if(v&&!D.nama)D={...D,nama:"Teman",cita:"pembuat peta",pesan:"Nis, kamu tidak sendirian",pegang:"Doa Ibu",hanyut:"Membongkar kipas rusak",orang:"Nenek bilang aku sabar",perkara:"Keran mati tiap sore",siapa:"Bu Yati",kapan:"besok sore"};
 if(v){await gelap();ST.kunciYaw=null}await BAB[v][1]()}
window.SULU.D=()=>D;await pembuka()})();
