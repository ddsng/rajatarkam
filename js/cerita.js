// Mode Challenge: perjalanan sebuah klub kampung menjadi Raja Tarkam. Berisi data lawan, skuad awal, XP, uang, dan simpanan. Tanpa DOM, jadi bisa dites sendiri.
{
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
// Angka acak yang selalu sama untuk pemain yang sama
const acak=s=>{let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);return(a=1)=>{h=Math.imul(h^h>>>15,2246822507);h^=h>>>13;return((h>>>0)%10007)/10007*a}};
// Urutan tiap skuad: kiper, empat bek, tiga gelandang, tiga penyerang, lalu cadangan bek, gelandang, dan penyerang
const POS=['K','B','B','B','B','T','T','T','D','D','D','B','T','D'],NOMOR=[1,2,5,4,3,6,8,10,7,9,11,13,14,17];
const POSN={K:'Kiper',B:'Bek',T:'Gelandang',D:'Penyerang'};
// Selisih statistik tiap posisi: atk, def, spd, sta, skl
const BENTUK={K:[-32,10,-12,-6,-18],B:[-14,10,-2,3,-6],T:[-2,-2,0,6,8],D:[12,-22,8,-2,3]};
const BAKAT={K:['tangkap','refleks'],B:['kuat','sleding','sundul'],T:['umpan','paru','gocek','silang'],D:['kencang','geledek','dingin','sundul','gocek']};
const JURUS={tangkap:'Tangkapan',refleks:'Tepisan',kuat:'Seruduk',sleding:'Sapuan',sundul:'Sundulan',umpan:'Umpan',paru:'Lari',gocek:'Gocekan',silang:'Umpan',kencang:'Tendangan',geledek:'Tendangan',dingin:'Tembakan'};
const RAMBUT='jpckgmbowt',AKS='-r-h-i-s-k-';
// Data dasar pemain: k = kunci tetap yang disimpan, sel = selisih rating dari rating tim
function dasar(k,i,teks,o={}){const[name,julukan]=teks.split(':'),pos=POS[i],r=acak(k+name),B=BAKAT[pos],a=Math.floor(r(B.length)),b=(a+1+Math.floor(r(B.length-1)))%B.length,sk=[B[a],B[b]];
  if(o.gelut&&r()<o.gelut)sk[1]='gelut';
  return{k,name,julukan,pos,num:NOMOR[i],sk,jurus:JURUS[sk[0]]+' '+julukan,look:RAMBUT[Math.floor(r(10))]+Math.floor(r(6))+Math.floor(r(4))+Math.floor(r(3))+Math.floor(r(4))+AKS[Math.floor(r(11))],
    noise:[0,0,0,0,0].map(()=>r(9)-4.5),tmp:Math.round(clamp(34+r(34)+(o.tmp||0),20,97)),badan:r(),gaya:o.gaya||[0,0,0,0,0]}}
// Pemain siap main dengan rating tertentu. Statistiknya digeser bersama sampai ratingnya pas.
function jadi(d,rating,id){const S=['atk','def','spd','sta','skl'],q={k:d.k,id,name:d.name,num:d.num,look:d.look,julukan:d.julukan,jurus:d.jurus,sk:d.sk,pos:d.pos};let best=null,e=99;
  for(let s=20;s<=110;s+=.5){const st={tmp:d.tmp};S.forEach((n,i)=>st[n]=Math.round(clamp(s+BENTUK[d.pos][i]+d.noise[i]+d.gaya[i],30,99)));const g=Math.abs(TK.rating({id:d.pos==='K'?0:1,st})-rating);if(g<e){e=g;best=st;if(!g)break}}
  q.st=best;q.rtg=TK.rating({id:d.pos==='K'?0:1,st:best});
  // Mesin memakai angka mentah ini untuk kecepatan lari dan adu badan
  q.spd=((best.spd-42)/(d.pos==='K'?250:420)+.12-(d.sk.includes('kencang')?.045:0))/.2;q.tek=.62+(best.skl-44)/120;q.fis=clamp(.52+(best.sta-54)*.006+d.badan*.22+(d.pos==='B'?.08:0),.5,1);return q}
