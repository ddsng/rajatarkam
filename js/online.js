// Main online: room berkode, mulai bersama, jeda bersama, dan sambungan yang putus. Device Pemain 1 (tuan) menghitung laganya,
// device Pemain 2 mengirim tombol dan menampilkan laga yang diterimanya. Pengiriman ada di jaring.js, bentuk datanya di cermin.js.
{
const VERSI=1,KIRIM=33,JEDA=30,TUNGGU=60,C=TK.Cermin,kini=()=>performance.now(),bulat=v=>Math.round(v*100)/100,angka=v=>Number.isFinite(+v)?+v:0;
TK.Online=A=>{
const{$,$$,S,au,show}=A,T4=TK.tac;let J=null,st='awal',psn='',kode='',tungguW=0;
const O={aktif:false,tuan:false,balik:false,hubung:false,main:false,awal:null,min:1};
let pilihan=[null,null],lawanSiap=false,saya=false,siap=[0,0],tenggat=0,putusAt=0,coba=0,pergi=false,no=0;
let layar=null,buf=[],ev=[],off=0,ada=false,goyah=0,tunda=70,datang=0,mulaiW=0,layarAwal='',macet=0,tk=new C.Tombol(),tr=new C.Terima(),kirimAt=0,lambatAt=0,lambatK='',tekanAt=0;
const kirim=(o,c)=>!!J&&J.kirim(o,c),simpan=o=>{try{o?sessionStorage.setItem('kampung:room',JSON.stringify(o)):sessionStorage.removeItem('kampung:room')}catch{}},lama=()=>{try{const o=JSON.parse(sessionStorage.getItem('kampung:room'));return o&&Date.now()-o.at<6e5?o:null}catch{return null}};
const link=()=>/^https?:/.test(location.protocol)?`${location.origin}${location.pathname}?room=${kode}`:'';
const benarSkill=a=>Array.isArray(a)&&a.length===TK.SLOT&&new Set(a).size===TK.SLOT&&a.every(k=>typeof k==='string'&&Object.prototype.hasOwnProperty.call(TK.POWERS,k)),benarSusun=L=>T4.valid(L,11);
// ---------- layar room ----------
const tim=i=>TK.TEAMS[i?TK.DEMO.t1:TK.DEMO.t0];
const kartu=(i,t,s)=>`<div class="rmk" style="--a:${tim(i).a}">${A.crest(tim(i))}<span><b>${tim(i).name}</b><small>${t}</small></span>${s?`<em class="${s==='Siap'?'ya':''}">${s}</em>`:''}</div>`;
function gambar(){const e=$('rm-isi');$('rm-n').textContent=psn;$('b-rmback').textContent=O.aktif?'Keluar room':'Kembali';
  if(st==='awal'){const l=lama();$('rm-t').textContent='Dua pemain, dua device';e.className='rmd';
    e.innerHTML=`<div class="rmb"><h3>Buat room</h3><p>Kamu jadi ${tim(0).name}. Kode room dikirim ke temanmu.</p><button data-nav data-act="obuat" id="b-obuat" class="go">Buat room</button></div><div class="rmb"><h3>Masuk room</h3><p>Kamu jadi ${tim(1).name}. Minta kodenya ke temanmu.</p><div class="rmi"><input id="rm-kode" data-nav type="text" maxlength="6" autocomplete="off" autocapitalize="characters" spellcheck="false" enterkeyhint="go" aria-label="Kode room" placeholder="Kode" value="${kode||l&&TK.Jaring.rapi(l.kode)||''}"><button data-nav data-act="omasuk" id="b-omasuk" class="go">Masuk</button></div></div>`;
    const k=$('rm-kode');k.onclick=()=>k.focus();k.onkeydown=x=>{if(x.key==='Enter'){x.preventDefault();masuk()}};
    if(!psn)$('rm-n').textContent='Kedua device tersambung langsung, jadi alamat internetmu bisa terlihat oleh lawan. Mainlah dengan orang yang kamu kenal.'}
  else if(st==='buat'){$('rm-t').textContent='Kirim kode ini ke temanmu';e.className='rmt';e.innerHTML=kode?`<output class="rmc" aria-label="Kode room">${kode}</output><div class="rmj">${link()?'<button data-nav data-act="olink" id="b-olink" class="go">Salin link</button>':''}<button data-nav data-act="okode" id="b-okode">Salin kode</button></div><p class="rmw">Menunggu Pemain 2 masuk…</p>`:'<p class="rmw">Menyiapkan room…</p>'}
  else if(st==='masuk'){$('rm-t').textContent='Room '+kode;e.className='rmt';e.innerHTML='<p class="rmw">Menyambung ke Pemain 1…</p>'}
  else{$('rm-t').textContent='Room '+kode;e.className='rmt';const a=saya?'Siap':'Memilih skill',b=lawanSiap?'Siap':'Memilih skill';e.innerHTML=kartu(0,O.tuan?'Kamu':'Lawan',O.tuan?a:b)+kartu(1,O.tuan?'Lawan':'Kamu',O.tuan?b:a)+`<p class="rmw">${saya?'Menunggu lawan memilih skill…':'Pilih skill dulu, lalu tekan Play.'}</p>`+(saya?'':'<div class="rmj"><button data-nav data-act="oskill" id="b-oskill" class="go">Pilih skill</button></div>')}}
function ke(s,p=''){st=s;psn=p;gambar();show('room');const f=s==='buat'?$('b-olink')||$('b-okode'):s==='awal'&&kode?$('b-omasuk'):s==='lobi'?$('b-oskill'):null;if(f)A.focus(A.items().indexOf(f),false)}
function buka(k=''){if(!O.aktif){kode=TK.Jaring.rapi(k)}S.mode=0;A.paint();ke(O.aktif?st:'awal')}
// ---------- membuat, masuk, dan keluar ----------
function nol(){O.aktif=O.tuan=O.balik=O.hubung=O.main=false;O.awal=null;pilihan=[null,null];lawanSiap=saya=pergi=false;siap=[0,0];tenggat=putusAt=0;layar=null;buf=[];ev=[];ada=false;layarAwal=''}
function pasangJ(){J=new TK.Jaring({siap(k){kode=k;gambar();if(A.layar()==='room')ke('buat')},sambung(){if(!O.tuan)kirim({k:'halo',v:VERSI})},putus,gagal,pesan(o){try{pesan(o)}catch(e){console.error(e)}},cepat});O.aktif=true}
function buat(){if(O.aktif)return;nol();kode='';O.tuan=true;pasangJ();ke('buat');J.buat()}
function masuk(){if(O.aktif)return;const k=TK.Jaring.rapi($('rm-kode').value);if(k.length<TK.Jaring.PJ){kode=k;ke('awal','Kode room terdiri dari 4 huruf atau angka.');return}
  const l=lama(),kunci=l&&l.kode===k&&l.kunci||TK.Jaring.acak(16);nol();kode=k;O.balik=true;pasangJ();simpan({kode:k,kunci,at:Date.now()});ke('masuk');J.gabung(k,kunci)}
function tutup(){if(J){J.tutup();J=null}nol()}
function keluar(){if(!O.aktif)return;kirim({k:'keluar'});simpan(null);kode='';tutup()}
function gagal(a){if(O.main)return;const s={kosong:`Room ${kode} tidak ditemukan. Cek kodenya, dan pastikan Pemain 1 masih membuka room.`,penuh:`Room ${kode} sudah terisi dua pemain.`,jalur:'Kedua device tidak bisa saling tersambung. Coba pakai WiFi yang sama, atau ganti jaringan salah satunya.',layanan:'Layanan penghubung tidak bisa dihubungi. Cek internetmu, lalu coba lagi.'}[a];const k=O.tuan?'':kode;A.lepasSkill();tutup();kode=k;ke('awal',s)}
// Lawan pergi atau sambungannya putus
function putus(){O.hubung=false;
  if(!O.main){A.lepasSkill();if(O.tuan){J.kunci='';J.pernah=false;pilihan=[null,null];lawanSiap=saya=false;ke('buat','Pemain 2 terputus. Room masih terbuka.')}else{tutup();ke('awal','Sambungan terputus. Coba masuk lagi.')}return}
  putusAt=kini();coba=0;siap=[0,0];tenggat=0;const s=A.layar();if(selesai()&&s==='pause')return A.segar();A.keJeda('putus')}
function lawanKeluar(){O.hubung=false;pergi=true;if(J){J.tutup()}
  if(!O.main){A.lepasSkill();const t=O.tuan;tutup();if(!t)kode='';ke('awal',t?'Pemain 2 keluar. Buat room baru untuk main lagi.':'Pemain 1 menutup room.');return}
  simpan(null);if(selesai()&&A.layar()==='pause')return A.segar();A.keJeda('pergi')}
const selesai=()=>/^(over|bubar)$/.test(A.kind())||A.m.phase==='over';
// ---------- pesan penting ----------
function pesan(o){/* halaman yang ditutup kadang masih mengirim sesuatu sesudah berpamitan */if(pergi)return;
  if(o.k==='keluar')return lawanKeluar();if(o.k==='beda')return beda();
  if(o.k==='halo'){if(o.v!==VERSI){kirim({k:'beda'});return beda()}O.hubung=true;putusAt=0;
    if(O.tuan){kirim({k:'halo',v:VERSI,min:S.min,main:O.main});O.min=S.min;if(O.main){pilihan[1]=null;lawanSiap=false;siap=[0,0];tenggat=0;kirimMulai(A.m.phase==='half'?'half':A.m.phase==='over'?'over':A.m.bubar&&A.kind()==='bubar'?'bubar':'pause');if(/^(putus|pergi)$/.test(A.kind())||A.layar()!=='pause')A.keJeda(A.m.phase==='half'?'half':A.m.phase==='over'?'over':'pause');else A.segar()}else{pilihan=[null,null];lawanSiap=saya=false;st='lobi';A.pilihSkill()}}
    else{O.min=[0,1,2,3].includes(o.min)?o.min:1;if(!o.main){O.main=false;O.awal=null;lawanSiap=saya=false;st='lobi';ke('lobi');A.pilihSkill()}}return}
  if(O.tuan){
    if(o.k==='pilih'){if(!benarSkill(o.P))return;pilihan[1]={P:o.P,L:benarSusun(o.L)?o.L:null};lawanSiap=true;kabari();cobaMulai()}
    if(!O.main)return;const m=A.m;
    if(o.k==='jeda')mulaiJeda();if(o.k==='siap'&&(A.layar()!=='play'||m.phase==='half'))tandai(1);
    if(o.k==='ganti'){const p=m.p.find(p=>p.id===o.id&&p.rid===o.rid&&p.team===1);if(p&&!p.ko&&!p.gk)m.pull(p);lambatAt=0}
    if(o.k==='susun'&&Array.isArray(o.L)&&T4.valid(o.L,T4.flat(m.lines[1]).length+1)&&T4.flat(o.L).every(i=>T4.flat(m.lines[1]).includes(i))){m.setLineup(1,o.L);lambatAt=0}
  }else{
    if(o.k==='mulai')terimaMulai(o);if(o.k==='sudah'){lawanSiap=true;kabari()}
    if(!O.main)return;
    if(o.k==='e'){if(typeof o.e==='string'&&ev.length<400)ev.push({w:angka(o.w),e:o.e,d:o.d||{}})}
    if(o.k==='l'&&layar)layar.lambat(o.d);if(o.k==='jeda'){siap=[0,0];tenggat=0;A.keJeda('pause')}
    if(o.k==='tunggu'){siap=[o.s[1]?1:0,o.s[0]?1:0];tenggat=kini()+angka(o.t)*1000;A.segar()}
    if(o.k==='lanjut'){siap=[0,0];tenggat=0;A.lanjut(!!o.h)}}}
function beda(){A.lepasSkill();const t=O.tuan;if(O.main){pergi=true;O.hubung=false;J.tutup();A.keJeda('pergi');return}tutup();ke('awal',`Versi game di kedua device berbeda. Muat ulang halamannya di kedua device, lalu ${t?'buat room lagi':'masuk lagi'}.`)}
// Lawan sudah memilih skill: kabarkan di layar yang sedang terbuka
function kabari(){if(A.layar()==='room')gambar();else if(A.layar()==='pause')A.segar();else if(A.layar()==='skill')$('sk-n').textContent='Lawan sudah siap. Tinggal menunggumu.'}
// ---------- mulai bersama ----------
function pilih(P){saya=true;const L=A.lineup();if(O.tuan){pilihan[0]={P:[...P],L};kirim({k:'sudah'});if(cobaMulai())return}else kirim({k:'pilih',P,L});st='lobi';ke('lobi')}
function cobaMulai(){const[a,b]=pilihan;if(!a||!b||!O.hubung)return false;pilihan=[null,null];saya=lawanSiap=false;siap=[0,0];tenggat=0;O.main=false;O.awal={tuan:true,id:++no,W:A.cuaca(),skills:[a.P,b.P],lineups:[a.L,b.L||A.lineup(1)],minutes:TK.MINUTES[S.min]};tr=new C.Terima();lambatK='';
  A.mulai();O.main=true;kirimMulai('');return true}
function kirimMulai(tengah){const m=A.m,q=O.awal,r=L=>L.map(p=>[bulat(p.x),bulat(p.z),bulat(p.r),p.tall?1:0]);tr=new C.Terima();mulaiW=kini();kirim({k:'mulai',w:mulaiW,W:{time:q.W.time,rain:m.rain},skills:m.bag,lineups:q.lineups,min:S.min,pd:r(m.puddles),tf:r(m.turf),tengah,l:C.lambat(m)});lambatK='';if(tengah)kirim(C.potret(m,kini()));kirimAt=0}
function terimaMulai(o){const s=o.skills||[],L=o.lineups||[],r=a=>(Array.isArray(a)?a:[]).slice(0,400).map(p=>({x:-angka(p[0]),z:-angka(p[1]),r:angka(p[2]),tall:p[3]?1:0}));if(!s.every(benarSkill)||!L.every(benarSusun))return;O.min=[0,1,2,3].includes(o.min)?o.min:1;
  O.main=false;O.awal={tuan:false,id:'t'+ ++no,W:{time:[0,1,2].includes(o.W.time)?o.W.time:0,rain:!!o.W.rain},skills:[s[1],s[0]],lineups:[L[1],L[0]],minutes:TK.MINUTES[O.min],pd:r(o.pd),tf:r(o.tf),l:o.l};saya=lawanSiap=false;siap=[0,0];tenggat=0;putusAt=0;buf=[];ev=[];ada=false;goyah=0;mulaiW=angka(o.w);tk=new C.Tombol();
  const l=lama();if(l)simpan({...l,at:Date.now()});layarAwal=/^(pause|half|over|bubar)$/.test(o.tengah)?o.tengah:'';if(layarAwal)A.make();else A.mulai();O.main=true;
  if(layarAwal){const p=awalP;awalP=null;if(p)cepat(p)}}
// Dipanggil saat laga dibuat di device Pemain 2: keadaannya mengikuti kiriman, dan perintahnya diteruskan ke Pemain 1
function siapkanLaga(m){const q=O.awal;m.puddles=q.pd;m.turf=q.tf;m.sapiAt=[];layar=new C.Layar(m);layar.lambat(q.l||{});layar.samakan(q.l||{});
  m.villain=()=>layar.jahat||m.p[0];m.pull=p=>{const b=m.best(p.team);if(p.team||!b||m.left(0)<1||m.nunggu(p))return false;kirim({k:'ganti',id:layar.id(p.id),rid:p.rid});m.antre.push({t:0,p,rid:p.rid,id:b.id});return b};
  m.setLineup=(t,L)=>{if(t)return false;kirim({k:'susun',L});m.lines[0]=T4.copy(L);return true};m.step=()=>{};m.second=()=>{};m.afterGoal=()=>{}}
// ---------- data yang terus mengalir ----------
let awalP=null;
function cepat(ab){if(O.tuan){tr.masuk(ab,kini());return}const now=kini();if(!layar||!O.awal||!O.main&&!layarAwal){awalP=ab;return}let p=null;try{p=layar.baca(ab)}catch{}if(!p||p.w<mulaiW)return;datang=now;macet=0;
  // Selisih jam kedua device dihitung dari kiriman yang paling cepat sampai; goyah = seberapa tidak teratur datangnya
  const d=now-p.w;if(!ada){ada=true;off=d;goyah=8}else{off=d<off?d:off+(d-off)*.002;goyah+=(Math.min(200,d-off)-goyah)*.06}
  let i=buf.length;while(i&&buf[i-1].seq>p.seq)i--;buf.splice(i,0,p);if(buf.length>60)buf.shift();
  if(layarAwal){const k=layarAwal;layarAwal='';layar.pasang(p,null,0);A.keJeda(k)}}
// Pemain 2, tiap gambar: laga dimajukan sampai sedikit di belakang kiriman terakhir, supaya gerakannya mulus
function maju(dt){if(!buf.length)return false;const now=kini(),D=Math.min(230,Math.max(48,KIRIM+10+goyah*2.4));tunda+=(D-tunda)*Math.min(1,dt*(D>tunda?6:.7));const t=now-off-tunda;let i=0;while(i<buf.length-1&&buf[i+1].w<=t)i++;if(i)buf.splice(0,i);
  const a=buf[0],b=buf[1];layar.pasang(a,b,b?Math.min(1,Math.max(0,(t-a.w)/(b.w-a.w))):0);
  while(ev.length&&(ev[0].w<=a.w||ev[0].w<t-400)){const q=ev.shift();try{if(q.e[0]==='#')A.ulang(q.e==='#ulang');else{const d=layar.buka(q.e,q.d);if(d)A.on(q.e,d)}}catch(e){console.error(e)}}
  if(now-datang>900&&!macet){macet=1;A.say('Koneksi tersendat, menunggu Pemain 1…',2)}return true}
function tombol(I){const e=C.TB.some(k=>I[k].pressed||I[k].released),a=tk.tulis(I),now=kini();if(e||now-tekanAt>15){tekanAt=now;kirim(a,true)}}
const baca=()=>tr.baca(kini(),A.m.adu?1:-1);
function kejadian(e,d){if(O.hubung)kirim({k:'e',w:kini(),e,d:C.kemas(A.m,d||{})})}
// Pemain 1, tiap gambar: kirim potret laga, dan keadaan yang jarang berubah kalau memang berubah
function tiap(jalan){if(!O.hubung)return;const now=kini();if(now-kirimAt>=(jalan?KIRIM-5:250)){kirimAt=now;kirim(C.potret(A.m,now),true)}
  if(now-lambatAt>300){lambatAt=now;const l=C.lambat(A.m);delete l.siapa;const k=JSON.stringify(l);if(k!==lambatK){lambatK=k;kirim({k:'l',d:l})}}}
// ---------- jeda bersama ----------
// Siapa pun boleh menjeda. Laga jalan lagi setelah keduanya siap, atau 30 detik sesudah salah satunya siap.
function jeda(){if(!O.hubung)return;O.tuan?mulaiJeda():kirim({k:'jeda'})}
function mulaiJeda(){if(!A.bisaJeda())return;siap=[0,0];tenggat=0;kirim({k:'jeda'});A.keJeda('pause')}
function siapkan(){if(!O.hubung||siap[0])return;if(O.tuan)tandai(0);else{siap[0]=1;kirim({k:'siap'});A.segar()}}
function tandai(i){if(A.m.phase==='over')return;siap[i]=1;if(!tenggat)tenggat=kini()+JEDA*1000;if(siap[0]&&siap[1])return lanjut();kirim({k:'tunggu',s:siap,t:Math.max(0,(tenggat-kini())/1000)});A.segar()}
function lanjut(){const m=A.m,h=m.phase==='half';siap=[0,0];tenggat=0;tr.bersih();if(h)m.second();kirim({k:'lanjut',h});A.lanjut(h)}
setInterval(()=>{if(!O.main)return;const now=kini();if(putusAt){if(!O.tuan&&J&&now-coba>5000){coba=now;J.cobaLagi()}if(now-putusAt>TUNGGU*1000&&!O.tuan){pergi=true;putusAt=0;J&&J.tutup();A.keJeda('pergi')}}
  if(tenggat&&O.tuan&&now>tenggat&&!document.hidden&&A.layar()!=='play')lanjut();if(A.layar()==='pause'&&(putusAt||tenggat))A.segar()},500);
// Pemain 1 menutup halaman: Pemain 2 langsung diberi tahu
addEventListener('pagehide',()=>{if(O.tuan&&O.hubung)kirim({k:'keluar'})});
// Pemain 2 sudah tidak ada: komputer meneruskan timnya
function komputer(){const m=A.m;m.orang=[true,false];simpan(null);tutup();A.lanjut(false,m.phase==='half')}
// ---------- isi menu jeda ----------
const judul=k=>k==='putus'?'Koneksi terputus':k==='pergi'?'Lawan keluar':'';
function sub(k,s){const sisa=n=>Math.max(0,Math.ceil(n));if(k==='putus'){const n=sisa(TUNGGU-(kini()-putusAt)/1000);return O.tuan?n?`Menunggu Pemain 2 kembali, ${n} detik lagi.`:'Pemain 2 belum kembali.':`Mencoba menyambung lagi, ${n} detik lagi.`}
  if(k==='pergi')return O.tuan?'Pemain 2 sudah keluar dari room.':'Laga selesai karena Pemain 1 tidak ada.';
  if(k==='over'||k==='bubar'){const h=k==='bubar'?s||'Laga bubar dengan skor imbang':s;return!O.hubung?`${h?h+'. ':''}Lawan sudah keluar.`:lawanSiap?`${h?h+'. ':''}Lawan mengajak tanding ulang.`:h}
  const t=tenggat?` Lanjut otomatis dalam ${sisa((tenggat-kini())/1000)} detik.`:'';return(siap[0]?'Menunggu lawan.':siap[1]?'Lawan sudah siap.':'Laga lanjut setelah kedua pemain siap.')+t}
function menu(k,TB){if(k==='putus'||k==='pergi')return[...(O.tuan&&A.m.phase!=='over'?[['okom','Lanjut lawan komputer']]:[]),['quit','Menu utama']];if(k==='over'||k==='bubar')return[...(O.hubung?[['again','Tanding ulang']]:[]),['quit','Keluar room']];return[['osiap',siap[0]?'Menunggu lawan':k==='half'?'Mulai babak kedua':'Lanjutkan'],...TB,['quit','Keluar room']]}
async function salin(s,b){let ok=false;try{await navigator.clipboard.writeText(s);ok=true}catch{const t=document.createElement('textarea');t.value=s;document.body.append(t);t.select();try{ok=document.execCommand('copy')}catch{}t.remove()}const w=b.textContent;b.textContent=ok?'Tersalin':'Gagal menyalin';setTimeout(()=>{if(b.isConnected)b.textContent=w},1500)}
// Tombol di layar room dan menu jeda. Mengembalikan true kalau dikenali
function act(a){const f={online:()=>buka(),obuat:buat,omasuk:masuk,olink:()=>salin(link(),$('b-olink')),okode:()=>salin(kode,$('b-okode')),oskill:()=>A.pilihSkill(),osiap:siapkan,okom:komputer,orback:kembali}[a];if(!f)return false;f();return true}
function kembali(){if(O.aktif){keluar();ke('awal')}else{kode='';A.pulang()}}
function nav(c){if(A.layar()!=='room')return false;if(c==='back'){kembali();return true}if(/^(up|down|left|right)$/.test(c)){A.arah(c);return true}return false}
Object.assign(O,{act,nav,buka,pilih,keluar,siapkanLaga,maju,tombol,baca,kejadian,tiap,jeda,siapkan,judul,sub,menu});
// Untuk pengujian
return Object.defineProperties(O,{J:{get:()=>J},info:{get:()=>({st,kode,tunda:Math.round(tunda),goyah:Math.round(goyah),rtt:J?Math.round(J.rtt):0,buf:buf.length,ev:ev.length,siap:[...siap],putus:!!putusAt})}})};
}
