// Data permainan: kampung, lapangan, formasi. Ubah di sini untuk menambah isi.
window.TK = {};
// Empat tim bertetangga, musuh bebuyutan. club: gaya berantemnya di mode Fighting. spd/tek/fis: dasar tim. g: gaya main yang membentuk semua pemainnya.
// Sebelas pertama adalah pemain inti, sisanya cadangan.
// squad: [nama, nomor, selisih cepat, selisih teknik, selisih fisik, skill, wajah, jurus pamungkas]. Pemain pertama selalu kiper.
// g.tackle/slide/hit: seberapa keras merebut bola, need: keengganan mengumpan, through/lob/cross: selera umpan, run: jarak mulai lari
TK.TEAMS = [
  {id:'asi',club:2,name:'ASI FC', panjang:'Alumni SD Inpres', code:'ASI', a:'#fbf7ef', b:'#8f1d2a', c:'#e0a63a', sock:'#8f1d2a', shorts:'#b3202c', style:'alumni', gk:'#9ccc2e', spd:.82, tek:.82, fis:.76,
   gaya:'Kompak dan nekat', ket:'Teman sebangku sejak SD, operan pendek dan lari dari sayap', g:{tackle:1.05,slide:.9,hit:1.1,need:.1,through:.45,lob:.15,cross:.6,run:9}, perk:{k:'semangat',n:'Kompak sejak SD',r:'Health tim pulih banyak saat turun minum',t:'Saat turun minum, health seluruh tim pulih banyak, termasuk yang pincang.',f:'Sandal melayang'}, cap:6, skill:['naga','mbah'], squad:[
    ['Udin Batagor',1,0,0,1,'refleks','t0111-','Tepisan Gerobak'],
    ['Dedi Satpam',5,-2,-1,2,'kuat,sundul','c0122k','Palang Pintu'],
    ['Ujang Bengkel',4,-1,-2,2,'sleding,kuat','c0102k','Tackle Baja'],
    ['Slamet Ojol',2,2,0,-1,'kencang,silang','p0011i','Jalan Tikus'],
    ['Budi Galon',3,0,-1,2,'kuat,paru','c0112-','Lempar Galon'],
    ['Roni Barbershop',8,0,1,0,'sleding,umpan','w0120-','Potong Rapi'],
    ['Pak RT',10,-2,2,1,'umpan,dingin,wibawa','c0112k','Ketok Palu'],
    ['Agus Warnet',7,1,0,0,'paru,gocek','j2011-','Lari Semalam Suntuk'],
    ['Asep Pulsa',6,1,2,-1,'umpan,silang','p0011-','Sinyal Penuh'],
    ['Iwan Fotokopi',9,1.5,-1.7,0,'dingin,emas','o0111-','Tembakan Rangkap Dua'],
    ['Cak Ndut',11,-1,1,2,'geledek,kuat,gorengan','c0011-','Meriam Gorengan'],
    // lima cadangan
    ['Tono Parkir',12,-1,-1,0,'tangkap,umpan','p0011-','Terus, Terus, Prit'],
    ['Yanto Cuci Motor',14,0,0,0,'sleding,hujan','c0102-','Sleding Busa'],
    ['Hendra Konter',15,0,1,-1,'umpan,paru','c0011-','Umpan Isi Ulang'],
    ['Joko Tukang Cukur',17,1,1,-1,'gocek,kencang','j0011-','Gocekan Gunting'],
    ['Bayu Karang Taruna',19,1,0,1,'geledek,provokator','j0111i','Tendangan Panjat Pinang']]},
  {id:'banteng',club:0,name:'Banteng Kidul', code:'BTK', a:'#d3202a', b:'#ffffff', c:'#7d0f1a', sock:'#b3141f', shorts:'#d3202a', style:'kidul', gk:'#4a1218', spd:.70, tek:.68, fis:.94,
   gaya:'Keras dan kuat', ket:'Adu badan, bola panjang, dan umpan silang', g:{tackle:1.45,slide:2.2,hit:1.6,need:0,through:.2,lob:.4,cross:.78,run:11}, perk:{k:'baja',n:'Badan baja',r:'Lebih tahan tekel dan pukulan',t:'Kena tekel dan pukulan, health turun 30% lebih sedikit. Duel badan lebih sering menang.',f:'Seruduk banteng'}, cap:8, skill:['tekel','petir'], squad:[
    ['Bagong Hansip',1,0,0,1,'tangkap,kuat','c0102i','Tangkapan Sapu Jagat'],
    ['Parjo Sawah',3,-1,0,1,'sleding,kuat','c1102-','Sleding Cangkul'],
    ['Gendut Pasir',23,0,-1,1,'kuat,gelut','c0111-','Seruduk Truk'],
    ['Slamet Listrik',5,-1,0,1,'kuat,sundul','c0103-','Sundulan Tiang Listrik'],
    ['Kasno Kuli',6,0,1,0,'sleding,sundul','c0102i','Sapuan Baja'],
    ['Komar Jagal',4,-1,-1,2,'gelut,sundul','o0121s','Bogem Mentah'],
    ['Tarjo Bengkel',11,0,1,0,'sleding,geledek','d0001-','Tendangan Palu Godam'],
    ['Sugeng Traktor',8,0,2,0,'geledek,paru','c0103i','Meriam Bajak'],
    ['Joko Parkir',20,1,2,-1,'sundul,dingin','c0102-','Sundulan Banteng'],
    ['Marno Las',9,0,1,1,'geledek,dingin','j0103-','Geledek Siang Bolong'],
    ['Ucok Angkot',10,2,1,-1,'kencang,geledek','p0011-','Tendangan Angin Ribut'],
    // tiga cadangan
    ['Wagiman Sapi',13,-1,-1,1,'kuat,sleding','p0102-','Sapuan Gerobak'],
    ['Paimin Ronda',15,0,0,0,'paru,umpan','g0102-','Umpan Kentongan'],
    ['Tejo Petasan',18,1,0,0,'geledek,gelut','j0121-','Tendangan Petasan']]},
  {id:'kilat',club:1,name:'Kilat Pesisir', code:'KLP', a:'#ffd21f', b:'#1b1a26', shorts:'#1b1a26', style:'selempang', gk:'#1fa7a0', spd:.91, tek:.74, fis:.64,
   gaya:'Sangat kencang', ket:'Rebut bola, lari, lalu umpan terobosan ke ruang kosong', g:{tackle:.95,slide:.8,hit:.8,need:.2,through:.45,lob:.1,cross:.6,run:7}, perk:{k:'angin',n:'Angin laut',r:'Lari kencang lebih hemat tenaga',t:'Sentakan awal lebih jauh, dan lari kencang menghabiskan tenaga 25% lebih lambat.',f:'Tendangan kilat'}, cap:3, skill:['pisang','lompat'], squad:[
    ['Kabul Dermaga',1,0,0,1,'refleks,tangkap','t0111-','Lompatan Kucing'],
    ['Mamat Perahu',14,0,1,0,'silang,geledek','k0300-','Tendangan Ombak Laut'],
    ['Kipli Ojek',2,0,0,1,'paru,sleding','b3112r','Sleding Ombak'],
    ['Udin Ojol',7,1,2,1,'kencang,gocek','j4012-','Tendangan Kilat Kuning'],
    ['Dul Lele',10,2,1,-2,'kencang,gocek','b2210h','Gocekan Belut'],
    ['Tole Kurir',21,2,1,-1,'kencang,paru','p1201-','Lari Tujuh Turunan'],
    ['Wawan Servis',8,1,0,0,'kencang,silang','g0121i','Umpan Layar Lepas'],
    ['Rojali Sulap',17,0,2,-1,'gocek,dingin','w0010s','Tembakan Sulap'],
    ['Yanto Bensin',12,1,1,0,'kencang,dingin','m3120-','Tendangan Petir Teluk'],
    ['Sarip Nelayan',9,0,1,1,'geledek,sundul','j0302k','Badai Selatan'],
    ['Otong Cilok',11,1,2,-2,'gocek,silang','k5211h','Gocekan Kancil'],
    ['Sueb Kapal',5,0,-1,1,'kuat,sundul','t0012r','Sundulan Jangkar'],
    ['Jamal Jala',16,1,0,0,'paru,silang','b2200-','Umpan Buritan'],
    ['Basir Ikan',19,1,0,-1,'kencang,dingin','p1311h','Tendangan Ikan Terbang']]},
  {id:'kali',club:2,name:'Putra Kali Bening', code:'KLB', a:'#1f63e0', b:'#ffffff', shorts:'#ffffff', style:'garis', gk:'#e2622b', spd:.82, tek:.86, fis:.78,
   gaya:'Sangat seimbang', ket:'Umpan pendek rapi, tidak punya kelemahan yang mencolok', g:{tackle:1,slide:.8,hit:.9,need:.15,through:.55,lob:.15,cross:.55,run:10}, perk:{k:'alir',n:'Arus deras',r:'Operan akurat, bola sulit direbut',t:'Operan 40% lebih akurat. Tembakan sesaat setelah menerima operan lebih terarah. Bolanya lebih sulit direbut.',f:'Sandal melayang'}, cap:9, skill:['naga','mbah'], squad:[
    ['Dadang Ledeng',1,0,0,0,'tangkap,refleks','p0010i','Tepisan Pintu Air'],
    ['Agus Bubur',3,1,1,0,'silang,sleding','b0200-','Umpan Pelangi'],
    ['Bejo Cukur',5,0,1,1,'sleding,umpan','c1111-','Sleding Keberuntungan'],
    ['Cecep Batu',4,0,0,1,'kuat,sundul','o0122r','Sundulan Batu Kali'],
    ['Paijo Lurah',6,-1,1,1,'kuat,gocek','w1301k','Badan Lurah'],
    ['Asep Dalang',15,0,2,-1,'umpan,gocek','g1210-','Umpan Dalang'],
    ['Ropik Galon',8,-1,2,0,'umpan,geledek','t0002-','Tendangan Arus Deras'],
    ['Ujang Bakso',16,0,1,0,'umpan,paru','j2212h','Umpan Seribu Riak'],
    ['Jaja Empang',13,1,1,-1,'kencang,gocek','m4021-','Gocekan Ikan Loncat'],
    ['Bambang Sate',10,1,1,0,'dingin,kencang','p2012-','Tendangan Macan Kali'],
    ['Deden Sumur',9,0,1,1,'sundul,geledek','p3120s','Salto Air Terjun'],
    ['Engkos Semen',2,0,-1,1,'kuat,sleding','o0101-','Sleding Bendungan'],
    ['Maman Rakit',11,0,0,0,'umpan,paru','c1220k','Umpan Getek'],
    ['Oding Pancing',17,1,0,-1,'kencang,geledek','j0020i','Tendangan Jeram']]}
];
// Skill tim. Tiap tim memilih dua sebelum laga, lalu keduanya harus diisi (charging) dulu sebelum bisa dipakai. Setelah dipakai, isinya mulai lagi dari nol.
// s = nama pendek di tombol, r = penjelasan pendek untuk layar kecil, c = warna, def = skill bertahan, isi = detik sampai penuh kalau tim tidak berbuat apa-apa.
TK.POWERS = {
  naga:{isi:80,n:'Tendangan naga',s:'Dragon',c:'#ff5a1e',r:'Lurus ke gawang, menembus dua orang.',t:'Seekor naga melesat lurus ke gawang dan menembus dua orang, tapi berhenti di orang ketiga. Paling ampuh dari tengah lapangan.'},
  pisang:{isi:62,n:'Tendangan pisang',s:'Banana',c:'#ffd21f',r:'Berbelok tajam, ampuh dari samping.',t:'Dari kiri bola melengkung ke kiri, dari kanan ke kanan. Ampuh dari sisi samping, lemah dari tengah lapangan.'},
  lompat:{isi:44,n:'Super jump',s:'Jump',c:'#35b6ff',r:'Melompat 18 meter sambil membawa bola.',t:'Melompat sampai 18 meter melewati lawan sambil membawa bola.'},
  mbah:{def:1,isi:84,n:'Mbah blessing',s:'Mbah',c:'#7fd66b',r:'Mbah menjaga gawang 10 detik.',t:'Mbah menjaga gawang 10 detik. Bola yang seharusnya gol dipantulkan jauh ke depan.'},
  tekel:{def:1,isi:74,n:'Super tackle',s:'Super',c:'#a35bff',r:'Sleding 50 meter, pasti merebut bola.',t:'Sleding sampai 50 meter yang mengejar bola, merobohkan lawan di jalurnya, dan pasti merebut bola.'},
  petir:{isi:98,n:'Sambaran petir',s:'Thunder',c:'#4a5bff',r:'Menyambar semua lawan di sekitarmu.',t:'Menyambar semua lawan di sekitar pemain dan mengurangi health mereka. Bisa dipakai saat menyerang maupun bertahan.'}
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
// Jumlah skill yang dipilih tiap tim, lama Mbah menjaga gawang (detik), jangkauan super tackle (meter)
TK.SLOT = 2; TK.MBAH = 10; TK.SUPER = 50;
// Jangkauan petir dalam meter
TK.PETIR = 9;
// Tempo permainan. 1 = kecepatan penuh, lebih kecil = semuanya sedikit lebih lambat.
TK.PACE = .9;
TK.SKILLS = {
  kuat:['Badan kuat','menang adu badan dan tahan dihajar'],kencang:['Kencang','kecepatan lari di atas rata-rata'],geledek:['Tendangan geledek','tembakan jauh lebih keras'],
  sleding:['Jago sleding','jangkauan sleding lebih panjang dan cepat bangun'],tangkap:['Tangkapan lengket','jarang melepas bola'],refleks:['Refleks kilat','lebih cepat membaca tembakan'],
  sundul:['Sundulan keras','menang duel udara, sundulannya deras'],gocek:['Jago gocek','sulit direbut dan bisa melompati sleding'],umpan:['Umpan akurat','operannya jarang meleset'],
  silang:['Umpan silang','kiriman dari sayap lebih terukur'],paru:['Paru-paru kuda','tahan lari kencang lebih lama'],dingin:['Penyelesai dingin','tembakannya lebih terarah'],gelut:['Jago gelut','pukulannya lebih sakit, juga saat berantem'],
  emas:['Anak emas wasit','pelanggarannya lebih sering dibiarkan wasit'],gorengan:['Energi gorengan','health pulih sedikit demi sedikit selama laga'],hujan:['Spesialis hujan','lari lebih kencang saat lapangan basah'],
  wibawa:['Wibawa kampung','menendang wasit pun tidak diusir'],provokator:['Provokator','lawan yang ia ganggu lebih mudah naik darah']
};
// Sifat khas yang tertulis di kartu pemain
TK.SIFAT={'Udin Batagor':'Refleks Gerobak','Dedi Satpam':'Tembok Desa','Ujang Bengkel':'Tackle Baja','Slamet Ojol':'Jalan Tikus','Budi Galon':'Angkat Beban','Pak RT':'Wibawa Kampung','Roni Barbershop':'Potong Rapi','Agus Warnet':'Stamina Warnet','Asep Pulsa':'Sinyal Penuh','Iwan Fotokopi':'Anak Emas Wasit','Cak Ndut':'Energi Gorengan','Tono Parkir':'Pengarah Mundur','Yanto Cuci Motor':'Spesialis Hujan','Hendra Konter':'Telat Masuk Toko','Joko Tukang Cukur':'Dribel Membingungkan','Bayu Karang Taruna':'Provokator Emosi',
  'Bagong Hansip':'Jaga Malam','Parjo Sawah':'Sleding Cangkul','Gendut Pasir':'Badan Truk','Slamet Listrik':'Tiang Listrik','Kasno Kuli':'Tenaga Kuli','Komar Jagal':'Bogem Mentah','Tarjo Bengkel':'Palu Godam','Sugeng Traktor':'Tenaga Traktor','Joko Parkir':'Juru Parkir','Marno Las':'Percikan Las','Ucok Angkot':'Kejar Setoran','Wagiman Sapi':'Pawang Sapi','Paimin Ronda':'Tahan Begadang','Tejo Petasan':'Sumbu Pendek'};
TK.sifat=q=>TK.SIFAT[q.name]||TK.SKILLS[q.sk[0]][0];
// Nama berkas potret dari nama pemain: Cak Ndut menjadi cak-ndut
TK.slug=n=>n.toLowerCase().replace(/[^a-z0-9]+/g,'-');
// Perlengkapan khas di badan 3D: ikat = warna ikat kepala, topi = warna topi (terbalik), handuk, headphone, rompi, tas = tali tas selempang, ban = ban kapten, bd = postur 0 kurus, 1 atletis, 2 kekar, 3 gempal
TK.TAMPIL={'Udin Batagor':{topi:'#2f9a52',handuk:'#f7f3ea'},'Slamet Ojol':{ikat:'#2f9a52'},'Agus Warnet':{headphone:'#26242e'},'Pak RT':{ban:'#ffd21f',tas:'#2b2420'},'Cak Ndut':{bd:3},'Budi Galon':{bd:2},'Dedi Satpam':{bd:2},'Ujang Bengkel':{bd:2},'Tono Parkir':{rompi:'#f6a21f'},'Yanto Cuci Motor':{handuk:'#cfe6ee'},'Bayu Karang Taruna':{ikat:'#d3202a'},
  'Kasno Kuli':{handuk:'#f4efe2'},'Tarjo Bengkel':{topi:'#26242c'},'Sugeng Traktor':{ban:'#ffd21f'},'Joko Parkir':{rompi:'#f07a1c'},'Ucok Angkot':{tas:'#2b2420'},'Wagiman Sapi':{handuk:'#f4efe2'},'Gendut Pasir':{bd:3}};
// Garis asli pemain menurut nomor urut di squad: 0 belakang, 1 tengah, 2 depan. Dipakai saat formasi disusun otomatis.
TK.GARIS={asi:'-0000111122'+'01112',banteng:'-0000011221'+'012'};
for(const t of TK.TEAMS)t.squad=t.squad.map(([name,num,a,b,c,sk,look,jurus],id)=>({id,name,num,look,jurus,garis:TK.GARIS[t.id]?+TK.GARIS[t.id][id]:-1,spd:t.spd+a*.04,tek:t.tek+b*.035,fis:t.fis+c*.035,sk:sk.split(',')}));
// Lima statistik tiap pemain, 30 sampai 99. Mesin hanya memakai angka yang ditampilkan ini.
// atk: akurasi tembakan, operan, dan menggiring. def: merebut bola (pada kiper: menahan tembakan). pow: tenaga tembakan, tendangan ke badan, adu badan, dan daya tahan. spd: kecepatan. tmp: mudah tidaknya terpancing.
TK.STATS=[['atk','Attack','ATK'],['def','Defence','DEF'],['pow','Power','POW'],['spd','Speed','SPD'],['tmp','Temper','TMP']];
// Kekuatan badan (0,4 sampai 1,1) dari angka Power, dipakai mesin laga dan mode Fighting
TK.badan=v=>Math.max(.4,Math.min(1.1,.5+(v-42)/80));
// Temper: makin tinggi makin mudah terpancing main kasar dan membalas pukulan. Urut sesuai squad.
const TMP={asi:[48,55,64,45,58,60,70,40,38,57,52,35,46,42,50,84],banteng:[62,78,84,66,73,97,80,69,58,75,88,71,60,85],kilat:[45,52,60,67,71,48,42,36,63,82,76,40,66,54],kali:[38,31,44,64,55,33,47,35,58,79,61,42,57,69]};
// Rating 40 sampai 99: dihitung untuk tiga peran (bek, tengah, depan) lalu diambil yang terbaik. Kiper punya hitungan sendiri.
// Temper di atas 50 memotong rating sampai 3 angka, karena pemainnya sering merugikan tim.
TK.rating=q=>{const s=q.st,w=q.id?[[.34,.4,.07,.19],[.52,.16,.1,.22],[.54,.02,.16,.28]]:[[.05,.8,.1,.05]],b=Math.max(...w.map(k=>k[0]*s.atk+k[1]*s.def+k[2]*s.pow+k[3]*s.spd));return Math.round(Math.max(40,Math.min(99,b*.85+16-Math.max(0,s.tmp-50)*.06)))};
for(const t of TK.TEAMS)for(const q of t.squad){const h=k=>q.sk.includes(k)?1:0,n=v=>Math.round(Math.max(30,Math.min(99,v))),gk=!q.id;
  q.st={atk:n(gk?38+(q.tek-.62)*70:48+(q.tek-.62)*100+h('dingin')*14+h('gocek')*13+h('umpan')*9+h('silang')*7+h('geledek')*6+h('sundul')*4),
    def:n(gk?72+h('tangkap')*9+h('refleks')*11+(q.fis-.6)*14:40+(q.fis-.55)*78+h('sleding')*19+h('kuat')*10),
    pow:n(46+(q.fis-.55)*68+h('geledek')*12+h('kuat')*9+h('gelut')*8+h('sundul')*4+h('paru')*4),
    spd:n(42+(q.spd*.2+h('kencang')*.045-.12)*(gk?250:420)),tmp:TMP[t.id][q.id]};q.fis=TK.badan(q.st.pow);q.rtg=TK.rating(q)}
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
  // Lapangan SD Inpres: tanah merah, garis kapur, gawang bambu dengan jaring nelayan
  inpres:{id:'inpres',tempat:'sekolah',name:'Lapangan SD Inpres',efek:'Tanah merah keras, bola cepat dan memantul tinggi.',dec:3.7,e:.64,acc:22,spd:1.01,bump:.35,kd:[1,1],polos:1,bambu:1,inpres:1,c1:'#ad7251',c2:'#b77d5c',c3:'#a26848',patch:'#be8767',patch2:'#9f6647',dust:'#e2b797',tanah:['166,112,80','144,94,66','180,128,96','112,122,64'],tiang:'#cfa657'},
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

// Aturannya sepak bola normal, tapi tiap keputusan wasit punya peluang sebesar ini untuk bertolak belakang dengan aturan
TK.SALAH=.7;

// Panjang satu putaran langkah (dua pijakan) dalam meter menurut kecepatan
TK.langkah=v=>v<18?.85+.46*v-.006*v*v:7.2;

// Pride tim, 0 sampai 100. Awalnya TK.PRIDE. Kalau habis, timnya mengamuk dan laga berakhir dengan pertarungan.
TK.PRIDE=60;
// Peluang wasit cedera pada tendangan pertama, kedua, dan seterusnya. Kalau cedera ia ditandu keluar dan laga lanjut tanpa wasit.
TK.WASITCEDERA=[.2,.4,.7,1];
// Peluang ada sapi masuk lapangan di tiap babak
TK.SAPI=.6;
// Paling sedikit pemain (termasuk kiper) supaya laga boleh lanjut, menurut jumlah pemain awal
TK.MINIM={4:0,5:0,7:5,11:7};
