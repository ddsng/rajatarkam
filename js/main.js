// Penghubung: layar, HUD, kamera, tayangan ulang, dan putaran utama.
// Dibungkus fungsi, bukan blok { }: di Safari lama, fungsi di dalam blok paling luar tidak bisa melihat const di blok itu
(()=>{
const $=i=>document.getElementById(i),$$=(s,r=document)=>[...r.querySelectorAll(s)],T=THREE,calm=matchMedia('(prefers-reduced-motion:reduce)').matches,coarse=matchMedia('(pointer:coarse)').matches;let tch=coarse;
const {clamp,Match,audio:au,input:inp}=TK;
// ---------- pilihan ----------
const by=a=>a.map(x=>x.name);
const OPT={mode:{n:'Mode',v:['Vs Computer','2 Player','Watch']},lv:{n:'Difficulty',v:by(TK.LEVELS)},np:{n:'Lapangan',v:TK.SIZES.map(s=>`${s.n} lawan ${s.n}${s.cage?', kurungan':''}`)},min:{n:'Duration',v:TK.MINUTES.map(m=>m+' menit')},cam:{n:'Camera',v:['Siaran','Dekat','Tinggi']}};
// Dua lapangan yang bisa dipilih: 5 lawan 5 dan 11 lawan 11 (nomor urut di TK.SIZES)
const LAP=[1,3];
const S={mode:0,np:1,min:1,lv:1,cam:0,t0:0,t1:1,mute:0,getar:0,v:0};
try{const o=JSON.parse(localStorage.getItem('tarkam')||'{}');for(const k in S)if(Number.isInteger(o[k])&&o[k]>=0)S[k]=o[k]}catch{}
for(const k in OPT){const v=OPT[k].v;if(S[k]>=(typeof v==='function'?v():v).length)S[k]=0}if(!LAP.includes(S.np))S.np=S.np===0?1:3;/* kamera bawaan sekarang Siaran, pilihan lama dikembalikan sekali */if(S.v<2){S.cam=0;S.v=2}S.t0%=TK.TEAMS.length;S.t1%=TK.TEAMS.length;if(S.t0===S.t1)S.t1=(S.t0+1)%TK.TEAMS.length;
// solo: menu Fighting, baku hantam tanpa laga. Semua sebelas pemain bisa dipilih, jadi memakai lapangan besar.
let solo=false;/* CR = laga mode Challenge yang sedang disiapkan atau dimainkan */const CR=()=>CU&&CU.laga,TM=t=>CR()?CR().tim[t]:TK.TEAMS[S['t'+(ON.balik?1-t:t)]]/* online: di layar Pemain 2 timnya sendiri yang nomor satu */,SZ=()=>TK.SIZES[solo||CR()?3:S.np],N=()=>SZ().n;let CU=null,/* ON = main online, diisi oleh online.js */ON={aktif:false,main:false,awal:null,balik:false};
const save=()=>{try{localStorage.setItem('tarkam',JSON.stringify(S))}catch{}};
const crest=t=>TK.GAMBAR.lambang[t.id]?`<svg viewBox="0 0 64 74" aria-hidden="true"><image href="${TK.GAMBAR.lambang[t.id]}" x="-3" y="2" width="70" height="70"/></svg>`:`<svg viewBox="0 0 64 74" aria-hidden="true"><path d="M32 2 60 11v28c0 17-13 27-28 33C17 66 4 56 4 39V11z" fill="${t.b}" stroke="#1d1416" stroke-width="2"/><path d="M32 7 55 14.500v24C55 53 44 61 32 66.500 20 61 9 53 9 38.500v-24z" fill="${t.a}"/>${t.style==='garis'?`<path d="M23 10v51l5 4V9zM36 9v56l5-4V10z" fill="${t.b}"/>`:t.style==='selempang'?`<path d="M9 20 53 49l-5 6L9 31z" fill="${t.b}"/>`:`<path d="M9 42 32 30l23 12c0 5-2 9-5 13L32 45 14 55c-3-4-5-8-5-13z" fill="${t.b}"/>`}<circle cx="32" cy="31" r="14.500" fill="#fff" stroke="#1d1416" stroke-width="2"/><text x="32" y="38.200" text-anchor="middle" font-family="Dela Gothic One,Impact,sans-serif" font-size="20" fill="#1d1416">${t.name[0]}</text></svg>`;
const rowIn=k=>`<span>${OPT[k].n}</span><div><button class="st" data-d="-1" tabindex="-1" aria-label="${OPT[k].n} sebelumnya">‹</button><output></output><button class="st" data-d="1" tabindex="-1" aria-label="${OPT[k].n} berikutnya">›</button></div>`;
// Setelan laga: semua pilihan langsung terlihat dan bisa diketuk
const IS={lv:['#ff7a6b','<path d="M13 2c1 5-5 7-5 13a7 7 0 0 0 14 0c0-3-1.500-5-3-7-.5 2-1.500 3-3 3.500C16.500 8 16 4.500 13 2z" transform="translate(-3 1)"/>'],min:['#8fd8ff','<circle cx="12" cy="13.500" r="8"/><path d="M12 9v4.500l3 2M9.500 2.500h5"/>'],cam:['#8be39a','<path d="M2.500 7.500h12v10h-12zM14.500 11l7-3.500v10l-7-3.500z"/>']};
const setRow=k=>`<div class="set" data-nav data-k="${k}" role="group" aria-label="${OPT[k].n}" style="--c:${IS[k][0]}"><span class="sn"><svg viewBox="0 0 24 24" aria-hidden="true">${IS[k][1]}</svg>${OPT[k].n}</span><div class="op">${OPT[k].v.map((v,i)=>`<button data-v="${i}" tabindex="-1">${v.replace(' menit','<i> menit</i>')}</button>`).join('')}</div></div>`;
$('rows').innerHTML=['lv','min'].map(setRow).join('');$('p-cam').innerHTML=setRow('cam');$('lvf').innerHTML=rowIn('lv');
// Kartu lapangan memakai foto dari dalam game
$('lp').innerHTML=LAP.map(i=>[TK.SIZES[i],i]).map(([s,i])=>`<button class="lp" data-nav data-np="${i}"><img src="img/lapangan-${i}.jpg" alt="" width="480" height="270" draggable="false"><b>${s.n} lawan ${s.n}</b><small>${s.cage?'Street ball':'Rumput'}, ${s.L} × ${s.W} m</small></button>`).join('');
const PDI='<path d="M14 26h20c7 0 11 6 11 13 0 5-6 7-9 3l-3-4H15l-3 4c-3 4-9 2-9-3 0-7 4-13 11-13z"/><path class="d" d="M15 29v7M11.500 32.500h7M31 32.500h.1M36 32.500h.1"/>';
$('ml').innerHTML=[['Satu pemain melawan komputer',`<svg viewBox="0 0 104 60" aria-hidden="true"><g transform="translate(0 -6)">${PDI}</g><path d="M60 10h38v28H60zM72 48h14M79 38v10"/><path class="d" d="M71 21v4M87 21v4M72 31h14"/></svg>`],['Dua orang di satu layar',`<svg viewBox="0 0 104 60" aria-hidden="true"><g transform="translate(0 -6)">${PDI}</g><g class="b" transform="translate(56 -6)">${PDI}</g></svg>`],['Komputer lawan komputer','<svg viewBox="0 0 104 60" aria-hidden="true"><path d="M8 30c12-17 28-24 44-24s32 7 44 24C84 47 68 54 52 54S20 47 8 30z"/><circle class="b" cx="52" cy="30" r="13"/><path class="d" d="M52 30h.1"/></svg>']].map(([t,g],i)=>`<button class="mo" data-nav data-mo="${i}">${g}<b>${OPT.mode.v[i]}</b><small>${t}</small></button>`).join('');
// Kartu tim di layar awal. Angkanya rata-rata pemain selain kiper.
const TS=TK.TEAMS.map(t=>{const q=t.squad.slice(1,11).map(TK.stats);return q[0].map(([n],i)=>[n,Math.round(q.reduce((s,r)=>s+r[i][1],0)/q.length)])});
// Kartu tim: lambang besar, lima angka, dan satu kalimat keunggulan. Angka tertinggi di antara tiga tim diberi warna.
const kartu=TK.TEAMS.map((t,i)=>`<div class="tc" data-tm="${i}" style="--a:${t.a};--b:${t.b}"><span class="lam">${crest(t)}</span><span class="nm"><b>${t.name}</b><small>${t.gaya}</small><em>${t.rtg}<i>Rating</i></em></span><span class="s4">${TS[i].map(([n,v],j)=>`<span${v===Math.max(...TS.map(x=>x[j][1]))?` class="${n==='Temper'?'panas':'top'}"`:''}><b>${v}</b>${n}</span>`).join('')}</span><span class="ung"><b>${t.perk.n}</b>${t.perk.r}</span></div>`).join('');
$('tc').innerHTML=[0,1].map(t=>`<div class="sisi${t?' r':''}" data-nav data-sd="${t}" role="group"><b class="tag"></b><div class="rel">${kartu}</div><button class="ro" data-ro="-1" tabindex="-1" aria-label="Tim sebelumnya">‹</button><button class="ro r" data-ro="1" tabindex="-1" aria-label="Tim berikutnya">›</button></div>`).join('<b class="vs" aria-hidden="true">VS</b>');
// Dua roda tim, kiri dan kanan. at = posisi sekarang, to = tujuan, keduanya tanpa batas supaya bisa diputar terus.
const roda=[0,1].map(t=>({t,el:$$('.rel')[t],at:0,to:0,v:0,on:false,last:0,drag:null,moved:false})),NT=TK.TEAMS.length;
const wrap=d=>((d+NT/2)%NT+NT)%NT-NT/2;
// Memilih tim yang sedang dipakai sisi lain berarti bertukar tim
function team(t,i){const a='t'+t,b='t'+(1-t);if(S[a]===i)return;if(S[b]===i)S[b]=S[a];S[a]=i;save();paint();au.tick();redo(650)}
const rollBy=(t,d)=>team(t,(S['t'+t]+d+NT)%NT);
function rollPlace(q){$$('.tc',q.el).forEach((e,i)=>{const d=wrap(i-q.at);e.style.visibility=Math.abs(d)<.995?'':'hidden';e.style.transform=`translateX(${(d*101).toFixed(1)}%) rotateY(${(d*-32).toFixed(1)}deg)`})}
function rollGo(q){if(calm){q.at=q.to;q.v=0;return rollPlace(q)}if(q.on)return;q.on=true;q.last=performance.now();
  const f=now=>{let t=Math.min(.05,(now-q.last)/1000);q.last=now;const was=Math.round(q.at);
    if(!q.drag)for(;t>0;t-=.008){const h=Math.min(t,.008);q.v+=((q.to-q.at)*95-q.v*15)*h;q.at+=q.v*h}
    if(Math.round(q.at)!==was&&Math.abs(q.to-q.at)>.6)au.tick();
    if(!q.drag&&Math.abs(q.to-q.at)<.002&&Math.abs(q.v)<.02){q.at=q.to;q.v=0;q.on=false;return rollPlace(q)}rollPlace(q);requestAnimationFrame(f)};requestAnimationFrame(f)}
// Geser dengan jari atau mouse. Geseran cepat ikut menentukan tim tujuan.
for(const q of roda){q.el.onpointerdown=e=>{if(e.button)return;focus(q.t,false);q.moved=false;q.drag={id:e.pointerId,x:e.clientX,at:q.at,px:e.clientX,t:e.timeStamp,v:0}};
  addEventListener('pointermove',e=>{const g=q.drag;if(!g||g.id!==e.pointerId)return;const dx=e.clientX-g.x;if(!q.moved&&Math.abs(dx)<9)return;if(!q.moved){q.moved=true;rollGo(q)}
    const cw=q.el.offsetWidth,u=Math.max(1,e.timeStamp-g.t);g.v=g.v*.6+(g.px-e.clientX)/u*1000/cw*.4;g.px=e.clientX;g.t=e.timeStamp;q.at=g.at-dx/cw;if(calm)rollPlace(q)});
  const end=e=>{const g=q.drag;if(!g||g.id!==e.pointerId)return;q.drag=null;if(!q.moved)return;q.moved=false;q.v=clamp(g.v,-9,9);q.last=performance.now();const k=Math.round(clamp(q.at+clamp(g.v*.16,-.45,.45),g.at-1,g.at+1));q.to=k;team(q.t,(k%NT+NT)%NT);rollGo(q)};
  addEventListener('pointerup',end);addEventListener('pointercancel',end)}
$$('.ro').forEach(b=>b.onclick=()=>{au.wake();const t=+b.closest('.sisi').dataset.sd;focus(t,false);rollBy(t,+b.dataset.ro)});
// Kiri dan kanan memutar tim, atas dan bawah pindah sisi. Saat berdua, tiap pemain memutar sisinya sendiri dengan alatnya sendiri.
function menuNav(c,by=-1){const go=items().indexOf($('b-main')),to=i=>{focus(i);au.tick();return true},duo=S.mode===1;if(c==='back')return false;
  const lr=c==='left'||c==='right';if(duo&&lr&&idx<2){rollBy(by<0?0:inp.pads().length>1?Math.min(by,1):1,c==='left'?-1:1);return true}
  if(c==='prev'||c==='next')return to(c==='prev'?0:1);if(idx<2){if(lr){rollBy(idx,c==='left'?-1:1);return true}if(c==='ok'||c==='down')return to(idx||duo?go:1);return c==='up'?idx?to(0):true:false}
  return c==='up'?to(1):false}
const vals=k=>{const v=OPT[k].v;return typeof v==='function'?v():v};
function paint(){
  for(const k in OPT){$$(`[data-k="${k}"] output`).forEach(e=>e.textContent=vals(k)[S[k]]);$$(`.set[data-k="${k}"] [data-v]`).forEach((e,i)=>{e.classList.toggle('sel',i===S[k]);e.setAttribute('aria-pressed',i===S[k])})}
  $$('.lp').forEach(e=>{const y=+e.dataset.np===S.np;e.classList.toggle('sel',y);e.setAttribute('aria-pressed',y)});$('mo-t').textContent=solo?'Fighting':TK.DEMO?'Demo':'Kick Off';$('me-t').textContent=OPT.mode.v[S.mode];$('lvf').hidden=!solo||S.mode===1;$('b-main').textContent=!solo?'Lanjut':S.mode===2?'Mulai':'Lanjut';
  const o=TK.TEAMS[S.t1],mn=TK.TEAMS[S.t0];
  roda.forEach(q=>{const i=S['t'+q.t],e=q.el.parentElement,n=S.mode===2?'Computer '+(q.t+1):q.t&&!S.mode?'Computer':'Player '+(q.t+1);q.to+=wrap(i-q.to);e.firstElementChild.textContent=n;e.setAttribute('aria-label',n+': '+TK.TEAMS[i].name);$$('.tc',e).forEach((c,k)=>{c.classList.toggle('sel',k===i);c.setAttribute('aria-hidden',k!==i)});rollGo(q)});
  $('mx').innerHTML=`<span>${crest(mn)}${mn.name}</span><i>lawan</i><span>${crest(o)}${o.name}</span>`;
  {const b=$('b-suara'),t=S.mute?'Suara mati, ketuk untuk menyalakan':'Suara menyala, ketuk untuk mematikan';b.classList.toggle('mt',!!S.mute);b.title=t;b.setAttribute('aria-label',t)}
  {const b=$('b-getar'),t=S.getar?'Getar mati, ketuk untuk menyalakan':'Getar menyala, ketuk untuk mematikan';b.hidden=!bisaGetar||!tch;b.classList.toggle('mt',!!S.getar);b.title=t;b.setAttribute('aria-label',t)}note();
}
const needPad=()=>S.mode===1&&!inp.pads().length;
function note(k=cur()&&(cur().dataset.np?'np':cur().dataset.k)){
  const p=inp.pads().length;let s='';
  if(k==='lv')s=['Lawan lambat bereaksi, cocok untuk pemula.','Lawan seimbang.','Lawan cepat dan jarang salah.'][S.lv];else if(k==='min')s=`90 menit laga dipadatkan jadi ${TK.MINUTES[S.min]} menit. Jam berhenti saat bola keluar, lalu ada waktu tambahan.`;else if(k==='np')s=SZ().cage?`Street ball dalam kurungan ${SZ().L} × ${SZ().W} m. Bola memantul di pagar dan tidak pernah keluar.`:`Lapangan rumput ${SZ().L} × ${SZ().W} m untuk ${N()} orang per tim.`;else if(cur()&&cur().id==='b-strategi')s=`Formasi ${TM(0).name}: ${T4.name(lineup(TM(0)))}.`;
  {const i=cur()&&cur().dataset.mo;$('mo-n').textContent=i!=='1'?'':p>1?'Pemain 1 memakai controller pertama, pemain 2 controller kedua.':p?'Pemain 1 memakai keyboard, pemain 2 memakai controller.':'Mode ini butuh minimal satu controller. Sambungkan lalu tekan tombol apa saja.'}
  $('note').textContent=s}
// ---------- adegan ----------
// Kalau pengaturan terbaik ditolak browser, dicoba lagi yang paling ringan
const R=(()=>{try{return new T.WebGLRenderer({canvas:$('c'),antialias:true,powerPreference:'high-performance'})}catch{try{return new T.WebGLRenderer({canvas:$('c')})}catch{throw Error('WEBGL')}}})();TK.unggah=t=>R.initTexture(t);$('c').addEventListener('webglcontextrestored',()=>TK.atlasUlang());R.shadowMap.enabled=true;R.shadowMap.type=T.PCFShadowMap;R.setPixelRatio(Math.min(devicePixelRatio||1,coarse?1.5:2));
const scene=new T.Scene(),cam=new T.PerspectiveCamera(34,1,1.5,600),world=new TK.World(scene),act=new TK.Actors(scene),fview=new TK.FightView(scene);let F=null,fres=null;
if(coarse)world.sun.shadow.mapSize.set(1024,1024);let vw=1,vh=1;let ubah=false,rasio=R.getPixelRatio();const ukur=()=>{vw=innerWidth;vh=innerHeight;const c=R.domElement,w=Math.floor(vw*rasio),h=Math.floor(vh*rasio);if(c.width!==w||c.height!==h||R.getPixelRatio()!==rasio){R.setDrawingBufferSize(vw,vh,rasio)}cam.aspect=vw/vh},fit=()=>{ubah=true};addEventListener('resize',fit);ukur();
let m,screen='home',demo=true,time=0,look=new T.Vector3(),cpos=new T.Vector3(0,20,40),shake=0,amp=1,freeze=0,slowT=0,stepK=0,wkey='',rec=[],replay=null,skipKO=0;
const HUM=()=>[S.mode<2,S.mode===1];
const src=i=>{const p=inp.pads();if(S.mode!==1)return{kb:i===0,pads:i===0?p:[]};if(p.length>1)return{kb:i===0,pads:[p[i]]};return i===0?{kb:true,pads:[]}:{kb:false,pads:p}};
// Waktu dan cuaca diundi. Undian di menu dipakai untuk laga berikutnya, jadi latarnya sudah termuat saat kick-off.
let W={time:Math.floor(Math.random()*3),rain:Math.random()<.35},fresh=true;const roll=()=>{W={time:(W.time+1+Math.floor(Math.random()*2))%3,rain:Math.random()<.35}};
function make(isDemo){
  demo=isDemo;F=null;fres=null;fview.hide();const O=!isDemo&&ON.awal,n=N(),size=SZ(),teams=[TM(0),TM(1)],cr=CR(),surface=cr?TK.LAPANGAN[teams[1].lap]:TK.DEMO?TK.LAPANGAN.inpres:TK.surface(size);
  m=new Match({size,surface,rain:W.rain,shift:!isDemo,skills:isDemo?undefined:O?O.skills:SKL,teams,orang:O?[true,true]:undefined,lineups:O?O.lineups:[S.mode===2||!isDemo?lineup(TM(0)):T4.cpu(teams[0],n),S.mode===0||isDemo?T4.cpu(teams[1],n):lineup(TM(1))],minutes:isDemo?10:cr?4:O?O.minutes:TK.MINUTES[S.min],level:!isDemo&&cr?cr.level:TK.LEVELS[isDemo?1:S.lv],humans:isDemo?[false,false]:HUM(),adu:!isDemo,beda:cr?TK.Cerita.BEDA:0,emit:on});m.rate/=TK.PACE;if(O&&!O.tuan)ON.siapkanLaga(m);const KT=ON.balik?TK.kits(teams[1],teams[0]).reverse():TK.kits(...teams);
  const k=[size.id,surface.id,W.time,teams[0].id,teams[0].a,teams[0].b,teams[1].id,O&&!O.tuan?O.id:''].join();if(k!==wkey){wkey=k;world.build({size,surface,teams:KT.map((k,i)=>({...teams[i],a:k.a,b:k.b})),turf:m.turf,time:TK.TIMES[W.time].id,puddles:m.puddles,boxD:m.boxD,boxW:m.boxW});m0=m.puddles;m1=m.turf}else{m.puddles=m0;m.turf=m1}world.wet(m.wet)
  world.arena(false);kabar=isDemo?null:new TK.Kabar(m);kom=isDemo?null:new TK.Komentar(m,(k,n)=>au.komen(k,n));const ks=KT;act.build(m,ks,surface.dust);jt=null;act.jatuh(null);[0,1].forEach(i=>{$('k'+i).innerHTML=crest(teams[i]);const P=$('sc').parentElement.style;P.setProperty('--a'+i,ks[i].a);P.setProperty('--t'+i,TK.lum(ks[i].a)>.55?'#17131c':'#ffffff');$('n'+i).innerHTML=`<em>${teams[i].name.replace(' ','<br>')}</em><dfn>${teams[i].code}</dfn>`});mkits=ks;$('w0').dataset.h='Player '+(ON.balik?2:1);
  rec=[];replay=null;hudScore();if(isDemo){m.clock=5;for(let i=0;i<200;i++)m.step(1/60)}
}
let kabar=null,kom=null,duel=null,m0=[],m1=[],mkits,deb;
const redo=(ms=130)=>{clearTimeout(deb);deb=setTimeout(()=>{if(roda.some(q=>q.on||q.drag))redo(150);else if(demo)make(true)},ms)};
// ---------- kejadian laga ----------
let callT=0,kt='',jw='',jwT=-9;
// Pop up kabar di kiri atas: hanya isi keputusannya, tanpa alasan wasit
const say=(s,d=2.4)=>{const c=$('call');c.textContent=s;c.className='on';callT=d},besar=s=>s[0].toUpperCase()+s.slice(1),kecil1=s=>s[0].toLowerCase()+s.slice(1);
const big=(a,b,sm)=>{const e=$('big');$('hud').classList.toggle('bare',!!a);if(!a){e.classList.remove('on');return}e.textContent=a;e.className='on'+(sm?' sm':'');if(b){const s=document.createElement('small');s.textContent=b;e.append(s)}};
const LBL={throw:'Lemparan ke dalam',corner:'Tendangan sudut',goalkick:'Tendangan gawang',freekick:'Tendangan bebas',penalty:'Penalti'};
const kapow=(t,a)=>{shake=Math.max(shake,t);amp=a};
const near=(x,z)=>act.puff(x,z,5);
// Cut-in wajah: pita miring dengan garis kecepatan, dipakai saat gol
let cutH=0,nd=0,jt=null;
const lines=ms=>{const e=$('sl');e.classList.add('on');clearTimeout(e.t);e.t=setTimeout(()=>e.classList.remove('on'),ms)};
// kecil: pita kecil di pojok kanan atas untuk skill, supaya lapangan tidak tertutup
function cut(p,title,sub,ms=900,kecil=false){const t=m.o.teams[p.team],e=$('cut');e.innerHTML=`<div class="band" style="--a:${t.a}"><div class="zip"></div>${TK.face(p.q,t)}<p><b></b><small></small></p></div>`;$$('b',e)[0].textContent=title;$$('small',e)[0].textContent=sub;e.className=kecil?'kc':p.team?'r':'';void e.offsetWidth;e.classList.add('on');clearTimeout(cutH);cutH=setTimeout(()=>e.classList.remove('on'),ms);}
// Handsball dan offside disebut pelakunya, karena tendangan bebasnya sendiri tidak menjelaskan apa-apa
const sebut=d=>{const n=/^(tangan|offside)$/.test(d.k)&&!d.gol&&d.p&&(d.k==='tangan'?'Handsball ':'Offside ')+d.p.name;if(n)say(m.time-jwT<.05?`${n}, ${kecil1(jw)}`:n,3)};
function on(e,d){
  if(ON.main&&ON.awal.tuan&&!demo)ON.kejadian(e,d);
  if(kom&&!demo)kom.on(e,d);
  if(kabar&&!demo)kabar.on(e,d);
  if(!demo){if(e==='kartu')hatiWasit('marah',3.5);if(e==='riot'||e==='sapi'||e==='seruduk')hatiWasit('kaget',5);if(e==='sah'&&d.k==='offside')act.bam(m.ref.x,2.1,m.ref.z,'OFFSIDE!',0,1.1);sabda(e,d)}
  if(e==='kick'){near(d.x,d.z);if(!demo){au.kick(d.v);if(d.shot)au.cheer(.32,2);buzz(d.t,.5+Math.min(.5,d.v/60),160)}
    if(d.cross&&m.human[d.t])say('Umpan silang! Tekan tembak untuk menyundul',1.7)}
  if(e==='weather'&&!demo){if(d.rain){au.thunder();if(!calm)world.fl=.5;say('Tiba-tiba hujan! Lapangan licin, bola meluncur lebih jauh',3.6)}else say('Hujan reda, lapangan mulai kering',3)}
  if(e==='usir')act.usir(d.p,d.g);
  if(e==='sub'){act.tukar(d.p,mkits,d.g);if(!demo&&(d.g||!m.human[d.t]))say(`${m.o.teams[d.t].name}: ${d.p.name} masuk, ${d.out} keluar`,2.6)}
  if(e==='evade'&&!demo){say(d.fast?`${d.q.name} cuma menendang angin!`:`${d.p.name} melompati sleding ${d.q.name}!`,1.7);au.cheer(.4,1.5)}
  if(e==='plan'&&!demo){const n=m.o.teams[d.t].name;say(d.k==='belakang'?`${n} parkir bus!`:d.k==='depan'?`${n} total attack, semua mengejar bola!`:d.k==='serang'?`${n} mulai keluar menyerang`:`${n} menumpuk pemain di belakang`,3)}
  if(e==='limp'&&!demo&&!m.human[d.q.team]&&m.phase!=='riot')say(`${d.q.name} mulai pincang`,2);
  if(e==='injury'&&!demo){au.cheer(.4,2);if(d.nanti)say(`${d.name} cedera, ${d.nanti} siap masuk begitu bola keluar`,2.8);else if(d.out||!m.human[d.p.team])say(d.out?`${d.name} ditandu keluar.${d.sub?' '+d.sub+' masuk':m.human[d.p.team]?'':' Timnya kurang orang!'}`:`${d.name} cedera, tapi tetap main sambil pincang`,3.2)}
  // Pingsan: benturan, lalu petugas tandu masuk begitu bola keluar
  if(e==='pingsan'){act.bam(d.q.x,2,d.q.z,'PINGSAN!',0,1.15);act.puff(d.q.x,d.q.z,16,1.5);if(!demo){au.boom(26);au.cheer(.8,3);world.cheer=1;kapow(.3,1);buzz(d.q.team,1,300);say(`${d.q.name} pingsan! Rekan setimnya makin panas`,3.2)}}
  if(e==='kena'){act.bam(d.q.x,1.1,d.q.z,'DUK!',d.q.dmg,.7);if(!demo){au.punch();if(m.human[d.p.team]||m.human[d.q.team])say(`${d.q.name} kena sleding, tapi bola tetap dijaga`,1.7)}}
  if(e==='bangun'&&!demo)say(`${d.p.name} dipaksa bangun, timnya kehabisan pemain`,2.6);
  if(e==='wall'){act.puff(d.x,d.z,4,.7);if(!demo)au.wall(d.v)}
  if(e==='mow'){act.bam(d.q.x,1.4,d.q.z,'BRAK!',d.q.dmg,1.1);act.puff(d.q.x,d.q.z,14,1.4);if(!demo){au.boom(28);kapow(.3,1)}}
  if(e==='power'&&d.k==='mbah')act.ring(-m.dir[d.t]*m.hx,.06,0,6,true,TK.POWERS.mbah.c);else if(e==='power')act.ring(d.p.x,.06,d.p.z,d.k==='petir'?TK.PETIR:4,true,TK.POWERS[d.k].c);
  if(e==='sambar'){act.petir(d.q.x,d.q.z);act.bam(d.q.x,1.5,d.q.z,'JEDER!',d.q.dmg,.9);act.puff(d.q.x,d.q.z,14,1.5);if(!demo)buzz(d.q.team,1,300)}
  if(e==='mbah')act.mbahPop(d.x,d.y,d.z);
  if(e==='land'&&!demo){act.puff(d.x,d.z,10,1.2);act.ring(d.x,.06,d.z,2,true,'#35b6ff')}
  if(!demo){const W=d&&TK.POWERS[d.k],key=()=>tch?'Ketuk gambarnya':'Tekan '+slotKey(d.t)[d.i];
    if(e==='siap'){const h=m.human[d.t];if(h)au.ready();say(h?`${W.n} siap! ${key()}`:`Awas, ${W.n} ${m.o.teams[d.t].name} sudah siap`,h?2.6:1.8);buzz(d.t,.5,140)}
    if(e==='nope'&&d.w!=='tunggu'&&m.human[d.t])say({isi:`${W&&W.n} baru terisi ${Math.floor((m.isi[d.t][d.i]||0)*100)}%`,jauh:'Tidak ada lawan di dalam lingkaran petir',mati:'Skill ini dipakai saat bola bergulir, tendangan bebas, atau tendangan sudut',lawan:'Super tackle dipakai saat lawan memegang bola',kiper:'Bola sudah di tangan kiper',jarak:`Bola terlalu jauh. Super tackle sampai ${TK.SUPER} meter`,sudah:'Mbah masih menjaga gawang'}[d.w]||`${W.n} dipakai saat membawa bola`,1.8);
    if(e==='power'){const w=m.o.teams[d.t];au.power(d.k);au.cheer(.8,3);world.cheer=1;kapow(.3,1);freeze=.12;if(d.k==='petir'&&!calm)world.fl=.28;if(d.k==='mbah')say(m.human[d.t]?`Mbah menjaga gawang ${TK.MBAH} detik`:`Mbah menjaga gawang ${w.name}`,2.6);else cut(d.p,W.n,`${d.p.name}, ${w.name}`,1300,true);buzz(d.t,1,350)}
    if(e==='tahan'){au.boom(24);au.cheer(.7,2.5);kapow(.25,.9);act.bam(d.p.x,1.6,d.p.z,'DUNG!',0);say(`Naga dihentikan ${d.p.name}!`,2.2)}
    if(e==='naga'){au.roar();au.boom(36);lines(450);kapow(.45,1.2)}
    if(e==='mbah'){au.mbah();au.cheer(1,4);world.cheer=1.2;kapow(.4,1);freeze=.35;say(`Dipantulkan Mbah! Gawang ${m.o.teams[d.t].name} selamat`,3);[0,1].forEach(t=>buzz(t,.8,300))}}
  // Goal kick: lingkaran di rumput menandai tempat bola akan jatuh
  if(e==='jatuh'&&!demo&&m.human[d.p.team])jt={...d,at:m.time};
  if(e==='dash'){act.puff(d.p.x,d.p.z,7,1);if(!demo&&(m.ctrl[d.p.team]===d.p||m.b.owner===d.p))au.dash(m.human[d.p.team]?1:.5)}
  // Merebut bola: jejak dash, lalu benturan saat bola lepas
  if(e==='lunge'){act.puff(d.p.x,d.p.z,8,1.1);if(!demo&&m.human[d.p.team]){au.dash(.9);buzz(d.p.team,.3,70)}}
  if(e==='lewat'){act.puff(d.p.x,d.p.z,6,1);if(!demo&&(m.human[d.p.team]||m.human[d.q.team])){au.dash(.8);au.cheer(.35,1.4);say(`${d.p.name} melewati ${d.q.name}!`,1.5)}}
  if(e==='swing'&&!demo)au.ayun(.5);
  if(!demo){if(e==='stage'){say(d.z===1?'Suasana mulai panas':m.riots?'Hati-hati, laga hampir dihentikan!':'Hati-hati, warga hampir turun ke lapangan!',2.4);au.cheer(.5,3);world.cheer=.6}
    if(e==='hard'){act.bam(d.q.x,1.2,d.q.z,'BRUK!',d.q.dmg);au.punch();kapow(.18,.8);say(`Hajar terus! ${d.p.name} menjatuhkan ${d.q.name}`,1.8)}
    if(e==='invade'){au.cheer(.85,5);world.cheer=1;say(m.human[d.p.team]&&d.p===m.ctrl[d.p.team]?`Penonton turun mengejar ${d.p.name}. Lari!`:`Penonton turun mengejar ${d.p.name}!`,3.4)}
    if(e==='riot'){const n=d.t>=0?m.o.teams[d.t].name:'';au.whistle(3);au.riot();world.cheer=1.5;kapow(.6,1);big(...{pride:['Rusuh!',`${n} tidak terima dan mengajak ribut`],kurang:['Pemain kurang!',`${n} tinggal ${d.t>=0?m.mates(d.t).length:0} orang dan mengajak ribut`]}[d.sebab]||[m.bubar?'Rusuh lagi!':'Rusuh!',`Warga mencari ${d.p.name}, biang keroknya`]);setTimeout(()=>big(''),2300);[0,1].forEach(t=>buzz(t,1,700))}
    if(e==='calm'){au.whistle(2);say(`Pak RT melerai, bola untuk ${m.o.teams[d.t].name}. Kalau rusuh lagi, laga dihentikan!`,4.2)}
    if(e==='keras'){const n=m.o.teams[d.t].name;say(d.both?'Kedua tim main keras, meter kerusuhan cepat naik!':d.def>0?`${n} tertinggal dan mulai main keras`:`${n} mulai main keras`,2.8);au.cheer(.4,2)}
    // Siasat lawan: main bola atau cari ribut
    if(e==='siasat'){const n=m.o.teams[d.t].name;if(d.k==='ribut'||d.a)say(d.k==='bola'?`${n} kembali fokus main bola`:d.def>0?`${n} tertinggal dan mulai cari ribut!`:`${n} kalah kelas, mereka mau menang lewat pertarungan`,3.4);else say(`${n} yakin menang lewat pertandingan`,2.6)}
    if(e==='panas'&&(m.ctrl[d.p.team]===d.p||d.q.S.tmp>=75))say(`${d.q.name} terpancing emosi!`,1.8)}
  if(e==='fanhit'){act.bam(d.x,1.75,d.z,'PLAK!',d.q.dmg);act.puff(d.x,d.z,10,1.2);if(!demo){au.punch();kapow(.2,.9);buzz(d.q.team,.9,240);if(m.phase!=='riot')say(`${d.q.name} kena bogem penonton`,2.4)}}
  if(e==='punch'){act.bam(d.x,1.75,d.z,'DUAK!',d.q.dmg,1.2);act.puff(d.x,d.z,12,1.3);if(!demo){au.punch();au.cheer(.7,2.5);world.cheer=.9;kapow(.28,1.2);freeze=.09;buzz(d.p.team,.9,180);buzz(d.q.team,1,260);const V='menendang';if(m.phase!=='riot')say(d.fan?`${d.p.name} ${V} penonton!`:`${d.p.name} ${V} ${d.q.name}!`,3.2)}}
  if(e==='tackle'&&d.p){act.ring(d.x,.45,d.z,1.5,false,'#ffffff');act.ring(d.x,.05,d.z,2,true,'#ffd84a');act.puff(d.x,d.z,9,1.2)}
  if(e==='bounce')act.puff(d.x,d.z,3,.7);if(e==='slide'){act.puff(d.x,d.z,16,1.5);if(!demo&&(m.human[d.p.team]||m.b.owner&&m.human[m.b.owner.team]&&Math.hypot(d.x-m.b.x,d.z-m.b.z)<5)){au.slide();kapow(.1,.5)}}
  if(e==='goal'){world.cheer=1.2;world.hitNet(Math.sign(m.b.x)*(m.hx+1.5),m.b.y,m.b.z,Math.hypot(m.b.vx,m.b.vz))}if(demo)return;
  // Wasit amatir: pelanggaran yang lolos, kartu kuning, dan kartu merah yang jarang keluar
  if(e==='buta'){au.cheer(.7,2.6);world.cheer=.8;protes('buta',d.q,d.q.team,.9)}
  // Keputusan yang sengaja diselewengkan. Seruan wasit muncul di atas kepalanya.
  if(e==='curang'){const n=m.o.teams[d.t].name,P=d.pen?' Penalti pula!':'',r=m.ref,seru={offside:'OFFSIDE!',goalkick:'OUT!',lemparan:'OUT!',lama:`+${d.n}`,singkat:`+${d.n}`}[d.k];if(seru)act.bam(r.x,2.1,r.z,seru,0,1.1);/* salah kecil seperti lemparan ke dalam cukup pesannya saja */if(d.w>.5){au.cheer(.75,3);world.cheer=1;kapow(.16,.8);buzz(d.t,.6,180)}
    const k={corner:'salah_corner',goalkick:'salah_goalkick',lemparan:'salah_lemparan',golkotor:'golkotor_'+d.a}[d.k]||(d.anulir?'anulir_'+d.k:d.k);sebut(d);protes(k,[d.p,d.q].find(p=>p&&p.team===d.t),d.t,d.anulir?1.6:d.w,d)}
  // Keputusan yang kebetulan benar
  if(e==='sah')sebut(d)
  if(e==='anulir'){au.whistle(2);kapow(.3,1);big('Gol dianulir!',{offside:'Offside',tangan:'Handsball',langgar:'Pelanggaran'}[d.anulir]);world.hitNet(Math.sign(m.b.x)*(m.hx+1.5),m.b.y,m.b.z,Math.hypot(m.b.vx,m.b.vz));setTimeout(()=>{if(!replay)big('')},2900);buzz(d.team,1,400)}
  // Wasit ditendang
  if(e==='wasit'){act.bam(d.x,1.75,d.z,'DUAK!',0,1.4);act.puff(d.x,d.z,18,1.6);act.ring(d.x,.06,d.z,3.2,true,'#ffd21f');au.punch();au.boom(30);au.cheer(1,4);world.cheer=1.4;kapow(.4,1.3);lines(420);freeze=.12;buzz(d.p.team,1,350);say(d.cedera?`${d.p.name} menendang wasit sampai cedera! Tandu dipanggil`:`${d.p.name} menendang wasit! Semua bebas sampai ia bangun`,3.6)}
  if(e==='tanpaWasit'){au.cheer(.9,4);world.cheer=1.2;say('Wasit dibawa pulang. Laga lanjut tanpa wasit!',3)}
  if(e==='celetuk')balon(d.p,TK.celetuk(d.setuju),3.2)
  // Sapi lepas
  if(e==='sapi'){au.moo();au.cheer(.7,3);world.cheer=.9;say('Ada sapi masuk lapangan! Awas yang bawa bola',3.4)}
  if(e==='seruduk'){act.bam(d.x,1.5,d.z,'SRUDUK!',d.q.dmg,1.25);act.puff(d.x,d.z,20,1.7);au.punch();au.boom(32);au.moo(1.25);au.cheer(1,3.5);world.cheer=1.3;kapow(.36,1.2);lines(380);freeze=.08;buzz(d.q.team,1,320);say(`${d.q.name} diseruduk sapi!`,2.6);if(m.awas()&&Math.random()<.6)protes('sapi',d.q,d.q.team,.5)}
  if(e==='kartu'){act.kartu(m.ref.x,m.ref.z,d.merah);au.cheer(d.takut||d.merah?.9:.5,3);if(d.takut||d.merah)world.cheer=1;kt=`kartu ${d.merah?'merah':'kuning'} untuk ${d.p.name}`;if(d.wasit){say(besar(kt),2.6);if(m.phase!=='play')kt=''}/* kartu yang salah dipertanyakan oleh yang dirugikan */const kk=d.wasit?0:d.takut?'kuning_lupa':d.merah?d.harus<2&&d.n<2&&'merah_iseng':d.harus>1?'kuning_ringan':d.harus<1&&'kuning_iseng',o=/iseng/.test(kk)?d.p:d.q;if(kk&&o)protes(kk,o,o.team,1.1)}
  if(e==='tambahan'){au.whistle(1);say(`Waktu tambahan ${d.n} menit`,2.6)}
  if(e==='buang')say(`${d.p.name} membuang bola keluar supaya temannya bisa diurus`,2.6);
  if(e==='restart'){const L=`${LBL[d.type]} untuk ${m.o.teams[d.team].name}`;if(m.awas()){au.whistle(1);jw=kt?`${besar(kt.replace(' untuk',''))}, ${kecil1(L)}`:L;jwT=m.time;say(jw,kt?3.2:2.4)}else say(L,2.4);kt=''}
  if(e==='foul'){au.whistle(d.pen?2:1);buzz(d.p.team,.8,200)}
  // Sleding kena: gerak lambat sesaat, tanah beterbangan, dan lawan terpelanting
  if(e==='tackle'&&d.sl&&d.q){act.puff(d.x,d.z,26,2);act.ring(d.x,.06,d.z,3.4,true,'#c98d4e');if(m.human[d.t]||m.human[d.q.team]){if(!calm){slowT=.75;lines(500)}au.boom(26);au.cheer(.6,2.4);world.cheer=1;kapow(.34,1.2);say(m.human[d.t]?`Sleding telak ${d.p.name}!`:`${d.q.name} disleding ${d.p.name}!`,1.8)}}
  if(e==='tackle'){if(d.q)act.bam(d.x,d.sl?2.7:1.1,d.z,d.sl?'SIKAT!':'BRUK!',d.q.dmg,d.sl?1:.8);au.kick(12);buzz(d.t,.6,120);if(m.human[d.t]){kapow(.14,.6);freeze=.05}}
  if(e==='save'){au.cheer(.42,2);say(`${d.p.name} ${d.held?'menangkap bola':d.slip?'gagal menahan bola!':'menepis bola!'}`,1.6);world.cheer=.5}
  if(e==='post'){au.post();au.cheer(.5,2.2);say('Kena tiang!',1.8);world.cheer=.6}
  if(e==='goal'){au.whistle(1);au.goal();kapow(.5,1);hudScore();world.cfT=9;setTimeout(()=>{if(m.phase==='goal'&&screen==='play')cut(d.og?d.by:d.p,d.og?'Aduh, bunuh diri!':'GOOOOL!',d.og?`${d.by.name}, menit ${d.min}`:`${d.p.name}, menit ${d.min}`,2400)},350);buzz(d.team,1,500)}
  // Adu penalti kalau seri
  if(e==='adu'){au.whistle(3);au.cheer(.8,4);world.cheer=1;$('cut').classList.remove('on');cpos.set(0,14,m.hz+10);big('Adu penalti!',`Skor ${m.score.join(' – ')}. Lima tendangan tiap tim`);setTimeout(()=>big(''),2000)}
  if(e==='aduSiap'){au.whistle(1);const sk=tch&&inp.seen!=='pad'?'Shoot':inp.seen==='pad'?'B':'K';say(m.human[d.t]?`Giliran ${d.p.name}. Tahan kiri atau kanan, lalu ${sk}`:m.human[1-d.t]?`${d.p.name} menendang. Tahan kiri atau kanan untuk menebak arahnya`:`Giliran ${d.p.name}, ${m.o.teams[d.t].name}`,4)}
  if(e==='aduHasil'){const n=m.o.teams[d.t].name;if(d.ok){world.cheer=1.2;world.hitNet(m.hx+1.5,m.b.y,m.b.z,Math.hypot(m.b.vx,m.b.vz));au.goal();kapow(.4,1);buzz(d.t,1,350)}else{au.cheer(.7,3);world.cheer=.8;buzz(1-d.t,1,300)}
    say(d.ok?`Masuk! ${d.p.name} mencetak penalti untuk ${n}`:`Gagal! Tendangan ${d.p.name} tidak masuk`,2.4);if(d.juara>=0){au.whistle(3);world.cheer=1.5;setTimeout(()=>{big('Menang!',`${m.o.teams[d.juara].name}, adu penalti ${d.s.join(' – ')}`);setTimeout(()=>big(''),2300)},900)}}
  if(e==='half'){au.whistle(2);setTimeout(()=>{if(m.phase==='half')show('pause','half')},700)}
  if(e==='bubar'){au.whistle(3);if(!demo){big('Laga bubar!',ON.main?'Skor terakhir yang dipakai':'Pemenangnya ditentukan lewat pertarungan');setTimeout(()=>{big('');show('pause','bubar')},1700)}}
  if(e==='over'){au.whistle(3);au.cheer(.7,5);setTimeout(()=>show('pause','over'),1100)}
}
// Getar HP: hanya untuk pemain layar sentuh. Pola dalam milidetik (getar, jeda, getar). iPhone belum menyediakan fitur ini di browser
const bisaGetar=typeof navigator.vibrate==='function';let getarAt=0,getarK=0;
const getar=(p,k=0)=>{if(!bisaGetar||!tch||S.getar||inp.seen==='pad'||document.hidden)return;const t=performance.now(),d=Array.isArray(p)?p.reduce((a,b)=>a+b):p;/* getar kecil tidak memotong getar besar yang sedang berjalan */if(t<getarAt&&k<getarK)return;getarAt=t+d;getarK=k;try{navigator.vibrate(p)}catch{}};
const buzz=(t,a,ms)=>{if(!m.human[t])return;inp.rumble(src(t),a,ms);if(t===0)getar(ms>=600?[90,50,90,50,220]:ms>=500?[60,40,60,40,160]:ms>=300?[40,30,Math.round(ms*.4*a)]:Math.round(clamp(ms*a*.32,15,90)),ms>=300?3:a>.7?2:1)};
function hudScore(){$('sc').innerHTML=`<u>${m.score[0]}</u><q>vs</q><u>${m.score[1]}</u>`}
// ---------- layar ----------
let idx=0,kind='pause';
const inGame=()=>screen==='play'||screen==='fight';
const items=()=>inGame()?[]:$$('[data-nav]',$(screen)).filter(e=>!e.hidden),cur=()=>items()[idx];
function focus(i,scroll=true){const a=items();if(!a.length)return;idx=(i+a.length)%a.length;$$('.f').forEach(e=>e.classList.remove('f'));a[idx].classList.add('f');if(scroll)a[idx].scrollIntoView({block:'nearest'});if(screen==='setup'||screen==='mode')note();if(CU&&CU.aktif)CU.sorot();if(screen==='pick'&&cur().dataset.f&&+cur().dataset.f!==pk.s){pk.s=+cur().dataset.f;pickStar()}}
function show(s,k){if(s==='pause'&&/^(half|over|bubar|fover)$/.test(k))big('');/* tulisan besar tidak boleh menutupi kotak hasil */
  if(s==='home'&&CU)$('h-cs').textContent=CU.ringkas();
  if(k&&demo)return;screen=s;if(s!=='play')document.body.classList.remove('padu','pkiper');$$('.screen').forEach(e=>e.classList.toggle('on',e.id===s));$('hud').hidden=s!=='play';$('fh').hidden=s!=='fight';tbMode(s==='fight'?'fight':'att');lyDrag=null;if(s!=='layout')lyClean();if(s!=='play'&&s!=='pause')runSet(false);if(s!=='play'){PW[0]=PW[1]=null;$('g0').hidden=$('g1').hidden=true}touchUI();if(s==='pause')stats(k);if(!inGame())focus(s==='setup'?LAP.indexOf(S.np):s==='menu'?0:s==='mode'?S.mode:s==='home'?Math.max(0,items().indexOf($(TK.DEMO&&homeAt===1?['h-kick','h-dua','h-tonton'][S.mode]:['h-challenge','h-kick','h-fight','h-control'][homeAt]))):0,false);if(s==='controls')setCt(ctab<0?inp.pads().length?1:tch?0:2:ctab);if(s==='tactic')$('tactic').scrollTop=0;if(s==='setup')$('setup').scrollTop=0;if(inGame())$$('.f').forEach(e=>e.classList.remove('f'));if(document.activeElement)document.activeElement.blur()}
// Tulisan tombol sentuh mengikuti keadaan: menyerang, bertahan, atau baku hantam
// Tombol tiap slot skill. Pemain 2 selalu memakai controller.
const SLOT=['through','skill2'],padKey=t=>S.mode===1&&t===1||inp.seen==='pad',slotKey=t=>padKey(t)?['Y','LB']:['I','O'];
const TBL={edit:{through:'Skill 1',skill2:'Skill 2',jump:'Kick',lob:'Lob',shoot:'Shoot',pass:'Pass',sprint:'Run'},att:{through:'1',skill2:'2',jump:'Kick',lob:'Lob',shoot:'Shoot',pass:'Pass',sprint:'Run'},def:{through:'1',skill2:'2',jump:'Kick',lob:'Slide',shoot:'Tackle',pass:'',sprint:'Run'},fight:{lob:'Special',through:'Ultimate',shoot:'Kick',pass:'Punch',sprint:'Guard'}};
// Gambar kepalan tangan dan kaki untuk tombol pukul dan tendang
const ICO={Terjang:'<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M25 7h11l-.8 14c0 3.4 2 5 5.600 6.600 4.400 2 6.700 3.600 6.700 7.800V39H22c-1.700 0-2.500-1.200-2.100-2.900.5-2.800 3.800-6 4.300-10.900z"/><path d="M43 38.500v-3.500M39 38.500v-4.500"/><path class="sy" d="M25 28C14 30 5 26 1.500 17c3 1.500 5.500 2 8 1.800C6 16.500 3.500 13 2.800 8.500c3.500 2.800 6.700 4 10 4.200C11 10.500 9.800 7.500 10 4c4 6 9 9.500 15.500 11z"/><path d="M9.500 18.800c3.500 1.400 7 1.700 10.500 1M12.800 12.700c2.500 1.600 5 2.400 7.700 2.600"/></svg>',Punch:'<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="14" y="35" width="22" height="9" rx="2"/><path d="M9 20h30v9a9 9 0 0 1-9 9H18a9 9 0 0 1-9-9z"/><rect x="8" y="9" width="8.5" height="17" rx="4.2"/><rect x="16" y="6" width="8.5" height="20" rx="4.2"/><rect x="24" y="6.5" width="8.5" height="19.5" rx="4.2"/><rect x="32" y="9.5" width="8" height="16.5" rx="4"/><rect x="6" y="23" width="23" height="8.5" rx="4.2"/></svg>',
  Kick:'<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M13 4h14l-1 17c0 4 3 6 8 8 6 2.5 10 4.5 10 9.5V41H8c-2 0-3-1.5-2.6-3.5C6 34 11 30 12 24z"/><path d="M38.5 40.5v-4M33.5 40.5v-5.5M28.5 40.5v-5" /></svg>'};
let tbM='',tbAt=0;
function tbMode(k){if(k===tbM)return;tbM=k;tbAt=performance.now();$$('#tb button').forEach(b=>{const n=b.dataset.t,x=TBL[k][n];b.dataset.v='';if(k==='edit')b.classList.remove('full','siap','isi');b.hidden=x===undefined;b.classList.toggle('off',x==='');if(n==='sprint'&&k!=='fight')b.innerHTML='Run<small></small>';else if(x){const g=ICO[n==='jump'?'Terjang':x];if(g)b.innerHTML=g;else b.textContent=x}if(x&&n!=='sprint')b.setAttribute('aria-label',x)});runSet(!!inp.touch.b.sprint)}
// Run di layar sentuh: sekali ketuk menyala, ketuk lagi mati
function runSet(v){inp.touch.b.sprint=v?1:0;const b=$$('#tb [data-t=sprint]')[0];b.classList.toggle('on',v);if(tbM==='fight')b.removeAttribute('aria-pressed');else{b.setAttribute('aria-pressed',v);if(b.lastElementChild)b.lastElementChild.textContent=v?'On':'Off'}}
// Tombol sentuh muncul di HP dan tablet, dan menyingkir kalau controller tersambung
function touchUI(){if(S.mode!==1&&inp.pads().length&&inp.touch.b.sprint)runSet(false);const ed=screen==='layout';$('touch').hidden=!(ed||inGame()&&tch&&m.human[0]&&!(S.mode!==1&&inp.pads().length));document.body.classList.toggle('edit',ed);document.body.classList.toggle('touch',tch);document.body.classList.toggle('brawl',screen==='fight'||ed&&lyM==='f');applyLy()}
// ---------- posisi dan ukuran tombol sentuh ----------
// Yang disimpan hanya geseran dari letak bawaan (bagian dari lebar dan tinggi layar) dan ukurannya, terpisah untuk laga dan Fighting.
let lyM='m',lyS='shoot',lyDrag=null,LY={m:{},f:{}};
try{const o=JSON.parse(localStorage.getItem('tarkam-tombol')||'{}');for(const k of['m','f'])for(const n of['stick','jump','lob','through','skill2','shoot','pass','sprint']){const q=o[k]&&o[k][n];if(Array.isArray(q)&&q.length===3&&q.every(Number.isFinite))LY[k][n]=[clamp(q[0],-1,1),clamp(q[1],-1,1),clamp(q[2],.6,1.8)]}}catch{}
const lySave=()=>{try{localStorage.setItem('tarkam-tombol',JSON.stringify(LY))}catch{}},lyEl=n=>n==='stick'?$('stick'):$$(`#tb [data-t=${n}]`)[0],lyAll=()=>[...$$('#tb button').filter(b=>!b.hidden).map(b=>b.dataset.t),'stick'],
  lyKey=()=>screen==='layout'?lyM:screen==='fight'?'f':'m',lyGet=(n,k=lyKey())=>LY[k][n]||[0,0,1];
// Tombol selalu dijaga utuh di dalam layar dan di bawah papan skor. Stik tetap di wilayah jempol kiri.
function applyLy(only){if($('touch').hidden)return;for(const n of only?[only]:lyAll()){const e=lyEl(n);if(n==='stick'&&e.classList.contains('on'))continue;e.style.translate='none';e.style.scale='1';const[dx,dy,s]=lyGet(n);if(!dx&&!dy&&s===1)continue;
    const r=e.getBoundingClientRect();if(!r.width)continue;const h=e.offsetWidth/2*s+5,z=n==='stick'?$('sz').getBoundingClientRect():{left:0,right:vw,top:58,bottom:vh},x=r.left+r.width/2,y=r.top+r.height/2,X=clamp(x+dx*vw,z.left+h,Math.max(z.left+h,z.right-h)),Y=clamp(y+dy*vh,z.top+h,Math.max(z.top+h,z.bottom-h));
    e.style.translate=`${(X-x).toFixed(1)}px ${(Y-y).toFixed(1)}px`;e.style.scale=s;if(screen==='layout')LY[lyM][n]=[(X-x)/vw,(Y-y)/vh,s]}}
addEventListener('resize',()=>applyLy());
function lyPaint(){const N=lyAll();if(!N.includes(lyS))lyS='shoot';const nm=lyS==='stick'?'Stik gerak':TBL[lyM==='f'?'fight':'edit'][lyS],pc=v=>Math.round(v*100)+'%',C=N.map(n=>{const e=lyEl(n),r=e.getBoundingClientRect();return[n,r.left+r.width/2,r.top+r.height/2,r.width/2]});
  const bad=new Set();C.forEach((a,i)=>C.slice(i+1).forEach(b=>{if(Math.hypot(a[1]-b[1],a[2]-b[2])<a[3]+b[3]-3){bad.add(a[0]);bad.add(b[0])}}));for(const n of N){const e=lyEl(n);e.classList.toggle('pilih',n===lyS);e.classList.toggle('tumpuk',bad.has(n))}
  $('ly-w').textContent=nm;$('ly-1').textContent=pc(lyGet(lyS)[2]);$('ly-A').textContent=pc(N.reduce((s,n)=>s+lyGet(n)[2],0)/N.length);$('ly-n').textContent=bad.size?'Ada tombol yang bertumpuk.':'Geser tombol dengan jari.';for(const k of['m','f']){$('ly-'+k).classList.toggle('sel',k===lyM);$('ly-'+k).setAttribute('aria-pressed',k===lyM)}}
function lyClean(){for(const e of[...$$('#tb button'),$('stick')])e.classList.remove('pilih','tumpuk')}
function lyMode(k){lyM=k;tbMode(k==='f'?'fight':'edit');touchUI();lyPaint()}
function lySize(all,d){for(const n of all?lyAll():[lyS]){const q=lyGet(n);LY[lyM][n]=[q[0],q[1],clamp(Math.round((q[2]+d*.1)*10)/10,.6,1.8)]}applyLy();lySave();lyPaint();au.tick()}
$('touch').addEventListener('pointerdown',e=>{if(screen!=='layout'||lyDrag)return;const t=e.target.closest('#tb button,#stick');if(!t)return;e.stopPropagation();e.preventDefault();lyS=t.dataset.t||'stick';lyDrag={id:e.pointerId,x:e.clientX,y:e.clientY,q:lyGet(lyS)};try{t.setPointerCapture(e.pointerId)}catch{}lyPaint()},true);
addEventListener('pointermove',e=>{const g=lyDrag;if(!g||g.id!==e.pointerId)return;LY[lyM][lyS]=[g.q[0]+(e.clientX-g.x)/vw,g.q[1]+(e.clientY-g.y)/vh,g.q[2]];applyLy(lyS);lyPaint()});
for(const n of['pointerup','pointercancel'])addEventListener(n,e=>{if(lyDrag&&lyDrag.id===e.pointerId){lyDrag=null;lySave()}});
addEventListener('pointerdown',e=>{if(e.pointerType==='touch'&&!tch){tch=true;touchUI();padTxt()}},true);
for(const n of['contextmenu','gesturestart','dblclick'])document.addEventListener(n,e=>e.preventDefault());
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(m&&m.human[0])pause();au.sleep()}else if(au.opened)au.wake()});
// Suara dibuka pada sentuhan pertama di mana pun. Sentuhan baru dihitung browser saat jari diangkat, jadi pointerdown saja tidak cukup.
let sndOff=false;for(const e of['pointerdown','pointerup','touchend','click','keydown'])addEventListener(e,()=>{if(e==='pointerdown'||e==='keydown')sndOff=au.state!=='running';au.wake()},{capture:true,passive:true});
// Layar penuh. Di HP Android sekalian dikunci mendatar. iPhone tidak punya fitur ini untuk situs, jadi diberi petunjuk layar utama.
const root=document.documentElement,fsOn=()=>!!(document.fullscreenElement||document.webkitFullscreenElement),fsCan=!!((document.fullscreenEnabled||document.webkitFullscreenEnabled)&&(root.requestFullscreen||root.webkitRequestFullscreen)),
  iph=/iPhone|iPod/.test(navigator.userAgent),alone=navigator.standalone===true||matchMedia('(display-mode:standalone),(display-mode:fullscreen)').matches&&!fsOn();
