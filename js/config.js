// Data permainan: kampung, lapangan, formasi. Ubah di sini untuk menambah isi.
window.TK = {};
// Tiga desa bertetangga, musuh bebuyutan. spd/tek/fis: dasar tim. g: gaya main yang membentuk semua pemainnya.
// Sebelas pertama adalah pemain inti, tiga terakhir cadangan.
// squad: [nama, nomor, selisih cepat, selisih teknik, selisih fisik, skill]. Pemain pertama selalu kiper.
// g.tackle/slide/hit: seberapa keras merebut bola, need: keengganan mengumpan, through/lob/cross: selera umpan, run: jarak mulai lari
TK.TEAMS = [
  {id:'banteng',name:'Banteng Kidul', code:'BTK', a:'#e3202c', b:'#ffffff', shorts:'#ffffff', style:'polos', gk:'#3f8f5a', spd:.70, tek:.72, fis:.94,
   gaya:'Keras dan kuat', ket:'Adu badan, bola panjang, dan umpan silang', g:{tackle:1.45,slide:2.2,hit:1.6,need:0,through:.2,lob:.4,cross:.78,run:11}, perk:{k:'baja',n:'Badan baja',r:'Lebih tahan tekel dan pukulan',t:'Kena tekel dan pukulan, health turun 30% lebih sedikit. Duel badan lebih sering menang.',f:'Seruduk banteng'}, cap:8, squad:[
    ['Bagong',1,0,0,1,'tangkap,kuat','o0301k','Tembok RT 03','Tangkapan Sapu Jagat'],
    ['Parjo',3,-1,0,1,'sleding,kuat','c0112-','Si Cangkul','Sleding Cangkul'],
    ['Gendut',23,0,-1,1,'kuat,gelut','c1003r','Truk Pasir','Seruduk Truk'],
    ['Slamet',5,-1,0,1,'kuat,sundul','w0120-','Tiang Listrik','Sundulan Tiang Listrik'],
    ['Kasno',6,0,1,0,'sleding,sundul','b1210h','Kuli Baja','Sapuan Baja'],
    ['Komar',4,-1,-1,2,'gelut,sundul','m0123s','Juragan Ribut','Bogem Mentah'],
    ['Tarjo',11,0,1,0,'sleding,geledek','g0102i','Palu Godam','Tendangan Palu Godam'],
    ['Sugeng',8,0,2,0,'geledek,paru','j1311-','Mesin Bajak','Meriam Bajak'],
    ['Joko',20,1,2,-1,'sundul,dingin','j0012i','Banteng Muda','Sundulan Banteng'],
    ['Marno',9,0,1,1,'geledek,dingin','p5120s','Si Geledek','Geledek Siang Bolong'],
    ['Ucok',10,2,1,-1,'kencang,geledek','j3211h','Angin Ribut','Tendangan Angin Ribut'],
    // tiga cadangan
    ['Wagiman',13,-1,-1,1,'kuat,sleding','w1002k','Gerobak Sapi','Sapuan Gerobak'],
    ['Paimin',15,0,0,0,'paru,umpan','k0110-','Tukang Ronda','Umpan Kentongan'],
    ['Tejo',18,1,0,0,'geledek,gelut','j4320i','Petasan','Tendangan Petasan']]},
  {id:'kilat',name:'Kilat Pesisir', code:'KLP', a:'#ffd21f', b:'#1b1a26', shorts:'#1b1a26', style:'selempang', gk:'#1fa7a0', spd:.91, tek:.74, fis:.64,
   gaya:'Sangat kencang', ket:'Rebut bola, lari, lalu umpan terobosan ke ruang kosong', g:{tackle:.95,slide:.8,hit:.8,need:.2,through:.45,lob:.1,cross:.6,run:7}, perk:{k:'angin',n:'Angin laut',r:'Lari kencang lebih hemat tenaga',t:'Sentakan awal lebih jauh, dan lari kencang menghabiskan tenaga 25% lebih lambat.',f:'Tendangan kilat'}, cap:3, squad:[
    ['Kabul',1,0,0,1,'refleks,tangkap','t0111-','Kucing Dermaga','Lompatan Kucing'],
    ['Mamat',14,0,1,0,'silang,geledek','k0300-','Kapten Perahu','Tendangan Ombak Laut'],
    ['Kipli',2,0,0,1,'paru,sleding','b3112r','Kaki Ombak','Sleding Ombak'],
    ['Udin',7,1,2,1,'kencang,gocek','j4012-','Kilat Kuning','Tendangan Kilat Kuning'],
    ['Dul',10,2,1,-2,'kencang,gocek','b2210h','Belut Sawah','Gocekan Belut'],
    ['Tole',21,2,1,-1,'kencang,paru','p1201-','Anak Angin','Lari Tujuh Turunan'],
    ['Wawan',8,1,0,0,'kencang,silang','g0121i','Layar Lepas','Umpan Layar Lepas'],
    ['Rojali',17,0,2,-1,'gocek,dingin','w0010s','Tukang Sulap','Tembakan Sulap'],
    ['Yanto',12,1,1,0,'kencang,dingin','m3120-','Petir Teluk','Tendangan Petir Teluk'],
    ['Sarip',9,0,1,1,'geledek,sundul','j0302k','Badai Selatan','Badai Selatan'],
    ['Otong',11,1,2,-2,'gocek,silang','k5211h','Kancil Pantai','Gocekan Kancil'],
    ['Sueb',5,0,-1,1,'kuat,sundul','t0012r','Jangkar','Sundulan Jangkar'],
    ['Jamal',16,1,0,0,'paru,silang','b2200-','Angin Buritan','Umpan Buritan'],
    ['Basir',19,1,0,-1,'kencang,dingin','p1311h','Ikan Terbang','Tendangan Ikan Terbang']]},
  {id:'kali',name:'Putra Kali Bening', code:'KLB', a:'#1f63e0', b:'#ffffff', shorts:'#ffffff', style:'garis', gk:'#e2622b', spd:.82, tek:.86, fis:.78,
   gaya:'Sangat seimbang', ket:'Umpan pendek rapi, tidak punya kelemahan yang mencolok', g:{tackle:1,slide:.8,hit:.9,need:.15,through:.55,lob:.15,cross:.55,run:10}, perk:{k:'alir',n:'Arus deras',r:'Operan akurat, bola sulit direbut',t:'Operan 40% lebih akurat. Tembakan sesaat setelah menerima operan lebih terarah. Bolanya lebih sulit direbut.',f:'Sandal melayang'}, cap:9, squad:[
    ['Dadang',1,0,0,0,'tangkap,refleks','p0010i','Pintu Air','Tepisan Pintu Air'],
    ['Agus',3,1,1,0,'silang,sleding','b0200-','Si Kalem','Umpan Pelangi'],
    ['Bejo',5,0,1,1,'sleding,umpan','c1111-','Untung Terus','Sleding Keberuntungan'],
    ['Cecep',4,0,0,1,'kuat,sundul','o0122r','Batu Kali','Sundulan Batu Kali'],
    ['Paijo',6,-1,1,1,'kuat,gocek','w1301k','Pak Lurah','Badan Lurah'],
    ['Asep',15,0,2,-1,'umpan,gocek','g1210-','Dalang','Umpan Dalang'],
    ['Ropik',8,-1,2,0,'umpan,geledek','t0002-','Arus Deras','Tendangan Arus Deras'],
    ['Ujang',16,0,1,0,'umpan,paru','j2212h','Air Mengalir','Umpan Seribu Riak'],
    ['Jaja',13,1,1,-1,'kencang,gocek','m4021-','Ikan Loncat','Gocekan Ikan Loncat'],
    ['Bambang',10,1,1,0,'dingin,kencang','p2012-','Macan Kali','Tendangan Macan Kali'],
    ['Deden',9,0,1,1,'sundul,geledek','p3120s','Air Terjun','Salto Air Terjun'],
    ['Engkos',2,0,-1,1,'kuat,sleding','o0101-','Bendungan','Sleding Bendungan'],
    ['Maman',11,0,0,0,'umpan,paru','c1220k','Perahu Getek','Umpan Getek'],
    ['Oding',17,1,0,-1,'kencang,geledek','j0020i','Jeram','Tendangan Jeram']]}
];
// Skill jatuh di titik acak di lapangan. Skill menyerang diambil dengan menggiring bola melewatinya, skill bertahan (def) cukup dilewati.
// s = nama pendek di tombol, c = warna. Petir juga cukup dilewati, tapi baru bisa dipakai saat hujan. Tiap tim punya tiga slot, satu slot untuk satu skill, dan pemain memilih slot mana yang dipakai.
TK.POWERS = {
  naga:{n:'Tendangan naga',s:'Dragon',c:'#ff5a1e',t:'Seekor naga melesat lurus ke gawang dan menembus dua orang, tapi berhenti di orang ketiga. Paling ampuh dari tengah lapangan.'},
  pisang:{n:'Tendangan pisang',s:'Banana',c:'#ffd21f',t:'Dari kiri bola melengkung ke kiri, dari kanan ke kanan. Ampuh dari sisi samping, lemah dari tengah lapangan.'},
  lompat:{n:'Super jump',s:'Jump',c:'#35b6ff',t:'Melompat sampai 18 meter melewati lawan sambil membawa bola.'},
  mbah:{def:1,n:'Mbah blessing',s:'Mbah',c:'#7fd66b',t:'Mbah menjaga gawang 10 detik. Bola yang seharusnya gol dipantulkan jauh ke depan.'},
  tekel:{def:1,n:'Super tackle',s:'Super',c:'#a35bff',t:'Sleding sampai 50 meter yang mengejar bola, merobohkan lawan di jalurnya, dan pasti merebut bola.'},
  petir:{n:'Sambaran petir',s:'Thunder',c:'#4a5bff',t:'Menyambar semua lawan di sekitar pemain dan mengurangi health mereka. Ikonnya jatuh saat hujan, lalu bisa dipakai kapan saja.'}
};
// Passive skill: aktif sepanjang laga. Tiga pertama juga keunggulan tim di Kick Off. Di Challenge keenamnya dibeli, lalu diaktifkan sebelum laga.
TK.PERKS = {
  baja:{n:'Badan baja',c:'#8fa3b8',t:'Health turun 30% lebih sedikit saat kena tackle.'},
  angin:{n:'Angin laut',c:'#27c3dd',t:'Lari kencang 25% lebih hemat tenaga.'},
  batu:{n:'Kepala batu',c:'#b08d62',t:'Lebih sering menang duel udara, sundulan lebih keras.'},
  alir:{n:'Arus deras',c:'#2f7bff',t:'Operan 40% lebih akurat, bola lebih sulit direbut.'},
  wasit:{n:'Wasit langganan',c:'#ff8a3d',t:'Pelanggaran timmu lebih sering lolos dari wasit.'},
  semangat:{n:'Semangat raja',c:'#ff5f8f',t:'Health seluruh tim pulih banyak saat turun minum.'}
};
// Jumlah slot skill, lama Mbah menjaga gawang (detik), jangkauan super tackle (meter)
TK.SLOT = 3; TK.MBAH = 10; TK.SUPER = 50;
// Jangkauan petir dalam meter
TK.PETIR = 9;
// Tempo permainan. 1 = kecepatan penuh, lebih kecil = semuanya sedikit lebih lambat.
TK.PACE = .9;
TK.SKILLS = {
  kuat:['Badan kuat','menang adu badan dan tahan dihajar'],kencang:['Kencang','kecepatan lari di atas rata-rata'],geledek:['Tendangan geledek','tembakan jauh lebih keras'],
  sleding:['Jago sleding','jangkauan sleding lebih panjang dan cepat bangun'],tangkap:['Tangkapan lengket','jarang melepas bola'],refleks:['Refleks kilat','lebih cepat membaca tembakan'],
  sundul:['Sundulan keras','menang duel udara, sundulannya deras'],gocek:['Jago gocek','sulit direbut dan bisa melompati sleding'],umpan:['Umpan akurat','operannya jarang meleset'],
  silang:['Umpan silang','kiriman dari sayap lebih terukur'],paru:['Paru-paru kuda','tahan lari kencang lebih lama'],dingin:['Penyelesai dingin','tembakannya lebih terarah'],gelut:['Jago gelut','pukulannya lebih sakit, juga saat berantem']
};
for(const t of TK.TEAMS)t.squad=t.squad.map(([name,num,a,b,c,sk,look,julukan,jurus],id)=>({id,name,num,look,julukan,jurus,spd:t.spd+a*.04,tek:t.tek+b*.035,fis:t.fis+c*.035,sk:sk.split(',')}));
// Lima statistik tiap pemain, 30 sampai 99. Mesin memakai angka yang sama persis dengan yang ditampilkan.
// atk: arah dan tenaga tembakan. def: merebut bola (pada kiper: menahan tembakan). spd: kecepatan. sta: lama lari kencang. skl: menggiring, melewati lawan, dan mengoper.
TK.STATS=[['atk','Attack','ATK'],['def','Defence','DEF'],['spd','Speed','SPD'],['sta','Stamina','STA'],['skl','Skill','SKL'],['tmp','Temperamen','TMP']];
// Temperamen: makin tinggi makin mudah terpancing main kasar dan membalas pukulan. Urut sesuai squad.
const TMP={banteng:[62,78,84,66,73,97,80,69,58,75,88,71,60,85],kilat:[45,52,60,67,71,48,42,36,63,82,76,40,66,54],kali:[38,31,44,64,55,33,47,35,58,79,61,42,57,69]};
// Rating 40 sampai 99: dihitung untuk tiga peran (bek, tengah, depan) lalu diambil yang terbaik. Kiper punya hitungan sendiri.
// Temperamen di atas 50 memotong rating sampai 3 angka, karena pemainnya sering merugikan tim.
TK.rating=q=>{const s=q.st,w=q.id?[[.1,.45,.15,.2,.1],[.2,.15,.1,.2,.35],[.45,.02,.25,.08,.2]]:[[0,.8,.08,.04,.08]],b=Math.max(...w.map(k=>k[0]*s.atk+k[1]*s.def+k[2]*s.spd+k[3]*s.sta+k[4]*s.skl));return Math.round(Math.max(40,Math.min(99,b*.85+16-Math.max(0,s.tmp-50)*.06)))};
for(const t of TK.TEAMS)for(const q of t.squad){const h=k=>q.sk.includes(k)?1:0,n=v=>Math.round(Math.max(30,Math.min(99,v))),gk=!q.id;
  q.st={atk:n(gk?34+(q.tek-.62)*40:46+(q.tek-.62)*75+h('geledek')*20+h('dingin')*17+h('sundul')*8+h('kencang')*3),
    def:n(gk?72+h('tangkap')*9+h('refleks')*11+(q.fis-.6)*14:40+(q.fis-.55)*78+h('sleding')*19+h('kuat')*10),
    spd:n(42+(q.spd*.2+h('kencang')*.045-.12)*(gk?250:420)),
    sta:n(54+(q.fis-.6)*34+(q.spd-.7)*26+h('paru')*24+(q.num*7+q.id*5)%15-5),
    skl:n(44+(q.tek-.62)*120+h('gocek')*21+h('umpan')*9+h('silang')*6-(gk?20:0)),tmp:TMP[t.id][q.id]};q.rtg=TK.rating(q)}
