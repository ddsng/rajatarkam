// Layar mode Challenge: buat tim, peta kecamatan, skuad, dan hasil laga. Aturannya ada di cerita.js.
TK.CeritaUI=env=>{
const {$,$$,crest,au,show,focus,items,cur,tanding,badge}=env,C=TK.Cerita,KEY='tarkam-cerita';
let s=null,pilih=0,laga=null,hapus=0,ps='baja',orang='',draf={nama:C.NAMA[0],jersey:0};
try{s=C.baca(localStorage.getItem(KEY)||'')}catch{}
const simpan=()=>{try{localStorage.setItem(KEY,C.tulis(s))}catch{}},rp=n=>n.toLocaleString('id-ID');
const KOIN='<svg class="koin" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.500"/><path d="M12 7v10M9 9.500h4.500a2 2 0 0 1 0 4H9.500"/></svg>';
// Gambar jersey dari depan
const baju=j=>{const id='b'+Math.random().toString(36).slice(2,8),S='M30 10 44 5q6 7 12 0l14 5 24 15-11 21-11-6v52H28V40l-11 6L6 25z';return`<svg viewBox="0 0 100 100" aria-hidden="true"><clipPath id="${id}"><path d="${S}"/></clipPath><g clip-path="url(#${id})"><path d="M0 0h100v100H0z" fill="${j.a}"/>${j.style==='garis'?`<path d="M34 0h9v100h-9zM57 0h9v100h-9z" fill="${j.b}"/>`:j.style==='selempang'?`<path d="M20 20 34 8l52 62-12 14z" fill="${j.b}"/>`:`<path d="M0 14l28 12-9 24L0 40zM100 14 72 26l9 24 19-10z" fill="${j.b}"/>`}</g><path d="${S}" fill="none" stroke="#17131c" stroke-width="4" stroke-linejoin="round"/></svg>`};
// ---------- buat tim ----------
function baruPaint(){const j=C.JERSEY[draf.jersey],n=C.bersih(draf.nama).trim()||'Nama tim';$('cb-lihat').innerHTML=`<div class="bj">${baju(j)}</div><div class="bn">${crest({...j,name:n})}<b>${n}</b></div>`;
  $$('.js').forEach((e,i)=>{e.classList.toggle('sel',i===draf.jersey);e.setAttribute('aria-pressed',i===draf.jersey)})}
$('cb-js').innerHTML=C.JERSEY.map((j,i)=>`<button class="js" data-nav data-js="${i}" aria-label="Jersey ${i+1}">${baju(j)}</button>`).join('');
const inp=$('cb-nama');inp.maxLength=C.NMAKS;inp.oninput=()=>{const v=C.bersih(inp.value);if(v!==inp.value)inp.value=v;draf.nama=v;baruPaint()};
function buat(){draf={nama:C.NAMA[Math.floor(Math.random()*C.NAMA.length)],jersey:Math.floor(Math.random()*C.JERSEY.length)};inp.value=draf.nama;baruPaint();show('cbaru');focus(items().indexOf($('b-cmulai')),false)}
// ---------- peta ----------
// Letak tiap lawan di peta, dalam persen
const TITIK=[[17,71],[13,27],[41,21],[47,84],[69,33],[86,76]];
const rumah=(x,y,c='#c8553a')=>`<path d="M${x-9} ${y}v-9h18v9z" fill="#f4ead2"/><path d="M${x-12} ${y-8}l12-9 12 9z" fill="${c}"/>`,pohon=(x,y,r=10,c='#2f8a45')=>`<path d="M${x-1.5} ${y}v-9h3v9z" fill="#7a4a24" stroke-width="1.500"/><circle cx="${x}" cy="${y-r-5}" r="${r}" fill="${c}"/>`,kelapa=(x,y)=>`<path d="M${x} ${y}q4-14 1-27" fill="none" stroke="#17131c" stroke-width="5"/><path d="M${x} ${y}q4-14 1-27" fill="none" stroke="#a8713c" stroke-width="2.500"/><path d="M${x+1} ${y-27}q-12-9-18 3 10-4 18-3 9-13 20-1-10-3-20 1 13 0 14 12-7-9-14-12-11 2-12 11 5-9 12-11z" fill="#3fa552"/>`;
const PETA=()=>{let g='';for(let i=0;i<5;i++)for(let j=0;j<4;j++)g+=`<path d="M${20+i*36+j*5} ${238+j*25}h32l5 21h-32z" fill="${(i+j)%3?'#9ed45c':'#c9e07a'}" stroke="#5d8f35" stroke-width="2"/>`;
  for(const[x,y]of[[218,40],[240,72],[226,104],[262,34],[300,30],[326,56],[322,92],[290,112],[252,118],[340,28]])g+=pohon(x,y+16,13,(x+y)%3?'#2c7d42':'#3b9650');
  for(const[x,y]of[[420,62],[436,150],[486,70],[492,146]])g+=pohon(x,y+10,9,'#4b6e58');for(let i=0;i<5;i++)g+=`<path d="M${406+i*24} ${i%2?168:176}v-11q5-8 10 0v11z" fill="#d9dbe6"/>`;
  g+=kelapa(112,60)+kelapa(128,150)+kelapa(104,186);
  g+=`<path d="M262 278h76v-28h-76z" fill="#fff4dc"/><path d="M254 252l46-20 46 20z" fill="#d8432e"/><path d="M294 278v-17h12v17z" fill="#8a5a34"/><path d="M270 258h12v9h-12zM318 258h12v9h-12z" fill="#8fd8ff"/><path d="M352 278v-46" stroke-width="3"/><path d="M352 233h17v5h-17z" fill="#e3202c" stroke-width="1.500"/><path d="M352 238h17v5h-17z" fill="#fff" stroke-width="1.500"/>`;
  g+=`<path d="M500 196h112v18H500z" fill="#c3c9d8"/><path d="M506 184h100v12H506z" fill="#e4e7f0"/><path d="M512 184v-9h88v9" fill="#e3202c"/>`;for(const x of[494,618])g+=`<path d="M${x} 262v-74" stroke-width="3"/><path d="M${x-9} 180h18v11h-18z" fill="#fff6c4"/>`;
  g+=rumah(196,206)+rumah(222,196,'#3d7fc4')+rumah(394,238,'#3d7fc4')+rumah(418,250)+rumah(402,318)+rumah(214,330,'#d98a2b')+rumah(462,300,'#d98a2b')+pohon(372,330)+pohon(440,214)+pohon(560,60)+pohon(590,82)+pohon(610,46)+pohon(238,300);
  const J=TITIK.map(([x,y])=>[x*6.4,y*3.6]);const jalan=`M${J[0]}Q60 170 ${J[1]}Q170 40 ${J[2]}Q250 160 ${J[3]}Q400 200 ${J[4]}Q540 130 ${J[5]}`;
  return`<svg viewBox="0 0 640 360" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0h640v360H0z" fill="#7cc653"/><path d="M0 0h96q-26 40 2 84 24 46-16 92-28 26-82 24z" fill="#f2dc9c"/><path d="M0 0h66q-26 42 0 84 20 42-14 82-22 20-52 18z" fill="#3fb6ea"/><path d="M14 44q10-7 20 0t20 0M8 96q10-7 20 0t20 0M14 146q8-6 16 0t16 0" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/><path d="M392 0q-26 76 14 130 40 60-24 128-28 40-18 102" fill="none" stroke="#17131c" stroke-width="20"/><path d="M392 0q-26 76 14 130 40 60-24 128-28 40-18 102" fill="none" stroke="#4fc0f0" stroke-width="14"/><path d="M400 44h112q16 60-6 140H410q-22-70-10-140z" fill="#6f9a66"/><path d="${jalan}" fill="none" stroke="#17131c" stroke-width="15" stroke-linecap="round"/><path d="${jalan}" fill="none" stroke="#f4e2b8" stroke-width="10" stroke-linecap="round"/><g stroke="#17131c" stroke-width="2.200" stroke-linejoin="round">${g}</g></svg>`};
$('cp-peta').innerHTML=PETA()+C.LAWAN.map((o,i)=>`<button class="tk2" data-nav data-lw="${i}" style="left:${TITIK[i][0]}%;top:${TITIK[i][1]}%"></button>`).join('');
function kepala(){const t=C.tim(s);for(const e of $$('.ckep'))e.innerHTML=`${crest(t)}<span><b>${t.name}</b><small>Rating ${t.rtg}</small></span><em>${KOIN}${rp(s.uang)}</em>`;return t}
function petaPaint(){/* gambar lapangan lawan yang disorot dimuat dari sekarang, supaya siap saat Tanding ditekan */if(TK.siapkan)TK.siapkan(C.LAWAN[pilih].lap);const t=kepala(),n=s.menang.filter(Boolean).length;$('cp-judul').textContent=n<C.LAWAN.length?`Season 1: ${C.SEASON}`:`Raja Tarkam ${C.SEASON}`;
  $$('[data-lw]').forEach((e,i)=>{const o=C.LAWAN[i],w=s.menang[i]>0,fo=e.classList.contains('f');e.className='tk2'+(fo?' f':'')+(w?' beres':'')+(i===pilih?' sel':'');e.innerHTML=crest(o)+(w?'<u><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.500l4.500 4.500L19 7.500"/></svg></u>':'');e.setAttribute('aria-label',`${o.name}, ${o.tempat}${w?', sudah dikalahkan':''}`)});
  const o=C.LAWAN[pilih];
  $('cp-info').innerHTML=`<div class="ci1" style="--a:${o.a}">${crest(o)}<span><b>${o.name}</b><small>${o.tempat}</small><small>${['Pagi','Sore','Malam'][o.time]}, ${o.rule?'pakai wasit':'tanpa wasit'}</small></span></div><p>${o.ket} <b>${TK.LAPANGAN[o.lap].efek}</b></p><div class="ci2"><span><b>${o.rtg}</b>Rating lawan</span><span><b>${t.rtg}</b>Rating kita</span><span><b>${rp(C.hadiah(s,pilih))}</b>Hadiah</span></div><div class="ci5"><b>Passive skill kita</b>${s.aktif.length?s.aktif.map(k=>`<span><img src="${badge(k)}" alt="">${TK.PERKS[k].n}</span>`).join(''):'<span>Belum ada yang aktif</span>'}</div><div class="ci4"><b>Pemain andalan</b>${o.squad.slice(0,11).sort((x,y)=>y.rtg-x.rtg).slice(0,3).map(q=>`<span><i style="background:${q.id?o.a:o.gk}">${TK.face(q,o,{crop:1})}</i><u>${q.rtg}</u>${q.name}</span>`).join('')}</div>`;
  $('b-cmain').textContent=s.menang[pilih]?'Tanding ulang':'Tanding';}
function hapusPaint(){$('b-chapus').textContent=hapus?'Yakin? Ketuk lagi':'Tim baru';$('b-chapus').classList.toggle('yakin',!!hapus)}
function peta(i=C.sekarang(s)){laga=null;hapus=0;pilih=i;petaPaint();show('peta');focus(i,false)}
function sorot(i){if(i===pilih)return;pilih=i;petaPaint()}
// ---------- skuad ----------
const angka=q=>`<div>${TK.STATS.slice(0,5).map(([k,,n])=>`<span>${n}<b>${q.st[k]}</b></span>`).join('')}</div>`;
function skuad(){hapus=0;hapusPaint();const t=kepala(),L=[...t.squad,...C.sisa(s)];$('ck-isi').innerHTML=L.map((q,i)=>{const r=s.skuad.find(x=>x.k===q.k).r,p=r>=C.MAKS?100:Math.round(q.xp/C.biaya(r)*100);return({0:'<h3>Pemain inti</h3>',11:'<h3>Cadangan</h3>',14:'<h3>Tidak dibawa</h3>'}[i]||'')+`<div class="kp2" data-nav><i style="background:${q.id?t.a:t.gk}">${TK.face(q,t,{crop:1})}</i><span><b>${q.num} ${q.name}</b><small>${C.POSN[q.pos]}, ${q.julukan}</small>${q.sewa?`<small class="sw">Sewa, sisa ${q.sewa} laga</small>`:`<s title="XP"><u style="width:${p}%"></u></s>`}</span><em>${q.rtg}</em>${angka(q)}</div>`}).join('');
  $('ck-n').textContent=`Pemain yang turun dapat XP penuh, yang lain setengahnya. XP menaikkan rating sampai ${C.MAKS}.`;show('skuad');$('ck-isi').scrollTop=0;focus(items().indexOf($('b-ckembali')),false)}
// ---------- passive skill ----------
function skillPaint(){kepala();const n=s.aktif.length;$$('.psk').forEach(e=>{const k=e.dataset.ps,P=TK.PERKS[k],a=s.aktif.includes(k),m=s.pasif.includes(k);e.className='psk'+(a?' aktif':'')+(k===ps?' sel':'')+(e.classList.contains('f')?' f':'');e.setAttribute('aria-pressed',a);e.innerHTML=`<img src="${badge(k)}" alt=""><span><b>${P.n}</b><small>${P.t}</small><em>${a?'Aktif':m?'Tidak aktif':KOIN+rp(C.PASIF[k])}</em></span>`});
  const b=$('b-cpasif'),a=s.aktif.includes(ps),m=s.pasif.includes(ps),penuh=m&&!a&&n>=C.AKTIF,h=C.PASIF[ps];b.textContent=a?'Matikan':penuh?`Sudah ${C.AKTIF} aktif`:m?'Aktifkan':s.uang<h?'Uang kurang':`Beli ${rp(h)}`;b.disabled=penuh||!m&&s.uang<h;$('cs-n').textContent=`Aktif ${n} dari ${C.AKTIF}, berlaku sepanjang laga`}
$('cs-isi').innerHTML=Object.keys(C.PASIF).map(k=>`<button class="psk" data-nav data-ps="${k}"></button>`).join('');
function skill(){ps=s.aktif[0]||Object.keys(C.PASIF).find(k=>!s.pasif.includes(k))||'baja';skillPaint();show('cskill');focus(items().findIndex(e=>e.dataset.ps===ps),false)}
function pakai(){const beli=!s.pasif.includes(ps);if(!(beli?C.beliPasif(s,ps):C.aktifkan(s,ps))){skillPaint();return au.tick()}simpan();beli?au.coin():au.tick();skillPaint();if(beli)focus(items().findIndex(e=>e.dataset.ps===ps),false)}
// ---------- bursa ----------
function bursaPaint(baru){const t=kepala(),L=C.pasar(s);if(!L.some(d=>d.k===orang))orang=(L.find(d=>!d.milik)||L[0]).k;
  if(baru)$('cu-isi').innerHTML=L.map(d=>`<button class="kp2 bu" data-nav data-or="${d.k}"></button>`).join('');
  $$('.bu').forEach(e=>{const d=L.find(d=>d.k===e.dataset.or),q=d.q;e.className='kp2 bu'+(d.k===orang?' sel':'')+(d.milik?' milik':'')+(e.classList.contains('f')?' f':'');e.innerHTML=`<i style="background:${q.id?t.a:t.gk}">${TK.face(q,t,{crop:1})}</i><span><b>${q.name}</b><small>${C.POSN[q.pos]}, ${d.tipe}</small><small class="${d.milik||d.sisa?'sw':'hg'}">${d.milik?'Sudah di timmu':d.sisa?`Sewa, sisa ${d.sisa} laga`:KOIN+rp(d.beli)}</small></span><em>${q.rtg}</em>${angka(q)}`});
  const d=L.find(d=>d.k===orang),b=$('b-cbeli'),w=$('b-csewa');$('cu-t').innerHTML=`<b>${d.q.name}, ${d.q.julukan}.</b> ${d.ket}`;$('cu-n').textContent=C.pasar(s).length<C.BURSA.length?'Kalahkan tim lain, pemain baru datang':'Semua pemain sudah datang';
  b.textContent=d.milik?'Sudah di timmu':`Beli ${rp(d.beli)}`;b.disabled=d.milik||s.uang<d.beli;w.textContent=`Sewa ${C.SEWA} laga ${rp(d.sewa)}`;w.disabled=d.milik||!!d.sisa||s.uang<d.sewa}
function bursa(){orang='';bursaPaint(1);show('cbursa');$('cu-isi').scrollTop=0;focus(items().findIndex(e=>e.dataset.or===orang),false)}
function ajak(sewa){if(!C.ajak(s,orang,sewa))return au.tick();simpan();au.coin();bursaPaint();focus(items().findIndex(e=>e.dataset.or===orang),false)}
// ---------- laga dan hasilnya ----------
function main(){const o=C.LAWAN[pilih];laga={i:pilih,tim:[C.tim(s),o],level:C.level(o.lv),rule:o.rule,W:{time:o.time,rain:Math.random()<.25},rep:null};tanding()}
// Dicatat begitu laga selesai, supaya hasilnya tidak hilang kalau browser ditutup
function catat(m,menang,bubar){if(!laga||laga.rep)return;const sq=laga.tim[0].squad,id=new Set([...m.p.filter(p=>p.team===0).map(p=>p.rid),...m.gone[0]]);laga.rep=C.hasil(s,{i:laga.i,menang,bubar,rusuh:m.riots,main:[...id].map(i=>sq[i].k)});simpan()}
function hasil(){const r=laga&&laga.rep;if(!r)return peta();const t=kepala();$('ch-j').textContent=r.juara?`Raja Tarkam ${C.SEASON}!`:r.menang?'Menang':'Kalah';$('ch-j').className=r.menang?'w':'';
  $('ch-a').innerHTML=`<span>${KOIN}<b>+${rp(r.uang)}</b>Uang</span>${r.denda?`<span class="min"><b>−${rp(r.denda)}</b>Denda rusuh</span>`:''}<span><b>+${rp(r.xp)}</b>XP</span><span><b>${r.rtg[0]===r.rtg[1]?r.rtg[1]:r.rtg[0]+' → '+r.rtg[1]}</b>Rating tim</span>`;
  $('ch-n').innerHTML=r.naik.length?r.naik.map(n=>{const q=t.squad.find(x=>x.k===n.k);return q?`<div><i style="background:${q.id?t.a:t.gk}">${TK.face(q,t,{crop:1})}</i><b>${q.name}</b><span>${n.dari} → ${n.ke}</span></div>`:''}).join(''):'<p>Belum ada pemain yang naik rating. XP mereka tetap tersimpan.</p>';
  if(r.habis.length)$('ch-n').innerHTML+=`<p>Masa sewa habis: ${r.habis.map(k=>C.DATA[k].name).join(', ')}.</p>`;
  $('ch-b').innerHTML=r.datang?`<span><b>${r.datang} pemain baru</b> datang ke bursa</span>`:'';$('ch-b').hidden=!r.datang;show('chasil');focus(0,false)}
// Pindah pilihan ke yang terdekat menurut letaknya di layar
function arah(c){const o=cur()&&cur().getBoundingClientRect();if(!o)return false;const X=c==='left'||c==='right',s=c==='left'||c==='up'?-1:1,cx=o.left+o.width/2,cy=o.top+o.height/2;let b=-1,v=1e9;items().forEach((e,i)=>{if(e.disabled||e.hidden)return;const r=e.getBoundingClientRect(),dx=r.left+r.width/2-cx,dy=r.top+r.height/2-cy,m=(X?dx:dy)*s,z=Math.abs(X?dy:dx);if(m<8||z>m*2.6+40)return;const k=m+z*1.7;if(k<v){v=k;b=i}});if(b>=0){focus(b);au.tick()}return true}
const LAYAR={cbaru:1,peta:1,skuad:1,chasil:1,cbursa:1,cskill:1};
return{
  buka(){s?peta():buat()},
  get laga(){return laga},get aktif(){return!!LAYAR[env.layar()]},lepas(){laga=null},catat,hasil,peta:()=>peta(laga?laga.i:undefined),
  ringkas(){return s?`${s.menang.filter(Boolean).length} dari ${C.LAWAN.length} lawan`:'Cerita baru'},
  klik(e){const j=e.target.closest('[data-js]'),l=e.target.closest('[data-lw]');if(j){draf.jersey=+j.dataset.js;focus(items().indexOf(j),false);baruPaint();au.tick();return true}
    if(l){const i=+l.dataset.lw;au.tick();sorot(i);focus(items().indexOf(l),false);return true}
    const o=e.target.closest('[data-or]'),k=e.target.closest('[data-ps]');
    // Yang sudah dibeli langsung diaktifkan atau dimatikan, yang lain hanya disorot
    if(k){ps=k.dataset.ps;focus(items().indexOf(k),false);if(s.pasif.includes(ps))pakai();else{skillPaint();au.tick()}return true}

    if(o){orang=o.dataset.or;focus(items().indexOf(o),false);bursaPaint();au.tick();return true}return false},
  sorot(){const e=cur();if(!e)return;if(e.dataset.ps&&e.dataset.ps!==ps){ps=e.dataset.ps;skillPaint();return}if(e.dataset.lw)sorot(+e.dataset.lw);else if(e.dataset.or&&e.dataset.or!==orang){orang=e.dataset.or;bursaPaint()}},
  act(a){if(a==='cacak'){let n;do n=C.NAMA[Math.floor(Math.random()*C.NAMA.length)];while(n===draf.nama);draf.nama=inp.value=n;baruPaint()}
    else if(a==='cmulai'){s=C.baru(draf.nama,draf.jersey);simpan();peta()}
    else if(a==='cmain')main();else if(a==='cskuad')skuad();else if(a==='cbursa')bursa();else if(a==='cskill')skill();else if(a==='cpasif')pakai();else if(a==='cbeli')ajak(false);else if(a==='csewa')ajak(true);else if(a==='chasil')hasil();else if(a==='cpeta')peta(!laga?pilih:laga.rep&&laga.rep.pertama?undefined:laga.i);
    else if(a==='chapus'){if(hapus){hapus=0;buat()}else{hapus=1;hapusPaint()}}else return false;return true},
  nav(c){const l=env.layar();if(!LAYAR[l])return false;if(c==='up'||c==='down'||c==='left'||c==='right')return arah(c);
    if(c==='ok'&&cur()&&cur().dataset.ps&&!s.pasif.includes(ps)){const b=$('b-cpasif');if(!b.disabled)focus(items().indexOf(b),false);au.tick();return true}
    if(c==='ok'&&cur()&&cur().dataset.or){const b=[$('b-cbeli'),$('b-csewa')].find(b=>!b.disabled);if(b&&!b.disabled)focus(items().indexOf(b),false);au.tick();return true}
    if(c==='ok'&&cur()&&cur().dataset.lw){focus(items().indexOf($('b-cmain')),false);au.tick();return true}
    if(c==='back'){if(l==='skuad'||l==='cbursa'||l==='cskill')peta(pilih);else if(l==='chasil')this.act('cpeta');else if(l==='cbaru'&&s)peta();else env.pulang();return true}return false},
  get state(){return s},set state(v){s=v},tim:()=>C.tim(s)}
};