async function fsTgl(){if(!fsCan)return iph?show('iosfs'):undefined;
  try{if(fsOn())await(document.exitFullscreen||document.webkitExitFullscreen).call(document);else{await(root.requestFullscreen||root.webkitRequestFullscreen).call(root,{navigationUI:'hide'});if(coarse&&window.screen.orientation&&window.screen.orientation.lock)await window.screen.orientation.lock('landscape')}}catch{}}
const fsTxt=()=>{const b=$('b-penuh'),t=fsOn()?'Keluar layar penuh':'Layar penuh';b.classList.toggle('mt',fsOn());b.title=t;b.setAttribute('aria-label',t)};fsTxt();
$('b-penuh').hidden=alone||!fsCan&&!iph;$('b-putar').hidden=!(fsCan&&coarse&&window.screen.orientation&&window.screen.orientation.lock);$('b-putar').onclick=e=>{e.stopPropagation();if(!fsOn())fsTgl();else window.screen.orientation.lock('landscape').catch(()=>{})};
for(const e of['fullscreenchange','webkitfullscreenchange'])document.addEventListener(e,fsTxt);
// HP dan tablet hanya dimainkan mendatar: saat tegak, laga dijeda dan muncul petunjuk memutar layar
const tall=matchMedia('(orientation:portrait) and (pointer:coarse)'),turn=()=>{$('turn').hidden=!tall.matches;if(tall.matches&&m&&m.human[0])pause()};tall.addEventListener?tall.addEventListener('change',turn):tall.addListener(turn);turn();
// Gambar dan warna tiap pilihan di menu jeda, segaya dengan baris Camera
const PI={resume:['#ff7a6b','<path d="M7 4.500v15l12.500-7.500z"/>'],swap:['#ffb35c','<path d="M4 8.500h13M13 4.500l4 4-4 4M20 16H7M11 12l-4 4 4 4" fill="none"/>'],tactic:['#8fd8ff','<rect x="3.500" y="3" width="17" height="18" rx="2"/><path d="M12 7.500h.01M8 12h.01M16 12h.01M12 16.500h.01" stroke-width="3.600"/>'],again:['#ffd21f','<path d="M19.500 12a7.500 7.500 0 1 1-2.400-5.500M19.500 3v5h-5" fill="none"/>'],setup:['#c9a8ff','<path d="M3 7.500h18M3 16.500h18" fill="none"/><circle cx="9" cy="7.500" r="3"/><circle cx="15.500" cy="16.500" r="3"/>'],quit:['#ffc0d4','<path d="M3.500 11.500 12 4l8.500 7.500M6 10v10h12V10" /><path d="M10 20v-5.500h4V20"/>']};PI.next=PI.osiap=PI.okom=PI.resume;
// Atas dan bawah berpindah ke pilihan terdekat menurut letaknya, karena menunya dua kolom
function jedaNav(c){if(c!=='up'&&c!=='down')return false;const a=items(),o=cur()&&cur().getBoundingClientRect();if(!o)return false;const s=c==='up'?-1:1,x=o.left+o.width/2;let b=-1,v=1e9;
  a.forEach((e,i)=>{const r=e.getBoundingClientRect(),dy=(r.top+r.height/2-o.top-o.height/2)*s,dx=Math.max(0,r.left-x,x-r.right);if(dy>6&&dy*3+dx<v){v=dy*3+dx;b=i}});focus(b<0?c==='up'?a.length-1:0:b);au.tick();return true}
