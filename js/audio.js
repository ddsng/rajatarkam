// Semua suara dibuat langsung oleh browser: peluit, tendangan, penonton, kentongan.
{
// out: penonton dan bunyi menu, dikecilkan saat komentator bicara. fx: bunyi permainan (lari, tendangan, benturan, peluit), tidak pernah dikecilkan. tuju: jalur yang sedang dipakai
let c,out,fx,tuju,crowd,on=true,noise,next=0,ask=-1e9;
// Browser menahan suara sampai ada sentuhan pertama. Selama ditahan, bunyi dilewati supaya tidak menumpuk lalu meledak bersamaan.
const live=()=>c&&(c.state==='running'||performance.now()-ask<400);
// Komentator bapak-bapak kampung yang heboh, dari rekaman di suara.js. Berkasnya kecil dan hanya diputar, jadi tidak membebani game.
// Pilihan seruannya ada di komentar.js. RK: potongan rekaman yang sudah siap, [suara, mulai, panjang, panjang ucapan].
const RK={},FILE=['js/suara.js','js/suara2.js','js/suara3.js','js/suara4.js'],punya={},antre=[],last={},lalu={},pos={};let vo,mg,MB=null,mus=null,lagu='',minta=0,sibuk=0,rank=0,till=0,main=[];
// Muat satu berkas suara. Tiap browser menambah hening pembuka yang berbeda, jadi awal suara dicari lagi (batas) dan selisihnya dikirim ke jadi()
const ambil=(src,nama,kanal,laju,batas,jadi,usai)=>{const e=document.createElement('script');e.src=src;e.onerror=usai;e.onload=()=>{const S=TK[nama],u=atob(S.d),a=new Uint8Array(u.length);for(let i=0;i<u.length;i++)a[i]=u.charCodeAt(i);S.d='';let x=c;try{x=new(window.OfflineAudioContext||webkitOfflineAudioContext)(kanal,1,laju)}catch{}if(!x)return usai();
  const ok=b=>{const d=b.getChannelData(0);let i=0;while(i<b.sampleRate&&Math.abs(d[i])<batas)i++;jadi(b,i<b.sampleRate?i/b.sampleRate-S.awal:0,S);usai()},p=x.decodeAudioData(a.buffer,ok,usai);p&&p.catch&&p.catch(()=>{})};document.head.append(e)};
const stop=()=>{for(const[s,g]of main)try{g.gain.setTargetAtTime(0,c.currentTime,.015);s.stop(c.currentTime+.08)}catch{}main=[];till=0};
// Putar satu rekaman setelah w detik; hasilnya panjang ucapan tanpa gema
const putar=(k,w,v=1)=>{const q=RK[k];if(!q)return 0;const s=c.createBufferSource(),g=c.createGain();s.buffer=q[0];g.gain.value=v;s.connect(g).connect(vo);s.start(c.currentTime+w,q[1],q[2]);main.push([s,g]);return q[3]};
const A=TK.audio={
  // Rekaman dimuat sekali, di belakang layar dan satu per satu. Daftar: 0 nama dan seruan utama, 1 jalannya laga, 2 pertarungan, 3 wasit, petir, dan waktu tambahan
  muat(L){for(const i of L)if(!punya[i]&&!antre.includes(i))antre.push(i);if(sibuk||!antre.length)return;sibuk=1;const i=antre.shift();ambil(FILE[i],'SUARA',1,24000,.05,(b,g,S)=>{for(const k in S.t){const[m,l,n]=S.t[k];RK[k]=[b,Math.max(0,m+g-.02),l+.02,n]}punya[i]=1;A.siap=(A.siap||0)+1},()=>{sibuk=0;A.muat([])})},
  // Musik latar: 'menu', 'gol', atau '' untuk berhenti. Musik menu dilanjutkan dari tempat terakhir
  get lagu(){return lagu},
  musik(k){if(k===lagu)return;lagu=k;A.mainkan()},
  mainkan(){if(!c||!MB)return;const t=c.currentTime;if(mus){const[s,g,k,at,p]=mus;pos[k]=k==='menu'?(p+t-at)%MB.lagu[k][1]:0;g.gain.cancelScheduledValues(t);g.gain.setValueAtTime(g.gain.value,t);g.gain.linearRampToValueAtTime(0,t+.35);s.stop(t+.4);mus=null}
    if(!lagu||!A.opened)return;const[m,l]=MB.lagu[lagu],s=c.createBufferSource(),g=c.createGain(),p=pos[lagu]||0,naik=Math.max(.3,Math.min(4,till-t));s.buffer=MB.b;s.loop=true;s.loopStart=m+MB.g;s.loopEnd=m+MB.g+l;g.gain.setValueAtTime(naik>.3?.12:0,t);g.gain.linearRampToValueAtTime(lagu==='gol'?.62:.5,t+naik);s.connect(g).connect(mg);s.start(t,m+MB.g+p);mus=[s,g,lagu,t,p]},
  // Seruan yang lebih penting memotong yang biasa. nama: pemain yang beraksi. Hasilnya true kalau jadi diputar
  komen(k,nama){const K=TK.SERU[k];if(!K||!on||!A.opened||!live())return false;const t=c.currentTime,[pr,g,Q,pn]=K,P=Q.filter(x=>RK[x]);if(!P.length||t-(last[k]??-99)<g||t<till&&(pr<rank||pr===rank&&pr<6))return false;last[k]=t;
    let i=Math.floor(Math.random()*P.length);const U=P.filter(x=>x!==lalu[k]);const f=P[i]===lalu[k]&&U.length?U[Math.floor(Math.random()*U.length)]:P[i];lalu[k]=f;let d=0;
    // Kalau seruan sebelumnya tinggal ekornya, tunggu sampai selesai supaya tidak terpotong
    if(till-t>0&&till-t<.6&&pr<9){d=till-t;main=main.slice(-2)}else stop();/* rekaman hanya menyebut nama panggilan */const n='@'+String(nama||'').split(' ')[0],v=pr?1:.75;
    if(nama&&Math.random()<pn)d+=putar(n,d)+.03;d+=putar(f,d,v);if(k==='goal'&&nama)d+=.12+putar(n,d+.12);rank=pr;till=t+d;
    // Penonton dikecilkan sebentar supaya komentator terdengar jelas
    out.gain.cancelScheduledValues(t);out.gain.setTargetAtTime(pr?.42:.55,t,.04);out.gain.setTargetAtTime(.7,t+d,.25);mg.gain.cancelScheduledValues(t);mg.gain.setTargetAtTime(.4,t,.05);mg.gain.setTargetAtTime(1,t+d,.3);return true},
  opened:0,
  start(){if(c)return;try{c=new(window.AudioContext||webkitAudioContext)()}catch{return}
    // Semua jalur lewat satu pembatas supaya tidak pecah saat tendangan, penonton, dan komentator berbunyi bersamaan
    const L=c.createDynamicsCompressor();L.threshold.value=-5;L.knee.value=5;L.ratio.value=12;L.attack.value=.002;L.release.value=.14;const U=c.createGain();U.gain.value=.8;L.connect(U).connect(c.destination);
    const jalur=v=>{const g=c.createGain();g.gain.value=v;g.connect(L);return g};tuju=out=jalur(on?.7:0);fx=jalur(on?1.8:0);vo=jalur(.52);mg=jalur(on?1:0);noise=c.createBuffer(1,c.sampleRate*3,c.sampleRate);const d=noise.getChannelData(0);let l=0;for(let i=0;i<d.length;i++){l=l*.86+(Math.random()*2-1)*.14;d[i]=l*2.4}
    const s=c.createBufferSource();s.buffer=noise;s.loop=true;const f=c.createBiquadFilter();f.type='bandpass';f.frequency.value=620;f.Q.value=.6;crowd=c.createGain();crowd.gain.value=.05;s.connect(f).connect(crowd).connect(out);s.start()},
  // Dipanggil di setiap sentuhan, klik, dan tombol: membuka suara, juga setelah telepon atau pindah aplikasi (iOS memakai status 'interrupted')
  wake(){A.start();if(!c||c.state==='running'&&A.opened)return;const first=!A.opened;ask=performance.now();const ok=()=>{if(c.state==='running'&&!A.opened){A.opened=performance.now();if(first)A.cheer(.4,2.6);if(!minta){minta=1;ambil('js/musik.js','MUSIK',2,32000,.3,(b,g,S)=>{MB={b,g,lagu:S.lagu};A.mainkan()},()=>{if(!MB)minta=0})}else A.mainkan()}};if(c.state==='running')ok();else{const r=c.resume();r&&r.then(ok).catch(()=>{})}},
  sleep(){if(c&&c.state==='running')c.suspend().catch(()=>{})},
  get state(){return c?c.state:'none'},
  // Suara hujan yang mengikuti derasnya hujan
  rain(v){if(!c||v===A.rv)return;A.rv=v;if(!A.rg){const s=c.createBufferSource(),f=c.createBiquadFilter();s.buffer=noise;s.loop=true;f.type='highpass';f.frequency.value=1900;A.rg=c.createGain();A.rg.gain.value=0;s.connect(f).connect(A.rg).connect(out);s.start()}A.rg.gain.setTargetAtTime(v,c.currentTime,.3)},
  thunder(){A.tone(70,.25,1.6,'sine',.5,28);A.hiss(170,2.2,.9)},
  // Pagar kawat bergetar, dan suara tiap skill
  wall(v){const k=Math.min(1,v/22);A.hiss(3400,.3,.35*k);for(let i=0;i<4;i++)A.tone(1500+i*330,i*.035,.16,'triangle',.05*k);A.tone(190,0,.09,'sine',.3*k,90)},
  ready(){[523,659,784,1047].forEach((f,i)=>A.tone(f,i*.07,.16,'triangle',.12))},
  power(k){if(k==='mbah')A.mbah();else if(k==='petir'){A.hiss(5200,.18,.55);A.boom(30);A.thunder()}else if(k==='naga')A.roar();else if(k==='pisang'){A.tone(420,0,.8,'sine',.28,1500);A.tone(1500,.55,.6,'sine',.2,360);A.hiss(2400,1,.3)}else if(k==='lompat'){A.tone(220,0,.5,'square',.12,1400);A.hiss(2600,.5,.3)}else{A.boom(26);A.hiss(700,.6,.6)}},
  slide(){A.hiss(700,.5,1.3);A.hiss(1900,.4,.8);A.tone(150,0,.3,'sine',.4,55)},
  dash(v=1){A.hiss(1500,.2,1.5*v);A.hiss(480,.16,1.5*v)},
  mbah(){A.tone(196,0,2.2,'sine',.4,190);[523,784,1047,1319].forEach((f,i)=>A.tone(f,i*.05,1.5,'sine',.11))},
  moo(v=1){A.tone(118*v,0,.22,'sawtooth',.2,168*v);A.tone(168*v,.2,.75,'sawtooth',.2,112*v);A.tone(336*v,.2,.6,'triangle',.12,226*v);A.tone(84*v,.05,.9,'square',.06,58*v)},
  roar(){A.tone(92,0,1.5,'sawtooth',.3,46);A.tone(188,.05,1.1,'sawtooth',.16,70);A.tone(61,0,1.6,'square',.12,38);A.hiss(520,1.3,.9);A.hiss(1900,.7,.25)},
  mute(v){on=!v;if(v&&c)stop();if(out){out.gain.cancelScheduledValues(0);out.gain.value=on?.7:0;fx.gain.value=on?1.8:0;mg.gain.cancelScheduledValues(0);mg.gain.value=on?1:0}},
  tone(f,t,d,type='sine',v=.2,f2){if(!live())return;const o=c.createOscillator(),g=c.createGain(),a=c.currentTime+t;o.type=type;o.frequency.setValueAtTime(f,a);if(f2)o.frequency.exponentialRampToValueAtTime(f2,a+d);g.gain.setValueAtTime(0,a);g.gain.linearRampToValueAtTime(v,a+.008);g.gain.exponentialRampToValueAtTime(.0008,a+d);o.connect(g).connect(tuju);o.start(a);o.stop(a+d+.02)},
  hiss(fr,d,v){if(!live())return;const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain(),a=c.currentTime;s.buffer=noise;f.type='bandpass';f.frequency.value=fr;g.gain.setValueAtTime(v,a);g.gain.exponentialRampToValueAtTime(.0008,a+d);s.connect(f).connect(g).connect(tuju);s.start(a,Math.random()*2,d)},
  whistle(n=1){for(let i=0;i<n;i++){const L=i===n-1?.55:.2;for(let k=0;k<L/.045;k++)A.tone(k%2?2350:2180,i*.32+k*.045,.06,'square',.15)}},
  // Tendangan: dentum rendah, lalu bunyi kulit bola di nada tengah supaya tetap terdengar dari speaker HP yang kecil
  kick(v){const k=.3+.7*Math.min(1,v/30);A.tone(190,0,.2,'sine',.9*k,55);A.tone(820,0,.13,'triangle',1.15*k,260);A.hiss(1350,.13,3*k)},
  boom(v){const k=Math.min(1,v/36);A.tone(105,0,.28,'sine',.9*k,32);A.tone(210,0,.07,'square',.18*k,70);A.hiss(900,.16,.55*k);A.hiss(3200,.05,.3*k)},
  // Langkah kaki: injakan rumput yang empuk dan pelan karena berbunyi terus. Tinggi dan kerasnya sedikit berubah supaya tidak terdengar seperti mesin.
  step(v){const r=.8+Math.random()*.4;A.hiss(230*r,.07,v*4.2*r);A.hiss(560*r,.05,v*2.8*r)},
  // Ayunan kaki saat menendang lawan
  ayun(v){A.hiss(320,.1,v*6);A.hiss(1000,.1,v*8)},
  punch(){A.tone(180,0,.15,'square',.5,48);A.tone(700,0,.13,'triangle',.9,200);A.hiss(1100,.15,2.8);A.tone(1250,.12,.35,'sine',.06,700)},
  post(){A.tone(410,0,.5,'triangle',.5,370);A.tone(980,0,.3,'triangle',.45)},
  cheer(v=.5,d=3){if(!live())return;const a=c.currentTime,g=crowd.gain;g.cancelScheduledValues(a);g.setValueAtTime(g.value,a);g.linearRampToValueAtTime(v,a+.25);g.exponentialRampToValueAtTime(.05,a+d)},
  riot(){A.cheer(1,7);for(let i=0;i<30;i++)A.tone(i%4===3?420:300,i*.21,.08,'triangle',.24);A.tone(180,0,1.2,'sawtooth',.12,320)},
  goal(){A.cheer(.95,7);if(MB)return;for(let i=0;i<22;i++)A.tone(i%3?300:460,.3+i*.17,.09,'triangle',.22)},
  coin(){A.tone(988,0,.07,'square',.05);A.tone(1319,.07,.2,'square',.05)},tick(){A.tone(620,0,.05,'triangle',.07)},ok(){A.tone(520,0,.08,'triangle',.1);A.tone(780,.06,.12,'triangle',.1)},
  amb(t){if(!c||t<next)return;next=t+3+Math.random()*5;const b=Math.random()<.5;for(let i=0;i<(b?4:7);i++)A.tone(b?340:240+i%2*70,i*(b?.24:.16),.08,'triangle',.05)}
};
for(const k of['wall','power','slide','dash','mbah','roar','moo','thunder','whistle','kick','boom','step','ayun','punch','post']){const f=A[k];A[k]=(...a)=>{const q=tuju;tuju=fx||q;try{f(...a)}finally{tuju=q}}}
}
