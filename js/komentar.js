// Komentator: memutuskan seruan apa yang cocok dengan kejadian di laga. Hanya memilih, yang membunyikan adalah audio.js. Tidak menyentuh layar.
{
// Tiap seruan: [prioritas, jeda detik, pilihan rekaman, peluang nama pemain disebut dulu]
TK.SERU={
  // Pengisi saat permainan tenang
  isi:[0,8,['isi1','isi2','isi3','isi4'],0],kosong:[0,30,['kosong1'],0],sengit:[0,30,['sengit1'],0],jauh:[0,40,['jauh1'],0],giring:[1,16,['giring1'],.6],akhir:[2,5,['akhir1'],0],menit:[2,5,['akhir2'],0],
  // Alur permainan
  lewat:[1,3,['lewat1','lewat2'],.5],rebut:[1,6,['rebut1','rebut2'],.4],jurus:[1,6,['jurus1'],.5],ganti:[1,8,['ganti1'],0],bus:[2,20,['bus1'],0],total:[2,20,['total1'],0],bahaya:[2,9,['bahaya1','bahaya2'],0],silang:[2,4,['silang1','silang2'],0],pojok:[2,3,['pojok1'],0],blok:[2,5,['blok1'],0],
  slide:[3,1,['slide1','slide1','slide2','slide3'],.15],kick:[3,2.2,['kick1','kick1','kick2','kick3'],.2],panas:[6,4,['panas1','panas2'],0],
  shoot:[4,.35,['shoot1','shoot2','shoot3'],.5],sundul:[4,.5,['sundul1','sundul2'],.4],langgar:[4,2,['langgar1'],0],buta:[4,9,['buta1','buta2','buta3'],0],
  kuning:[5,2,['kuning1'],0],kiper:[5,2,['kiper1','kiper2'],0],tepis:[5,2,['tepis1','kiper2'],0],lepas:[5,2,['lepas1'],0],tiang:[5,1,['tiang1','tiang2'],0],luput:[5,3,['luput1','luput2'],0],hujan:[5,5,['hujan1'],0],mulai:[5,5,['mulai1','mulai2'],0],
  // Kejadian besar
  naga:[6,.5,['naga'],0],pisang:[6,.5,['pisang'],0],lompat:[6,.5,['lompat'],0],tekel:[6,.5,['tekel'],0],petir:[6,.5,['petir1','petir2'],0],takut:[6,3,['takut1'],0],zalim:[7,4,['buta1','buta3'],0],wasit:[8,2,['kick2','panas2'],0],tambah:[6,5,['tambah1'],0],pingsan:[7,3,['pingsan1','pingsan2'],.4],penalti:[7,2,['penalti1'],0],serbu:[7,4,['serbu1'],0],mbah:[8,.5,['mbah1','mbah2'],0],damai:[8,3,['damai1','damai2'],0],
  goal:[9,1,['gol1','gol2','gol3'],0],og:[9,1,['og'],0],rusuh:[9,2,['rusuh1','rusuh1','rusuh2'],0],rusuhlagi:[9,2,['rusuh3'],0],bubar:[10,2,['bubar1'],0],jeda:[10,2,['jeda1'],0],menang:[10,2,['menang1'],0],seri:[10,2,['seri1'],0],
  // Baku hantam
  fisi:[0,6,['fisi1','fisi2','fisi3'],0],ftangkis:[1,5,['ftangkis1'],.3],ftelak:[2,1.6,['ftelak1','ftelak2','ftelak3'],0],fsapu:[2,4,['fsapu1'],0],fupper:[3,3,['fupper1'],0],fkombo:[3,4,['fkombo1','fkombo2'],0],fjebol:[4,3,['fjebol1'],0],foleng:[4,4,['foleng1'],.6],
  rush:[5,1,['fbanteng'],0],flash:[5,1,['fkilat'],0],sandal:[5,1,['fsandal'],0],fmulai:[6,3,['fmulai1','fmulai2'],0],flanjut:[6,3,['flanjut1'],0],fganti:[6,3,['fganti1'],0],ulti:[7,1,['fulti1'],.4],fko:[9,1,['fko1','fko2'],.5],fwaktu:[9,1,['fwaktu1'],0],fakhir:[10,1,['fakhir1','fakhir2'],0]};
TK.Komentar=class{
  // bunyi(kunci,nama) mengembalikan true kalau seruannya jadi diputar
  constructor(m,bunyi){this.m=m;this.bunyi=bunyi;this.sepi=0;this.tunggu=9;this.buka=0;this.tembak=null;this.kotak=0;this.bawa=null;this.bt=0;this.sudah={};this.akhirnya=''}
  seru(k,p){const ok=!!this.bunyi(k,p&&p.name);if(ok){this.sepi=0;this.tunggu=8+Math.random()*5}return ok}
  on(e,d){const m=this.m,s=(k,p)=>this.seru(k,p);
    if(e==='kick'){if(d.shot){this.tembak={t:d.t,at:m.time};s(d.head?'sundul':'shoot',d.p)}else if(d.cross)s('silang')}
    else if(e==='slide')s('slide',d.p);else if(e==='swing')s('kick',d.p);else if(e==='power'){if(d.k!=='mbah')s(d.k)}else if(e==='mbah')s('mbah');
    else if(e==='goal')d.og?s('og'):s('goal',d.p);
    else if(e==='riot')s(m.riots>1?'rusuhlagi':'rusuh');else if(e==='invade'){if(m.phase!=='riot')s('serbu')}else if(e==='calm')s('damai');else if(e==='bubar')s('bubar');else if(e==='stage')s('panas');
    else if(e==='save'){this.tembak=null;s(d.slip?'lepas':d.held?'kiper':'tepis')}else if(e==='post'){this.tembak=null;s('tiang')}else if(e==='block')s('blok');
    // Bola keluar di garis gawang setelah tembakan berarti tembakannya melenceng
    else if(e==='restart'){const l=this.tembak;this.tembak=null;if(d.type==='goalkick'&&l&&l.t!==d.team&&m.time-l.at<4)s('luput');else if(d.type==='corner')s('pojok');else if(d.type==='penalty')s('penalti')}
    else if(e==='foul'){if(!d.pen&&!d.palsu)s('langgar')}else if(e==='curang'){if(!d.gol&&d.w>.5&&d.k!=='lama')s('zalim')}else if(e==='anulir'){if(!d.benar)s('zalim')}else if(e==='wasit')s('wasit',d.p);else if(e==='buta')s('buta');else if(e==='kartu'){if(!d.merah)s(d.takut?'takut':'kuning')}else if(e==='tambahan')s('tambah');else if(e==='lewat'||e==='evade')s('lewat',d.p);else if(e==='tackle'){if(!d.q&&!d.sup)s('rebut',d.p)}else if(e==='siap')s('jurus');
    else if(e==='pingsan')s('pingsan',d.q);else if(e==='sub')s('ganti');else if(e==='weather'){if(d.rain)s('hujan')}else if(e==='plan'){if(d.k==='belakang')s('bus');else if(d.k==='depan')s('total')}
    else if(e==='half')s('jeda');else if(e==='over')s(m.juara()<0?'seri':'menang');else if(e==='adu')s('penalti');else if(e==='aduHasil'){if(d.ok)s('goal',d.p);else if(this.tembak)s('luput');this.tembak=null}}
  step(dt){const m=this.m,b=m.b,o=b.owner;if(m.adu)return;/* bola mati ikut dihitung sebagai hening */if(/^(play|dead|set)$/.test(m.phase))this.sepi+=dt;if(m.phase!=='play')return;
    // Pembuka laga; dicoba lagi sebentar kalau rekamannya belum selesai dimuat
    if(!this.buka&&(m.time>5||this.seru('mulai')))this.buka=1;
    // Penyerang membawa bola masuk kotak penalti
    const q=o&&!o.gk&&o.x*m.dir[o.team]>m.hx-m.boxD&&Math.abs(o.z)<m.boxW;if(q&&this.kotak!==o.team+1){this.kotak=o.team+1;this.seru('bahaya')}else if(Math.abs(b.x)<m.hx-m.boxD-4)this.kotak=0;
    // Satu pemain menggiring sambil lari cukup lama
    if(o&&o===this.bawa&&!o.gk&&Math.hypot(o.vx,o.vz)>5){if((this.bt+=dt)>2.6){this.bt=-9;this.seru('giring',o)}}else{this.bawa=o;this.bt=0}
    const c=m.clock,s=m.score,B=Math.abs(s[0]-s[1]);
    for(const[k,a]of[['akhir',80],['menit',87]])if(c>a&&c<90&&!this.sudah[k]&&this.sepi>1.5&&this.seru(k))this.sudah[k]=1;
    if(this.sepi>this.tunggu){const L=['isi','isi'];if(!B&&!s[0]&&c>20)L.push('kosong');if(!B&&s[0])L.push('sengit');if(B>2)L.push('jauh');const M=L.filter(k=>k==='isi'||k!==this.akhirnya),k=M[Math.floor(Math.random()*M.length)];if(this.seru(k))this.akhirnya=k;else this.tunggu+=3}}
};
// Komentator baku hantam. bunyi sama seperti di atas
TK.KomentarDuel=class{
  constructor(bunyi){this.bunyi=bunyi;this.sepi=0;this.tunggu=6;this.oleng=[0,0];this.n=1}
  seru(k,p){const ok=!!this.bunyi(k,p&&p.name);if(ok){this.sepi=0;this.tunggu=5+Math.random()*4}return ok}
  on(e,d){const s=(k,f)=>this.seru(k,f&&f.p),M=TK.MOVES;
    if(e==='bout'){this.oleng=[0,0];this.n=d.n;if(d.n>1)s('fganti')}else if(e==='go'){if(this.n<2)s('fmulai');else if(Math.random()<.5)s('flanjut')}
    else if(e==='special')s(d.m===M.ulti?'ulti':d.m===M.rush?'rush':d.m===M.flash?'flash':'sandal',d.f);
    else if(e==='break')s('fjebol');
    else if(e==='hit'){const o=d.o;if(o.hp<=0)return;if(d.guard)return s('ftangkis',o);if(!this.oleng[o.t]&&o.hp<o.max*.28&&s('foleng',o)){this.oleng[o.t]=1;return}if(d.combo>=3)s('fkombo');else if(d.m===M.upper)s('fupper');else if(d.m===M.sweep)s('fsapu');else if(d.heavy&&!d.m.cost)s('ftelak')}
    else if(e==='ko')d.time?s('fwaktu'):s('fko',d.l);else if(e==='done')s('fakhir')}
  step(dt,F){if(F.phase==='fight'&&(this.sepi+=dt)>this.tunggu&&!this.seru('fisi'))this.tunggu+=2}
};
}