function stats(k='pause'){
  // Pemain sendiri yang paling parah bisa diganti dari sini
  inj=m.p.filter(p=>m.human[p.team]&&!p.gk&&!p.ko&&!m.nunggu(p)&&(p.inj||p.hp<45)&&m.left(p.team)>0).sort((a,b)=>a.hp-b.hp)[0]||null;
  if(m.adu)inj=null;const TB=m.adu?[]:[...(inj?[['swap',`Ganti ${inj.name}`,`Health ${Math.round(inj.hp)}%, ${m.best(inj.team).name} masuk`]]:[]),['tactic','Ubah formasi']];
  // Setelah laga selesai hanya hasil dan menu besar yang tampil
  const end=/^(over|bubar|fover)$/.test(k);$('pause').classList.toggle('end',end);$('pause').classList.toggle('duel',k==='fover');kind=k;$('vs').classList.remove('on');$('cut').classList.remove('on');const t=m.o.teams,[a,b]=m.score;
  $('p-title').textContent=ON.main&&ON.judul(k)||(k==='half'?'Turun minum':'Jeda');$('p-title').hidden=end;$('p-goals').hidden=end;$('p-cam').hidden=!/^(pause|half)$/.test(k);$('p-cam').firstElementChild.hidden=$('p-cam').hidden;paint();
  const J=k==='fover'?fres.w:m.adu?m.adu.juara:a>b?0:a<b?1:-1,kalah=J>=0&&m.human[1-J]&&!m.human[J];$('p-sub').textContent=k==='fpause'?'Berantem dijeda.':solo?'':k==='bubar'?sebabnya():k==='over'&&J>=0?`${t[J].name} menang lewat pertandingan`:k==='fover'?`${t[J].name} menang lewat pertarungan`:'';
  if(ON.main)$('p-sub').textContent=ON.sub(k,/^(over|bubar)$/.test(k)&&J>=0?`${t[J].name} menang${k==='bubar'?', laga bubar':' lewat pertandingan'}`:'');
  // Hasil akhir: hanya angka. Skor pemenang diberi warna
  const baris=(n,x,y)=>`<b class="${x>y?'w':''}">${x}</b><span>${n}</span><b class="${y>x?'w':''}">${y}</b>`;
  $('p-score').innerHTML=end?`<div>${crest(t[0])}${t[0].name}</div><i></i><div>${crest(t[1])}${t[1].name}</div>${solo?'':baris('Pertandingan',a,b)+(m.adu&&m.adu.juara>=0?baris('Penalti',...m.adu.s):'')}${k==='fover'?baris('Pertarungan',...fres.ko):''}`:`<div>${crest(t[0])}${t[0].name}</div><strong>${a} – ${b}${m.adu?`<small>Penalti ${m.adu.s.join(' – ')}</small>`:''}</strong><div>${crest(t[1])}${t[1].name}</div>`;
  $('p-goals').innerHTML=[0,1].map(i=>`<div>${m.goals.filter(g=>g.team===i).map(g=>`<p>${(g.og?g.by.name+' (bunuh diri)':g.p.name)} ${g.min}′</p>`).join('')}</div>`).join('');
  const cr=CR();if(cr){/* kalah lewat gol masih bisa menantang berantem, jadi hasilnya dicatat setelah dipilih */if(k==='over'&&!kalah)CU.catat(m,J===0,false);if(k==='fover')CU.catat(m,fres.w===0,true)}
  $('p-nav').innerHTML=(ON.main?ON.menu(k,TB):cr&&k==='pause'?[['resume','Lanjutkan'],...TB,['quit','Kembali ke peta','Laga ini tidak dihitung']]:cr&&k==='bubar'?[['fight','Pilih jagoan'],['chasil','Menyerah']]:cr&&k==='over'&&kalah?[['fight','Balas lewat pertarungan'],['chasil','Terima kekalahan']]:cr&&/^f?over$/.test(k)?[['chasil','Lanjut']]:k==='half'?[['next','Mulai babak kedua'],...TB]:k==='bubar'?[['fight',m.human[0]||m.human[1]?'Pilih jagoan':'Tonton baku hantam'],['quit','Menu utama']]:k==='fpause'?[['resume','Lanjut berantem'],['quit','Menu utama']]:k==='fover'&&solo?[['again','Berantem lagi'],['teams','Ganti tim'],['quit','Menu utama']]:k==='fover'?[['again','Laga baru'],['setup','Ubah laga'],['quit','Menu utama']]:k==='over'&&kalah?[['fight','Balas lewat pertarungan'],['again','Tanding ulang'],['setup','Ubah laga'],['quit','Menu utama']]:k==='over'?[['again','Tanding ulang'],['fight',m.human[0]||m.human[1]?'Baku hantam':'Tonton baku hantam'],['setup','Ubah laga'],['quit','Menu utama']]:[['resume','Lanjutkan'],...TB,['again','Ulang dari awal'],['setup','Ubah laga'],['quit','Menu utama']]).map(x=>`<button data-nav data-act="${x[0]}" id="p-${x[0]}"${end||!PI[x[0]]?'':` style="--c:${PI[x[0]][0]}"`}>${end||!PI[x[0]]?x[1]:`<span class="pi"><svg viewBox="0 0 24 24" aria-hidden="true">${PI[x[0]][1]}</svg></span><span>${x[1]}${x[2]?`<small>${x[2]}</small>`:''}</span>`}</button>`).join('');
}
let inj=null;
// Kenapa laga berhenti di tengah jalan
function sebabnya(){const n=m.kalap>=0?m.o.teams[m.kalap].name:'';return{pride:`${n} tidak terima dan mengajak ribut. Pemenangnya ditentukan lewat pertarungan`,kurang:`Pemain ${n} tidak cukup. Pemenangnya ditentukan lewat pertarungan`}[m.sebab]||'Rusuh dua kali. Pemenangnya ditentukan lewat pertarungan'}
// Kartu kabar tim di pojok kanan atas. Yang punya tombol bisa dijawab tanpa menghentikan laga.
function news(dt){const e=$('news'),c=!replay&&!m.adu&&/play|set|dead/.test(m.phase)?kabar.step(dt):null,id=c?c.t+c.h:'';if(e.dataset.id===id)return;e.dataset.id=id;e.classList.toggle('on',!!c);e.disabled=!(c&&c.act);if(!c)return;
  const t=m.o.teams[c.t],p=c.p,b=$$('b',e)[0];e.className='on'+(c.bad?' bad':'')+(c.act?' act':'')+(p?'':' nop');e.style.setProperty('--a',p&&p.gk?t.gk:t.a);$$('.pf0',e)[0].innerHTML=p?TK.face(p.q,t,{crop:1}):crest(t);
  b.textContent=c.h;$$('small',e)[0].textContent=(m.human[0]&&m.human[1]?t.name+'. ':'')+c.s;const g=$$('em',e)[0];g.hidden=!c.act;if(c.act)g.innerHTML=`${tch&&inp.seen!=='pad'?'':`<kbd>${inp.seen==='pad'?'View':'T'}</kbd>`}${c.tx}`;if(c.bad)au.tick();if(c.pr>8)buzz(c.t,.4,160)}
