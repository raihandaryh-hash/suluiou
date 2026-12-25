global.window={};require('./p.cjs');const fs=require('fs');const P=window.PROMPT;
const T='\n\n<BAHAN>\nContoh hal yang pernah dibangun orang untuk masalah sejenis, dan pekerjaan nyata yang membangunnya. Ini pembuka pikiran, tidak mengikat: pakai hanya yang cocok dengan ceritanya, ubah sesuai tempatnya, dan jangan menyalin. Yang ia tulis sendiri selalu lebih utama. Jangan menyebut bahan ini.\n';
const rum={1:'Aku mau bikin tempat simpan air hujan yang bisa dipasang sendiri tiap rumah di kampungku',5:'Aku mau bikin kunjungan rutin untuk lansia yang tinggal sendiri, supaya anaknya di rantau tahu kabarnya',9:'Aku mau tanah wakaf itu ditanami kopi dan hasilnya untuk beasiswa anak kampung',12:'Aku mau bikin dapur kecil yang mengajari ibu-ibu masak makanan bergizi untuk anak kecil'};
for(let n=1;n<=12;n++){const x=fs.readFileSync(`C/kasus${n}.txt`,'utf8');const g=k=>(x.match(new RegExp('^'+k+': (.*)$','m'))||[])[1]||'';
const tp=g('Tempat').split(', ');const ide=g('Gagasannya sendiri');
const s={tempat:{nama:tp[1]||tp[0],prov:tp[1]?tp[0]:''},lihat:g('Yang ia lihat dan alami')+' Yang ingin ia bantu: '+g('Orang yang ia pikirkan')+'.'+(ide?' '+ide:''),punya:[g('Bekal yang ia tulis'),g('Nilai yang ia pegang')],situasi:[g('Pembaca')]};
const p=P.gagasan(s,[]);const b=x.match(/<bahan>\n([\s\S]*?)<\/bahan>/)[1];
fs.writeFileSync(`P/kasus${n}.txt`,p);fs.writeFileSync(`PB/kasus${n}.txt`,p.replace('\n\n<DATA>',T+b+'</BAHAN>\n\n<DATA>'));
if(rum[n]){s.rumusan=rum[n];fs.writeFileSync(`R/kasus${n}.txt`,P.jalan(s,[]))}}