const rata=s=>Math.round(s.slice(0,11).reduce((a,q)=>a+q.rtg,0)/11);
const SEL=[1,0,-2,2,-1,1,-1,0,3,-2,-1,-3,-4,-3];
const level=x=>{const i=Math.min(1,Math.floor(x)),f=x-i,A=TK.LEVELS[i],B=TK.LEVELS[i+1],o={name:'Challenge'};for(const k of['think','spd','tackle','err','react'])o[k]=A[k]+(B[k]-A[k])*f;return o};
const KOSONG={k:'',n:'',r:'',t:''};
// ---------- lawan Season 1 ----------
// lv: kepintaran komputer (0 Santai, 1 Sedang, 2 Jagoan). rule 1 = pakai wasit. uang: hadiah kemenangan pertama.
const LAWAN=[
  {id:'tani',lap:'sawah',name:'Tani Makmur',code:'TNM',a:'#f3e3b3',b:'#2c7a3c',shorts:'#2c7a3c',style:'garis',gk:'#d8622a',spon:'PUPUK MAKMUR',f:'Seruduk banteng',club:0,rtg:70,lv:.35,rule:1,time:0,uang:300,xp:100,
   tempat:'Lapangan tengah sawah',ket:'Tenaganya kuat karena tiap hari mencangkul, tapi operannya sering meleset.',gaya:[0,2,-3,6,-6],g:{tackle:1.2,slide:1.2,hit:1,need:0,through:.15,lob:.45,cross:.5,run:10},
   s:'Sarmin:Orang-orangan Sawah,Wiryo:Pematang,Darmo:Kerbau Bajak,Sukir:Lumbung Padi,Tukul:Arit Tajam,Giman:Caping Gunung,Parmin:Irigasi,Ngadi:Bibit Unggul,Sapto:Wereng,Karyo:Traktor,Legi:Burung Pipit,Tukimin:Jerami,Warno:Gabah,Dirman:Belalang'},
  {id:'camar',lap:'pantai',name:'Camar Laut',code:'CML',a:'#27b3dd',b:'#ffffff',shorts:'#16324f',style:'selempang',gk:'#f0a020',spon:'IKAN ASIN BU SITI',f:'Tendangan kilat',club:1,rtg:73,lv:.55,rule:1,time:1,uang:400,xp:120,
   tempat:'Lapangan pinggir pantai',ket:'Nelayan yang larinya kencang. Jangan biarkan mereka lolos di sisi samping.',gaya:[0,-3,8,2,-2],g:{tackle:.95,slide:.8,hit:.8,need:.15,through:.45,lob:.1,cross:.6,run:7},
   s:'Baco:Mercusuar,Lamu:Jangkar Tua,Sangkala:Batu Karang,Ruslan:Ombak Pecah,Nurdin:Dayung,Fikar:Kompas,Hasan:Layar Robek,Bahar:Angin Barat,Sahrul:Ikan Layar,Ilham:Lumba-lumba,Yusri:Umpan Pancing,Rahman:Perahu Karam,Anto:Jala Ikan,Mansur:Elang Laut'},
  {id:'rimba',lap:'hutan',name:'Rimba Jati',code:'RBJ',a:'#7a4522',b:'#ffb52e',shorts:'#3a2415',style:'polos',gk:'#3f8f5a',spon:'MEBEL JATI',f:'Seruduk banteng',club:0,rtg:75,lv:.8,rule:0,time:0,uang:500,xp:140,tmp:20,gelut:.4,bawa:['batu'],
   tempat:'Lapangan tengah hutan',ket:'Para penebang kayu yang main keras. Di sini tidak ada wasit yang mau datang.',gaya:[-2,2,-2,4,-3],g:{tackle:1.1,slide:1.35,hit:1.3,need:0,through:.2,lob:.35,cross:.6,run:10},
   s:'Broto:Pohon Beringin,Gondo:Gergaji Mesin,Sardi:Kapak Tua,Maryono:Gelondongan,Untung:Akar Tunggang,Bowo:Kabut Pagi,Gatot:Babi Hutan,Ngatno:Rotan,Jarwo:Macan Dahan,Suro:Kapak Dua,Kuncung:Monyet Lompat,Tugi:Kayu Bakar,Wisnu:Lebah Hutan,Pardi:Ular Sanca'},
  {id:'alumni',lap:'sekolah',name:'Alumni SD Inpres',code:'ASI',a:'#ffffff',b:'#d8232a',shorts:'#d8232a',style:'polos',gk:'#7a4ab0',spon:'KOPERASI SEKOLAH',f:'Sandal melayang',club:2,rtg:77,lv:1,rule:1,time:1,uang:600,xp:160,bawa:['alir'],
   tempat:'Lapangan tanah sekolah',ket:'Guru dan alumni yang hafal lapangannya. Operan pendeknya rapi dan jarang salah.',gaya:[1,2,-3,0,8],g:{tackle:1.05,slide:.7,hit:.7,need:.2,through:.55,lob:.1,cross:.5,run:10},
   s:'Dibyo:Penjaga Sekolah,Hartono:Guru Olahraga,Suryadi:Papan Tulis,Edi:Penggaris Kayu,Mulyono:Kepala Sekolah,Rudi:Cerdas Cermat,Anwar:Guru Matematika,Hendra:Ketua Kelas,Teguh:Bel Pulang,Iwan:Kapur Terbang,Bayu:Anak Bolos,Budiman:Tukang Kebun,Fajar:Anak Pramuka,Reza:Murid Pindahan'},
  {id:'kamboja',lap:'kubur',name:'Kamboja Putih',code:'KBP',a:'#43307a',b:'#efeaff',shorts:'#1d1633',style:'garis',gk:'#c9c4d8',spon:'KEMBANG TUJUH RUPA',f:'Sandal melayang',club:2,rtg:79,lv:1.15,rule:0,time:2,uang:700,xp:180,kiper:4,bawa:['mbah'],
   tempat:'Lapangan di antara kuburan',ket:'Selalu main malam. Kipernya konon belum pernah kebobolan di malam Jumat.',gaya:[0,3,0,0,3],g:{tackle:1.1,slide:1.1,hit:1.1,need:.1,through:.4,lob:.2,cross:.55,run:9},
   s:'Karso:Juru Kunci,Samin:Batu Nisan,Bejan:Pagar Bambu,Wagito:Tanah Merah,Jumadi:Malam Jumat,Kliwon:Burung Hantu,Pahing:Asap Dupa,Legowo:Lampu Teplok,Sasmito:Bayangan,Joyo:Angin Dingin,Ponco:Kunang-kunang,Darto:Pohon Kamboja,Semin:Lonceng Tua,Walu:Kelelawar'},
  {id:'garuda',lap:'standar',name:'Garuda Sakti',code:'GRS',a:'#1c1a22',b:'#ffd21f',shorts:'#1c1a22',style:'selempang',gk:'#c2262e',spon:'JUARA BERTAHAN',f:'Tendangan kilat',club:1,rtg:84,lv:1.6,rule:1,time:2,uang:1000,xp:240,bawa:['naga','angin','semangat'],
   tempat:'Lapangan standar kecamatan',ket:'Juara bertahan lima tahun. Semua pemainnya jago, dan Rangga adalah Raja Tarkam yang sekarang.',gaya:[2,0,2,0,2],g:{tackle:1.2,slide:1,hit:.9,need:.12,through:.5,lob:.18,cross:.6,run:8},
   s:'Arya:Tembok Istana,Bima:Gada Besi,Satria:Perisai Baja,Panji:Panglima,Wira:Pengawal,Damar:Api Abadi,Galih:Otak Tim,Cakra:Roda Berputar,Rangga:Raja Tarkam,Guntur:Halilintar,Elang:Sayap Emas,Bagas:Tombak,Surya:Matahari Siang,Yudha:Prajurit'}
];
// ---------- 12 skill ----------
// Tiap lawan memberi pilihan satu jurus (sekali pakai per laga) atau satu keunggulan (aktif terus). Yang tidak dipilih bisa dibeli.
const PASANG=[['tekel','baja'],['pisang','angin'],['lompat','batu'],['petir','alir'],['mbah','wasit'],['naga','semangat']],BAWA=3,SKILL={};
// Penjelasan jurus untuk mode ini, karena ikonnya tidak jatuh di lapangan
const TEKS={petir:'Menyambar semua lawan dalam jarak 9 meter dan mengurangi health mereka. Bisa dipakai kapan saja.'};
PASANG.forEach((L,i)=>L.forEach((k,j)=>{const d=j?TK.PERKS[k]:TK.POWERS[k];SKILL[k]={k,i,jurus:!j,n:d.n,t:TEKS[k]||d.t,harga:LAWAN[i].uang*2}}));
const pakai=L=>({jurus:L.filter(k=>SKILL[k].jurus),l:L.filter(k=>!SKILL[k].jurus)});
const tims=LAWAN.map(o=>{const sel=SEL.map((x,i)=>i?x-(o.kiper||0)/10:x+(o.kiper||0)),squad=o.s.split(',').map((t,i)=>jadi(dasar(o.id+i,i,t,o),Math.round(o.rtg+sel[i]),i)),w=pakai(o.bawa||[]),t={...o,bawa:o.bawa||[],squad,jurus:w.jurus,perk:{...KOSONG,l:w.l,f:o.f},cap:8};delete t.s;t.rtg=rata(squad);return t});
// ---------- tim sendiri ----------
const JERSEY=[['#e3202c','#ffffff','#ffffff','polos'],['#1f63e0','#ffffff','#1f63e0','garis'],['#ffd21f','#1b1a26','#1b1a26','selempang'],['#1d8f4e','#ffffff','#ffffff','garis'],['#ff7a1f','#1b1a26','#1b1a26','polos'],['#8a35c9','#ffd21f','#ffffff','selempang'],['#ffffff','#e3202c','#1b1a26','selempang'],['#1b1a26','#ff4f8b','#1b1a26','garis']]
  .map(([a,b,shorts,style])=>({a,b,shorts,style,gk:a==='#1d8f4e'||a==='#ffd21f'?'#e2622b':'#1fa77a'}));