function newsGo(){if(screen!=='play'||!kabar||replay)return;const a=kabar.answer();if(!a)return;au.ok();if(a.act==='ganti')say(`${a.masuk} siap masuk menggantikan ${a.out} begitu bola keluar`,3.2);else say(`${m.o.teams[a.t].name}: ${a.form==='normal'?'formasi':a.tx.toLowerCase()} ${T4.name(m.lines[a.t])}`,2.8)}
$('news').onclick=e=>{e.stopPropagation();newsGo()};
// ---------- alur menu ----------
// Kick Off: mode, tim, lapangan, main. Fighting: mode, tim, jagoan, berantem.
let homeAt=0,LOOK=.6;
let ctab=-1;const cpIcon=TK.panduan($('cp'),ICO,k=>badge(k));
// Tab Control: pertama kali dibuka langsung ke alat yang sedang dipakai
function setCt(i,f=true){ctab=(i+3)%3;$$('[data-ct]').forEach((b,j)=>{b.classList.toggle('sel',j===ctab);b.setAttribute('aria-pressed',j===ctab)});$$('[data-cp]').forEach((b,j)=>b.hidden=j!==ctab);$('b-tata').hidden=ctab!==0;cpIcon();$$('#controls .sheet')[0].scrollTop=0;if(f)focus(ctab,false)}
function begin(f){const d=solo!==f;solo=f;homeAt=f?2:1;paint();show('mode');if(d)redo(400)}
function pickMode(i){if(screen==='home'){solo=false;homeAt=1}S.mode=i;save();paint();if(needPad()){if(screen!=='mode')show('mode');focus(i);return}au.ok();/* demo: tim dan lapangannya sudah tetap, jadi langsung ke pilih skill, atau langsung main kalau hanya menonton */if(TK.DEMO){Object.assign(S,TK.DEMO);save();paint();return solo?startSolo():siapSkill()}if(!calm)roda.forEach(q=>{q.at=q.to-(q.t?-1:1)*NT;rollGo(q)});show('menu')}
function pickPitch(i){focus(LAP.indexOf(i),false);if(S.np===i)return;S.np=i;save();paint();au.tick();redo()}
function backTo(){show({menu:'mode',setup:'menu',layout:'controls'}[screen]||'home')}
function startSolo(){if(needPad())return show('mode');if(!fresh)roll();fresh=false;big('');make(false);slowT=0;openPick()}
function setupNav(c){const a=items(),n=LAP.length,R=a.findIndex(e=>e.dataset.k),r=a.filter(e=>e.dataset.k).length,go=a.length-1,to=i=>{focus(i);au.tick();return true};
  if(idx<n){if(c==='left'||c==='right'){pickPitch(LAP[(idx+(c==='left'?-1:1)+n)%n]);return true}if(c==='ok'&&S.np!==LAP[idx]){pickPitch(LAP[idx]);return true}return c==='down'||c==='ok'?to(R):c==='up'}
  if(idx<R+r){if(c==='up')return to(idx===R?LAP.indexOf(S.np):idx-1);if(c==='down')return to(idx===R+r-1?go:idx+1);return false}
  return c==='up'?to(R+r-1):c==='down'}
