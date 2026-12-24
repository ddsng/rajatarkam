// Semua suara dibuat langsung oleh browser: peluit, tendangan, penonton, kentongan.
{
let c,out,crowd,on=true,noise,next=0,ask=-1e9;
// Browser menahan suara sampai ada sentuhan pertama. Selama ditahan, bunyi dilewati supaya tidak menumpuk lalu meledak bersamaan.
const live=()=>c&&(c.state==='running'||performance.now()-ask<400);
// Komentator bapak-bapak kampung yang heboh, dari rekaman di suara.js. Berkasnya kecil dan hanya diputar, jadi tidak membebani game.
// Pilihan seruannya ada di komentar.js. RK: potongan rekaman yang sudah siap, [suara, mulai, panjang, panjang ucapan].
const RK={},FILE=['js/suara.js','js/suara2.js'],last={},lalu={};let vo,sibuk=0,bagian=0,rank=0,till=0,main=[];
const stop=()=>{for(const[s,g]of main)try{g.gain.setTargetAtTime(0,c.currentTime,.015);s.stop(c.currentTime+.08)}catch{}main=[];till=0};
// Putar satu rekaman setelah w detik; hasilnya panjang ucapan tanpa gema
const putar=(k,w,v=1)=>{const q=RK[k];if(!q)return 0;const s=c.createBufferSource(),g=c.createGain();s.buffer=q[0];g.gain.value=v;s.connect(g).connect(vo);s.start(c.currentTime+w,q[1],q[2]);main.push([s,g]);return q[3]};
const A=TK.audio={
  // Rekaman dimuat sekali, di belakang layar dan satu per satu, saat laga pertama dimulai
  muat(){if(sibuk||bagian>=FILE.length)return;sibuk=1;const e=document.createElement('script'),gagal=()=>sibuk=0;e.src=FILE[bagian];e.onerror=gagal;e.onload=()=>{const S=TK.SUARA,u=atob(S.d),a=new Uint8Array(u.length);for(let i=0;i<u.length;i++)a[i]=u.charCodeAt(i);S.d='';
      let x=c;try{x=new(window.OfflineAudioContext||webkitOfflineAudioContext)(1,1,24000)}catch{}if(!x)return gagal();
      // Tiap browser menambah hening pembuka yang berbeda, jadi awal suara dicari lagi
      const ok=b=>{const d=b.getChannelData(0);let i=0;while(i<b.sampleRate&&Math.abs(d[i])<.05)i++;const g=i<b.sampleRate?i/b.sampleRate-S.awal:0;for(const k in S.t){const[m,l,n]=S.t[k];RK[k]=[b,Math.max(0,m+g-.02),l+.02,n]}sibuk=0;A.siap=++bagian;A.muat()},p=x.decodeAudioData(a.buffer,ok,gagal);p&&p.catch&&p.catch(()=>{})};document.head.append(e)},
  // Seruan yang lebih penting memotong yang biasa. nama: pemain yang beraksi. Hasilnya true kalau jadi diputar
  komen(k,nama){const K=TK.SERU[k];if(!K||!on||!A.opened||!live())return false;const t=c.currentTime,[pr,g,Q,pn]=K,P=Q.filter(x=>RK[x]);if(!P.length||t-(last[k]??-99)<g||t<till&&(pr<rank||pr===rank&&pr<6))return false;last[k]=t;
    let i=Math.floor(Math.random()*P.length);const U=P.filter(x=>x!==lalu[k]);const f=P[i]===lalu[k]&&U.length?U[Math.floor(Math.random()*U.length)]:P[i];lalu[k]=f;let d=0;
    // Kalau seruan sebelumnya tinggal ekornya, tunggu sampai selesai supaya tidak terpotong
    if(till-t>0&&till-t<.6&&pr<9){d=till-t;main=main.slice(-2)}else stop();const n='@'+nama,v=pr?1:.75;
    if(nama&&Math.random()<pn)d+=putar(n,d)+.03;d+=putar(f,d,v);if(k==='goal'&&nama)d+=.12+putar(n,d+.12);rank=pr;till=t+d;
    // Penonton dikecilkan sebentar supaya komentator terdengar jelas
    out.gain.cancelScheduledValues(t);out.gain.setTargetAtTime(pr?.42:.55,t,.04);out.gain.setTargetAtTime(.7,t+d,.25);return true},
  opened:0,
  start(){if(c)return;try{c=new(window.AudioContext||webkitAudioContext)()}catch{return}
    out=c.createGain();out.gain.value=on?.7:0;out.connect(c.destination);vo=c.createGain();vo.gain.value=.8;vo.connect(c.destination);noise=c.createBuffer(1,c.sampleRate*3,c.sampleRate);const d=noise.getChannelData(0);let l=0;for(let i=0;i<d.length;i++){l=l*.86+(Math.random()*2-1)*.14;d[i]=l*2.4}
    const s=c.createBufferSource();s.buffer=noise;s.loop=true;const f=c.createBiquadFilter();f.type='bandpass';f.frequency.value=620;f.Q.value=.6;crowd=c.createGain();crowd.gain.value=.05;s.connect(f).connect(crowd).connect(out);s.start()},
  // Dipanggil di setiap sentuhan, klik, dan tombol: membuka suara, juga setelah telepon atau pindah aplikasi (iOS memakai status 'interrupted')
  wake(){A.start();if(!c||c.state==='running'&&A.opened)return;const first=!A.opened;ask=performance.now();const ok=()=>{if(c.state==='running'&&!A.opened){A.opened=performance.now();if(first)A.cheer(.4,2.6)}};if(c.state==='running')ok();else{const r=c.resume();r&&r.then(ok).catch(()=>{})}},
  sleep(){if(c&&c.state==='running')c.suspend().catch(()=>{})},
  get state(){return c?c.state:'none'},
  // Suara hujan yang mengikuti derasnya hujan
  rain(v){if(!c||v===A.rv)return;A.rv=v;if(!A.rg){const s=c.createBufferSource(),f=c.createBiquadFilter();s.buffer=noise;s.loop=true;f.type='highpass';f.frequency.value=1900;A.rg=c.createGain();A.rg.gain.value=0;s.connect(f).connect(A.rg).connect(out);s.start()}A.rg.gain.setTargetAtTime(v,c.currentTime,.3)},
  thunder(){A.tone(70,.25,1.6,'sine',.5,28);A.hiss(170,2.2,.9)},
  // Pagar kawat bergetar, dan suara tiap skill
  wall(v){const k=Math.min(1,v/22);A.hiss(3400,.3,.35*k);for(let i=0;i<4;i++)A.tone(1500+i*330,i*.035,.16,'triangle',.05*k);A.tone(190,0,.09,'sine',.3*k,90)},
  ready(){[523,659,784,1047].forEach((f,i)=>A.tone(f,i*.07,.16,'triangle',.12))},
  power(k){if(k==='naga')A.roar();else if(k==='pisang'){A.tone(420,0,.8,'sine',.28,1500);A.tone(1500,.55,.6,'sine',.2,360);A.hiss(2400,1,.3)}else if(k==='lompat'){A.tone(220,0,.5,'square',.12,1400);A.hiss(2600,.5,.3)}else{A.boom(26);A.hiss(700,.6,.6)}},
  slide(){A.hiss(700,.5,.6);A.hiss(2600,.35,.22);A.tone(130,0,.3,'sine',.25,55)},
  dash(v=1){A.hiss(1500,.16,.3*v);A.hiss(420,.12,.45*v)},
  mbah(){A.tone(196,0,2.2,'sine',.4,190);[523,784,1047,1319].forEach((f,i)=>A.tone(f,i*.05,1.5,'sine',.11))},
  roar(){A.tone(92,0,1.5,'sawtooth',.3,46);A.tone(188,.05,1.1,'sawtooth',.16,70);A.tone(61,0,1.6,'square',.12,38);A.hiss(520,1.3,.9);A.hiss(1900,.7,.25)},
  mute(v){on=!v;if(v&&c)stop();if(out){out.gain.cancelScheduledValues(0);out.gain.value=on?.7:0}},
  tone(f,t,d,type='sine',v=.2,f2){if(!live())return;const o=c.createOscillator(),g=c.createGain(),a=c.currentTime+t;o.type=type;o.frequency.setValueAtTime(f,a);if(f2)o.frequency.exponentialRampToValueAtTime(f2,a+d);g.gain.setValueAtTime(0,a);g.gain.linearRampToValueAtTime(v,a+.008);g.gain.exponentialRampToValueAtTime(.0008,a+d);o.connect(g).connect(out);o.start(a);o.stop(a+d+.02)},
  hiss(fr,d,v){if(!live())return;const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain(),a=c.currentTime;s.buffer=noise;f.type='bandpass';f.frequency.value=fr;g.gain.setValueAtTime(v,a);g.gain.exponentialRampToValueAtTime(.0008,a+d);s.connect(f).connect(g).connect(out);s.start(a,Math.random()*2,d)},
  whistle(n=1){for(let i=0;i<n;i++){const L=i===n-1?.55:.2;for(let k=0;k<L/.045;k++)A.tone(k%2?2350:2180,i*.32+k*.045,.06,'square',.045)}},
  kick(v){A.tone(150,0,.11,'sine',Math.min(.6,.12+v*.018),52);A.hiss(1500,.05,.12)},
  boom(v){const k=Math.min(1,v/36);A.tone(105,0,.28,'sine',.9*k,32);A.tone(210,0,.07,'square',.18*k,70);A.hiss(900,.16,.55*k);A.hiss(3200,.05,.3*k)},
  step(v){A.hiss(260,.055,v)},
  punch(){A.tone(170,0,.13,'square',.3,48);A.hiss(1100,.09,.7);A.tone(1250,.12,.35,'sine',.06,700)},
  post(){A.tone(410,0,.5,'triangle',.4,370);A.tone(980,0,.25,'triangle',.15)},
  cheer(v=.5,d=3){if(!live())return;const a=c.currentTime,g=crowd.gain;g.cancelScheduledValues(a);g.setValueAtTime(g.value,a);g.linearRampToValueAtTime(v,a+.25);g.exponentialRampToValueAtTime(.05,a+d)},
  riot(){A.cheer(1,7);for(let i=0;i<30;i++)A.tone(i%4===3?420:300,i*.21,.08,'triangle',.24);A.tone(180,0,1.2,'sawtooth',.12,320)},
  goal(){A.cheer(.95,7);for(let i=0;i<22;i++)A.tone(i%3?300:460,.3+i*.17,.09,'triangle',.22)},
  tick(){A.tone(620,0,.05,'triangle',.07)},ok(){A.tone(520,0,.08,'triangle',.1);A.tone(780,.06,.12,'triangle',.1)},
  amb(t){if(!c||t<next)return;next=t+3+Math.random()*5;const b=Math.random()<.5;for(let i=0;i<(b?4:7);i++)A.tone(b?340:240+i%2*70,i*(b?.24:.16),.08,'triangle',.05)}
};
}