const AWAL='Ipul:Penjaga Warung,Dodo:Hansip,Kodir:Tukang Las,Mail:Kuli Panggul,Usro:Palang Pintu,Encep:Tukang Bakso,Ohim:Kurir Paket,Juki:Tukang Ojek,Robi:Anak Kos,Asmat:Tukang Parkir,Tatang:Layangan Putus,Pandi:Tukang Galon,Nanang:Montir,Acil:Bocah Warnet'.split(',');
const DATA={};AWAL.forEach((t,i)=>DATA['a'+i]=dasar('a'+i,i,t));
// ---------- bursa pemain ----------
// kunci:nama:julukan:posisi:rating:tipe:muncul setelah berapa lawan dikalahkan:keterangan. Semua tokohnya rekaan.
const TIPE={P:'Pensiunan',B:'Bintang tarkam',T:'Pemain top',S:'Serabutan'};
// Pensiunan: pelan dan cepat lelah, tapi tekniknya tinggi
const GAYA={P:[2,2,-12,-10,14],B:[2,0,1,1,1],T:[3,0,3,2,2],S:[-1,0,3,4,-4]};
const BURSA=`Mukidi:Pos Ronda:K:75:P:0:Kiper tua yang hafal arah tendangan orang sekampung.
Bonar:Karung Beras:B:75:S:0:Kuli pasar yang sedang cari sampingan.
Darsono:Kopi Tubruk:T:76:P:0:Umurnya 52. Larinya pelan, umpannya masih ajaib.
Gilang:Bolos Les:D:75:S:0:Anak SMA yang main bola tiap jam les.
Poltak:Suara Toa:D:78:B:0:Dibayar tiap minggu oleh kampung yang berbeda.
Sobri:Palu Godam:B:77:P:1:Dulu ditakuti sekabupaten. Sekarang ditakuti cucunya.
Yohan:Tiang Listrik:B:78:B:1:Tingginya hampir dua meter dan jarang kalah lompat.
Wayan:Layang-layang:T:78:B:1:Bola di kakinya susah ditebak mau ke mana.
Kelik:Knalpot Racing:D:77:S:1:Kurir kilat yang tidak pernah kelihatan capek.
Hamid:Jaring Rapat:K:79:B:2:Belum pernah kebobolan dari jarak jauh musim ini.
Togar:Pintu Besi:B:80:B:2:Kalau dia sudah pasang badan, lawan pilih memutar.
Ridho:Petasan:D:80:B:2:Meledak di sepuluh menit pertama, lalu minta minum.
Beni:Sepatu Emas:D:79:P:3:Pencetak gol terbanyak kecamatan, dua puluh tahun lalu.
Lukas:Benteng Batu:B:81:B:3:Tidak banyak bicara. Tekelnya yang bicara.
Nyoman:Kompas Hidup:T:81:B:3:Selalu tahu teman mana yang sedang kosong.
Soleh:Tangan Dewa:K:83:T:4:Pernah menahan tiga penalti dalam satu sore.
Syamsul:Dirigen:T:83:T:4:Mengatur tempo laga seperti memimpin orkes.
Marten:Badai Timur:D:83:T:4:Sekali lari, dua bek tertinggal di belakang.
Johan:Raja Bek:B:84:T:5:Bek termahal di tarkam sekabupaten.
Arman:Profesor:T:85:T:5:Mantan pemain liga yang pulang kampung.
Rendra:Meriam Kembar:D:87:T:5:Penyerang paling mahal di bursa. Kaki kiri dan kanannya sama kerasnya.`.split('\n').map((l,i)=>{const[name,jul,p,r,tp,buka,ket]=l.split(':'),k='b'+i,id={K:0,B:1,T:5,D:8}[p],d=dasar(k,id,name+':'+jul,{gaya:GAYA[tp]});d.num=20+i;if(tp==='P')d.look=d.look[0]+'6'+d.look.slice(2);Object.assign(d,{r:+r,tipe:TIPE[tp],buka:+buka,ket});DATA[k]=d;return d});
const SEWA=3,harga=r=>Math.round((r-68)**2*6.5/50)*50,ongkos=r=>Math.max(50,Math.round(harga(r)/40)*10);
const RAWAL=[71,70,68,72,69,71,69,70,73,68,69,66,65,67],MAKS=80,NMAKS=16;
// Nama hanya huruf, angka, spasi, titik, petik, dan strip
const bersih=n=>String(n||'').replace(/[^\p{L}\p{N} .'-]/gu,'').replace(/\s+/g,' ').trimStart().slice(0,NMAKS);
const kode=n=>{const w=bersih(n).toUpperCase().replace(/[^A-Z0-9 ]/g,'').split(' ').filter(Boolean),s=w.length>2?w.map(x=>x[0]).join(''):w.length>1?w[0][0]+w[1].replace(/[AIUEO]/g,'')+w[1].slice(1):(w[0]||'')[0]+(w[0]||'').slice(1).replace(/[AIUEO]/g,'')+(w[0]||'').slice(1);return(s+'XXX').slice(0,3)};
const NAMA=['Putra Kampung','Bintang Gang','Sinar Rejeki','Angkringan United','Kopi Pahit FC','Warung Kidul','Pemuda Harapan','Gang Buntu FC','Ronda Malam','Tunas Kampung'];
const baru=(nama,jersey)=>({v:1,nama:bersih(nama).trim()||NAMA[0],jersey:clamp(jersey|0,0,JERSEY.length-1),uang:0,main:0,menang:LAWAN.map(()=>0),ambil:LAWAN.map(()=>0),skill:[],bawa:[],tunda:null,skuad:AWAL.map((_,i)=>({k:'a'+i,r:RAWAL[i],xp:0}))});
const menangi=s=>s.menang.filter(Boolean).length;
// Simpanan dari browser bisa rusak atau diubah orang, jadi semuanya diperiksa ulang
function baca(teks){let o;try{o=JSON.parse(teks)}catch{return null}if(!o||o.v!==1||!Array.isArray(o.skuad)||!Array.isArray(o.menang))return null;const N=(v,a,b)=>Number.isFinite(v)?clamp(Math.floor(v),a,b):a,s=baru(o.nama,o.jersey),seen=new Set();
  s.uang=N(o.uang,0,1e6);s.main=N(o.main,0,1e5);s.menang=LAWAN.map((_,i)=>N(o.menang[i],0,1e4));
  // Lawan hanya terbuka berurutan
  for(let i=1;i<LAWAN.length;i++)if(!s.menang[i-1])s.menang[i]=0;
  const A=(v,ok)=>Array.isArray(v)?[...new Set(v)].filter(k=>typeof k==='string'&&Object.hasOwn(SKILL,k)&&ok(k)):[];s.skill=A(o.skill,k=>s.menang[SKILL[k].i]>0);s.bawa=A(o.bawa,k=>s.skill.includes(k)).slice(0,BAWA);if(Array.isArray(o.ambil))s.ambil=LAWAN.map((_,i)=>s.menang[i]&&o.ambil[i]?1:0);
  if(o.tunda&&s.menang[o.tunda.i]>0&&!s.ambil[o.tunda.i])s.tunda={i:+o.tunda.i,uang:N(o.tunda.uang,0,LAWAN[o.tunda.i].uang)};
  const L=o.skuad.filter(q=>q&&Object.hasOwn(DATA,q.k)&&!seen.has(q.k)&&seen.add(q.k)).map(q=>({k:q.k,r:N(q.r,60,Math.max(MAKS,DATA[q.k].r||0)),xp:N(q.xp,0,2000),...(DATA[q.k].r&&q.sewa?{sewa:N(q.sewa,1,SEWA)}:{})})).filter(q=>!DATA[q.k].r||DATA[q.k].buka<=menangi(s));if(L.length>=14&&L.some(q=>DATA[q.k].pos==='K'))s.skuad=L;return s}
// Susunan otomatis: kiper terbaik, lalu sepuluh terbaik sesuai kebutuhan posisi, sisanya cadangan
const BUTUH={B:4,T:3,D:3};
function urut(s){const A=s.skuad.map(q=>({...q,d:DATA[q.k]})).sort((a,b)=>b.r-a.r||(a.k<b.k?-1:1)),K=A.filter(q=>q.d.pos==='K'),inti=[K[0]];
  for(const p in BUTUH)inti.push(...A.filter(q=>q.d.pos===p).slice(0,BUTUH[p]));for(const q of A)if(inti.length<11&&!inti.includes(q)&&q.d.pos!=='K')inti.push(q);
  return[...inti,...A.filter(q=>!inti.includes(q)&&q.d.pos!=='K')].slice(0,14)}
// Pemain siap tampil. Yang tidak masuk 14 besar ada di sisa().
const orang=(q,i)=>Object.assign(jadi(q.d||DATA[q.k],q.r,i),{xp:q.xp,sewa:q.sewa||0});
const sisa=s=>{const A=new Set(urut(s).map(q=>q.k));return s.skuad.filter(q=>!A.has(q.k)).sort((a,b)=>b.r-a.r).map(q=>orang(q,DATA[q.k].pos==='K'?0:20))};
function tim(s){const j=JERSEY[s.jersey],squad=urut(s).map(orang),w=pakai(s.bawa);
  return{id:'kampungku',name:s.nama,code:kode(s.nama),...j,spon:'SWADAYA RT 01',gaya:'Baru merintis',ket:'',g:{tackle:1.05,slide:1,hit:.9,need:.12,through:.45,lob:.2,cross:.55,run:9},jurus:w.jurus,perk:{...KOSONG,l:w.l,f:'Seruduk banteng'},club:0,cap:8,squad,rtg:rata(squad)}}
// ---------- XP dan uang ----------
// XP yang dibutuhkan untuk naik satu angka: makin tinggi ratingnya makin mahal
const biaya=r=>Math.max(50,80+(r-70)*20);
const terbuka=(s,i)=>i===0||s.menang[i-1]>0;
const sekarang=s=>{const i=s.menang.findIndex(n=>!n);return i<0?LAWAN.length-1:i};
const hadiah=(s,i)=>s.menang[i]?Math.round(LAWAN[i].uang/3/10)*10:LAWAN[i].uang;
// Mencatat satu laga. h: {i: lawan, menang, main: kunci pemain yang turun, rusuh: berapa kali rusuh, bubar}
function hasil(s,h){ambil(s,'uang');const L=LAWAN[h.i],ulang=s.menang[h.i]>0,xp=Math.round(L.xp*(h.menang?1:.5)*(ulang?.5:1)),uang=h.menang?hadiah(s,h.i):30+h.i*10,denda=Math.min(s.uang+uang,(h.rusuh||0)*50+(h.bubar?50:0)),naik=[],habis=[],pilih=h.menang&&!s.ambil[h.i]&&pilihan(s,h.i).length>0;
  const t0=tim(s).rtg,main=new Set(h.main);
  // Pemain sewaan tidak ikut berkembang, dan pulang setelah masa sewanya habis
  s.skuad=s.skuad.filter(q=>{if(!q.sewa||--q.sewa>0)return true;habis.push(q.k);return false});
  for(const q of s.skuad){const r0=q.r;if(!q.sewa&&q.r<MAKS){q.xp+=main.has(q.k)?xp:Math.round(xp/2);while(q.r<MAKS&&q.xp>=biaya(q.r)){q.xp-=biaya(q.r);q.r++}if(q.r>=MAKS)q.xp=0}if(q.r>r0)naik.push({k:q.k,dari:r0,ke:q.r})}
  // Kalau ada pilihan hadiah, uangnya ditahan dulu sampai pemain memilih uang atau skill. Denda diambil dari kas, kekurangannya dari uang hadiah.
  if(pilih){const kas=Math.min(s.uang,denda);s.uang-=kas;s.tunda={i:h.i,uang:uang-(denda-kas)}}else s.uang+=uang-denda;s.main++;if(h.menang)s.menang[h.i]++;const pertama=h.menang&&!ulang;
  return{i:h.i,menang:!!h.menang,pertama,xp,uang,denda,naik,habis,pilih,rtg:[t0,tim(s).rtg],buka:pertama&&h.i+1<LAWAN.length?h.i+1:-1,juara:pertama&&h.i===LAWAN.length-1}}
// Skill yang masih bisa ditawarkan lawan ke-i
const pilihan=(s,i)=>PASANG[i].filter(k=>!s.skill.includes(k));
const punya=(s,k)=>{s.skill.push(k);if(s.bawa.length<BAWA)s.bawa.push(k)};
// Hadiah yang ditahan: 'uang' atau salah satu skill. Skill hanya bisa diambil sekali dari tiap lawan.
function ambil(s,apa){const t=s.tunda;if(!t)return false;if(apa==='uang')s.uang+=t.uang;else if(pilihan(s,t.i).includes(apa)){punya(s,apa);s.ambil[t.i]=1}else return false;s.tunda=null;return true}
// Keadaan skill: '' bisa dibeli, 'punya', 'bawa', atau 'kunci'
const status=(s,k)=>s.bawa.includes(k)?'bawa':s.skill.includes(k)?'punya':s.menang[SKILL[k].i]?'':'kunci';
function beliSkill(s,k){if(status(s,k)||s.uang<SKILL[k].harga)return false;s.uang-=SKILL[k].harga;punya(s,k);return true}
function bawa(s,k){const i=s.bawa.indexOf(k);if(i>=0)s.bawa.splice(i,1);else if(s.skill.includes(k)&&s.bawa.length<BAWA)s.bawa.push(k);else return false;return true}
// Pemain yang sudah datang ke bursa, yang paling baru dan paling bagus di depan
const pasar=s=>BURSA.filter(d=>d.buka<=menangi(s)).sort((a,b)=>b.r-a.r).map(d=>{const q=s.skuad.find(q=>q.k===d.k);return{k:d.k,q:jadi(d,d.r,d.pos==='K'?0:1),tipe:d.tipe,ket:d.ket,beli:harga(d.r),sewa:ongkos(d.r),milik:!!q&&!q.sewa,sisa:q&&q.sewa||0}});
function ajak(s,k,sewa){const d=BURSA.find(d=>d.k===k),q=s.skuad.find(q=>q.k===k),h=d&&(sewa?ongkos(d.r):harga(d.r));if(!d||d.buka>menangi(s)||q&&(sewa||!q.sewa)||s.uang<h)return false;s.uang-=h;if(q)delete q.sewa;else s.skuad.push({k,r:d.r,xp:0,...(sewa?{sewa:SEWA}:{})});return true}
TK.Cerita={SKILL,PASANG,BAWA,SEWA,BURSA,pilihan,ambil,status,beliSkill,bawa,pasar,ajak,sisa,harga,LAWAN:tims,JERSEY,NAMA,DATA,POSN,MAKS,NMAKS,SEASON:'Kecamatan',level,baru,baca,bersih,kode,tim,biaya,terbuka,sekarang,hadiah,hasil,jadi,tulis:s=>JSON.stringify(s)};
}