// Layar pilih skill: tiap tim membawa dua skill. Pilihan terakhir tiap tim diingat, jadi cukup menekan Play kalau tidak mau ganti.
let sk=null,SKL=null,SKP={};try{SKP=JSON.parse(localStorage.getItem('tarkam-skill')||'{}')||{}}catch{}
const skAmbil=t=>{const a=SKP[t.id],ok=a=>Array.isArray(a)&&a.length===TK.SLOT&&a.every(k=>TK.POWERS[k])&&new Set(a).size===TK.SLOT;return[...(ok(a)?a:t.skill||['tekel','petir'])]};
function siapSkill(){if(needPad())return show('mode');au.wake();const H=HUM();sk={q:[0,1].filter(t=>H[t]),i:0,dari:screen,kind,P:[0,1].map(t=>H[t]?skAmbil(TM(t)):[...(TM(t).skill||['tekel','petir'])])};if(!sk.q.length)return skMain();skLayar()}
function skLayar(){skPaint(1);show('skill');focus(items().indexOf($('b-skgo')),false)}
/* lama mengisi mengikuti durasi laga, sama seperti di match.js */const lama=w=>Math.round(w.isi*clamp((CR()?4:TK.MINUTES[ON.aktif?ON.min:S.min])/4,.6,1.7)/TK.PACE);
function skPaint(baru){const t=sk.q[sk.i],P=sk.P[t],K=slotKey(t),tm=TM(t),o=TM(1-t);$('sk-t').textContent=sk.q.length>1?`${tm.name}, pemain ${t+1}`:tm.name;
  if(baru)$('sk-isi').innerHTML=Object.keys(TK.POWERS).map(k=>`<button class="skc" data-nav data-sk="${k}"></button>`).join('');
  $$('.skc').forEach(e=>{const k=e.dataset.sk,w=TK.POWERS[k],i=P.indexOf(k);e.classList.toggle('sel',i>=0);e.setAttribute('aria-pressed',i>=0);e.innerHTML=`<img src="${badge(k)}" alt=""><span><b>${w.n}</b><small>${w.t}</small><small class="pdk">${w.r}</small><em>Terisi dalam ${lama(w)} detik</em></span>${i>=0?`<i>${tch&&!padKey(t)?i+1:K[i]}</i>`:''}`});
  const d=tm.rtg-o.rtg;$('sk-n').textContent=P.length<TK.SLOT?'Pilih satu lagi.':sk.q.length>1?'':ON.aktif?`Lawan: ${o.name}, dimainkan temanmu.`:`Lawan: ${o.name}, rating ${o.rtg}, membawa ${sk.P[1-t].map(k=>TK.POWERS[k].n).join(' dan ')}. ${d<-2?'Mereka lebih jago main bola, tapi mereka bisa dikalahkan lewat pertarungan.':d>2?'Kita lebih jago main bola, tapi mereka akan cari ribut.':'Kekuatannya seimbang.'}`;$('b-skgo').disabled=P.length<TK.SLOT;$('b-skgo').textContent=sk.i<sk.q.length-1?'Lanjut':'Play'}
// Memilih skill ketiga menggantikan yang paling lama dipilih
function skTap(k){const P=sk.P[sk.q[sk.i]],i=P.indexOf(k);if(i>=0)P.splice(i,1);else{P.push(k);if(P.length>TK.SLOT)P.shift()}au.tick();skPaint();focus(items().findIndex(e=>e.dataset.sk===k),false)}
function skGo(){const t=sk.q[sk.i];if(sk.P[t].length<TK.SLOT)return au.tick();SKP[TM(t).id]=sk.P[t];try{localStorage.setItem('tarkam-skill',JSON.stringify(SKP))}catch{}if(sk.i<sk.q.length-1){sk.i++;return skLayar()}skMain()}
function skMain(){if(ON.aktif){const P=[...sk.P[0]];sk=null;return ON.pilih(P)}SKL=sk.P.map(P=>[...P]);sk=null;big('');startMatch()}
function skBack(){if(sk.i){sk.i--;return skLayar()}const{dari:d,kind:k}=sk;sk=null;if(CR()&&d==='peta')return CU.peta();d==='pause'?show('pause',k):show(d)}
// ok pada kartu memilih, panah berpindah menurut letaknya di layar
function skNav(c){if(c==='back'){skBack();return true}if(c==='start'){skGo();return true}if(c==='ok'&&cur()&&cur().dataset.sk){skTap(cur().dataset.sk);return true}return/^(up|down|left|right)$/.test(c)?CU.arah(c):false}
function startMatch(){
  if(needPad())return show('mode');
  au.wake();au.muat([0,1,3]);au.mute(!!S.mute);if(!fresh&&!ON.awal)roll();fresh=false;if(CR())W={...CR().W};if(ON.awal)W={...ON.awal.W};make(false);slowT=0;show('play');cpos.set(-m.hx*.6,9,m.hz+16);big(TM(0).name,`lawan ${TM(1).name}. ${TK.TIMES[W.time].name}, ${TK.WEATHER[W.rain?1:0].name.toLowerCase()}`,true);skipKO=2.2;setTimeout(()=>{big('');if(!demo&&!F&&!ON.main)say(`${m.o.teams[1].name} memakai ${{bus:'parkir bus',total:'total attack'}[T4.mode(m.lines[1])]||T4.name(m.lines[1])}`,3)},2200);au.whistle(1)}
function act1(a){
  au.wake();au.mute(!!S.mute);if(a==='soon')return au.tick();au.ok();
  if(a==='full')fsTgl();
  // ---------- mode Challenge ----------
  if(a==='cerita'){homeAt=0;solo=false;S.mode=0;paint();return CU.buka()}
  if(a==='cback')return CU.nav('back');
  if(a==='ctaktik'){tacCR=true;return openTac()}
  if(a==='chasil'){CU.catat(m,false,m.bubar);big('');$('vs').classList.remove('on');$('cut').classList.remove('on');roll();fresh=true;make(true);return CU.hasil()}
  if(CU.act(a)||ON.act(a))return;if(a==='quit'&&ON.aktif)ON.keluar();
  if(a==='quit'&&CR()){big('');$('vs').classList.remove('on');$('cut').classList.remove('on');make(true);return CU.peta()}
  if(a==='getar'){S.getar=S.getar?0:1;save();paint();getar([25,40,25],3)}
  if(a==='mute'){/* suara belum sempat terbuka: ketukan ini menyalakannya, bukan mematikan */S.mute=S.mute||sndOff?0:1;sndOff=false;au.mute(!!S.mute);save();paint()}
  if(a==='back')backTo();if(a==='layout'){show('layout');lyMode('m');focus(items().indexOf($('ly-ok')),false)}if(a==='lyreset'){LY[lyM]={};lySave();applyLy();lyPaint()}if(a==='kick')begin(false);if(a==='brawlonly')begin(true);if(a==='lanjut'){if(solo)startSolo();else show('setup')}if(TK.DEMO&&a==='pback'){roll();fresh=true;make(true);show('home')}else if(a==='pback'||a==='teams'){roll();fresh=true;make(true);show('menu')}if(a==='tactic')openTac();if(a==='tback')closeTac();if(a==='again'&&solo)startSolo();else if(a==='play'||a==='again'){big('');siapSkill()}if(a==='skgo')skGo();if(a==='skback')skBack();if(a==='resume')show(F?'fight':'play');if(a==='fight')openPick();if(a==='brawl')pickDone();if(a==='swap'&&inj){const n=inj.name,b=m.pull(inj);if(b&&m.phase!=='half')say(`${b.name} siap masuk menggantikan ${n} begitu bola keluar`,3.2);show('pause',kind)}if(a==='next'){m.second();rec=[];show('play');au.whistle(1)}
  if(a==='setup'||a==='quit'){big('');$('vs').classList.remove('on');$('cut').classList.remove('on');if(a==='quit'){homeAt=solo?2:1;solo=false;paint()}roll();fresh=true;make(true);show(a==='setup'?'setup':'home')}}
// ---------- berantem ----------
let slow=0;const HK=()=>inp.seen==='pad'?'A pukul · B tendang · X spesial · Y ultimate · mundur atau RT tangkis · atas lompat':'J pukul · K tendang · U spesial · I ultimate · mundur atau Shift tangkis · W lompat · S jongkok';
// Layar pilih jagoan: tiga orang, urutan pilihan menjadi urutan maju
let pk=null;const pool=t=>TK.canFight(m,t),need=t=>Math.min(3,pool(t).length);
function openPick(){au.muat([0,2]);pk={q:[0,1].filter(t=>m.human[t]),L:[[],[]]};if(!pk.q.length)return startFight();pickNext()}
function pickNext(){pk.t=pk.q.shift();pk.s=pool(pk.t).slice().sort((a,b)=>b.hp-a.hp)[0].id;pickPaint();show('pick');pickPaint();focus(items().findIndex(e=>+e.dataset.f===pk.s),false)}
const hc=h=>h<40?'hlow':h<70?'hmid':'';
function pickStar(){const p=m.p.find(p=>p.id===pk.s),t=m.o.teams[p.team],q=p.q,e=$('pstar'),h=Math.round(p.hp),a=p.gk?t.gk:t.a,sp=t.perk.f;e.style.setProperty('--a',a);e.className=TK.lum(a)>.55?'lite':'';
  e.innerHTML=`<div class="zip"></div><b class="no">${q.num}</b><div class="pic">${TK.face(q,t)}</div><div class="info"><h3>${q.name}</h3><p class="jl">${p.inj?'Cedera':''}</p><div class="stt">${[['Health',h],...TK.stats(q)].map(([n,v])=>`<div><span>${n}</span><i><u style="width:${v}%"></u></i><b>${v}</b></div>`).join('')}</div><p class="jr">Spesial: <b>${sp}</b></p><p class="jr">Ultimate: <b>${q.jurus}</b></p></div>`}
function pickPaint(){$('b-pback').hidden=!solo;const L=pk.L[pk.t],t=m.o.teams[pk.t],n=need(pk.t),c=TK.lum(t.a)>.55?'#17131c':'#fff';$('pt').textContent=`${t.name}${m.human[0]&&m.human[1]?`, pemain ${pk.t+1}`:''}. ${solo?'Tim yang ketiga jagoannya tumbang duluan kalah.':'Yang menang bertarung jadi pemenang laga ini.'}`;
  $('ps').innerHTML=[...Array(n)].map((_,i)=>{const p=m.p.find(p=>p.id===L[i]);return`<div class="${p?'on':''}" style="--a:${t.a};--c:${c}"><b>${i+1}</b>${p?p.name:'Belum dipilih'}</div>`}).join('');
  $('pl').innerHTML=pool(pk.t).map(p=>{const i=L.indexOf(p.id),h=Math.round(p.hp);return`<button class="tile${i>=0?' sel':''}" data-nav data-f="${p.id}" style="--a:${p.gk?t.gk:t.a}" aria-label="${p.name}, health ${h}%">${TK.face(p.q,t,{crop:1})}<b>${p.name}</b><small>${p.inj?'Cedera, ':''}${h}%</small><i class="${hc(h)}" style="width:${h}%"></i>${i>=0?`<em>${i+1}</em>`:''}</button>`}).join('');
  $('b-brawl').disabled=L.length<n;$('pn').textContent=L.length<n?`Pilih ${n-L.length} jagoan lagi. Yang pertama dipilih maju duluan.`:solo||!m.bubar?'Jagoan siap.':'Jagoan siap. Tidak ada tanding ulang, jadi pastikan pilihannya.';pickStar()}
function pickTap(id){const L=pk.L[pk.t],i=L.indexOf(id);au.tick();if(i>=0)L.splice(i,1);else if(L.length<need(pk.t))L.push(id);pk.s=id;pickPaint();focus(L.length===need(pk.t)?items().length-1:items().findIndex(e=>+e.dataset.f===id),false)}
function pickDone(){if(pk.L[pk.t].length<need(pk.t))return;if(pk.q.length)pickNext();else startFight()}
// Gerak antar kotak memakai letaknya di layar
function pickNav(c){const e=cur(),a=items();if(c==='back'){const L=pk.L[pk.t];if(L.length){L.pop();au.tick();pickPaint();focus(items().findIndex(e=>+e.dataset.f===pk.s),false)}else if(solo)act1('pback');return true}if(!e||!e.dataset.f){if(c==='up'||c==='left'){focus(a.findIndex(x=>+x.dataset.f===pk.s));au.tick();return true}return false}
  if(c==='ok'){pickTap(+e.dataset.f);return true}if(!/up|down|left|right/.test(c))return false;if(c==='left'||c==='right'){focus(clamp(idx+(c==='left'?-1:1),0,a.length-1));au.tick();return true}
  const r=e.getBoundingClientRect();let b=-1,s=1e9;a.forEach((q,i)=>{if(!q.dataset.f)return;const o=q.getBoundingClientRect(),dy=(o.top-r.top)*(c==='up'?-1:1),v=dy+Math.abs(o.left-r.left)*.3;if(dy>8&&v<s){s=v;b=i}});if(b<0&&c==='down')b=a.length-1;if(b>=0){focus(b);au.tick()}return true}
function startFight(){
  const tm=[0,1].map(t=>(pk&&pk.L[t].length?pk.L[t]:TK.pickFighters(m,t)).map(id=>TK.fighter(m,m.p.find(p=>p.id===id))));pk=null;world.arena(true);fres=null;slow=0;m.fans=[];$('call').classList.remove('on');$('hot').style.opacity=0;
  au.muat([0,2]);duel=new TK.KomentarDuel((k,n)=>au.komen(k,n));F=new TK.Fight({teams:tm,level:S.lv,emit:onF});show('fight');$('fk').textContent=HK();au.riot();world.cheer=1.2;look.set(0,1.4,-2);cpos.set(0,3.4,14);fview.hud(F)}
function onF(e,d){
  duel.on(e,d);
  if(e==='bout'){const Q=[d.a,d.b].map(f=>m.p.find(p=>p.id===f.id));$('vs').innerHTML=Q.map((p,i)=>{const t=m.o.teams[p.team];$('q'+i).innerHTML=TK.face(p.q,t,{crop:1});$('q'+i).style.background=t.a;return`<div class="${i?'r':'l'}" style="--a:${t.a}"><div class="zip"></div>${TK.face(p.q,t)}<p><b>${p.name}</b></p></div>`}).join('')+'<strong>VS</strong>';big('');$('vs').classList.add('on');au.whistle(1)}
  if(e==='go'){$('vs').classList.remove('on');big('Hajar!');setTimeout(()=>big(''),650);au.boom(26);$('fk').textContent=HK()}
  if(e==='swing')au.ayun(d.m.dmg>10?.4:.22);if(e==='land')act.puff(d.f.x,0,5,.8);
  if(e==='hit'){const x=d.o.x-(d.o.x-d.f.x)*.3,y=d.m.low?.4:d.o.y+1.35;if(d.guard){au.kick(4);act.ring(x,y,.35,.3,false,'#8fd3e8')}else{au.punch();if(d.heavy){au.boom(24);kapow(.16,.8)}act.ring(x,y,.35,d.heavy?.5:.28,false,'#ffd84a');act.puff(d.o.x,0,d.heavy?9:4,1);world.cheer=Math.max(world.cheer,.6);if(d.heavy)au.cheer(.45,1.5)}
    if(m.human[0])getar(d.o.t?(d.guard?0:d.heavy?28:14):d.guard?14:d.heavy?75:38,d.o.t?1:2);if(m.human[d.o.t])inp.rumble(src(d.o.t),d.guard?.25:d.heavy?.9:.5,d.heavy?180:90)}
  if(e==='break'){act.ring(d.o.x,1.4,.3,.8,false,'#2fb2d6');au.post()}
  if(e==='special'){act.ring(d.f.x,1.1,0,.8,false,'#2fb2d6');au.tone(300,0,.25,'sawtooth',.12,900);if(d.m.ulti){const p=m.p.find(p=>p.id===d.f.p.id);au.boom(34);cut(p,p.q.jurus,p.name,820,false)}}
  if(e==='ulti'){kapow(.45,1.3);lines(420);act.ring(d.o.x,.06,0,3,true);au.cheer(1,2)}
  if(e==='ko'){if(m.human[0])getar([80,50,80,50,200],3);lines(500);slow=d.time?0:.9;kapow(.4,1);au.cheer(1,4);world.cheer=1.4;big(d.time?'Waktu habis':'KO!',`${d.w.p.name} menang`);setTimeout(()=>{if(F&&F.phase!=='intro')big('')},2100)}
  if(e==='done'){fres={...d,...TK.tally(m.score,F)};big('');au.goal();au.whistle(3);world.cheer=1.5;world.cfT=12;const f=F;setTimeout(()=>{if(F===f)show('pause','fover')},2200)}
}
// Tombol Special bergambar jurus khas kampung sendiri. Special dan Ultimate menyala saat tenaganya cukup
const SPI=[['Seruduk','<svg viewBox="0 0 48 48" aria-hidden="true"><path class="sy" d="M13 17C5 17 2 11 3 4c3 5 7 7 13 8zM35 17c8 0 11-6 10-13-3 5-7 7-13 8z"/><path d="M12 14c4-3 20-3 24 0 2 6 0 12-3 17-1 7-4 12-9 12s-8-5-9-12c-3-5-5-11-3-17z"/><path d="M18 22l3 2M30 22l-3 2M20.500 36h.01M27.500 36h.01"/></svg>'],
  ['Kilat','<svg viewBox="0 0 48 48" aria-hidden="true"><path class="kil" d="M28 2 9 27h12l-4 19 22-27H26z"/></svg>'],
  ['Sandal','<svg viewBox="0 0 48 48" aria-hidden="true"><path class="sb" d="M29 3c7 0 11 6 9 13-2 6-7 8-8 14-1 8-5 15-12 15S7 39 9 32c2-6 7-7 8-14C18 9 22 3 29 3z"/><path d="M29 11c-6 4-11 8-12 15M29 11c2 6 1 11-3 17"/></svg>']];