// Rating tim: rata-rata sebelas pemain inti
for(const t of TK.TEAMS)t.rtg=Math.round(t.squad.slice(0,11).reduce((a,q)=>a+q.rtg,0)/11);
// Lapangan mengikuti jumlah pemain, jadi tidak ada pilihan ukuran tersendiri.
// cage: street ball dalam kurungan pagar kawat, bola memantul dan tidak pernah keluar
TK.SIZES = [
  {id:'empat',  n:4, L:46, W:28,gw:6,  gh:2.3,cage:1},
  {id:'lima',   n:5, L:50, W:30,gw:6.4,gh:2.35,cage:1},
  {id:'tujuh',  n:7, L:86, W:55,gw:8.6,gh:2.55},
  {id:'sebelas',n:11,L:124,W:78,gw:10, gh:2.7}
];
// Dua permukaan: semen untuk kurungan, dan rumput kampung yang bolong-bolong dengan panjang tidak rata.
// dec: perlambatan bola, e: pantulan, acc: cengkeraman kaki, spd: kecepatan lari, bump: permukaan tidak rata
TK.SURFACES = [{id:'rumput',name:'Rumput kampung',dec:4.3,e:.54,acc:23,spd:1,bump:.5,c1:'#587f38',c2:'#668c3f',c3:'#476c2e',patch:'#94704a',patch2:'#a5825a',out:'#5c7f3a',dust:'#d3b186'},
  {id:'semen',name:'Semen street ball',dec:3.9,e:.62,acc:25,spd:1,bump:.12,c1:'#3f7f86',c2:'#4a8c92',c3:'#36727a',patch:'#c9683f',patch2:'#d67a4e',out:'#8d8f8c',dust:'#cfcabd'}];