function fbtn(){const f=F.f[0],q=SPI[f.p.club|0],l=$$('#tb [data-t=lob]')[0],u=$$('#tb [data-t=through]')[0];if(!l.querySelector('svg')||l.dataset.c!=f.p.club){l.dataset.c=f.p.club;l.innerHTML=q[1];l.setAttribute('aria-label','Special: '+q[0])}l.classList.toggle('full',f.en>=40);u.classList.toggle('full',f.en>=100)}
function fightFrame(dt){
  const live=screen==='fight';let k=1;if(slow>0&&live){slow-=dt;k=.3}
  // Saat pukulan kena, gerakan berhenti sekejap: tombol baru dibaca setelahnya supaya kombo tidak putus
  if(live){const d=dt*k,n=Math.max(1,Math.ceil(d/.017));let I=null;for(let i=0;i<n;i++){if(F.stop>0){F.step(d/n,[null,null]);continue}I=I||[0,1].map(i=>m.human[i]?inp.read(i,src(i)):null);F.step(d/n,I);I.forEach(q=>q&&inp.clearEdges(q))}duel.step(d,F);fview.hud(F);if(tch)fbtn()}
  const v=fview.snap(F,m,time);act.draw(v,time,live?dt*k:0,m,false);fview.sapuan(F,act.men,live?dt*k:0);bars(null);
  world.update(time,dt,0,0,m);camera(dt,v)}
// ---------- strategi ----------
const T4=TK.tac;let LU={};try{LU=JSON.parse(localStorage.getItem('tarkam-formasi')||'{}')||{}}catch{}
// Yang dipilih hanya formasi; pemain yang paling cocok di tiap garis dipasang otomatis
const fill=(tm,ids,c)=>T4.fill(tm,ids,c),ALL=[1,2,3,4,5,6,7,8,9,10];
function lineup(t,id){const k=t.id+N(),F=T4.forms(N()-1);if(id){LU[k]=id;try{localStorage.setItem('tarkam-formasi',JSON.stringify(LU))}catch{}}return fill(t,ALL,(F.find(f=>f.id===LU[k])||t.id==='asi'&&F.find(f=>f.id==='4-4-2')||F[0]).c)}
// Formasi tim Challenge selalu untuk 11 pemain
function lineup11(t,id){const k=t.id+11,F=T4.forms(10);if(id){LU[k]=id;try{localStorage.setItem('tarkam-formasi',JSON.stringify(LU))}catch{}}return fill(t,ALL,(F.find(f=>f.id===LU[k])||t.id==='asi'&&F.find(f=>f.id==='4-4-2')||F[0]).c)}
let tac={t:0,live:false,L:[]};
let tacCR=false;/* formasi tim Challenge, dibuka dari layar Skuad */const tTeam=()=>tac.live?m.o.teams[tac.t]:tacCR?tac.tim:TK.TEAMS[S['t'+tac.t]],tL=()=>tac.L[tac.t],tForms=()=>T4.forms(T4.flat(tL()).length),tOn=()=>items().findIndex(e=>e.dataset.fm===T4.name(tL()));
function openTac(){if(!demo)tacCR=false;const cu=tacCR&&CU.tim();tac={t:0,live:!demo,back:kind,tim:cu,L:!demo?m.lines.map(T4.copy):cu?[lineup11(cu)]:[lineup(TM(0)),lineup(TM(1))]};tacPaint();show('tactic');focus(Math.max(0,tOn()),false)}
function closeTac(){
  if(tac.live){[0,1].forEach(t=>{if(T4.name(tac.L[t])!==T4.name(m.lines[t]))m.setLineup(t,tac.L[t])});show('pause',tac.back);return}
  if(tacCR){tacCR=false;return CU.act('cskuad')}
  show('setup');focus(items().indexOf($('b-mulai')),false)}
function setForm(id){const f=tForms().find(f=>f.id===id);if(!f)return;au.tick();
  // Saat laga berjalan pemainnya tetap, hanya posisinya yang berubah
  tac.L[tac.t]=tac.live?fill(tTeam(),T4.flat(tL()),f.c):tacCR?lineup11(tTeam(),id):lineup(tTeam(),id);tacPaint();focus(tOn(),false)}
function swapTeam(){au.tick();tac.t=1-tac.t;tacPaint();focus(Math.max(0,tOn()),false)}
function tacNav(c){
  const e=cur(),a=items();if(c==='back'){closeTac();return true}if((c==='prev'||c==='next')&&S.mode){swapTeam();return true}
  if(!e||!e.dataset.fm){if(c==='up'&&e&&e.dataset.act){focus(tOn());au.tick();return true}if(c==='down'&&e&&e.dataset.k){focus(tOn());au.tick();return true}return false}
  if(c==='ok'){if(e.dataset.fm===T4.name(tL())){focus(a.length-1);au.tick()}else setForm(e.dataset.fm);return true}
  const o=e.getBoundingClientRect(),F=a.filter(x=>x.dataset.fm),i=F.indexOf(e);if(c==='left'||c==='right'){const n=F[i+(c==='left'?-1:1)];if(n)setForm(n.dataset.fm);return true}
  if(c!=='up'&&c!=='down')return false;let b=null,s=1e9;for(const q of F){const r=q.getBoundingClientRect(),dy=(r.top-o.top)*(c==='up'?-1:1),v=dy+Math.abs(r.left-o.left)*.3;if(dy>8&&v<s){s=v;b=q}}
  if(b)setForm(b.dataset.fm);else if(c==='down'){focus(a.length-1);for(const e of[$('tactic'),$$('#tactic .desk')[0]])e.scrollTop=1e5;au.tick()}else if(S.mode){focus(0);au.tick()}return true}
// Gambar kecil formasi: titik-titik di lapangan, gawang sendiri di bawah
const mini=c=>{let s='';[2,1,0].forEach((l,r)=>{for(let i=0;i<c[l];i++)s+=`<circle cx="${50+(c[l]>1?(i/(c[l]-1)-.5)*Math.min(80,c[l]*19):0)}" cy="${[13,33,53][r]+(c[l]>2&&(i===0||i===c[l]-1)?-3:0)}" r="${c[l]>6?4:5.5}"/>`});return`<svg viewBox="0 0 100 76" aria-hidden="true"><path d="M2 2h96v72H2zM30 74V62h40v12M2 23h96M2 43h96" fill="none" stroke="currentColor" stroke-width="1.500" opacity=".35"/>${s}<circle cx="50" cy="69" r="4" opacity=".55"/></svg>`};
function tacPaint(){
  const L=tL(),tm=tTeam(),on=T4.name(L),F=tForms(),f=F.find(x=>x.id===on);
  $('tt').textContent=`${tm.name}, ${T4.flat(L).length+1} pemain`;
  $('trows').innerHTML=S.mode?`<div class="row" data-nav data-k="team"><span>Tim</span><div><button class="st" data-d="-1" tabindex="-1" aria-label="Tim sebelumnya">‹</button><output>${tm.name}</output><button class="st" data-d="1" tabindex="-1" aria-label="Tim berikutnya">›</button></div></div>`:'';
  $('fl').innerHTML=F.map(x=>`<button class="fm${x.id===on?' sel':''}" data-nav data-fm="${x.id}" aria-pressed="${x.id===on}">${mini(x.c)}<span><b>${x.id}</b>${x.n}</span></button>`).join('');
  $('tn').textContent=f?f.t:`Susunan sekarang ${on}.`;
  $('sq').innerHTML=`<caption>Statistik pemain</caption><tr><th>Nama</th><th>RTG</th>${TK.STATS.map(x=>`<th>${x[2]}</th>`).join('')}</tr>${(()=>{const on=T4.flat(L),out=tac.live?m.gone[tac.t]:[],A=tm.squad.filter(q=>!q.id||on.includes(q.id)),B=tm.squad.filter(q=>!A.includes(q));return[...A,...(B.length?[0]:[]),...B].map(q=>q?{q,out:out.includes(q.id)}:0)})().map(x=>{if(!x)return`<tr class="cad"><th colspan="7">Cadangan${tac.live?`, sisa pergantian ${m.left(tac.t)}`:''}</th></tr>`;const q=x.q;return`<tr${x.out?' class="gone"':''}><td>${q.name}${x.out?' (keluar)':q.id?'':' (kiper)'}</td><td class="rtg">${q.rtg}</td>${TK.STATS.map(([k])=>`<td${k==='tmp'?q.st[k]>=75?' class="hot"':'':q.st[k]>=85?' class="hi"':''}>${q.st[k]}</td>`).join('')}</tr>`}).join('')}`;
  const chip=(i,x,y)=>`<div class="cp" style="left:${x}%;top:${y}%;--a:${i?tm.a:tm.gk}"><i>${TK.face(tm.squad[i],tm,{crop:1})}</i><u>${tm.squad[i].rtg}</u>${tm.squad[i].name}</div>`;
  $('tp').innerHTML=chip(0,50,89)+T4.spots(L).map(s=>chip(s.id,50+s.w*(s.w&&T4.counts(L)[s.l]>5?100:86),[66,39,13][s.l]-(s.u-[.22,.42,.68][s.l])*38)).join('')}
function step(k,d){if(screen==='layout')return lySize(k==='lyA',d);if(screen==='tactic')return swapTeam();const n=vals(k).length;S[k]=(S[k]+d+n)%n;save();paint();au.tick()}
document.addEventListener('click',e=>{const st=e.target.closest('.st'),b=e.target.closest('button');if(st){const r=st.closest('[data-k]'),k=r.dataset.k;focus(items().indexOf(r),false);return step(k,+st.dataset.d)}
  if(CU.klik(e))return;
  {const f=e.target.closest('[data-sk]');if(screen==='skill'&&f)return skTap(f.dataset.sk)}
  {const f=e.target.closest('[data-fm]');if(screen==='tactic'&&f)return setForm(f.dataset.fm)}
  {const f=e.target.closest('[data-f]');if(screen==='pick'&&f)return pickTap(+f.dataset.f)}
  if(b&&b.dataset.ct){au.wake();au.tick();return setCt(+b.dataset.ct)}
  if(b&&b.dataset.ly){au.wake();au.tick();return lyMode(b.dataset.ly)}
  {const f=e.target.closest('[data-mo]');if(f){au.wake();return pickMode(+f.dataset.mo)}}
  {const f=e.target.closest('[data-np]');if(f){au.wake();return pickPitch(+f.dataset.np)}}
  if(b&&b.dataset.v&&(screen==='setup'||screen==='pause')){const r=b.closest('.set');au.wake();focus(items().indexOf(r),false);S[r.dataset.k]=+b.dataset.v;save();paint();return au.tick()}
  if(b&&b.dataset.go){au.wake();au.ok();if(b.dataset.go==='controls')homeAt=3;show(b.dataset.go)}else if(b&&b.dataset.act)act1(b.dataset.act);else if(b&&(b.id==='b-jeda'||b.id==='b-jeda2'))pause()});
// Mouse yang diam tidak boleh merebut pilihan dari keyboard atau controller saat layar berganti di bawahnya
let mx=-1,my=-1;const geser=e=>{const g=e.clientX!==mx||e.clientY!==my;mx=e.clientX;my=e.clientY;return g};document.addEventListener('pointermove',geser);
document.addEventListener('pointerover',e=>{if(e.pointerType!=='mouse'||!geser(e))return;const r=e.target.closest('[data-nav]');if(r){const i=items().indexOf(r);if(i>=0&&i!==idx)focus(i,false)}});
const terus=()=>ON.main?ON.siapkan():show(F?'fight':'play'),bisaJeda=()=>screen==='play'&&!demo&&m.phase!=='half'&&m.phase!=='over'&&!(m.adu&&m.adu.juara>=0);
function pause(){if(ON.main){if(bisaJeda())ON.jeda();return}if(screen==='fight'&&F.phase!=='done')return show('pause','fpause');if(screen==='play'&&!demo&&m.phase!=='half'&&m.phase!=='over'&&!(m.adu&&m.adu.juara>=0))show('pause','pause')}
function nav(c,by){
  if(inGame()){if(c==='news')return newsGo();if(c==='start'||c==='back'&&inp.seen==='keyboard')pause();return}
  if(screen==='controls'&&(c==='up'||c==='down')){$$('#controls .sheet')[0].scrollBy({top:c==='up'?-120:120,behavior:calm?'auto':'smooth'});return}
  if(screen==='controls'&&(c==='left'||c==='right'||c==='prev'||c==='next')){setCt(ctab+(c==='left'||c==='prev'?-1:1));au.tick();return}
  if(screen==='skill'&&skNav(c))return;if(CU.nav(c)||ON.nav(c))return;if(screen==='menu'&&menuNav(c,by))return;if(screen==='setup'&&setupNav(c))return;if(screen==='tactic'&&tacNav(c))return;if(screen==='pick'&&pickNav(c))return;if(screen==='pause'&&jedaNav(c))return;
  const e=cur();if(c==='up')focus(idx-1),au.tick();if(c==='down')focus(idx+1),au.tick();
  if(e&&e.dataset.k){if(c==='left')step(e.dataset.k,-1);if(c==='right'||c==='ok')step(e.dataset.k,1)}else if(e){if(c==='left')focus(idx-1);if(c==='right')focus(idx+1);if(c==='ok')e.click()}
  if(c==='start'){if(screen==='setup')act1('play');else if(screen==='menu')act1('lanjut');else if(screen==='pause'&&/^f?pause$/.test(kind))terus()}
  if(c==='back'){if(/^(mode|menu|setup|controls|iosfs|layout)$/.test(screen))backTo();else if(screen==='pause'&&/^f?pause$/.test(kind))terus()}}
/* online: pindah jendela tidak menjeda, menyembunyikan halamannya baru menjeda */addEventListener('blur',()=>{if(m&&m.human[0]&&!ON.main)pause()});
const padTxt=()=>{const p=inp.pads();$$('[data-pad]').forEach(e=>e.textContent=p.length?`Controller tersambung: ${p.map(x=>x.id.replace(/\s*\(.*$/,'').slice(0,34)).join(', ')}`:tch?'Main dengan sentuhan, atau sambungkan controller.':'Sambungkan controller lalu tekan tombol apa saja, atau pakai keyboard.');if(inGame())touchUI();if(screen==='setup'||screen==='mode')note()};
addEventListener('gamepadconnected',padTxt);addEventListener('gamepaddisconnected',()=>{padTxt();if(!demo)pause()});
// sentuh
// Stik muncul di bawah jempol, di mana pun sisi kiri disentuh
{const z=$('sz'),s=$('stick'),k=s.firstElementChild,T0=inp.touch;let ox=0,oy=0,id=null;
const mv=e=>{const f=50*lyGet('stick')[2];let x=(e.clientX-ox)/f,y=(e.clientY-oy)/f;const l=Math.hypot(x,y),d=Math.max(1,l);x/=d;y/=d;T0.x=l<.16?0:x;T0.z=l<.16?0:y;k.style.transform=`translate(${x*40}px,${y*40}px)`},end=e=>{if(e.pointerId!==id)return;id=null;T0.x=T0.z=0;k.style.transform='';s.style.left=s.style.top='';s.classList.remove('on');applyLy('stick')};
z.onpointerdown=e=>{if(id!==null)return;id=e.pointerId;z.setPointerCapture(id);const r=z.getBoundingClientRect(),h=60*lyGet('stick')[2]+2;s.style.translate='none';ox=clamp(e.clientX,r.left+h,r.right-h);oy=clamp(e.clientY,r.top+h,r.bottom-h);s.style.left=ox-r.left-60+'px';s.style.top=oy-r.top-60+'px';s.classList.add('on');mv(e)};z.onpointermove=e=>{if(e.pointerId===id)mv(e)};z.onpointerup=z.onpointercancel=end;
$$('#tb button').forEach(b=>{const n=b.dataset.t;b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);if(n==='sprint'&&tbM!=='fight')return getar(inp.touch.b.sprint?9:16),runSet(!inp.touch.b.sprint);
  // Tombol baru saja berganti arti: ketukan yang telat tidak boleh jadi tembakan atau sleding yang tak disengaja
  if(performance.now()-tbAt<250&&(n==='lob'||n==='shoot'&&tbM==='att'))return;inp.touch.ketuk(n);b.classList.add('d');getar(9)};b.onpointerup=b.onpointercancel=()=>{if(n==='sprint'&&tbM!=='fight')return;inp.touch.b[n]=0;b.classList.remove('d')}})}
// ---------- HUD ----------
const bdg={},badge=k=>TK.GAMBAR.skill[k]||(bdg[k]=bdg[k]||TK.skillBadge(k).toDataURL());setTimeout(()=>Object.keys(TK.POWERS).forEach(badge),900);
// Indikator power di atas kepala pemain; setelah dilepas nilainya ditahan sebentar
const PW=[null,null],pv=new T.Vector3(),PN={shoot:'Shoot'};
function power(){for(let t=0;t<2;t++){const e=$('g'+t),c=m.human[t]&&m.charge[t];
  if(c)PW[t]={gk:m.b.owner===m.ctrl[t]&&!!m.ctrl[t]&&m.kakiKiper(m.ctrl[t]),k:c.k,v:clamp(c.t/m.full(c.k),0,1),p:m.ctrl[t],until:0,o:PW[t]&&!PW[t].until&&PW[t].o};
  else if(PW[t]&&!PW[t].until)PW[t].until=m.b.owner&&m.b.owner.team!==t?time:time+.45;
  // Tembakan yang menunggu bola: ukurannya tetap terlihat sampai bola disentuh
  const n=m.human[t]&&m.ctrl[t];if(PW[t]&&PW[t].until&&n&&n.buf&&n.buf.k==='shoot'){PW[t].until=time+.2;PW[t].p=n}
  const q=PW[t];if(!q||q.until&&time>=q.until){PW[t]=null;e.hidden=true;continue}
  e.hidden=false;pv.set(q.p.x,2.6,q.p.z).project(cam);e.style.left=clamp((pv.x+1)/2*vw,90,vw-90)+'px';e.style.top=clamp((1-pv.y)/2*vh,110,vh-20)+'px';
  const over=q.k==='shoot'&&!q.gk&&q.v>.8;if(over&&!q.o&&!t){q.o=1;getar([14,30,14],1)}e.className='pw'+(q.k==='shoot'&&!q.gk?' shoot':'')+(over?' over':'')+(q.until?' done':'');e.firstElementChild.textContent=over?'Terlalu keras':q.gk?'Makin lama makin jauh':PN[q.k];e.lastElementChild.firstElementChild.style.transform=`scaleX(${q.v})`;e.style.setProperty('--p',q.v*100+'%')}}
// Bar health di atas kepala: satu gambar untuk semua pemain
const HB=new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({depthTest:false,transparent:true,fog:false}),48),hO=new T.Object3D(),hC=new T.Color();HB.instanceColor=new T.InstancedBufferAttribute(new Float32Array(48*3),3);HB.frustumCulled=false;HB.renderOrder=20;scene.add(HB);
function bars(v){let n=0;const put=(x,y,z,w,h,c)=>{hO.position.set(x,y,z);hO.scale.set(w,h,1);hO.updateMatrix();HB.setMatrixAt(n,hO.matrix);HB.setColorAt(n++,hC.set(c))};
  if(v){hO.quaternion.copy(cam.quaternion);for(const p of v.p){const c=m.ctrl[p.team]&&m.ctrl[p.team].id===p.id&&m.human[p.team];if(n>44||p.hp===undefined||p.hp>88&&!c)continue;const w=c?1.15:.9,u=clamp(p.hp/100,.03,1),y=c?1.98:1.92;put(p.x,y,p.z,w+.1,.2,'#17131c');put(p.x-w*(1-u)/2,y,p.z,w*u,.11,p.hp<40?'#e3202c':p.hp<70?'#f0a01f':'#46c24f')}}
  HB.count=n;HB.visible=n>0;HB.instanceMatrix.needsUpdate=true;if(HB.instanceColor)HB.instanceColor.needsUpdate=true}
const mc=$('map').getContext('2d');
// Papan adu penalti: satu titik tiap tendangan, hijau masuk, merah gagal. Setelah lima tendangan hanya lima terakhir yang tampil
function aduHud(){const e=$('adu'),A=m.adu,B=document.body.classList;e.hidden=!A;B.toggle('padu',!!A);B.toggle('pkiper',!!A&&!(m.human[A.t]&&A.t===0));if(!A)return;const id=A.log.join('|')+A.t+A.juara;if(e.dataset.k===id)return;e.dataset.k=id;const N=Math.max(5,A.n[0]+(A.n[0]===A.n[1]&&A.juara<0?1:0),A.n[1]);
  e.innerHTML=[0,1].map(t=>`<div class="${A.juara<0&&A.t===t?'on':''}" style="--a:${m.o.teams[t].a}"><i></i><span class="ti" role="img" aria-label="${m.o.teams[t].name}: ${A.s[t]} masuk dari ${A.n[t]}">${Array.from({length:5},(_,i)=>{const q=A.log[t][N-5+i];return`<u class="${q===undefined?'':q?'y':'n'}"></u>`}).join('')}</span><b>${A.s[t]}</b></div>`).join('')}
// ---------- balon protes ----------
// Pemain yang dirugikan mempertanyakan keputusan wasit lewat balon seperti di manga. Paling banyak dua balon: yang dirugikan, lalu satu temannya.
const BL=[0,1,2].map(i=>{const e=$('balon').children[i];return{e,t:0}}),bv=new T.Vector3();let tundaB=null,temanB=null;
const layarnya=p=>{bv.set(p.x,p.gk||!p.ko?2.35:1.5,p.z).project(cam);return{x:(bv.x+1)/2*vw,y:(1-bv.y)/2*vh,ada:bv.z<1&&Math.abs(bv.x)<.92&&bv.y<.9&&bv.y>-.95}};
// Bentuk balon digambar mengikuti ukuran tulisannya: bergerigi kalau berteriak, lonjong kalau bertanya biasa
function bentuk(w,h,seru){const X=w*(seru?.56:.64)+8,Y=h*(seru?.62:.72)+9,G=vh<=500||vw<=760?9:12,n=20,W=X+G+4,H=Y+G+4,f=v=>v.toFixed(1);let d='';
  if(seru)for(let i=0;i<n*2;i++){const a=(i+.5)/n*Math.PI,c=Math.cos(a),z=Math.sin(a),sx=Math.sign(c)*Math.abs(c)**.72,sz=Math.sign(z)*Math.abs(z)**.72,g=i%2?0:G*(.75+.5*Math.abs(Math.sin(i*2.7)));d+=(i?'L':'M')+f(sx*X+c*g)+' '+f(sz*Y+z*g)}
  else d=`M${f(-X)} 0C${f(-X)} ${f(-Y*1.3)} ${f(X)} ${f(-Y*1.3)} ${f(X)} 0S${f(-X)} ${f(Y*1.3)} ${f(-X)} 0`;
  return{W,H,s:`<svg aria-hidden="true"><path class="ek"/><path d="${d}Z"/><path class="ek is"/></svg>`}}
// Bagian layar yang tidak boleh tertutup balon
let RK=[],rkT=0;const rintang=()=>{if(time<rkT&&time>rkT-1)return RK;rkT=time+.15;return RK=$$('#call.on,#news.on,#b-jeda,#wst,#map,.who,.kp,#tb button,#stick,.score,#heat,#g0,#g1').map(e=>e.getBoundingClientRect()).filter(r=>r.width>4&&r.height>4)};
function balon(p,s,d=2.6,i=0,seru=/!$/.test(s)){if(!p||demo)return;const b=BL[i],e=b.e;e.className='';e.innerHTML='<b></b>';const q=e.firstChild;q.textContent=s;e.hidden=false;const g=bentuk(q.offsetWidth,q.offsetHeight,seru);q.insertAdjacentHTML('beforebegin',g.s);Object.assign(b,{p,x:undefined,n:undefined,t:d,lahir:time,W:g.W,H:g.H,ek:[...e.querySelectorAll('.ek')]});e.style.setProperty('--a',i===2?'#ffd21f':m.o.teams[p.team].a);void e.offsetWidth;e.className=(seru?'seru':'')+(i===2?' ws':'')+(calm?'':' muncul')}
// Ucapan Pak Bambang, balon kuning di atas kepalanya. Hanya satu yang antre: [kalimat, tunda].
let antreW=null;const ucap=(s,d=1.9)=>{if(!demo&&m.awas())balon(m.ref,s,d,2,!/^(Uda|Lanjut)/.test(s))},nanti=(s,t,kuat)=>{if(kuat||!antreW)antreW=[s,t]};
function sabda(e,d){
  if(e==='foul')ucap(d.pen?'Penalty':'Pelanggaran');
  else if(e==='restart'){if(d.type==='penalty')ucap('Penalty');else if(d.type==='corner')ucap('Corner')}
  else if(e==='kartu')nanti('Main yang bener',1.7,true);
  else if(e==='buta')ucap('Lanjut-lanjut');
  else if(e==='anulir'){const s={tangan:'Handsball',langgar:'Pelanggaran'}[d.anulir];if(s)ucap(s,2.4)}
  else if(e==='sah'&&d.k==='tangan')ucap(d.pen?'Penalty':'Handsball');
  else if(e==='curang'&&!d.anulir){const s={tangan:d.pen?'Penalty':'Handsball',diving:'Main yang bener',lolosoff:'Lanjut-lanjut',lolostangan:'Lanjut-lanjut',golkotor:'Uda bener'}[d.k];if(s)ucap(s)}}
const gol=()=>m.phase==='goal'&&!(m.gInfo&&m.gInfo.anulir);
function protes(k,p,t,w=1,d={}){if(gol()){tundaB={k,t,w,d};return}
  if(!p){const L=m.p.filter(q=>q.team===t&&!q.ko&&!q.nanti&&!q.usir).sort((a,c)=>Math.hypot(a.x-m.b.x,a.z-m.b.z)-Math.hypot(c.x-m.b.x,c.z-m.b.z));p=L.find(q=>layarnya(q).ada)||L[0];if(!p)return}
  const A=BL[0],baru=A.t>0&&time-A.lahir<1.1;let i=0;if(baru){if(A.p!==p)i=1;else if(w<=A.w)return}else{BL[1].t=0;BL[1].e.hidden=true}
  balon(p,TK.protes(k,d),w>.7?2.9:2.3,i);BL[i].w=w;if(!i&&w>.4&&k!=='sapi'&&Math.random()<.7)nanti('Uda bener',2.1);temanB=!i&&w>.75?{t:.55,p,team:t}:i?null:temanB}
let laga0=null;function balonHud(dt){if(m!==laga0){laga0=m;tundaB=temanB=antreW=null;BL.forEach(b=>{b.t=0;b.e.hidden=true})}if(!m)return;const sembunyi=!!replay||screen!=='play'||demo;
  if(tundaB&&!sembunyi&&!gol()){const q=tundaB;tundaB=null;protes(q.k,null,q.t,q.w,q.d)}
  if(temanB&&(temanB.t-=dt)<=0){const q=temanB;temanB=null;if(BL[1].t<=0){const L=m.p.filter(o=>o.team===q.team&&o!==q.p&&!o.gk&&!o.ko&&!o.usir&&!o.nanti).map(o=>({o,s:layarnya(o)})).filter(o=>o.s.ada).map(o=>({...o,j:Math.hypot(o.s.x-layarnya(q.p).x,(o.s.y-layarnya(q.p).y)*2)})).filter(o=>o.j>150).sort((a,c)=>a.j-c.j)[0];if(L)balon(L.o,TK.protes('teman'),1.9,1)}}
  if(antreW&&!sembunyi&&(antreW[1]-=dt)<=0){const s=antreW[0];antreW=null;ucap(s)}
  const K=[];/* wasit dulu, lalu pemain menghindarinya */[2,0,1].forEach(i=>{const b=BL[i];if(b.t<=0)return;b.t-=dt;if(b.t<=0||sembunyi||(i===2?b.p!==m.ref||!m.awas():!m.p.includes(b.p))){b.e.hidden=true;return}
    const s=layarnya(b.p),W=b.W,H=b.H,muat=(x,y)=>({x:clamp(x,W+6,vw-W-6),y:clamp(y,H+6,vh-H-6)}),kena=(c,L)=>{let a=0;for(const r of L)a+=Math.max(0,Math.min(c.x+W,r.right)-Math.max(c.x-W,r.left))*Math.max(0,Math.min(c.y+H,r.bottom)-Math.max(c.y-H,r.top));return a/(4*W*H)},X=clamp(s.x,0,vw),Y=clamp(s.y,0,vh);
    // Tempat dengan harga terendah: dekat kepala pembicara dan tidak menutupi papan lain. Baru pindah kalau tempat lain jauh lebih baik, supaya tidak loncat-loncat.
    const C=[[0,-H-20],[-W*.8,-H-22],[W*.8,-H-22],[-W-30,0],[W+30,0],[-W-46,H+30],[W+46,H+30],[-W-46,-H-10],[W+46,-H-10],[0,H+vh*.16]].map(c=>muat(X+c[0],Y+c[1])),L=[...rintang(),...K],J=C.map((c,n)=>Math.hypot(c.x-X,c.y-Y+H)*.5+n*2+kena(c,L)*420);
    let q=0;J.forEach((j,n)=>{if(j<J[q])q=n});if(b.n===undefined||J[b.n]>J[q]+45)b.n=q;if(i===1&&kena(C[b.n],K)>.05){b.t=0;b.e.hidden=true;return}
    const c=C[b.n];if(b.x===undefined||calm){b.x=c.x;b.y=c.y}else{const k=1-Math.exp(-dt*14);b.x+=(c.x-b.x)*k;b.y+=(c.y-b.y)*k}
    K.push({left:c.x-W,right:c.x+W,top:c.y-H,bottom:c.y+H});b.e.hidden=false;b.e.style.transform=`translate(${b.x.toFixed(1)}px,${b.y.toFixed(1)}px)`;
    // Ekor menunjuk ke kepala pembicaranya
    const dx=s.x-b.x,dy=s.y-b.y,l=Math.hypot(dx,dy)||1,u=dx/l,v=dy/l,tepi=1/Math.hypot(u/W,v/H),r=Math.min(Math.max(l-6,tepi+10),tepi+44),g=Math.min(12,H*.5),d=`M${(-v*g).toFixed(1)} ${(u*g).toFixed(1)}L${(u*r).toFixed(1)} ${(v*r).toFixed(1)}L${(v*g).toFixed(1)} ${(-u*g).toFixed(1)}`;for(const k of b.ek)k.setAttribute('d',d);b.e.classList.toggle('pudar',b.t<.18)})}
// Panel wasit: wajah dan suasana hatinya ikut kejadian di lapangan. mw = [suasana, sampai kapan]
let mw=['biasa',0],mwk='';const hatiWasit=(k,d)=>{mw=[k,time+d]};
// Tiap peluit: wajahnya meniup dan badannya menunjuk. Marah dan kaget tidak dipotong peluit biasa.
const peluit=au.whistle;au.whistle=function(...a){if(m&&!demo&&!F&&m.awas()){m.ref.tp=1.5;if(!(time<mw[1]&&mw[0]!=='tiup'))hatiWasit('tiup',1.8)}return peluit.apply(au,a)};
function wasitHud(z){const r=m.ref,off=r.off||r.cedera,k=off||r.st==='fall'?'pingsan':time<mw[1]?mw[0]:z>1?'kaget':'biasa',t=r.off?'Tidak ada':r.cedera?'Cedera':{biasa:'Bimbang',tiup:'Priiit!',marah:'Marah',kaget:'Kaget',pingsan:'Pingsan'}[k],id=k+t+m.adu;if(mwk===id)return;mwk=id;const e=$('wst');e.classList.toggle('off',!!off);e.children[0].children[1].textContent=t;e.children[0].children[2].textContent=r.off?'main tanpa wasit':off?'ditandu keluar':'';const g=e.children[1];g.src=TK.GAMBAR.wasit[k];if(!calm&&k!=='biasa'){g.classList.remove('kejut');void g.offsetWidth;g.classList.add('kejut')}}
function hud(){
  const c=Math.min(m.clock,(m.half===1?45:90)+m.add);$('clk').textContent=String(Math.floor(c)).padStart(2,'0')+':'+String(Math.floor(c%1*60)).padStart(2,'0');$('clk').classList.toggle('stop',m.phase!=='play');
  {const e=$('tmb'),t=m.add?'+'+m.add:'';e.hidden=!t;if(e.textContent!==t){e.textContent=t;e.setAttribute('aria-label',`tambahan ${m.add} menit`)}}
  // Jumlah pemain tiap tim di papan skor, merah kalau sudah berkurang
  [0,1].forEach(t=>{const e=$('j'+t),n=m.mates(t).length;if(e.textContent!==''+n){e.textContent=n;e.setAttribute('aria-label',n+' pemain')}e.classList.toggle('low',n<m.o.size.n)});
  [0,1].forEach(t=>{const w=$('w'+t),p=m.ctrl[t];w.hidden=!m.human[t]||!p;if(w.hidden)return;if(w.pid!==p.q){w.pid=p.q;w.children[5].innerHTML=TK.face(p.q,m.o.teams[t],{crop:1})+`<b>#${p.num}</b>`;w.children[5].style.setProperty('--a',m.o.teams[t].id==='asi'?'#b3202c':m.o.teams[t].a);w.children[6].textContent=TK.sifat(p.q)}w.children[0].textContent=p.name;w.children[0].classList.toggle('kng',p.yel>0);const cp=Math.round(p.hp),sm=w.children[1];sm.textContent=`${p.inj?'Cedera':cp<40?'Pincang':cp<75?'Memar':'Bugar'} ${cp}%`;sm.className=cp<40?'low':'';if(w.sid!==p.q){w.sid=p.q;w.children[2].innerHTML=TK.STATS.map(([k,,s])=>`<span>${s}<b>${p.q.st[k]}</b></span>`).join('')}w.children[3].classList.toggle('low',!!p.pant||p.stam<.2);w.children[3].firstChild.style.transform=`scaleX(${p.stam})`;w.children[4].className=hc(cp);w.children[4].firstChild.style.transform=`scaleX(${p.hp/100})`});
  // Dua skill tiap tim: di atas panel pemain, atau di tombol skill pada layar sentuh.
  // Selama diisi ada persentasenya. Warna penuh = bisa dipakai sekarang, redup = sudah penuh tapi belum waktunya.
  [0,1].forEach(t=>{const e=$('kp'+t);e.hidden=!m.human[t];if(e.hidden)return;const c=m.ctrl[t],K=slotKey(t),B=m.bag[t],I=m.isi[t].map(v=>Math.floor(v*100)),R=B.map(k=>!m.siap(t,c,k)),g=Math.ceil(m.mbah[t]),id=B+'|'+R+'|'+I+'|'+K+'|'+g;
    if(e.dataset.k!==id){e.dataset.k=id;e.firstElementChild.hidden=!g;e.firstElementChild.textContent=`Mbah menjaga gawang, ${g} detik`;B.forEach((k,i)=>{const q=e.children[i+1],w=TK.POWERS[k],j=badge(k);q.className=I[i]<100?'isi':R[i]?'siap':'ada';q.style.setProperty('--i',I[i]+'%');q.style.setProperty('--w',w.c);if(q.children[0].src!==j)q.children[0].src=j;q.children[1].textContent=K[i];q.children[2].textContent=w.n;q.children[3].textContent=I[i]<100?I[i]+'%':'Ready!'})}
    if(!t&&tch){tbMode(m.phase==='riot'||m.defending(0)?'def':'att');SLOT.forEach((n,i)=>{const b=$$(`#tb [data-t=${n}]`)[0],k=B[i],w=TK.POWERS[k],f=I[i]>=100,v=k+R[i]+f;b.style.setProperty('--i',I[i]);if(b.dataset.v===v)return;b.dataset.v=v;b.classList.toggle('full',f);b.classList.toggle('isi',!f);b.classList.toggle('siap',R[i]);b.style.setProperty('--w',w.c);b.innerHTML=`<img src="${badge(k)}" alt="">`;b.setAttribute('aria-label',`${w.n}${R[i]?'':f?', belum waktunya dipakai':', masih diisi'}`)});$$('#tb [data-t=jump]')[0].classList.toggle('siap',m.bisaTendang(c)&&!!m.bidik(c));$$('#tb [data-t=sprint]')[0].style.setProperty('--v',m.ctrl[0]?m.ctrl[0].stam*100+'%':'0%')}});
  power();
  $('heat').hidden=!!m.adu;aduHud();{const z=m.stage(),h=$('heat');h.className='z'+z;$('tensi').textContent='Tensi: '+['adem','panas',m.riots?'hampir bubar':'hampir rusuh','rusuh!'][z];wasitHud(z);h.children[1].firstElementChild.style.transform=`scaleX(${m.heat})`;$('hot').style.opacity=m.phase==='riot'?.9:clamp((m.heat-.5)*1.3,0,.6)}
  const W=300,H=190,k=Math.min(280/m.L,174/m.W),X=x=>W/2+x*k,Z=z=>H/2+z*k;mc.clearRect(0,0,W,H);mc.fillStyle='#6b4527';mc.fillRect(0,0,W,H);mc.fillStyle='#8a5c36';mc.fillRect(2,2,W-4,H-4);mc.fillStyle='#24503c';mc.fillRect(7,7,W-14,H-14);mc.fillStyle='rgba(255,255,255,.05)';mc.fillRect(20,30,150,16);mc.fillRect(90,120,170,20);mc.strokeStyle='rgba(240,246,238,.62)';mc.lineWidth=2;mc.strokeRect(X(-m.hx),Z(-m.hz),m.L*k,m.W*k);mc.beginPath();mc.moveTo(X(0),Z(-m.hz));mc.lineTo(X(0),Z(m.hz));mc.moveTo(X(0)+20,Z(0));mc.arc(X(0),Z(0),20,0,7);mc.stroke();for(const e of[-1,1])mc.strokeRect(X(e>0?m.hx-m.boxD:-m.hx),Z(-m.boxW),m.boxD*k,m.boxW*2*k);
  for(const p of m.p){const h=m.human[p.team]&&m.ctrl[p.team]===p;mc.beginPath();mc.arc(X(p.x),Z(p.z),h?7.5:5.5,0,7);mc.fillStyle=mkits[p.team].a;mc.fill();mc.lineWidth=h?3:1.5;mc.strokeStyle=h?'#fff':TK.lum(mkits[p.team].a)>.5?'#1d1416':'rgba(255,255,255,.75)';mc.stroke()}
  if(m.sapi){/* sapi */mc.fillStyle='#a5633a';mc.strokeStyle='#fff';mc.lineWidth=2;mc.save();mc.translate(X(m.sapi.x),Z(m.sapi.z));if(Math.cos(m.sapi.h)<0)mc.scale(-1,1);mc.beginPath();mc.ellipse(0,0,12,7,0,0,7);mc.moveTo(20,-6);mc.ellipse(14,-6,6,5,0,0,7);mc.stroke();mc.fill();for(const l of[-8,-3,4,8])mc.fillRect(l-1.5,4,3,9);mc.restore()}{const b=$('msapi'),u=!!m.sapi&&m.sapi.st!=='pergi';if(b.hidden===u)b.hidden=!u}
  if(!m.adu&&!m.ref.off){/* wasit: kotak biru muda */const r=m.ref;mc.fillStyle='#17131c';mc.strokeStyle='#ffd21f';mc.lineWidth=2;mc.fillRect(X(r.x)-4.5,Z(r.z)-4.5,9,9);mc.strokeRect(X(r.x)-4.5,Z(r.z)-4.5,9,9)}
  mc.fillStyle='#ffd84a';for(const f of m.fans){mc.beginPath();mc.arc(X(f.x),Z(f.z),4.5,0,7);mc.fill()}
  mc.fillStyle='#fff';mc.beginPath();mc.arc(X(m.b.x),Z(m.b.z),4,0,7);mc.fill()}