TK.surface = s => TK.SURFACES[s.cage?1:0];
// Enam lapangan mode Challenge. tempat = nama gambar latarnya (js/bg-<tempat>.js, lihat tools/tempat.js).
// kd: pengaruh bercak rumput tinggi dan bercak gundul pada bola. lubang: tambahan bercak gundul. genang: jumlah genangan saat hujan, letaknya di bercak gundul. polos: tanpa rumput. mulus: tanpa bercak, rumputnya dipotong belang.
// tanah: warna sekitar lapangan (dasar lalu tiga warna bercak). garis: warna garis. langit: perubahan cahaya dan kabut.
TK.LAPANGAN = {
  sawah:{...TK.SURFACES[0],id:'sawah',tempat:'sawah',name:'Lapangan sawah',efek:'Rumputnya bolong-bolong. Kalau hujan, banyak genangan.',lubang:46,genang:60},
  pantai:{id:'pantai',tempat:'pantai',name:'Lapangan pantai',efek:'Pasir, lari berat dan bola tidak memantul.',dec:5.9,e:.28,acc:17,spd:.93,bump:.35,kd:[1,1],polos:1,c1:'#b49a6b',c2:'#bda677',c3:'#a78b5b',patch:'#a88d5f',patch2:'#bba475',dust:'#f0dcae',tanah:['180,154,107','165,137,88','193,172,128','158,129,82'],garis:'#1b56b8',tiang:'#c9a65e'},
  hutan:{id:'hutan',tempat:'hutan',name:'Lapangan hutan',efek:'Tanah bergelombang, pantulan bola aneh.',dec:4.7,e:.6,acc:21,spd:.98,bump:1,kd:[1.4,.85],c1:'#556a32',c2:'#66793a',c3:'#415226',patch:'#6a4d30',patch2:'#795a3a',dust:'#8a6a48',tanah:['88,98,48','58,78,34','116,96,58','96,74,44'],tiang:'#a9793f'},
  sekolah:{id:'sekolah',tempat:'sekolah',name:'Lapangan sekolah',efek:'Tanah keras, bola cepat dan memantul tinggi.',dec:3.4,e:.7,acc:21,spd:1.02,bump:.35,kd:[1,1],polos:1,c1:'#94704e',c2:'#9d7a58',c3:'#876444',patch:'#a08362',patch2:'#a98d6c',dust:'#dcb98c',tanah:['148,112,78','132,98,66','163,130,96','122,90,62']},
  kubur:{id:'kubur',tempat:'kubur',name:'Lapangan kuburan',efek:'Malam berkabut, jarak pandang pendek.',dec:4.5,e:.5,acc:22,spd:1,bump:.6,kd:[1.5,.8],c1:'#4c6b3c',c2:'#587845',c3:'#3c5730',patch:'#5f5342',patch2:'#6d604c',dust:'#a99b84',tanah:['72,96,58','50,72,42','92,104,66','92,80,62'],langit:{fog:'#5d6f8c',dekat:42,jauh:175,hs:'#a4b8ea',si:.8},kabut:1},
  standar:{id:'standar',tempat:'standar',name:'Lapangan standar',efek:'Rata dan mulus, tanpa gangguan.',dec:3.9,e:.56,acc:25,spd:1.03,bump:.06,kd:[1,1],mulus:1,c1:'#3f8a3a',c2:'#4c9a44',c3:'#3f8a3a',patch:'#4c9a44',patch2:'#4c9a44',dust:'#cfe0b0',tanah:['70,134,62','60,120,54','84,148,72','76,138,66']}
};
TK.TIMES = [{id:'pagi',name:'Pagi'},{id:'sore',name:'Sore'},{id:'malam',name:'Malam'}];
TK.WEATHER = [{id:'cerah',name:'Cerah'},{id:'hujan',name:'Hujan'}];
// Paling banyak pergantian per tim dalam satu laga
TK.SUBS = 5;
TK.MINUTES = [2,4,6,10];
TK.LEVELS = [
  {name:'Santai', think:.55,spd:.92,tackle:.8, err:1.6, react:.30},
  {name:'Sedang', think:.36,spd:1,  tackle:1.6,err:1.0, react:.20},
  {name:'Jagoan', think:.20,spd:1.04,tackle:2.6,err:.65,react:.13}
];

// Peluang wasit berani mengeluarkan kartu merah, dihitung setiap kali pemain yang sudah kuning mendapat kartu lagi
TK.MERAH=.1;