// ---------- kamera ----------
let fv=34;const tl=new T.Vector3(),tp=new T.Vector3();
function camera(dt,v){
  const b=v.b,port=clamp(1.5/cam.aspect,1,2.1);let f=34,s=3.2;
  if(!F&&(screen!=='play'&&screen!=='pause'||demo)){const a=calm?.35:.35+Math.sin(time*.07)*.5,d=m.L*.34+16;tl.set(0,3.4,-4);tp.set(Math.sin(a)*d,6+m.W*.11,Math.cos(a)*d*.86);s=1.6;
    if(vw>1000){const w=screen==='controls'?600:0;cam.setViewOffset(vw,vh,-w/2,0,vw,vh)}else cam.setViewOffset(vw,vh,0,vh*.3,vw,vh)}
  else{cam.clearViewOffset();
    if(F){const[p,q]=F.f,ml=cam.aspect<1?8.6:7,mid=clamp((p.x+q.x)/2,-ml,ml),d=Math.abs(p.x-q.x),ko=F.phase==='ko'||F.phase==='done',w=F.f[F.winSide||0];tl.set(ko?w.x*.6+mid*.4:mid,1.5+Math.max(p.y,q.y)*.18,-.3);tp.set(tl.x*.96+(ko?1:0),2.1,(ko?6:7+d*.55)*clamp(1.35/cam.aspect,1,2.3));s=5;f=36}
    else if(replay){const g=m.gInfo,x=m.dir[g.team]*m.hx;tl.set(b[0],b[1]+.4,b[2]);tp.set(x-m.dir[g.team]*4,3.2,m.gw+8.5);s=7;f=38}
    else if(m.phase==='goal'&&m.gt>.7){const p=m.gInfo.anulir&&!m.ref.off?m.ref:m.gInfo.p,a=time*.35;tl.set(p.x,1.3,p.z);tp.set(p.x-Math.sign(p.x)*6.500+Math.sin(a)*2,2.7,p.z-Math.sign(p.z)*1+7*(p.z>0?1:.9));s=3}
    else if(m.adu&&m.adu.juara>=0&&m.adu.w>1){const z=(m.adu.juara?1:-1)*4,x=m.hx-Math.max(m.boxD+8,m.hx*.6);tl.set(x,1,z);tp.set(x+9,3,z*.5);s=2.2}
    else if(m.adu){const x=m.setp.x;const u=m.hx-x;tl.set(x+u*.45,.9,0);tp.set(x-10.5,3.9,2.4);s=4}
    else if(m.phase==='set'&&m.setp.type==='penalty'){/* sama dengan adu penalti: penendang, bola, dan seluruh gawang kelihatan */const d=m.dir[m.setp.team],x=m.setp.x;tl.set(x+(d*m.hx-x)*.45,.9,0);tp.set(x-d*10.5,3.9,2.4);s=4}
    else{const rc=m.phase==='riot'?(m.human[0]&&m.ctrl[0]||m.villain()):null,/* bola mati: kamera menengok ke pemain yang diganti atau ditandu */ur=m.phase==='dead'&&(m.pergi.find(g=>g.tiba<.6)||m.med),b=rc?[rc.x,0,rc.z]:ur?[ur.x,0,ur.z+(ur.gz>0||ur.z0>0?5:0)]:v.b,[q,h]=rc?[.8,.85]:[[.86,.9],[.64,.7],[1.25,1.5]][S.cam],zi=slowT>0?.55:1,lx=Math.max(0,m.hx-(tch?3:9)*q);if(slowT>0)s=11;const px=clamp(b[0]+(ur?0:jt&&!rc?clamp((jt.x-b[0])*.6,-15,15):clamp(m.b.vx*.25,-3,3)),-lx,lx);/* tinggi titik pandang: makin kecil, makin banyak lapangan dan makin sedikit langit */const ty=rc?1.2:LOOK*port*zi;tl.set(px,ty,clamp(b[2]*.6,-m.hz+6,m.hz*.5)-3);tp.set(px*.95,(8.6+m.W*.055)*h*port*zi,tl.z+(24+m.W*.15)*q*port*zi);// Pinggir bawah: geser kamera supaya bola dan garis tepi selalu di atas panel bawah atau tombol sentuh
      const c=m.human[0]&&m.ctrl[0]||m.b.owner,sf=tch?(vh>vw?.4:.62):.7,g=Math.atan(Math.tan(f*Math.PI/360)*sf),zb=tp.z-tp.y/Math.tan(Math.atan((tp.y-ty)/(tp.z-tl.z))+g),low=Math.max(b[2],c&&!rc&&!ur&&(m.human[1]?Math.hypot(c.x-b[0],c.z-b[2])<14:Math.abs(c.x-b[0])<40&&c.z-b[2]<30)?c.z:-99),dz=Math.max(0,Math.min(m.hz+(ur?5:1.6),low+6)-zb);tl.z+=dz;tp.z+=dz;
      // Pemain yang dikendalikan harus tetap terlihat: kamera digeser ke arahnya, dan mundur sedikit kalau ia terlalu jauh dari bola. Bola tetap diutamakan.
      if(c&&!rc&&!ur&&!m.human[1]){const U=Math.tan(f*Math.PI/360)*cam.aspect*.86,H=z=>U*Math.hypot(tp.z-z,tp.y)-1,hb=H(b[2]),hc=H(c.z),j=Math.abs(c.x-b[0]),r=clamp(j/Math.max(1,hb+hc),1,1.35);if(r>1){tp.y*=r;tp.z=tl.z+(tp.z-tl.z)*r}const X=clamp(clamp(tl.x,c.x-hc*r,c.x+hc*r),b[0]-hb*r,b[0]+hb*r)-tl.x;if(X){tl.x+=X;tp.x+=X}/* kamera menyusul lebih cepat selama pemain itu belum masuk layar */if(r>1||Math.abs(c.x-look.x)>hc||c.z>look.z+12)s=Math.max(s,5.5)}
      if(c&&!calm)f+=clamp((Math.hypot(c.vx,c.vz)-7)/3,0,1)*5}}
  const k=1-Math.exp(-s*dt);look.lerp(tl,k);cpos.lerp(tp,k);cam.position.copy(cpos);if(shake>0&&!calm){shake-=dt;cam.position.y+=Math.sin(time*70)*shake*.3*amp;cam.position.x+=Math.sin(time*57)*shake*.22*amp}fv+=(f-fv)*k;cam.fov=fv;cam.lookAt(look);cam.updateProjectionMatrix();act.as=cam.aspect;if(world.sk)world.sk.position.set(cam.position.x,cam.position.y-clamp((cam.position.y-2)*3.6,0,64),cam.position.z)}
// ---------- putaran utama ----------
let last=0,pt=0;
function tick(now){
  requestAnimationFrame(tick);const dt=Math.min(.05,(now-last)/1000||.016);last=now;time+=dt;
  inp.menu(time).forEach((c,i)=>nav(c,inp.by[i]));if(time>pt){pt=time+1;padTxt()}
  /* Mengganti ukuran gambar menghapus isi layar, jadi selalu dikerjakan sebelum menggambar, tidak pernah sesudahnya */pace(dt);if(ubah){ubah=false;ukur()}frame(dt);R.render(scene,cam)}
// Kalau perangkat kewalahan, resolusi gambar diturunkan sedikit demi sedikit
// Kalau perangkat kewalahan, ketajaman gambar diturunkan sedikit demi sedikit. Jeda panjang sesekali (memuat, pindah aplikasi) tidak dihitung
let pn=0,ps=0,lambat=0;
function pace(dt){const d=(performance.now()-pt0)/1000;pt0=performance.now();if(document.hidden||d>.3){pn=ps=0;return}ps+=d;if(++pn<60&&ps<2.5)return;const a=ps/pn;pn=ps=0;/* harus lambat dua kali berturut-turut, supaya jeda saat memuat tidak ikut menurunkan ketajaman */if(a<=.0215){lambat=0;return}if(++lambat>1&&rasio>.75){rasio=Math.max(.75,rasio*(a>.032?.72:.86));ubah=true}}
let pt0=performance.now();
function frame(dt){
  // Dangdut di menu dan jeda, versi cepat saat selebrasi gol dan tayangan ulangnya. Saat bertanding musik berhenti
  au.musik(demo||!inGame()?'menu':screen==='play'&&(m.phase==='goal'&&!m.gInfo.anulir||replay)?'gol':'');
  world.wet(m.wet);au.rain(!demo&&inGame()&&m.wet>.05?+(m.wet*.16).toFixed(2):0);
  if(F){fightFrame(dt);return tail(dt)}
  const live=demo||screen==='play',G=!demo&&ON.main&&!ON.awal.tuan;let v;
  if(live){
    // Selama gambar berhenti sekejap laga tidak maju, jadi tombol jangan dibaca dulu: tekanannya disimpan sampai laga jalan lagi
    const beku=!demo&&!replay&&(skipKO>0||freeze>0),I=demo||beku&&!G?[null,null]:[0,1].map(i=>m.human[i]?inp.read(i,src(i)):i&&ON.main&&!G?ON.baca():null);
    if(G){/* layar Pemain 2: laganya datang dari Pemain 1 */ON.tombol(I[0]);freeze=skipKO=0;if(slowT>0)slowT-=dt;ON.maju(dt)}
    if(replay){const skip=I.some(i=>i&&(i.pass.pressed||i.shoot.pressed));replay.t+=dt*.6*TK.PACE;while(replay.i<replay.f.length-1&&replay.f[replay.i+1].at<replay.t)replay.i++;v=TK.Actors.between(replay.f[replay.i],replay.f[replay.i+1],(replay.t-replay.f[replay.i].at)/((replay.f[replay.i+1]||{at:1e9}).at-replay.f[replay.i].at));if(!G&&(skip||replay.i>=replay.f.length-1)){m.afterGoal();ulang(false);if(ON.main)ON.kejadian('#lepas')}}
    else if(skipKO>0&&!demo)skipKO-=dt;
    else if(freeze>0&&!demo){freeze-=dt;dt=.0001}
    else{if(G);else if(slowT>0&&!demo){slowT-=dt;dt*=.35}else if(!demo&&!calm&&(m.b.tiger||m.b.magic))dt*=.55; // gerak lambat supaya naga dan belokan bola terlihat
      const n=G?0:dt>.022?Math.ceil(dt/.0167):1;for(let i=0;i<n;i++){m.step(dt*TK.PACE/n,I);if(n>1)I.forEach(q=>q&&inp.clearEdges(q))}
      if(jt){const u=m.time-jt.at;if(m.b.owner||m.phase!=='play'||u>jt.T||u<0)jt=null;act.jatuh(jt,u/(jt?jt.T:1))}
      if(!demo){kom.step(dt);if(m.phase!=='goal'||m.gt<1){const s=TK.Actors.snap(m);s.at=m.time;if(!G||!rec.length||s.at>rec[rec.length-1].at)rec.push(s);while(rec.length&&rec[0].at<m.time-4.6)rec.shift()}au.amb(time);const c=m.human[0]&&m.ctrl[0];if(c&&c.st==='run'){const sp=Math.hypot(c.vx,c.vz),k=Math.floor(c.ph/Math.PI);if(k!==stepK){stepK=k;if(sp>4.5)au.step(clamp((sp-3)*.05,.06,.32))}}}
      if(m.phase==='goal'&&!m.gInfo.anulir&&!G){const skip=I.some(i=>i&&i.pass.pressed)&&m.gt>1;if(demo&&m.gt>4)m.afterGoal();else if(!demo&&(m.gt>4.4||skip)){ulang(true);if(ON.main)ON.kejadian('#ulang')}}
      if(demo&&(m.phase==='half'||m.phase==='over'))make(true)}
    if(!demo){hud();news(dt)}
  }
  if(ON.main&&!demo&&!G)ON.tiap(live);
  v=v||TK.Actors.snap(m);act.draw(v,time,live?dt:0,m,!demo&&!replay&&m.phase!=='goal');bars(!demo&&!replay&&!m.adu&&m.phase!=='goal'?v:null);world.update(time,dt,look.x,look.z,m);camera(dt,v);tail(dt)}
// Tayangan ulang gol mulai atau selesai
function ulang(ya){if(ya){if(rec.length<2||!m.gInfo)return;replay={f:rec,i:0,t:rec[0].at};$('cut').classList.remove('on');big('Tayangan ulang','',true);cpos.set(m.dir[m.gInfo.team]*(m.hx-4),3.2,m.gw+8.5)}else{replay=null;rec=[];big('');au.whistle(1);cpos.set(0,14,m.hz+18)}}
function tail(dt){balonHud(dt);
  if(callT>0&&(callT-=dt)<=0)$('call').classList.remove('on')}
CU=TK.CeritaUI({$,$$,crest,au,badge,focus,items,cur,show,layar:()=>screen,tanding:()=>{big('');siapSkill()},pulang(){CU.lepas();show('home');redo(300)}});
ON=TK.Online({$,$$,S,au,show,crest,paint,focus,items,say,on,ulang,bisaJeda,make:()=>{W={...ON.awal.W};fresh=false;au.muat([0,1,3]);make(false)},mulai:startMatch,get m(){return m},layar:()=>screen,kind:()=>kind,lineup:(t=0)=>lineup(TM(t)),arah:c=>CU.arah(c),
  cuaca(){if(!fresh)roll();fresh=true;return{...W}},pilihSkill(){big('');siapSkill()},lepasSkill(){sk=null},pulang(){homeAt=1;show('home')},
  // Layar jeda online bisa muncul dari layar mana pun, jadi formasi yang belum disimpan diterapkan dulu
  keJeda(k){sk=null;if(screen==='tactic'&&tac.live)closeTac();show('pause',k)},segar(){if(screen==='pause'){const i=idx;stats(kind);focus(Math.min(i,items().length-1),false)}},
  lanjut(babak,turun){if(turun)return show('pause','half');if(screen==='tactic'&&tac.live)closeTac();if(babak){rec=[];au.whistle(1)}show('play')}});
paint();make(true);document.fonts&&document.fonts.load('40px "Dela Gothic One"').then(f=>{if(f.length){TK.fontOK=1}if(f.length&&demo){wkey='';make(true)}}).catch(()=>{});show('home');padTxt();$('load').remove();au.start();au.mute(!!S.mute);cpos.set(10,16,m.L*.5+18);requestAnimationFrame(tick);
TK.dev={get CU(){return CU},get ON(){return ON},get screen(){return screen},get kind(){return kind},get replay(){return replay},act1,get W(){return W},set W(v){W=v;fresh=true},startFight,openPick,world,get F(){return F},S,R,scene,cam,get m(){return m},frame,startMatch,show,make,paint,set screen(s){screen=s}};
})();
