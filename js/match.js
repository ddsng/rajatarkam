// Mesin pertandingan. Tidak menyentuh DOM atau three.js, jadi bisa diuji lewat Node.
// Koordinat: x sepanjang lapangan, z lebar lapangan, y ke atas. dir[t] = arah serang tim t.
{
const R=.11,G=9.8,clamp=(v,a,b)=>v<a?a:v>b?b:v,hyp=Math.hypot,rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a);
const angd=(a,b)=>{let d=(a-b)%(Math.PI*2);if(d>Math.PI)d-=Math.PI*2;if(d<-Math.PI)d+=Math.PI*2;return d};
const DUR={kick:.32,tackle:.42,slide:1,stumble:.55,fall:1.25,dive:.95,header:.55,throw:.4,punch:.42,jumpkick:.62,leap:1.25};

// Besarnya kemarahan untuk tiap keputusan wasit yang salah
const BOBOT={lemparan:.25,corner:.4,goalkick:.4,lama:.6,singkat:.6,lolosoff:.5,lolostangan:.6,offside:.8,palsu:.8,tangan:.9,diving:1,golkotor:1.4};

class Match{
  constructor(o){
    this.o=o;this.size=o.size;this.L=o.size.L;this.W=o.size.W;this.hx=this.L/2;this.hz=this.W/2;
    this.gw=o.size.gw/2;this.gh=o.size.gh;this.cage=!!o.size.cage;this.boxD=clamp(this.L*.155,6,16.5);this.boxW=clamp(this.W*.31,this.gw+2.5,20);
    const s=o.surface;
    // rain = sedang hujan, wet = seberapa basah lapangan (0 sampai 1). wx = menit-menit cuaca berbalik.
    this.rain=!!o.rain;this.wet=this.rain?1:0;this.wx=[];if(o.shift&&rnd()<.75){const a=rnd(8,76);this.wx=[a];if(a<58&&rnd()<.5)this.wx.push(a+rnd(14,30))}this.soak(s);
    this.puddles=[];
    // Rumput tidak rata: gundul (bola kencang, pantulan liar) dan rimbun (bola tersendat)
    this.turf=[];const nT=this.cage?0:Math.round(this.L*this.W/150);if(!s.mulus)for(let i=0;i<nT;i++){const tall=s.polos?0:i%2;this.turf.push({x:rnd(-.48,.48)*this.L,z:rnd(-.47,.47)*this.W,r:tall?rnd(1.6,3.6):rnd(1,3),tall})}if(!this.cage&&!s.mulus){for(const e of[-1,1])this.turf.push({x:e*(this.hx-1.8),z:rnd(-1,1),r:2.6,tall:0});this.turf.push({x:0,z:0,r:2.4,tall:0})}
    // Lapangan bolong-bolong: tambahan bercak gundul, dan genangannya mengisi bercak itu
    for(let i=0;i<(s.lubang||0);i++)this.turf.push({x:rnd(-.47,.47)*this.L,z:rnd(-.46,.46)*this.W,r:rnd(.8,2.7),tall:0});
    const lb=s.genang?this.turf.filter(p=>!p.tall&&Math.abs(p.x)<this.hx-3):[];for(let i=0;i<(s.genang||6);i++){const p=lb.length&&lb.splice(Math.floor(rnd(lb.length)),1)[0];this.puddles.push(p?{x:p.x,z:p.z,r:p.r*1.15+.3}:{x:rnd(-.44,.44)*this.L,z:rnd(-.42,.42)*this.W,r:rnd(1,2.4)})}
    this.lv=o.level;/* human = tim yang dimainkan di layar ini, orang = tim yang dimainkan manusia (main online: keduanya) */this.human=o.humans;this.orang=o.orang||o.humans;this.emit=o.emit||(()=>{});
    this.dir=[1,-1];this.score=[0,0];this.goals=[];this.half=1;this.clock=0;this.time=0;this.rate=90/(o.minutes*60);
    this.st=[0,1].map(()=>({shots:0,on:0,pass:0,passOk:0,foul:0,corner:0,poss:0,hit:0}));
    this.b={x:0,y:R,z:0,vx:0,vy:0,vz:0,curl:0,owner:null,last:null,recv:null,recvT:0,shotT:-9,passBy:null};
    this.ref={x:4,z:-5,h:0,ph:0,sp:0,vx:0,vz:0,st:'run',t:0,dur:1,safe:0,jatuh:0};this.sapi=null;this.sapiAt=o.sapi===false?[]:[rnd(6,40),rnd(50,84)].filter(()=>rnd()<TK.SAPI);this.out=[];this.heat=0;this.riots=0;this.hard=[.1,.1];this.want=[null,null];this.ruf=[0,0];this.hardT=0;this.hardS=[-99,-99];this.bubar=false;this.hk=Math.pow(4/(o.minutes||4),.7)*.6;this.fans=[];this.fanCd=0;this.ctrl=[null,null];this.charge=[null,null];this.path=[];this.nets=0;
    this.p=[];this.lines=[null,null];this.subs=[0,0];this.wear=[{},{}];this.gone=[[],[]];this.plan=['',''];this.coachT=0;
    // Skill: bag = dua skill pilihan tiap tim, isi = seberapa penuh masing-masing (0 sampai 1), slot = slot yang terakhir ditekan, mbah = sisa detik Mbah menjaga gawang, grudge = emosi tim setelah temannya pingsan
    // pride = harga diri tim, will = keinginan tim memancing keributan, siasat = 'bola' atau 'ribut', sebab = alasan laga dihentikan
    // salah = berapa kali tiap tim dirugikan wasit, putus = hitungan keputusan [benar, terbalik] menurut jenisnya, dosa = pelanggaran tim penyerang yang dibiarkan wasit, offs = penerima umpan yang posisinya dinilai
    // antre = pergantian yang menunggu bola keluar, pergi = pemain yang sedang berjalan ke luar lapangan
    // lost = menit yang hilang di babak ini, add = waktu tambahan yang diumumkan, ribut = ada kerusuhan di babak ini
    this.antre=[];this.pergi=[];this.gid=0;this.lost=0;this.add=0;this.ribut=false;
    this.bag=[0,1].map(t=>[...new Set([...(o.skills&&o.skills[t]||[]),...(o.teams[t].skill||[]),...Object.keys(TK.POWERS)])].slice(0,TK.SLOT));this.isi=[[0,0],[0,0]];this.isiK=1/clamp((o.minutes||4)/4,.6,1.7);this.slot=[0,0];this.mbah=[0,0];this.grudge=[0,0];this.med=null;this.md=['',''];
    this.pride=[TK.PRIDE,TK.PRIDE];this.will=[0,0];this.siasat=['',''];this.buruT=[6,6];this.sebab='';this.kalap=-1;this.salah=[0,0];this.putus={};this.dosa=null;this.protes=-1;this.protesT=0;this.ngeluh=[];this.offs=null;
    const rt=[0,1].map(t=>o.teams[t].rtg||76),pw=[0,1].map(t=>o.teams[t].squad.slice(1,11).reduce((a,q)=>a+q.st.pow,0)/10);this.unggul=[0,1].map(t=>({bola:clamp((rt[t]-rt[1-t])/7,-1,1),otot:clamp((pw[t]-pw[1-t])/28,-1,1)}));
    for(let t=0;t<2;t++){
      const tm=o.teams[t],L=this.lines[t]=TK.tac.copy(o.lineups[t]);
      [{id:0,l:-1,u:.03,w:0},...TK.tac.spots(L)].forEach((h,i)=>this.p.push(this.who({team:t,i,id:this.p.length,gk:i===0,u:h.u,w:h.w,line:h.l,
        x:0,z:0,vx:0,vz:0,h:0,st:'run',t:0,ph:rnd(6),stam:1,hp:100,run:0,yel:0,mad:null,madT:0,noBall:0,cd:0,think:0,buf:null,hold:0,dz:0,sprint:false,
        },tm.squad[h.id])));
    }
    this.kickoff(0);
  }
  // ---------- pemain dan strategi ----------
  who(p,q){const has=k=>q.sk.includes(k);p.rid=q.id;p.q=q;p.num=q.num;p.name=q.name;p.sk={};for(const k of q.sk)p.sk[k]=true;
    // Di mode Challenge selisih rating dibuat lebih terasa di lapangan: beda = tambahan statistik tiap satu angka rating di atas atau di bawah 76
    const g=(this.o.beda||0)*(q.rtg-76),st=g?Object.fromEntries(Object.entries(q.st).map(([k,v])=>[k,k==='tmp'?v:clamp(v+g,15,110)])):q.st;
    p.spd=.86+q.spd*.2+g/420+(has('kencang')?.045:0);p.S=st;p.tek=.48+.48*st.atk/100;p.fis=TK.badan(st.pow);p.mass=p.fis+(has('kuat')?.22:0);return p}
  // Cedera: komputer langsung mengganti pemain kalau jatah masih ada; pemain manusia memilih sendiri lewat menu.
  bench(t){return this.o.teams[t].squad.slice(1).filter(q=>TK.tac.lineOf(this.lines[t],q.id)<0&&!this.gone[t].includes(q.id)&&!this.antre.some(a=>a.t===t&&a.id===q.id)&&(this.wear[t][q.id]??100)>35)}
  // Sisa pergantian yang masih bisa dipakai, dan cadangan terbaik yang akan masuk
  left(t){return Math.max(0,Math.min(TK.SUBS-this.subs[t]-this.antre.filter(a=>a.t===t).length,this.bench(t).length))}
  best(t){return this.bench(t).sort((a,c)=>(this.wear[t][c.id]??100)+c.fis*20-(this.wear[t][a.id]??100)-a.fis*20)[0]}
  injure(p){
    if(p.gk||p.ko||p.inj||!this.p.includes(p))return;const t=p.team,can=this.left(t)>0,name=p.name;p.inj=true;
    if(!this.orang[t]&&can&&rnd()<.7){const b=this.pull(p);this.emit('injury',{p,name,nanti:b.name});return}
    this.emit('injury',{p,name,ask:this.orang[t]&&can})}
  // Minta pergantian. Pemainnya baru benar-benar berganti saat bola keluar, sebelum itu ia tetap bermain. Hasilnya nama cadangan yang siap masuk.
  pull(p){const t=p.team,b=this.best(t);if(!b||this.left(t)<1||this.antre.some(a=>a.p===p))return false;
    this.antre.push({t,p,rid:p.rid,id:b.id,at:this.time});if(this.phase==='half')this.tukar(false);return b}
  nunggu(p){return this.antre.some(a=>a.p===p)}
  // Pindahkan nama di susunan: pemain p keluar, cadangan id masuk ke tempat yang sama
  ganti(p,id,g){const t=p.team,rid=p.rid;if(!this.setLineup(t,TK.tac.swap(this.lines[t],rid,id),g))return false;this.gone[t].push(rid);return true}
  // Titik keluar masuk: garis samping terdekat, atau pintu pagar kalau di kurungan
  tepi(p){return this.cage?{x:(p.x<0?-1:1)*this.hx*.5,z:-this.hz-1.2,in:-this.hz+.6}:{x:clamp(p.x,-this.hx+3,this.hx-3),z:(p.z<0?-1:1)*(this.hz+1.7),in:(p.z<0?-1:1)*(this.hz+1.2)}}
  // Badan pemain yang sudah tidak ikut bermain dan sedang menuju titik e
  bayang(p,e){return{id:60+this.gid++%8,team:p.team,q:p.q,num:p.num,gk:false,x:p.x,z:p.z,vx:0,vz:0,h:p.h,ph:p.ph,sp:0,st:'run',t:0,dur:1,inj:p.inj,gx:e.x,gz:e.z,age:0,tiba:0}}
  // Bola sudah keluar: yang diganti berjalan ke garis samping, penggantinya menunggu di sana lalu berlari masuk
  tukar(jalan=true){
    for(const a of this.antre.splice(0)){const p=a.p;if(!this.p.includes(p)||p.ko||p.rid!==a.rid)continue;
      if(jalan&&(this.phase==='set'&&this.setp.tk===p||p.st==='wind'||p.y)){this.antre.push(a);continue}
      const e=this.tepi(p),g=jalan?this.bayang(p,e):null;
      if(!this.ganti(p,a.id,g))continue;this.lost+=.5;if(!g)continue;
      this.pergi.push(g);p.x=e.x+1;p.z=e.in;p.vx=p.vz=0;p.h=Math.atan2(-e.z,0);this.set(p,'run');p.nanti=g;p.noBall=0;p.buf=null;
      if(this.b.owner===p)this.b.owner=null;if(this.b.recv===p)this.b.recv=null;
      if(this.phase==='dead'&&this.dead.tk===p)this.dead.tk=this.near(p.team,this.dead.x,this.dead.z,p)||this.gkOf(p.team)}}
  // Ada yang belum sampai di garis samping, atau tandu masih bekerja: wasit menunggu
  sibuk(){return!!this.med||this.pergi.some(g=>g.tiba<.6)}
  stepPergi(dt){
    for(const g of this.pergi){g.age+=dt;if(g.tiba){g.tiba+=dt;g.sp=0;g.vx=g.vz=0;g.h+=clamp(angd(Math.atan2(-g.z,0),g.h),-6*dt,6*dt);continue}
      const dx=g.gx-g.x,dz=g.gz-g.z,D=hyp(dx,dz)||1,v=Math.min(g.inj?6:7.2,g.sp+14*dt);if(D<Math.max(.25,v*dt)){g.tiba=.01;continue}
      g.sp=v;g.vx=dx/D*v;g.vz=dz/D*v;g.x+=g.vx*dt;g.z+=g.vz*dt;g.h+=clamp(angd(Math.atan2(dz,dx),g.h),-9*dt,9*dt);g.ph+=this.stride(v)*dt}
    if(this.pergi.some(g=>g.tiba>1.6||g.age>9))this.pergi=this.pergi.filter(g=>g.tiba<=1.6&&g.age<=9);
    for(const p of this.p)if(p.nanti&&(p.nanti.tiba||p.nanti.age>5||this.phase==='play'&&!this.cage))p.nanti=null}
  // ---------- pingsan dan tandu ----------
  // Health di bawah 10% karena kekerasan: pemain tergeletak sampai bola keluar, lalu ditandu. Teman setimnya makin panas.
  // Selalu tersisa dua pemain lapangan yang sadar, supaya laga tetap bisa jalan.
  faint(q){if(q.ko||q.gk||!q.S)return;const b=this.b,t=q.team;if(this.mates(t).filter(p=>p!==q&&!p.gk&&!p.ko&&!this.out.includes(p)).length<2){q.hp=Math.max(q.hp,10);q.inj=true;return}q.ko=true;q.inj=true;q.koT=this.time;q.mad=null;q.lift=0;if(b.owner===q){b.owner=null;b.vx=q.vx;b.vz=q.vz}if(b.recv===q)b.recv=null;this.set(q,'fall',1e6);
    this.grudge[t]=Math.min(24,this.grudge[t]+8);this.harga(t,-4);this.harga(1-t,2);if(this.ctrl[t]===q){this.ctrl[t]=this.near(t,b.x,b.z,q);this.charge[t]=null}this.emit('pingsan',{q})}
  tmp(p){return Math.min(1,(p.S.tmp+this.grudge[p.team])/100)}
  // Pemain yang ditandu diganti cadangan. Tanpa cadangan timnya kurang orang, tapi selalu tersisa minimal dua pemain selain kiper.
  carried(p){if(p===this.ref)return this.tanpaWasit();const t=p.team,name=p.name;if(this.med&&this.med.p===p)this.med=null;p.lift=0;this.lost+=.8;
    const a=this.antre.find(a=>a.p===p);this.antre=this.antre.filter(a=>a.p!==p);const id=a?a.id:this.left(t)>0?this.best(t).id:0;
    if(id&&this.ganti(p,id)){p.vx=p.vz=0;p.noBall=0;p.cd=0;this.set(p,'run');this.emit('injury',{p,name,out:true,sub:p.name});return}
    if(this.mates(t).filter(q=>!q.gk&&!q.ko&&!this.out.includes(q)).length>1){this.out.push(p);this.emit('injury',{p,name,out:true});return}
    p.ko=false;p.hp=Math.max(p.hp,14);p.vx=p.vz=0;this.set(p,'run');this.emit('bangun',{p})}
  clearKo(){for(const p of this.p.slice())if(p.ko)this.carried(p);if(this.ref.cedera&&!this.ref.off)this.tanpaWasit();this.med=null;this.sapi=null;if(this.out.length)this.sendOff()}
  stepMed(dt){
    let M=this.med;const ph=this.phase;if(!M){if(ph==='riot'||ph==='set')return;
      // Di kurungan bola tidak pernah keluar, jadi petugas masuk setelah delapan detik
      const siap=(p,s)=>ph==='dead'||ph==='goal'||(this.cage||s)&&this.time-p.koT>(s||8),w=this.ref,p=this.p.find(p=>p.ko&&!this.out.includes(p)&&siap(p))||(w.cedera&&!w.off&&siap(w,4)?w:null);if(!p)return;
      const x=this.cage?(p.x<0?-1:1)*this.hx*.5:clamp(p.x,-this.hx+1,this.hx-1),z=this.cage?-this.hz-1.5:(p.z<0?-1:1)*(this.hz+1.9);this.med=M={p,x,z,x0:x,z0:z,h:Math.atan2(p.z-z,p.x-x),k:0,t:0,ph:0,sp:0};this.emit('tandu',{p})}
    const p=M.p;if(p!==this.ref&&(!this.p.includes(p)||!p.ko)){this.med=null;return}M.t+=dt;
    if(M.k===1){M.sp=0;p.lift=Math.min(.62,M.t*1.3);if(M.t>.5){M.k=2;M.t=0}}
    else{const gx=M.k?M.x0:p.x,gz=M.k?M.z0:p.z,dx=gx-M.x,dz=gz-M.z,D=hyp(dx,dz)||1,v=M.k?7.5:10;
      if(D<Math.max(.35,v*dt)){if(M.k){p.x=clamp(M.x,-this.hx+.5,this.hx-.5);p.z=clamp(M.z,-this.hz+.5,this.hz-.5);return this.carried(p)}M.k=1;M.t=0;p.h=M.h}
      else{M.sp=v;M.x+=dx/D*v*dt;M.z+=dz/D*v*dt;M.h+=clamp(angd(Math.atan2(dz,dx),M.h),-5*dt,5*dt)}}
    M.ph+=this.stride(M.sp)*dt;if(M.k){p.h=M.h;p.x=M.x+Math.cos(M.h)*.45;p.z=M.z+Math.sin(M.h)*.45;p.vx=p.vz=0}}
  // Operan yang gagal (melenceng, memantul, atau kehabisan tenaga) dianggap bola lepas, supaya kursor dan pengejar tidak terpaku pada penerimanya
  lostPass(){const b=this.b,r=b.recv;if(!r||b.owner||this.phase!=='play')return;const a=this.time-b.recvT;if(r.ko||r.st==='fall'){b.recv=null;return}if(b.cross?a<b.land+.6&&b.y>.6:a<.3)return;
    const v=hyp(b.vx,b.vz);let near=9;for(const s of this.path){const u=Math.min(s.t,1.2);near=Math.min(near,hyp(s.x-r.x-r.vx*u,s.z-r.z-r.vz*u))}
    if(!(v<4||b.last!==b.passBy||a>.6&&near>3||a>3.5))return;const mr=this.meet(r).t;let bt=1e9;for(const p of this.mates(r.team))if(p!==r&&!p.gk&&p.st!=='fall')bt=Math.min(bt,this.meet(p).t);
    if(bt<mr-.12||a>3.5)b.recv=null}
  // Kursor pindah sendiri ke pemain yang paling masuk akal; ada jeda singkat supaya tidak loncat-loncat.
  // Saat bola mati kursor juga dicari ulang, supaya sudah dekat bola ketika laga lanjut.
  auto(t){
    const b=this.b,c=this.ctrl[t],ph=this.phase;if(this.adu||ph!=='play'&&ph!=='dead'&&!(ph==='set'&&this.setp.type!=='penalty'&&this.setp.team!==t))return;
    if(ph==='play'&&(b.owner&&b.owner.team===t||!b.owner&&b.recv&&b.recv.team===t))return;
    const ada=c&&this.p.includes(c)&&!c.ko&&!c.nanti,sw=this.swT||(this.swT=[-9,-9]);if(ada&&(this.time-sw[t]<.35||c.sup&&c.st==='slide'))return;
    const d=this.dir[t],loose=ph==='play'&&!b.owner,o=ph==='dead'?this.dead:b,vx=b.owner?b.owner.vx*.3:0,vz=b.owner?b.owner.vz*.3:0,jr=p=>hyp(o.x+vx-p.x,o.z+vz-p.z),
      // Bola lepas: siapa yang sampai lebih dulu, asal tidak terlalu jauh dari bola. Umpan panjang lawan: kursor menyusul saat bolanya mendekat. Selain itu: yang terdekat, dan pemain yang sudah dilewati lawan sedikit dirugikan.
      val=p=>loose?this.meet(p).t*6+jr(p)*.12+Math.max(0,jr(p)-14)*.8:jr(p)+((p.x-o.x)*d>.5?1.6:0);
    let q=null,s=1e9;for(const p of this.mates(t)){if(p.gk||p.st==='fall'||p.ko||p.nanti)continue;const v=val(p);if(v<s){s=v;q=p}}
    if(!q||q===c)return;
    // Pemain yang sedang menekel atau menendang tetap dipegang, kecuali aksinya sudah tertinggal jauh dari bola
    const bebas=!ada||c.gk||c.st==='fall',sibuk=ada&&c.st!=='run'&&c.st!=='stumble',lp=this.lepas||(this.lepas=[null,null]),/* baru saja dilepas: jangan langsung balik lagi */balik=lp[t]===q&&this.time-sw[t]<1.1;
    if(bebas||s<val(c)-(sibuk?6:loose?.8:1.1)-(balik?5:0)){lp[t]=c;this.ctrl[t]=q;if(!this.oper(c,q)){this.charge[t]=null;if(c)c.buf=null}sw[t]=this.time;this.emit('switch',{t})}}
  // Tembakan langsung: pemain t yang dipegang orang sudah menekan (atau masih menahan) Shoot sebelum bola sampai
  niat(p){const t=p.team,c=this.charge[t];return this.orang[t]&&p===this.ctrl[t]&&!p.gk&&this.phase==='play'&&!!(p.buf&&p.buf.k==='shoot'||c&&c.k==='shoot')}
  // Niat itu pindah dari pemain a ke q selama bola tidak dikuasai lawan
  oper(a,q){if(!a||a===q||this.defending(q.team))return false;if(a.buf&&a.buf.k==='shoot'){q.buf=a.buf;a.buf=null}return true}
  // Keunggulan khusus tim: baja (tahan banting), angin (dash dan tenaga), alir (operan rapi)
  pk(p,k){const g=this.o.teams[p.team],P=g&&g.perk;return!!P&&(P.k===k||!!P.l&&P.l.includes(k))}
  // Kekuatan duel udara: 1 dari bakat pemain, 1 lagi dari passive skill Kepala batu
  kepala(p){return(p.sk.sundul?1:0)+(this.pk(p,'batu')?1:0)}
  gy(p){return this.o.teams[p.team].g}
  // Terapkan susunan baru saat laga berjalan. Pemain yang masuk mengambil tempat pemain yang keluar.
  setLineup(t,L,g){
    const T=TK.tac,on=this.mates(t).filter(p=>!p.gk),ids=T.flat(L);if(ids.length!==on.length||ids.some(i=>this.gone[t].includes(i)))return false;
    const inn=ids.filter(i=>!on.some(p=>p.rid===i)),out=on.filter(p=>!ids.includes(p.rid));if(this.subs[t]+inn.length>TK.SUBS)return false;
    out.forEach((p,k)=>{const o=p.name;this.wear[t][p.rid]=p.hp;this.who(p,this.o.teams[t].squad[inn[k]]);p.hp=this.wear[t][p.rid]??100;p.stam=1;p.yel=0;p.prov=0;p.inj=false;p.ko=false;p.lift=0;p.mad=null;for(const q of this.p)if(q.mad===p)q.mad=null;this.subs[t]++;this.emit('sub',{t,p,out:o,g})});
    for(const s of T.spots(L)){const p=on.find(p=>p.rid===s.id);p.u=s.u;p.w=s.w;p.line=s.l}
    this.lines[t]=T.copy(L);return true;
  }
  // Pelatih komputer: menyesuaikan strategi dengan skor dan waktu
  coach(t){
    const lead=this.score[t]-this.score[1-t],c=this.clock,k=lead>0&&c>84?'belakang':lead<0&&c>78?'depan':lead<0&&c>52?'serang':lead>1&&c>60?'tahan':'';
    if(!k||k===this.plan[t])return;this.plan[t]=k;const ids=TK.tac.flat(this.lines[t]);
    if(this.setLineup(t,TK.tac.fill(this.o.teams[t],ids,TK.tac.PRE[k].c(ids.length))))this.emit('plan',{t,k});
  }
  // Turun minum: komputer mengganti pemain yang pincang
  rest(t){
    let L=this.lines[t];const tm=this.o.teams[t],lim=this.mates(t).filter(p=>!p.gk&&p.hp<45).sort((a,b)=>a.hp-b.hp).slice(0,TK.SUBS-this.subs[t]);
    const bench=tm.squad.slice(1).map(q=>q.id).filter(i=>TK.tac.lineOf(L,i)<0&&!this.gone[t].includes(i)&&(this.wear[t][i]??100)>60);
    for(const p of lim){const i=bench.shift();if(i===undefined)break;L=TK.tac.swap(L,p.rid,i)}if(L!==this.lines[t])this.setLineup(t,L);
  }
  // Perlambatan bola di tanah: tajam saat kencang, halus saat menggelinding pelan
  soak(s=this.o.surface){const w=this.wet;this.sf={dec:s.dec*(1-.18*w),e:s.e*(1-.15*w),acc:s.acc*(1-.2*w),spd:s.spd,bump:s.bump}}
  weather(dt){
    if(this.phase==='play'&&this.wx.length&&this.clock>=this.wx[0]){this.wx.shift();this.rain=!this.rain;this.emit('weather',{rain:this.rain})}
    const t=this.rain?1:0;if(this.wet!==t){this.wet=clamp(this.wet+(t?dt/5:-dt/9),0,1);this.soak()}}
  drag(v){return this.sf.dec*(.62+.075*v)}
  // Kecepatan awal supaya bola tiba di jarak d dengan kecepatan vend, beserta waktu tempuhnya
  launch(d,vend){let v=vend,T=0;const n=Math.ceil(d/.5),h=d/n;for(let i=0;i<n;i++){v=Math.min(27,v+this.drag(v)/v*h);T+=h/v}return{v,T}}
  // Lama menahan tombol sampai power penuh
  full(k){return .48}
  mates(t){return this.p.filter(p=>p.team===t)}
  gkOf(t){return this.p.find(p=>p.team===t&&p.gk)}
  set(p,s,d=0){p.st=s;p.t=0;p.dur=d||DUR[s]||9}
  kickoff(team){
    this.clearKo();this.pergi=[];for(const p of this.p)p.nanti=null;this.b.tiger=this.b.magic=null;
    this.fans=[];
    for(const p of this.p){const d=this.dir[p.team];let u=p.gk?.03:p.u*.66+.02;p.x=(Math.min(u,.47)-.5)*this.L*d;p.z=p.w*this.W;p.vx=p.vz=0;p.h=d>0?0:Math.PI;this.set(p,'run');p.buf=null;p.noBall=0}
    const tk=this.mates(team).reduce((a,b)=>b.u>a.u||(b.u===a.u&&Math.abs(b.w)<Math.abs(a.w))?b:a);
    for(const p of this.mates(1-team)){const r=Math.min(this.W*.16,8);if(hyp(p.x,p.z)<r)p.x=-this.dir[p.team]*r}
    this.ready('kickoff',team,tk,0,0);if(this.antre.length)this.tukar();
    this.ctrl=[0,1].map(t=>t===team?tk:this.near(t,0,0));
  }
  near(t,x,z,not,gk=false){let b=null,bd=1e9;for(const p of this.p)if(p.team===t&&p!==not&&!p.ko&&!p.nanti&&(gk||!p.gk)){const d=hyp(p.x-x,p.z-z);if(d<bd){bd=d;b=p}}return b}
  restart(type,team,x,z){
    if(this.phase!=='play')return;if(this.adu)return this.hasilAdu(false);
    const b=this.b;if(b.owner){b.owner.hold=0;b.owner=null}b.recv=null;this.charge=[null,null];
    this.phase='dead';this.dead={type,team,x,z,t:0,tk:type==='goalkick'?this.gkOf(team):this.near(team,x,z)};
    this.emit('restart',{type,team});
  }
  ready(type,team,tk,x,z){
    const b=this.b,d=this.dir[team];this.phase='set';this.setp={type,team,tk,t:0,x,z,back:{freekick:3,corner:2.4,penalty:3.4,goalkick:2.8}[type]||.55};
    Object.assign(b,{x,z,y:type==='throw'?1.75:R,vx:0,vy:0,vz:0,curl:0,cx:0,tiger:null,magic:null,cross:false,owner:tk,last:tk,recv:null});
    let hx=d,hz=0;if(type==='throw'){hx=.2*d;hz=-Math.sign(z)}if(type==='corner'){hx=-d*.2;hz=-Math.sign(z)}
    tk.h=Math.atan2(hz,hx);tk.x=x-Math.cos(tk.h)*(type==='throw'?0:this.setp.back);tk.z=z-Math.sin(tk.h)*(type==='throw'?0:this.setp.back);tk.vx=tk.vz=0;this.set(tk,'run');tk.hold=0;
    this.ctrl[team]=tk;this.charge[team]=null;
    if(type==='penalty'){
      for(const p of this.p)if(p!==tk&&!p.ko&&!(p.gk&&p.team!==team)){const k=this.batasPen()-rnd(1.5);if(p.x*d>k)p.x=k*d}
      const g=this.gkOf(1-team);g.x=d*(this.hx-.2);g.z=0;g.h=d>0?Math.PI:0;this.set(g,'run');
    }
  }
  // ---------- utama ----------
  step(dt,inp=[null,null]){
    this.time+=dt;this.inp=inp;
    const b=this.b;if(this.adu&&this.phase!=='over')return this.stepAdu(dt,inp);
    if(this.phase==='over'||this.phase==='half'){for(const p of this.p){this.move(p,0,0,0,dt);this.anim(p,dt)}return}
    // Jam berhenti selama bola di luar. Sebagian waktu yang hilang dikembalikan sebagai waktu tambahan di akhir babak.
    if(this.phase==='play')this.clock+=dt*this.rate;else if(this.phase!=='riot')this.lost+=dt*this.rate*.07;
    if(!this.add&&this.clock>=(this.half===1?45:90))this.umum();
    if(this.antre.length&&(this.phase==='dead'||this.phase==='set'&&this.setp.type!=='penalty'||this.cage&&this.phase==='play'))this.tukarSiap();
    if(this.pergi.length||this.p.some(p=>p.nanti))this.stepPergi(dt);
    if(this.out.length)this.sendOff();
    if(this.phase==='play'&&!this.cekHenti())this.isiSkill(dt);
    if(this.phase==='play'&&(this.coachT-=dt)<0){this.coachT=1;for(let t=0;t<2;t++)if(!this.orang[t])this.coach(t)}
    this.referee(dt);this.predict();this.lostPass();this.stepMed(dt);if(this.fans.length)this.stepFans(dt);this.stepSapi(dt);
    if(this.phase==='play'){this.mood(dt);this.heat=Math.max(0,this.heat-.002*this.hk*dt);if(this.heat>=.985)this.startRiot()}else if(this.phase==='riot')this.stepRiot(dt);
    this.still=this.phase==='play'&&!b.owner&&hyp(b.vx,b.vz)<1?(this.still||0)+dt:0;this.jurus(dt);this.weather(dt);if(this.phase==='dead')this.stepDead(dt);
    if(this.phase==='goal'){this.gt=(this.gt||0)+dt;if(this.gInfo.anulir&&this.gt>2.6)this.lanjutAnulir()}
    const ot=b.owner?b.owner.team:b.recv?b.recv.team:b.last?b.last.team:0;
    if(this.phase==='play'){this.st[ot].poss+=dt}
    for(let t=0;t<2;t++){this.roles(t);if(inp[t])this.auto(t)}
    for(const p of this.p){
      if(p.ko){p.t+=dt;p.st='fall';p.dur=1e6;if(!p.lift)this.move(p,p.vx,p.vz,hyp(p.vx,p.vz)*.5,dt,14,true);continue}
      if(p.nanti){this.move(p,0,0,0,dt);this.face(p,p.nanti.x,p.nanti.z,dt);p.t+=dt;p.st='run';this.anim(p,dt);continue}
      p.t+=dt;p.cd-=dt;p.noBall-=dt;p.think-=dt;if(p.buf&&(p.buf.t-=dt)<0)p.buf=null;
      if(p.st!=='leap'&&p.y){p.y=0;this.emit('land',{x:p.x,z:p.z,p})}
      if(p.st==='wind')this.windStep(p,dt);
      if(p.st!=='run'&&p.t>p.dur){if(p.st==='slide'||(p.st==='tackle'||p.st==='jumpkick')&&!p.won)this.set(p,'stumble',p.st==='tackle'?p.quick?.1:.3:p.sk.sleding&&p.st==='slide'?.15:.45);else this.set(p,'run')}
      const inn=inp[p.team];
      if(p.st==='slide'&&p.sup)this.superSlide(p,dt);
      else if(this.phase==='goal')this.celebrate(p,dt);
      else if(p.st==='slide'){const k=Math.max(0,1-p.t/p.dur);this.move(p,Math.cos(p.h),Math.sin(p.h),11*k,dt,30,true);this.slideHit(p)}
      else if(p.st==='leap'){const u=p.t/p.dur,X=this.hx-1.2,Z=this.hz-1.2;p.y=Math.max(0,4*3.1*u*(1-u));p.x=clamp(p.x+p.vx*dt,-X,X);p.z=clamp(p.z+p.vz*dt,-Z,Z)}
      else if(p.st==='dive'){const u=p.t;p.vz=p.dz*(u<.07?.35:u<.5?1.06:Math.max(0,1-(u-.5)*3.2)*.55);p.vx*=Math.exp(-5*dt);p.x+=p.vx*dt;p.z=clamp(p.z+p.vz*dt,-this.gw-.1,this.gw+.1)}
      else if(p.st==='fall'||p.st==='stumble')this.move(p,p.vx,p.vz,hyp(p.vx,p.vz)*.5,dt,14,true);
      else if(p.st==='jumpkick'&&this.terbang(p,dt)){}
      else if(inn&&p===this.ctrl[p.team])this.humanMove(p,inn,dt);
      else this.ai(p,dt);
      if(p.st==='tackle')this.tackleHit(p);
      if(p.st==='jumpkick')this.kickHit(p);
      this.anim(p,dt);
    }
    for(let t=0;t<2;t++)if(inp[t]&&this.phase!=='goal')this.humanAct(t,inp[t],dt);
    this.separate();if(this.cage)this.fence();this.ball(dt);
    if(this.phase==='set')this.stepSet(dt);this.jagaKotak();
    if(this.phase==='play'){
      const danger=b.owner?false:hyp(b.vx,b.vz)>13;
      if(!danger&&this.clock>=(this.half===1?45:90)+this.add){b.owner&&(b.owner.hold=0);if(this.half===2&&this.o.adu&&this.score[0]===this.score[1])return this.mulaiAdu();this.phase=this.half===1?'half':'over';this.emit(this.phase)}
    }
  }
  // Cadangan masuk begitu bola keluar. Di kurungan bola tidak pernah keluar, jadi gantinya sambil jalan saat pemainnya jauh dari bola.
  tukarSiap(){if(this.phase!=='play')return this.tukar();const b=this.b,A=this.antre,ok=a=>this.time-a.at>3&&b.owner!==a.p&&b.recv!==a.p&&a.p.st==='run'&&hyp(b.x-a.p.x,b.z-a.p.z)>5;const S=A.filter(ok);if(!S.length)return;this.antre=S;this.tukar();this.antre.push(...A.filter(a=>!S.includes(a)))}
  // Pengumuman waktu tambahan: 1 sampai 5 menit, atau sampai 10 menit kalau di babak itu ada kerusuhan
  umum(){let n=clamp(Math.round(this.lost),1,this.ribut?10:5),k='';const s=this.score,l=s[0]===s[1]?-1:s[0]>s[1]?0:1;
    // Hitungan wasit bisa salah: kelamaan merugikan yang unggul, kependekan merugikan yang tertinggal
    if(this.half===2&&l>=0&&this.vonis('waktu')){if(n<2||rnd()<.5){n=Math.min(10,n+3);k='lama'}else{n=1;k='singkat'}}
    this.add=n;this.emit('tambahan',{n});if(k)this.zalim(k==='lama'?l:1-l,k,{n})}
  // Menit untuk dicatat, misalnya 37 atau 90+2
  menit(){const b=this.half===1?45:90,c=Math.floor(this.clock)+1;return c>b?`${b}+${c-b}`:c}
  second(){this.clearKo();if(this.antre.length)this.tukar(false);this.lost=0;this.add=0;this.ribut=false;this.half=2;this.clock=45;this.dir=[-1,1];for(const p of this.p){const s=this.pk(p,'semangat');p.hp=Math.min(p.inj?s?70:45:100,p.hp+(s?45:10));p.stam=Math.min(1,p.stam+.5)};for(let t=0;t<2;t++)if(!this.orang[t])this.rest(t);this.kickoff(1)}
  // ---------- sapi lepas ----------
  // Sesekali sapi warga masuk dari garis seberang dan menyeruduk siapa pun yang membawa bola. Larinya kencang tapi beloknya lebar, jadi bisa dihindari dengan belok tajam, mengoper, atau melompat.
  sapiMasuk(){const c=this.cage,x=c?(rnd()<.5?-1:1)*this.hx*.5:clamp(this.b.x+rnd(-14,14),-this.hx+2,this.hx-2),z=-this.hz-(c?2.8:4);
    this.sapi={x,z,x0:x,z0:z,vx:0,vz:0,h:Math.PI/2,sp:2,ph:0,st:'cari',t:0,n:0,cd:1};this.emit('sapi',{x,z})}
  stepSapi(dt){const s=this.sapi,b=this.b,main=this.phase==='play',mati=!main&&!this.pen()&&(this.phase==='dead'||this.phase==='set');if(!s){if(main&&this.sapiAt.length&&this.clock>=this.sapiAt[0]){this.sapiAt.shift();this.sapiMasuk()}return}
    if(main)s.t+=dt;s.cd-=dt;if(s.st!=='pulang'&&(!main&&!mati||s.t>18||s.n>1&&s.cd<=0))s.st='pulang';
    const o=main&&s.st!=='pulang'?b.owner:null,q=o&&!o.gk&&!o.ko?o:null;let x,z,v,bl=2.5;
    if(s.st==='pulang'){const dlm=s.z>-this.hz+1.5;x=s.x0;z=dlm&&Math.abs(s.x-s.x0)>1?-this.hz+1.2:s.z0;v=6.5;bl=4;if(hyp(s.x-s.x0,s.z-s.z0)<1.2){this.sapi=null;this.emit('sapiPergi',{});return}}
    // Bola mati: sapinya makan rumput dulu
    else if(mati){x=s.x+Math.cos(s.h)*5;z=s.z+Math.sin(s.h)*5;v=s.z<-this.hz+4?3:0;s.st='rumput'}
    else if(s.cd>0&&s.n){x=s.x+Math.cos(s.h)*5;z=s.z+Math.sin(s.h)*5;v=7}
    else{const D=hyp(b.x-s.x,b.z-s.z),u=q?Math.min(.5,D/12):0;x=b.x+(q?q.vx*u:0);z=b.z+(q?q.vz*u:0);v=q?10.2:5.5;s.st=q&&D<11?'seruduk':'cari'}
    s.h+=clamp(angd(Math.atan2(z-s.z,x-s.x),s.h),-bl*dt,bl*dt);s.sp+=clamp(v-s.sp,-9*dt,7*dt);s.vx=Math.cos(s.h)*s.sp;s.vz=Math.sin(s.h)*s.sp;s.x=clamp(s.x+s.vx*dt,-this.hx-3,this.hx+3);s.z=clamp(s.z+s.vz*dt,-this.hz-4.2,this.hz+2);s.ph+=s.sp*dt*2.1;
    if(!q)return;const dx=q.x-s.x,dz=q.z-s.z,D=hyp(dx,dz);
    // Pemain komputer yang sadar diincar cepat-cepat mengoper
    if(D<5&&!(this.orang[q.team]&&this.ctrl[q.team]===q)&&q.st==='run'&&rnd()<dt*.5){const m=this.bestPass(q,25);if(m.q){this.passTo(q,m.q,'pass');return}}
    if(D<1.65&&s.cd<=0&&this.hurtable(q)&&Math.abs(angd(Math.atan2(dz,dx),s.h))<1.1){s.n++;s.cd=1.5;const h=s.h;this.knock(q,h,1.7,7);this.emit('seruduk',{q,x:q.x,z:q.z,h})}}
  // ---------- penalti ----------
  // Sampai bola ditendang hanya penendang dan kiper lawannya yang boleh ada di kotak penalti. Yang lain berbaris di luar kotak, di kiri dan kanan jalur lari penendang.
  batasPen(){return this.hx-this.boxD-1.8}
  pen(){return this.phase==='set'&&this.setp.type==='penalty'?this.setp:this.phase==='dead'&&this.dead.type==='penalty'?this.dead:null}
  luarKotak(p){const s=this.pen();return!!s&&p!==s.tk&&!p.ko&&!p.nanti&&!(p.gk&&p.team!==s.team)}
  barisPen(p,dt){const s=this.pen(),d=this.dir[s.team],A=this.p.filter(q=>!q.gk&&this.luarKotak(q)),i=A.indexOf(p),n=Math.max(2,Math.floor((this.hz-3.7)/1.7)*2),j=i%n;
    this.go(p,d*(this.batasPen()-.5-Math.floor(i/n)*1.8),(j%2?1:-1)*Math.min(this.hz-.7,4.8+(j>>1)*1.7),dt,this.phase==='dead')}
  jagaKotak(){const s=this.pen();if(!s||this.phase!=='set')return;const d=this.dir[s.team],k=this.batasPen();for(const p of this.p)if(this.luarKotak(p)&&p.x*d>k){p.x=k*d;if(p.vx*d>0)p.vx=0}}
  stepDead(dt){
    const d=this.dead,b=this.b;d.t+=dt;this.taker(d);
    const tk=d.tk,k=hyp(tk.x-d.x,tk.z-d.z);
    if(d.t<9&&this.sibuk()||d.t<6&&this.ref.st==='fall'&&!this.ref.cedera)return;
    if(d.t>(this.time<this.protesT?2.6:1.1)&&(k<1.3||d.t>3.4)&&d.type!=='penalty'||d.type==='penalty'&&d.t>1.6&&(d.t>6||this.time>this.protesT&&this.p.every(p=>!this.luarKotak(p)||p.x*this.dir[d.team]<this.batasPen()+.6)))this.ready(d.type,d.team,tk,d.x,d.z);
  }
  // ---------- adu penalti ----------
  // Laga seri: lima penendang bergantian ke gawang yang sama, lalu satu lawan satu sampai ada pemenang.
  // adu.fase: siap (jeda sebelum tendangan), tendang, hasil. n = sudah menendang, s = masuk, log = catatan tiap tendangan
  mulaiAdu(){
    this.clearKo();if(this.antre.length)this.tukar(false);this.pergi=[];this.fans=[];this.med=null;this.mbah=[0,0];this.grudge=[0,0];
    const b=this.b;Object.assign(b,{owner:null,recv:null,passBy:null,tiger:null,magic:null,cross:false,curl:0,cx:0,vx:0,vy:0,vz:0,y:R});this.charge=[null,null];this.want=[null,null];
    for(const p of this.p){p.nanti=p.mad=p.buf=null;p.y=0;p.dash=0}
    const urut=[0,1].map(t=>this.mates(t).sort((a,c)=>a.gk-c.gk||(c.S.atk+c.S.pow*.3)-(a.S.atk+a.S.pow*.3)));
    this.adu={t:rnd()<.5?0:1,n:[0,0],s:[0,0],log:[[],[]],urut,fase:'siap',w:-1.2,juara:-1};this.phase='adu';this.baris();this.emit('adu',{t:this.adu.t})}
  penendang(t=this.adu.t){const A=this.adu;return A.urut[t][A.n[t]%A.urut[t].length]}
  // Semua berdiri di tengah lapangan kecuali penendang dan kiper lawannya
  baris(){
    const A=this.adu,t=A.t,b=this.b;this.dir=t===0?[1,-1]:[-1,1];const g=this.gkOf(1-t),k=this.penendang(),x=this.hx-clamp(this.boxD*.67,7,11);
    for(const q of[0,1]){let i=0;for(const p of this.mates(q)){p.vx=p.vz=0;p.noBall=0;p.hold=0;p.caught=false;this.set(p,'run');if(p===g||p===k)continue;p.x=this.hx-Math.max(this.boxD+8,this.hx*.6);p.z=(q?1:-1)*(1.5+i++*1.1);p.h=0}}
    b.owner=null;Object.assign(b,{x,z:0,y:R,vx:0,vy:0,vz:0,curl:0,cx:0,recv:null});this.setp={type:'penalty',team:t,tk:k,t:0,x,z:0,back:3.4};if(!this.ref.cedera)this.ref.st='run';this.ref.x=x+1;this.ref.z=-7;this.ref.sp=0;this.ref.h=1.2;
    k.x=x-3.4;k.z=0;k.h=0;g.x=this.hx-.2;g.z=0;g.h=Math.PI;this.ctrl[t]=k;this.ctrl[1-t]=g}
  stepAdu(dt,inp){
    const A=this.adu,b=this.b,g=this.gkOf(1-A.t),k=this.setp.tk;A.w+=dt;
    if(A.fase==='siap'&&A.w>1){A.fase='tendang';A.w=0;this.ready('penalty',A.t,k,this.setp.x,0);this.ctrl[1-A.t]=g;this.emit('aduSiap',{t:A.t,p:k,g})}
    for(const p of this.p){p.t+=dt;p.noBall-=dt;
      if(p.st==='wind')this.windStep(p,dt);
      if(p.st!=='run'&&p.t>p.dur)this.set(p,'run');
      if(p.st==='dive'){const u=p.t;p.vz=p.dz*(u<.07?.35:u<.5?1.06:Math.max(0,1-(u-.5)*3.2)*.55);p.vx*=Math.exp(-5*dt);p.x+=p.vx*dt;p.z=clamp(p.z+p.vz*dt,-this.gw-.1,this.gw+.1)}
      else if(p===g&&A.fase==='tendang')this.keeper(p,dt,this.lvl(p));
      else if(!(p===k&&this.phase==='set'))this.move(p,0,0,0,dt);
      this.anim(p,dt)}
    if(this.phase==='set'){if(inp[A.t])this.humanAct(A.t,inp[A.t],dt)}
    this.predict();this.ball(dt);
    if(this.phase==='set')this.stepSet(dt);
    else if(this.phase==='play'){k.noBall=9;if(this.time-b.shotT>.35&&(b.owner||b.vx<-.5||hyp(b.vx,b.vz)<1||this.time-b.shotT>3.5))this.hasilAdu(false)}
    if(A.fase==='hasil'&&A.w>(A.juara<0?1.9:3.4)){
      if(A.juara>=0){this.phase='over';this.emit('over');return}
      A.t=1-A.t;A.fase='siap';A.w=0;this.inNet=false;this.baris();this.emit('aduGilir',{t:A.t,p:this.setp.tk})}}
  hasilAdu(ok){
    const A=this.adu,t=A.t,k=this.setp.tk,g=this.gkOf(1-t);if(A.fase!=='tendang')return;A.fase='hasil';A.w=0;A.n[t]++;A.log[t].push(ok);if(ok)A.s[t]++;this.inNet=ok;this.phase='adu';this.charge=[null,null];
    // Selesai kalau sisa tendangan tim lain tidak cukup untuk mengejar
    const N=Math.max(5,...A.n),L=[0,1].map(i=>N-A.n[i]);for(const i of[0,1])if(A.s[i]>A.s[1-i]+L[1-i])A.juara=i;
    this.set(k,ok?'joy':'sad',9);if(!ok&&g.st!=='dive')this.set(g,'joy',9);if(A.juara>=0)for(const p of this.p)if(p!==g&&p!==k)this.set(p,p.team===A.juara?'joy':'sad',9);
    this.emit('aduHasil',{t,ok,p:k,g,s:[...A.s],juara:A.juara})}
  // Pemenang laga, termasuk lewat adu penalti. -1 kalau seri
  juara(){const s=this.score;return s[0]!==s[1]?s[0]>s[1]?0:1:this.adu?this.adu.juara:-1}
  // ---------- kurungan street ball ----------
  // Pemain tidak bisa menembus pagar
  fence(){const X=this.hx-.35,Z=this.hz-.35;for(const p of this.p)if(!p.lift){p.x=clamp(p.x,-X,X);p.z=clamp(p.z,-Z,Z)}const r=this.ref;r.x=clamp(r.x,-X,X);r.z=clamp(r.z,-Z,Z)}
  // Bola memantul di pagar dan jaring atap. s boleh bola asli atau titik perkiraan.
  wall(s){let v=0;const X=this.hx-R,Z=this.hz-R,k=.68;
    if(Math.abs(s.z)>Z){v=Math.abs(s.vz);s.z=Math.sign(s.z)*Z;s.vz*=s.vz*s.z>0?-k:1;s.vx*=.9}
    if(Math.abs(s.x)>X&&!((this.phase==='play'||this.phase==='goal')&&Math.abs(s.z)<this.gw&&s.y<this.gh)){v=Math.max(v,Math.abs(s.vx));s.x=Math.sign(s.x)*X;s.vx*=s.vx*s.x>0?-k:1;s.vz*=.9}
    if(s.y>7&&s.vy>0){s.y=7;s.vy*=-.3}return v}
  // ---------- skill yang harus diisi ----------
  // Selama bola hidup kedua skill terisi sendiri. Aksi yang berhasil (operan, merebut bola, tembakan, tendangan) dan perlakuan wasit yang tidak adil menambah isinya.
  isiSkill(dt){for(let t=0;t<2;t++)this.bag[t].forEach((k,i)=>{if(k==='mbah'&&this.mbah[t]>0)return;this.naikIsi(t,i,dt*this.isiK/TK.POWERS[k].isi)})}
  naikIsi(t,i,v){const a=this.isi[t][i];if(a>=1)return;const n=this.isi[t][i]=Math.min(1,a+v);if(n>=1)this.emit('siap',{t,k:this.bag[t][i],i})}
  tambahIsi(t,v){this.bag[t].forEach((k,i)=>this.naikIsi(t,i,v*this.isiK))}
  jurus(dt){if(this.phase!=='play')return;for(let t=0;t<2;t++){if(this.mbah[t]>0)this.mbah[t]=Math.max(0,this.mbah[t]-dt);if(!this.orang[t]&&this.punya(t).length&&rnd()<dt*4)this.aiSkill(t)}}
  guardK(k){return k==='mbah'||k==='tekel'}
  penuh(t,k){return this.isi[t][this.bag[t].indexOf(k)]>=1}
  // Skill yang sudah penuh dan boleh dipakai
  punya(t){return this.bag[t].filter((k,i)=>this.isi[t][i]>=1)}
  // Skill yang dipakai isinya kembali nol
  spend(t,k){const i=this.bag[t].indexOf(k);if(i>=0){this.isi[t][i]=0;this.slot[t]=i}}
  // Skill berikutnya yang cocok dengan keadaan: menyerang saat memegang bola, super tackle saat bertahan.
  // Petir cocok kapan saja, menyerang atau bertahan, dan didahulukan begitu ada lawan di dalam lingkarannya.
  next(t,c=this.ctrl[t]){const B=this.punya(t),own=this.b.owner?this.b.owner.team===t:!this.defending(t),P=B.includes('petir');
    if(P&&c&&this.kena(c).length)return'petir';return B.find(k=>k!=='petir'&&this.guardK(k)!==own)||(P?'petir':B[0]||'')}
  // Lawan yang akan tersambar petir dari pemain c
  kena(c){const e=this.phase==='set'?this.setp.tk:null;return this.p.filter(q=>q.team!==c.team&&q!==e&&!q.gk&&!q.ko&&!q.nanti&&hyp(q.x-c.x,q.z-c.z)<TK.PETIR)}
  petir(c){const L=this.kena(c),b=this.b;for(const q of L){if(b.owner===q){b.owner=null;b.recv=null;b.vx=q.vx*.4;b.vz=q.vz*.4;b.last=q}q.y=0;this.set(q,'fall',1.7);q.vx*=.3;q.vz*=.3;q.noBall=1.7;q.mad=null;q.safe=this.time+2.6;this.hurt(q,17);this.emit('sambar',{q,p:c})}return L.length}
  // Pakai skill yang disimpan. Mengembalikan alasan kalau belum bisa dipakai.
  // Tendangan bebas atau sudut: pengambil bola boleh memakai skill menyerang, dan kedua tim boleh memakai petir.
  bolaMati(){return this.phase==='set'&&!this.adu&&/^(freekick|corner)$/.test(this.setp.type)?this.setp:null}
  // Alasan skill k belum bisa dipakai, atau '' kalau sudah siap. Dipakai juga untuk menyalakan tombolnya.
  siap(t,c,k){
    const b=this.b,S=this.bolaMati();if(this.adu)return'tunggu';if(!k)return'kosong';if(!this.penuh(t,k))return'isi';
    // Mbah tidak butuh pemain tertentu: boleh dipanggil kapan saja, juga saat bola mati
    if(k==='mbah')return this.phase!=='play'&&this.phase!=='set'?'tunggu':this.mbah[t]>0?'sudah':'';
    if(this.phase==='set'&&(!S||k==='tekel'))return'mati';if(!(this.phase==='play'||S)||!c||c.ko)return'tunggu';
    // Petir tidak mengubah gerakan pemakainya, jadi boleh dipakai sambil menendang, merebut bola, atau melompat
    if(k==='petir')return c.st==='fall'?'tunggu':this.kena(c).length?'':'jauh';
    if(k==='tekel'){const o=b.owner;if(o?o.team===t:b.recv&&b.recv.team===t)return'lawan';if(o&&o.gk&&(o.hold||o.caught))return'kiper';if(hyp(b.x-c.x,b.z-c.z)>TK.SUPER)return'jarak'}
    else if(b.owner!==c)return'bola';
    return c.gk||c.st!=='run'||S&&S.run&&S.tk===c?'tunggu':''}
  use(t,c=this.ctrl[t],x=0,z=0,k=this.next(t,c),slot=this.bag[t].indexOf(k)){
    const b=this.b,S=this.bolaMati(),w=this.siap(t,c,k);if(w)return w;this.slot[t]=slot;
    if(k==='mbah'){this.spend(t,k);this.mbah[t]=TK.MBAH;this.emit('power',{t,p:c||this.gkOf(t)||this.mates(t)[0],k});return''}
    if(k==='petir'){this.spend(t,k);this.emit('power',{t,p:c,k});this.petir(c);return''}
    if(k==='naga'||k==='pisang'){const g=this.gkOf(1-t),aim=Math.abs(z)>.25?clamp(z*1.1,-1,1):g&&g.z>0?-.75:.75;this.shoot(c,.7,aim,false,k);if(c.st!=='wind'&&!(S&&S.run))return'tunggu';this.charge[t]=null;this.emit('power',{t,p:c,k});return''}
    if(k==='tekel'){this.spend(t,k);c.h=Math.atan2(b.z-c.z,b.x-c.x);this.set(c,'slide',3.5);c.sup=true;c.supS=this.slot[t];c.won=c.hit=false;c.cd=.4;this.charge[t]=null}
    else{if(S){this.phase='play';c.x=S.x;c.z=S.z;b.y=R;this.charge[t]=null}this.spend(t,k);if(hyp(x,z)>.25)c.h=Math.atan2(z,x);this.set(c,'leap');c.vx=Math.cos(c.h)*14.5;c.vz=Math.sin(c.h)*14.5}
    this.emit('power',{t,p:c,k});return''}
  // Petir: dipakai kalau dua lawan atau lebih ada di dekatnya, atau pembawa bola lawan ikut kena
  aiPetir(t){const o=this.b.owner;if(!this.penuh(t,'petir'))return false;let c=null,n=1.5;for(const p of this.mates(t)){if(p.gk||p.ko||p.nanti||p.st!=='run')continue;const L=this.kena(p),v=L.length+(L.includes(o)?1:0);if(v>n){n=v;c=p}}return!!c&&!this.use(t,c,0,0,'petir')}
  // Komputer memilih skill untuk tendangan bebas atau sudut
  aiMati(s){const p=s.tk,t=p.team,B=this.punya(t),d=this.dir[t],gd=hyp(this.hx*d-p.x,p.z);if(!this.bolaMati()||p.gk)return false;
    if(s.type==='corner'){const k=B.find(k=>k==='pisang')||B.find(k=>k==='naga');return!!k&&!this.use(t,p,d,rnd(-.8,.8),k)}
    if(B.includes('pisang')&&gd<36&&this.wing(t,p))return!this.use(t,p,d,0,'pisang');
    if(B.includes('naga')&&gd>13&&gd<this.L*.5&&Math.abs(p.z)<this.W*.34)return!this.use(t,p,d,rnd()<.5?-.7:.7,'naga');return false}
  aiSkill(t){
    const b=this.b,d=this.dir[t],o=b.owner,B=this.punya(t);
    if(this.aiPetir(t))return;
    // Mbah dipanggil saat gawang sendiri terancam: lawan sudah dekat, atau tembakannya sedang menuju gawang
    if(B.includes('mbah')&&!this.mbah[t]){const gx=-d*this.hx-b.x,D=hyp(gx,b.z);if(o?o.team!==t&&D<19:b.last&&b.last.team!==t&&D<30&&b.vx*gx>0&&Math.abs(b.vx)>13)return this.use(t,null,0,0,'mbah')}
    if(!o||o.gk)return;
    if(o.team!==t){if(!B.includes('tekel'))return;const c=this.near(t,b.x,b.z);if(c){const D=hyp(b.x-c.x,b.z-c.z);if(D>2&&D<14)this.use(t,c,0,0,'tekel')}return}
    const gd=hyp(d*this.hx-o.x,o.z),n=this.ahead(o,0,false);
    for(const k of B){
      // Naga berhenti di orang ketiga: pilih sudut gawang yang jalurnya paling kosong, dan simpan kalau kedua jalur terlalu ramai
      if(k==='naga'&&gd>13&&gd<this.L*.52&&Math.abs(o.z)<this.W*.32){const A=[-.7,.7].map(z=>[this.ahead(o,z*1.1*this.gw*.72),z]).sort((a,c)=>a[0]-c[0])[0];if(A[0]<3)return this.use(t,o,d,A[1],k)}
      // Pisang melewati semua orang kecuali kiper: dipakai saat jalur lurusnya memang tertutup
      if(k==='pisang'&&gd<34&&this.wing(t,o)&&n>0)return this.use(t,o,d,0,k);
      // Super jump: ada beberapa lawan tepat di depan, dan tempat mendaratnya lebih lega
      if(k==='lompat'&&o.x*d<this.hx-20){const F=this.p.filter(q=>q.team!==t&&!q.gk&&!q.ko),near=F.filter(q=>{const x=(q.x-o.x)*d;return x>-.5&&x<8&&Math.abs(q.z-o.z)<3}).length,land=F.filter(q=>hyp(q.x-o.x-d*18,q.z-o.z)<3).length,foe=this.near(1-t,o.x,o.z);
        if((near>1||near&&foe&&hyp(foe.x-o.x,foe.z-o.z)<2.6)&&land<near)return this.use(t,o,d,0,k)}}}
  // Jumlah lawan di jalur lurus dari pemain ke titik tz di garis gawang. gk: kiper ikut dihitung.
  ahead(o,tz=0,gk=true){const gx=this.dir[o.team]*this.hx-o.x,gz=tz-o.z,l=hyp(gx,gz)||1;return this.p.filter(q=>{if(q.team===o.team||q.gk&&!gk||q.st==='fall')return false;const x=q.x-o.x,z=q.z-o.z;return(x*gx+z*gz)/l>0&&Math.abs(x*gz-z*gx)/l<1.3}).length}
  // Bola yang seharusnya gol dipantulkan Mbah jauh ke depan, ke teman yang paling dekat dengan titik jatuhnya. Sekali pakai.
  bless(t,s){const b=this.b,d=this.dir[t],D=this.L*.58,T=this.lama(D),g=this.gkOf(t);this.mbah[t]=0;if(b.owner){b.owner.noBall=.7;b.owner=null}b.tiger=b.magic=null;b.cross=false;b.curl=0;b.cx=0;b.shooter=null;
    this.emit('mbah',{t,x:s*this.hx,z:b.z,y:b.y});b.x=s*(this.hx-.35);b.y=clamp(b.y,R,2);let x=b.x+d*D,z=clamp(b.z+rnd(-9,9),-this.hz+4,this.hz-4),q=null,e=16;
    for(const p of this.mates(t)){if(p.gk||p.ko||p.nanti)continue;const v=hyp(p.x-x,p.z-z);if(v<e){e=v;q=p}}if(q){x+=(q.x-x)*.6;z+=(q.z-z)*.6}
    b.vx=(x-b.x)/T;b.vz=(z-b.z)/T;b.vy=G*T/2-(b.y-R)/T;b.recv=q;b.recvT=this.time;b.passBy=null;if(g)b.last=g;if(q&&this.orang[t])this.ctrl[t]=q}
  // Pengambil bola mati yang keburu keluar lapangan digantikan teman terdekat
  taker(s){if(this.p.includes(s.tk))return;const q=this.near(s.tk.team,s.x,s.z)||this.gkOf(s.tk.team);s.tk=q;if(this.phase==='set'){q.x=s.x;q.z=s.z;this.set(q,'run');this.b.owner=q;if(this.orang[q.team])this.ctrl[q.team]=q}}
  stepSet(dt){
    const s=this.setp;s.t+=dt;this.taker(s);const r=s.type==='kickoff'?0:Math.min(6,this.W*.14);
    if(s.type!=='penalty')for(const p of this.p)if(p.team!==s.team){const dx=p.x-s.x,dz=p.z-s.z,d=hyp(dx,dz)||1;if(d<r){p.x+=dx/d*4*dt;p.z+=dz/d*4*dt}}
    // Ancang-ancang: lari ke bola, baru menendang
    if(s.run){const p=s.tk,r=s.run;if(r.p!==p){s.run=null;return}const dx=s.x-p.x,dz=s.z-p.z,D=hyp(dx,dz);
      if(D>.6){r.v=Math.min(7.4,r.v+15*dt);const k=Math.min(r.v*dt,D-.55);p.vx=dx/D*r.v;p.vz=dz/D*r.v;p.x+=dx/D*k;p.z+=dz/D*k;p.h+=clamp(angd(Math.atan2(dz,dx),p.h),-12*dt,12*dt)}
      else{s.run=null;s.arr=true;p.vx=p.vz=0;r.fn()}return}
    if(s.tk.st==='wind')return;
    if(!s.ptr&&s.t>1&&this.bolaMati()){s.ptr=1;for(let t=0;t<2;t++)if(!this.orang[t])this.aiPetir(t)}
    const wait=this.orang[s.team]?9:s.type==='kickoff'?.8:1.5;
    if(s.t>wait&&!(s.t<6&&this.sibuk()))this.aiRestart(s);
  }
  aiRestart(s){
    const p=s.tk,d=this.dir[p.team];
    if(s.type==='penalty')return this.shoot(p,rnd(.45,.75),rnd()<.5?-1:1,false);
    if(this.aiMati(s))return;
    const gd=hyp(this.hx*d-p.x,p.z);
    if(s.type==='freekick'&&gd<24&&Math.abs(p.z)<this.boxW+3)return this.shoot(p,rnd(.6,.8),rnd()<.5?-.9:.9,true);
    if(s.type==='corner'&&this.cross(p,rnd()))return;
    if(s.type==='corner'){const m=this.mates(p.team).filter(q=>q!==p&&!q.gk&&!q.ko).sort((a,c)=>hyp(a.x-d*(this.hx-6),a.z)-hyp(c.x-d*(this.hx-6),c.z));return this.passTo(p,m[Math.floor(rnd(Math.min(3,m.length)))],'lob')}
    if(s.type==='kickoff'){return this.passTo(p,this.near(p.team,-d*6,0,p)||this.gkOf(p.team),'pass')}
    const m=this.bestPass(p,s.type==='throw'?16:s.type==='goalkick'?this.L*.45:30);
    this.passTo(p,m.q||this.near(p.team,p.x,p.z,p,!p.gk),m.clear<1.6&&s.type!=='throw'?'lob':'pass');
  }
  // ---------- gerak ----------
  move(p,dx,dz,sp,dt,acc=this.sf.acc,keep){
    const l=hyp(dx,dz);let tx=0,tz=0;if(l>.01){tx=dx/l*sp;tz=dz/l*sp}
    let ax=tx-p.vx,az=tz-p.vz;const al=hyp(ax,az),m=acc*dt;if(al>m){ax*=m/al;az*=m/al}
    p.vx+=ax;p.vz+=az;p.x+=p.vx*dt;p.z+=p.vz*dt;
    p.x=clamp(p.x,-this.hx-2.2,this.hx+2.2);p.z=clamp(p.z,-this.hz-2.2,this.hz+2.2);
    if(!keep&&l>.01&&sp>.3)p.h+=clamp(angd(Math.atan2(dz,dx),p.h),-11*dt,11*dt);
  }
  face(p,x,z,dt,r=9){p.h+=clamp(angd(Math.atan2(z-p.z,x-p.x),p.h),-r*dt,r*dt)}
  // Lari kencang selama tombol ditahan dan tenaga masih ada. Angka Speed menentukan kecepatan, Power menentukan lamanya.
  top(p,sprint){
    let v=(sprint&&p.stam>.03?7.5+p.run*2:5.7)*(.94+.1*p.S.spd/100)*this.sf.spd*(.88+.12*Math.min(1,p.stam*3));
    if(p.dash>this.time)v*=this.pk(p,'angin')?1.27:1.22;if(p.inj)v*=.66;if(p.sk.hujan)v*=1+.09*this.wet;if(this.md[p.team]==='total'&&this.b.owner&&this.b.owner.team!==p.team)v*=this.cage?.9:1.08;
    if(this.b.owner===p)v*=.89+.08*p.S.atk/100;if(!this.orang[p.team])v*=this.lv.spd;return v*(.78+.22*p.hp/100);
  }
  // Sentakan pendek di awal lari kencang
  doDash(p){if(p.stam<.14||p.inj||p.gk||p.st!=='run'||p.dash>this.time-.9)return false;p.stam-=.07;p.run=1;p.dash=this.time+(this.pk(p,'angin')?.42:.34);this.emit('dash',{p});return true}
  // Boleh lari kencang? Pemain yang kehabisan tenaga harus memulihkan sebagian dulu
  can(p){if(p.stam<=.03)p.pant=true;else if(p.stam>.2)p.pant=false;return!p.pant&&!p.inj}
  // Tenaga penuh habis dalam 8 sampai 14 detik lari kencang, dan pulih penuh dalam 12 sampai 18 detik
  tire(p,sprint,dt){p.sprint=sprint;if(p.sk.gorengan&&!p.inj)p.hp=Math.min(100,p.hp+dt*.28);const v=hyp(p.vx,p.vz),a=Math.min(1.1,(p.S.pow+(p.sk.paru?22:0))/100),on=sprint&&v>5;p.run=clamp(p.run+(on?.85:-2.6)*dt,0,1);
    p.stam=clamp(p.stam+(on?-1/(5+9.5*a)*(this.pk(p,'angin')?.75:1)*(this.md[p.team]==='total'&&!this.cage?.65:1):1/(21-9.5*a)*(v<3?1.5:1))*dt,0,.35+.65*p.hp/100)}
  go(p,x,z,dt,urgent){
    const dx=x-p.x,dz=z-p.z,d=hyp(dx,dz);
    if(d<.35){this.tire(p,false,dt);this.move(p,0,0,0,dt);this.face(p,this.b.x,this.b.z,dt,6);return}
    const ok=this.can(p),spr=ok&&p.stam>(p.sprint?.05:.25)&&(urgent&&d>1.5||d>this.gy(p).run+3);this.tire(p,spr,dt);
    if(urgent&&d>4&&this.phase==='play'&&rnd()<dt*.4)this.doDash(p);const da=p.dash>this.time;
    this.move(p,dx,dz,Math.min(this.top(p,spr),urgent||da?99:d*1.9+.6),dt,da?60:this.sf.acc);
  }
  separate(){
    const P=this.p;for(let i=0;i<P.length;i++)for(let j=i+1;j<P.length;j++){
      const a=P[i],c=P[j];if(a.st==='leap'||c.st==='leap'||a.st==='slide'||c.st==='slide'||a.st==='fall'||c.st==='fall')continue;
      const dx=c.x-a.x,dz=c.z-a.z,d=hyp(dx,dz);if(d<.72&&d>.001){const lock=this.phase==='set'?this.setp.tk:null,k=(.72-d)/d;
        const wa=a===lock?0:c===lock?1:clamp(.5+(c.mass-a.mass)*.8,.12,.88);a.x-=dx*k*wa;a.z-=dz*k*wa;c.x+=dx*k*(1-wa);c.z+=dz*k*(1-wa)}}
  }
  // Panjang langkah ikut kecepatan, supaya telapak kaki tidak meluncur di tanah
  stride(v){return 6.283*v/TK.langkah(v)}
  anim(p,dt){p.ph+=this.stride(hyp(p.vx,p.vz))*dt}
  celebrate(p,dt){
    const g=this.gInfo;
    if(p.team===g.team&&!p.gk){const cx=this.dir[g.team]*(this.hx-3),cz=(g.p.z>0?1:-1)*(this.hz-3);
      if(p===g.p){const d=hyp(cx-p.x,cz-p.z);if(d>1&&p.st!=='joy')this.move(p,cx-p.x,cz-p.z,6.4,dt);else{if(p.st!=='joy')this.set(p,'joy',9);this.move(p,0,0,0,dt)}}
      else{const d=hyp(g.p.x-p.x,g.p.z-p.z);if(d>1.7&&p.st!=='joy')this.move(p,g.p.x-p.x,g.p.z-p.z,6.2,dt);else{if(p.st!=='joy')this.set(p,'joy',9);this.move(p,0,0,0,dt);this.face(p,g.p.x,g.p.z,dt)}}
    }else{if(p.st!=='sad'&&p.team!==g.team&&p.t>.5)this.set(p,'sad',9);this.move(p,0,0,0,dt)}
  }
  // ---------- pemain manusia ----------
  humanMove(p,I,dt){
    const b=this.b,own=b.owner===p,m=Math.min(1,hyp(I.x,I.z));
    if(this.phase==='set'&&this.setp.tk===p){if(this.setp.run||p.st==='wind')return;if(m>.3&&this.setp.type!=='penalty'){p.h+=clamp(angd(Math.atan2(I.z,I.x),p.h),-4*dt,4*dt);if(this.setp.type!=='throw'){p.x=this.setp.x-Math.cos(p.h)*this.setp.back;p.z=this.setp.z-Math.sin(p.h)*this.setp.back}}p.vx=p.vz=0;return}
    if(this.phase==='dead'&&this.dead.tk===p)return this.ai(p,dt);
    if(p.st==='tackle'&&this.chaseLunge(p,dt))return;
    if(p.st==='wind'||p.st==='kick'||p.st==='tackle'||p.st==='header'||p.st==='throw'||p.st==='jumpkick'){this.move(p,p.vx,p.vz,hyp(p.vx,p.vz)*(p.st==='jumpkick'?.97:p.st==='wind'?.94:.8),dt,10,true);return}
    if(p.gk&&own&&this.phase==='play'){p.hold+=dt;
      // Kiper tidak boleh menahan bola lama-lama atau membawanya keluar kotak: setelah 2,5 detik ia melempar sendiri
      if(p.hold>2.5&&p.st==='run'){this.charge[p.team]=null;return this.throwOut(p)}
      const d=this.dir[p.team];p.x=d>0?Math.min(p.x,-this.hx+this.boxD-.6):Math.max(p.x,this.hx-this.boxD+.6);p.z=clamp(p.z,-this.boxW+.6,this.boxW-.6)}
    // Penerima umpan otomatis menjemput bola
    if(!b.owner&&(b.recv===p&&(b.cross||m<.25||this.time-b.recvT<.9||this.niat(p))||!b.recv&&this.niat(p)&&this.meet(p).t<1)){this.chase(p,dt);return}
    const foe=b.owner&&b.owner.team!==p.team;
    const spr=I.sprint&&this.can(p);if(I.sprint&&!p.held&&spr)this.doDash(p);p.held=I.sprint;this.tire(p,spr&&m>.15,dt);
    if(m<.15&&!(p.dash>this.time)){this.move(p,0,0,0,dt);if(!own)this.face(p,b.x,b.z,dt,6);if(!own&&!foe&&!b.owner&&this.phase==='play')this.chase(p,dt);return}
    // Dash tanpa arah melesat ke depan
    const da=p.dash>this.time,x=m<.15?Math.cos(p.h):I.x,z=m<.15?Math.sin(p.h):I.z;
    this.move(p,x,z,this.top(p,spr)*(da?1:m),dt,da?60:own?this.sf.acc*.9:this.sf.acc);
  }
  // Tim t sedang bertahan: lawan memegang bola, atau operan datarnya sedang menuju temannya.
  // Dipakai untuk aksi dan untuk tulisan tombol sentuh, supaya keduanya selalu cocok.
  defending(t){const b=this.b;return b.owner?b.owner.team!==t:!!(b.recv&&b.recv.team!==t&&!b.cross)}
  humanAct(t,I,dt){
    const b=this.b;let c=this.ctrl[t];if(!c)return;
    const foe=this.defending(t),own=b.owner===c;
    // Dua tombol skill, satu untuk tiap skill pilihan
    if((this.phase==='play'||this.phase==='set')&&!this.adu)for(let i=0;i<TK.SLOT;i++){const e=I[['through','skill2'][i]];if(!e||!e.pressed)continue;const k=this.bag[t][i]||'',w=k?this.use(t,c,I.x,I.z,k,i):'kosong';if(!w)return;this.emit('nope',{t,w,k,i})}
    // Tombol Kick: menendang lawan terdekat, penonton, atau wasit. Saat bola mati hanya wasit yang bisa ditendang.
    if(I.jump&&I.jump.pressed&&this.bisaTendang(c)){this.flyKick(c);this.charge[t]=null;return}
    if(foe){this.charge[t]=null;if(c.buf&&c.buf.k==='shoot')c.buf=null;
      // Tekanan yang datang sedikit terlalu cepat (masih jeda atau baru bangun) disimpan sebentar, tidak hilang
      if(I.pass.pressed||I.shoot.pressed)this.want[t]={k:'tackle',c,at:this.time};else if(I.lob.pressed)this.want[t]={k:'slide',c,at:this.time};
      const W=this.want[t],go=W&&W.c===c&&this.time-W.at<.35?W.k:'';
      if(this.phase==='play'&&c.st==='run'&&c.cd<=0&&!c.gk){const D=hyp(b.x-c.x,b.z-c.z);
        if(go){this.want[t]=null;if(go==='tackle')this.steal(c,.5,true);else this.slide(c,true)}
        else if(b.owner&&D<1.05&&rnd()<dt*2.2)this.steal(c,.8)}return} // menempel lawan: kaki menyambar sendiri
    if(this.phase==='dead'||this.phase==='riot')return;
    for(const k of['pass','lob'])if(I[k].pressed){this.charge[t]=null;const a={k,pw:.5,x:I.x,z:I.z,t:b.cross?1.8:1};if(own)this.act(c,a);else c.buf=a;return}
    if(I.shoot.pressed)this.charge[t]={k:'shoot',t:0};
    const ch=this.charge[t];if(ch){ch.t+=dt;if(!I.shoot.held||ch.t>this.full()+.1){this.charge[t]=null;const a={k:'shoot',pw:clamp(ch.t/this.full(),.15,1),x:I.x,z:I.z,t:2.4};if(b.owner===c&&!(c.st==='wind'&&c.umpan))this.act(c,a);else c.buf=a}}
  }
  // Kamera penalti melihat dari belakang penendang: kanan di layar = kanan gawang. Atas dan bawah tetap boleh dipakai.
  sisi(I,d){return Math.abs(I.x)>=Math.abs(I.z)?I.x*d:I.z}
  act(p,a){
    if(p.st==='fall'||p.st==='stumble')return;
    const m=hyp(a.x,a.z),h=m>.25?Math.atan2(a.z,a.x):p.h,d=this.dir[p.team];p.buf=null;
    const typ=this.phase==='set'?this.setp.type:'';
    if(typ==='penalty'&&this.orang[p.team]){if(a.k!=='shoot')return;return this.shoot(p,a.pw,m>.2?clamp(this.sisi(a,d)*1.15,-1,1):rnd(-.3,.3),a.fin)}
    if(a.k!=='pass'&&this.kakiKiper(p))return this.jauh(p,a.k==='lob'?.3:a.pw,a.x,a.z);
    if(a.k==='shoot'&&typ!=='goalkick'&&typ!=='throw'&&typ!=='kickoff')return this.shoot(p,a.pw,m>.2?clamp(a.z*1.15,-1,1):rnd(-.3,.3),a.fin);
    if(a.k==='lob'&&this.canCross(p,h)&&this.cross(p,a.pw))return;
    const lob=a.k==='lob',want=typ==='throw'?9:lob?24:12;let best=null,bs=1e9;
    for(const q of this.mates(p.team)){if(q===p||q.ko)continue;const dx=q.x-p.x,dz=q.z-p.z,l=hyp(dx,dz),g=Math.abs(angd(Math.atan2(dz,dx),h));
      if(g>1.15||l<1.5||(q.gk&&g>.4))continue;const s=g*2+Math.abs(l-want)/(lob?40:34)+(lob?0:Math.max(0,1.5-this.lane(p.x,p.z,q.x,q.z,p.team))*.45);if(s<bs){bs=s;best=q}}
    if(best)return this.passTo(p,best,a.k,a.pw);
    if(typ==='kickoff')return this.passTo(p,this.near(p.team,p.x,p.z,p)||this.gkOf(p.team),'pass');
    const l=typ==='throw'?Math.min(14,want):want;this.kickTo(p,p.x+Math.cos(h)*l,p.z+Math.sin(h)*l,a.k==='lob');
  }
  // Goal kick, atau kiper yang sedang memegang bola: Shoot menjadi tendangan jauh
  kakiKiper(p){return this.phase==='set'?this.setp.type==='goalkick'&&this.setp.tk===p:p.gk&&this.b.owner===p&&!!(p.caught||p.hold)}
  // Makin lama tombol ditahan makin jauh, sampai melewati tengah lapangan. Stik menentukan arah, dan teman terdekat dari titik jatuhnya mengejar bola.
  jauh(p,pw,ax=0,az=0){
    p.hold=0;p.caught=false;
    if(this.wind(p,()=>this.jauh(p,pw,ax,az),.16,Math.atan2(az,this.dir[p.team]*Math.max(.45,ax*this.dir[p.team])),.6+pw*.4))return;
    const d=this.dir[p.team],b=this.b,h=clamp(Math.atan2(az,Math.max(.45,ax*d)),-1,1)*(hyp(ax,az)>.25?1:0),D=this.L*(.2+.4*pw),T=this.lama(D);
    let x=clamp(b.x+Math.cos(h)*D*d,-this.hx+4,this.hx-4),z=clamp(b.z+Math.sin(h)*D,-this.hz+3,this.hz-3),q=null,s=1e9;
    for(const m of this.mates(p.team)){if(m===p||m.gk||m.ko||m.nanti)continue;const e=hyp(m.x+m.vx*T*.6-x,m.z+m.vz*T*.6-z);if(e<s){s=e;q=m}}
    if(q&&s<13){x+=(q.x+q.vx*T*.6-x)*.6;z+=(q.z+q.vz*T*.6-z)*.6}
    this.st[p.team].pass++;this.kickTo(p,x,z,true);if(q){b.recv=q;b.recvT=this.time;b.passBy=p;if(this.orang[p.team])this.ctrl[p.team]=q}
    if(!b.owner){const t=(b.vy+Math.sqrt(b.vy*b.vy+2*G*Math.max(0,b.y-R)))/G;this.emit('jatuh',{x:b.x+b.vx*t,z:b.z+b.vz*t,T:t,p})}}
  // Lama bola lambung melayang untuk jarak d
  lama(d){return clamp(.5+d*.028,.65,2.5)}
  // ---------- tendangan ----------
  // Ancang-ancang singkat sebelum bola lepas, supaya kaki benar-benar terayun ke bola. Batal kalau bola keburu direbut.
  wind(p,fn,d,a,pw){
    const s=this.phase==='set'&&this.setp.tk===p;p.umpan=false;if(p.go||!(this.phase==='play'||s)||this.b.owner!==p||p.gk&&p.hold)return false;
    if(p.st==='wind')return true;if(p.st!=='run')return false;if(s&&this.setp.back>1&&!this.setp.arr){if(!this.setp.run)this.setp.run={fn,p,v:1};return true}this.set(p,'wind',s?d+.12:d);p.fn=fn;p.wa=a;p.kp=clamp(pw,.1,1);return true}
  windStep(p,dt){
    if(p.wa!==undefined&&this.phase!=='set')p.h+=clamp(angd(p.wa,p.h),-15*dt,15*dt);
    if(p.t<p.dur)return;const f=p.fn;p.fn=null;this.set(p,'run');if(f&&this.b.owner===p&&(this.phase==='play'||this.phase==='set')){p.go=true;f();p.go=false}}
  release(p,st='kick',safe=.78){
    for(const o of this.p)if(o.team!==p.team&&!o.gk&&hyp(o.x-p.x,o.z-p.z)<1.9&&rnd()<safe)o.noBall=Math.max(o.noBall,.22);
    const b=this.b,thr=this.phase==='set'&&this.setp.type==='throw';if(this.phase==='set'){this.phase='play';p.noBall=.55}else p.noBall=.32;
    b.weak=false;b.hd=0;b.owner=null;b.last=p;b.curl=b.cx=0;b.recv=b.passBy=null;b.cross=false;p.hold=0;this.set(p,thr?'throw':st);if(!thr)b.y=Math.max(R,Math.min(b.y,2.6));return thr;
  }
  kickTo(p,x,z,lob,vend=7){
    if(this.wind(p,()=>this.kickTo(p,x,z,lob,vend),lob?.13:.09,Math.atan2(z-p.z,x-p.x),lob?.7:.3))return;
    const b=this.b,thr=this.release(p,b.y>1.2&&!p.gk&&this.phase==='play'?'header':'kick'),e=(1.05-p.tek)*(p.sk.umpan?.45:1)*(this.pk(p,'alir')?.6:1)*(1.5-.5*p.hp/100)*(this.orang[p.team]?.45:this.lv.err*.8)*.22;
    const dx=x-b.x,dz=z-b.z,d=Math.max(1,hyp(dx,dz)),a=Math.atan2(dz,dx)+rnd(-e,e)*.5;p.h=a;
    let v,vy;if(lob){const T=this.lama(d);v=d/T;vy=(G*T)/2-(b.y-R)/T}
    else if(thr){const T=clamp(d/13,.35,1);v=d/T;vy=(G*T)/2-1.6/T}
    else{v=this.launch(d,vend).v;vy=v>15?rnd(.3,1):0}
    b.vx=Math.cos(a)*v;b.vz=Math.sin(a)*v;b.vy=vy;p.kp=lob?Math.max(p.kp||0,.62):clamp(v/42,.1,.41);this.emit('kick',{v,x:b.x,z:b.z,t:p.team});return d/v;
  }
  passTo(p,q,k,pw=.5){
    if(this.wind(p,()=>this.passTo(p,q,k,pw),k==='lob'?.13:.09,Math.atan2(q.z-p.z,q.x-p.x),k==='lob'?.62:.2+hyp(q.x-p.x,q.z-p.z)*.008)){p.umpan=true;return}
    const b=this.b,d=this.dir[p.team],mati=this.phase==='set'?this.setp.type:'';let x=q.x,z=q.z;
    const ve=k==='through'?5.5+pw*2.5:8.5+pw*4;// Bola diarahkan ke titik temu: tempat penerima berada saat bola tiba, bukan tempatnya sekarang
    for(let i=0;i<3;i++){const e=Math.max(1,hyp(x-b.x,z-b.z)),T=k==='lob'?this.lama(e):this.launch(e,ve).T;const w=this.orang[p.team]?.95:.65;x=q.x+q.vx*T*w;z=q.z+q.vz*T*w}
    if(k==='through'){x+=d*(3.5+pw*6);z*=.96}
    x=clamp(x,-this.hx+1,this.hx-1);z=clamp(z,-this.hz+1,this.hz-1);
    this.st[p.team].pass++;this.kickTo(p,x,z,k==='lob',ve);
    b.recv=q;b.recvT=this.time;b.passBy=p;this.offs=this.posisi(p,q,mati);if(this.orang[p.team]&&!q.gk){this.ctrl[p.team]=q;this.oper(p,q)}
  }
  canCross(p,h){const d=this.dir[p.team],typ=this.phase==='set'?this.setp.type:'';if(typ==='corner')return true;if(typ==='throw'||typ==='kickoff')return false;
    return p.x*d>this.hx*.38&&Math.abs(p.z)>this.boxW*.6&&(h===undefined||Math.cos(angd(h,Math.atan2(-p.z,d*this.hx-p.x)))>-.3)}
  // Umpan silang: bola tiba setinggi kepala di jalur lari teman. Power kecil ke tiang dekat, besar ke tiang jauh.
  cross(p,pw){
    const b=this.b,d=this.dir[p.team],sd=Math.sign(b.z)||1,sx=d*(this.hx-6.5),sz=sd*this.gw*(1-pw*2)*.9;let q=null,s=1e9;
    for(const m of this.mates(p.team)){if(m===p||m.gk||m.st==='fall')continue;const e=hyp(m.x-sx,m.z-sz);if(e<s){s=e;q=m}}
    if(!q||s>24)return false;
    if(this.wind(p,()=>this.cross(p,pw),.14,Math.atan2(sz-b.z,sx-b.x),.7)){p.umpan=true;return true}
    const T=clamp(.76+hyp(q.x-b.x,q.z-b.z)*.022,1.05,1.8),v0=Math.min(6.2,3.2+hyp(q.vx,q.vz)*.45),k=Math.min(1,T*v0/(s||1)),e=(1.1-p.tek)*(p.sk.silang?.8:2);
    const x=q.x+(sx-q.x)*k+rnd(-e,e),z=q.z+(sz-q.z)*k+rnd(-e,e);this.st[p.team].pass++;this.offs=this.posisi(p,q,this.phase==='set'?this.setp.type:'');this.release(p,'kick',.92);
    b.vx=(x-b.x)/T;b.vz=(z-b.z)/T;b.vy=(2.05-b.y+.5*G*T*T)/T;p.h=Math.atan2(b.vz,b.vx);b.cross=true;b.landAt=this.time+T;b.land=T;b.recv=q;b.recvT=this.time;b.passBy=p;
    if(this.orang[p.team]){this.ctrl[p.team]=q;this.oper(p,q)}this.emit('kick',{v:hyp(b.vx,b.vz),x:b.x,z:b.z,t:p.team,cross:1});return true;
  }
  // Sisi lapangan tempat tendangan pisang ampuh: melebar dari gawang dan sudah melewati tengah lapangan
  wing(t,o){return Math.abs(o.z)>this.boxW*.55&&this.hx-o.x*this.dir[t]<this.L*.42}
  shoot(p,pw,aim,fin,sp=''){
    if(this.wind(p,()=>this.shoot(p,pw,aim,fin,sp),sp?.3:this.orang[p.team]&&this.phase==='play'&&this.time-(p.terima||-9)<.7?.08:.15+pw*.05,Math.atan2(aim*this.gw*.88-this.b.z,this.dir[p.team]*this.hx-this.b.x),.6+pw*.4))return;
    const b=this.b,d=this.dir[p.team],gx=d*this.hx,dist=hyp(gx-b.x,b.z),head=b.y>1.15&&this.phase==='play';
    // far: 0 di dalam kotak penalti, naik ke 1 sekitar 5 m di luarnya. Makin jauh makin meleset dan makin mudah dibaca kiper.
    const o=hyp(Math.max(0,Math.abs(gx-b.x)-this.boxD),Math.max(0,Math.abs(b.z)-this.boxW)),far=b.far=o>.3?clamp((o+1.6)/5,0,1):0;
    const pen=this.phase==='set'&&this.setp.type==='penalty',sudut=!!sp&&this.phase==='set'&&this.setp.type==='corner';this.release(p,head?'header':'kick');
    const foe=this.near(1-p.team,p.x,p.z),press=foe?clamp(1.6-hyp(foe.x-p.x,foe.z-p.z)*.5,0,1):0;
    let v=(head?14.5+pw*6:18+pw*18)*(.86+.2*p.S.pow/100)*(fin?.86:1)*(.86+.14*p.hp/100)*(head?[1,1.2,1.34][this.kepala(p)]:p.sk.geledek?1.11:1),err=(.35+dist*.034+press*.55+Math.max(0,pw-.8)*(this.orang[p.team]?.9:2.6))*(1.5-.8*p.S.atk/100)*1.3*(1+(this.gw-3)*.32)*(fin?.72:1)*(this.orang[p.team]?.85:this.lv.err);if(pen){err*=.5;v*=.72}if(head)err*=[.7,.5,.4][this.kepala(p)];if(p.sk.dingin)err*=.62;err*=1+far*.55;
    // Sundulan di dalam kotak penalti: makin dekat gawang makin kencang, makin terarah, dan makin sulit ditahan. hb: 0 di luar kotak, 1 di garis gawang.
    const hb=head&&o<.01?.08+.92*Math.pow(clamp(1-Math.max(0,dist-1.5)/hyp(this.boxD,this.gw),0,1),3):0;v*=1+.3*hb;err*=1-.7*hb;
    // Menembak ke kerumunan parkir bus: sudut tertutup badan orang
    if(this.md[1-p.team]==='bus'&&!pen){let n=0;for(const q of this.p)if(q.team!==p.team&&!q.gk&&(q.x-b.x)*d>-.5&&hyp(q.x-gx,q.z)<dist+2)n++;err*=1+Math.min(4,n)*(this.cage?.55:.25)}
    if(this.pk(p,'alir')&&this.time-(p.got||-9)<2.5)err*=.65;
    // Naga: lurus tanpa jatuh. Pisang: dari sisi kiri melengkung ke kiri, dari sisi kanan ke kanan. Dari tengah lapangan lemah dan mudah dibaca kiper.
    const mac=sp==='naga',ban=sp==='pisang',side=this.wing(p.team,b);if(mac){v=44;err=.5;fin=false}if(ban){v=side?26:18;err=side?1.9:3.2;fin=false}if(sudut){v=mac?34:27;err=mac?.7:1}if(sp)this.spend(p.team,sp);
    const z=aim*this.gw*(sp?.72:.88)+rnd(-err,err),y=clamp((head?.3+pw*1.1:.25+(mac?.3:ban?.45:pw*pw)*this.gh*.8)+rnd(-err,err)*.35,.12,5),dx=gx-b.x,gr=mac?G*.1:G;let cu=fin?-Math.sign(z-b.z||1)*3.4:0;
    let dz=z-b.z,T=hyp(dx,dz)/v;
    // Pisang: bola dilepas menyilang ke arah tengah lalu berbelok tajam kembali ke sisi asalnya. off = seberapa jauh ia menyimpang dari garis lurus.
    if(ban&&!sudut){const s=Math.sign(b.z)||Math.sign(aim)||1,rm=this.hz+(this.cage?-1:6)-Math.max(-b.z*s,-z*s,-(b.z+z)/2*s+1),off=Math.min(dist*(side?.52:.2),side?15:5,Math.max(rm,0));T=dist/v;cu=s*8*off/(T*T)}
    dz-=.5*cu*T*T;const l=hyp(dx,dz);if(!ban)T=l/v;
    b.vx=dx/T;b.vz=dz/T;b.vy=(y-b.y+.5*gr*T*T)/T;b.curl=cu;b.cx=0;
    // Dari titik sudut: bola melebar ke lapangan lalu membelok masuk ke mulut gawang
    if(sudut){const X=dx+d*.35;b.cx=d*8*(mac?5:7.5)/(T*T);b.vx=(X-.5*b.cx*T*T)/T}
   b.shotT=this.time;b.shotD=dist;b.tiger=mac?p:null;b.magic=ban?p:null;b.sv=sudut?.5:mac?dist>this.L*.24&&Math.abs(b.z)<this.W*.34?.13:.78:ban&&side?.18:.93;b.mow=0;b.hd=hb;b.beat=false;b.shooter=p;p.h=Math.atan2(dz,dx);
    // Jangkauan: dari jauh bola jatuh sebelum gawang lalu cepat kehilangan tenaga, jadi tidak bisa mencetak gol dari daerah sendiri
    const Rm=Math.min(mac?this.L*.6:ban?48:head?22:42,this.L*(mac?.62:.55));b.x0=b.x;b.z0=b.z;b.reach=Rm;b.weak=false;
    if(dist>Rm&&!pen){b.weak=true;if(!mac){const t=(ban?Rm/v:Rm/l*T);b.vy=(R-b.y+.5*G*t*t)/t}}
    this.st[p.team].shots++;this.tambahIsi(p.team,.03);if(Math.abs(z)<this.gw&&y<this.gh)this.st[p.team].on++;
    const gk=this.gkOf(1-p.team);gk.react=this.lvl(gk).react*rnd(.8,1.35)*(gk.sk.refleks?.7:1);gk.react*=1-far*.36;gk.mis=rnd(-1,1)*(rnd()<.3?clamp(.3+v*.055,.8,2.3):.35)*(gk.sk.refleks?.75:1)*clamp(1.35-dist*.032,.45,1)*(1-far*.45);gk.guess=pen?this.tebak(gk,d):0;gk.hope=rnd();gk.react*=1+.8*hb;if(ban&&!side){gk.mis*=.3;gk.react*=.5}if(pen)gk.react=.05;if(mac)this.emit('naga',{p});
    p.kp=clamp(.5+pw*.5,0,1);this.emit('kick',{v,x:b.x,z:b.z,t:p.team,shot:1,head,p});
  }
  // Kiper yang dimainkan orang terbang ke arah stik yang ditahan saat bola ditendang; tanpa arah, kiper menebak sendiri
  tebak(g,d){const I=this.inp&&this.inp[g.team];if(this.orang[g.team]&&I&&hyp(I.x,I.z)>.35)return Math.sign(this.sisi(I,d))||1;return rnd()<.5?-1:1}
  lvl(p){return this.orang[p.team]?TK.LEVELS[1]:this.lv}
  // ---------- merebut bola ----------
  slide(p,quick){this.set(p,'slide');p.sup=false;p.cd=p.sk.sleding?1:1.6;p.won=false;p.hit=false;const b=this.b,o=quick&&b.owner,T=o?Math.min(.45,hyp(b.x-p.x,b.z-p.z)/11):0,a=Math.atan2(b.z+(o?o.vz*T:0)-p.z,b.x+(o?o.vx*T:0)-p.x);if(Math.abs(angd(a,p.h))<(quick?2:1.1))p.h=a;p.vx=Math.cos(p.h)*11;p.vz=Math.sin(p.h)*11;this.emit('slide',{x:p.x,z:p.z,p});this.anger(.02,p)}
  // Merebut bola: terjangan pendek ke arah bola, sekilas seperti dash
  steal(p,cd,quick=false){p.quick=quick;const b=this.b,D=hyp(b.x-p.x,b.z-p.z);if(D<4.5)this.face(p,b.x,b.z,1);this.set(p,'tackle');p.won=false;p.cd=cd;const v=quick?clamp(D/.16,6,14):clamp(D/.3,4,10);p.vx=Math.cos(p.h)*v;p.vz=Math.sin(p.h)*v;this.emit('lunge',{p})}
  // Terjangan pemain mengikuti bola sampai kena, supaya satu tekanan dari dekat tidak lewat di belakang penggiring
  chaseLunge(p,dt){const b=this.b,o=b.owner;if(!p.quick||p.won||p.t>.3||!o||o.team===p.team)return false;const x=b.x+o.vx*.06-p.x,z=b.z+o.vz*.06-p.z,D=hyp(x,z);if(D>3.4)return false;const v=clamp(D/.1,hyp(o.vx,o.vz)+1.5,13);p.h=Math.atan2(z,x);p.vx=x/(D||1)*v;p.vz=z/(D||1)*v;p.x+=p.vx*dt;p.z+=p.vz*dt;return true}
  tackleHit(p){
    const b=this.b,o=b.owner;if(p.won||p.t>(p.quick?.36:.3)||this.phase!=='play'||!o||o.team===p.team||(o.gk&&o.hold)||o.st==='wind')return;
    if(o.st==='leap')return;
    if(hyp(b.x-p.x,b.z-p.z)<(p.quick?1.25:1.22)){p.won=true;this.anger(.007,p);const shield=clamp(Math.cos(angd(Math.atan2(p.z-o.z,p.x-o.x),o.h)),-1,1);
      if(rnd()<clamp((p.quick?.76:.62)+shield*(p.quick?.12:.2)+(p.S.def-o.S.atk)*.0065+(p.mass-o.mass)*.12+(p.hp-o.hp)*.003+(this.pk(p,'baja')?.12:0)-(this.pk(o,'alir')?.15:0),.08,.92)){o.noBall=.6;this.set(o,'stumble',.35);this.hurt(o,1.5+p.fis*2.5);b.recv=null;b.owner=null;b.last=p;
        if(rnd()<(p.quick?.9:.65)){p.noBall=0;this.own(p);if(p.quick)this.set(p,'run')}else{b.vx=Math.cos(p.h)*5+rnd(-2,2);b.vz=Math.sin(p.h)*5+rnd(-2,2)}this.tambahIsi(p.team,.04);this.emit('tackle',{t:p.team,p,x:b.x,z:b.z});this.palsu(p,o)}
      else if(rnd()<.14)this.foul(p,o,rnd()<.3?1:0);
      // Dilewati: makin tinggi Attack penggiring, makin lama perebutnya tertinggal
      else{this.hurt(o,1);const k=o.S.atk/100;this.set(p,'stumble',(p.quick?.18:.3)+(p.quick?.3:.45)*k);p.cd=Math.max(p.cd,(p.quick?.4:.7)+k*(p.quick?.5:1));o.dash=Math.max(o.dash||0,this.time+.22);this.emit('lewat',{p:o,q:p});this.provoke(p,o,.22)}}
  }
  // Super tackle: meluncur terus ke arah bola, selalu lebih cepat dari bolanya, sampai bola didapat.
  superSlide(p,dt){const b=this.b,o=b.owner;
    // Bola keburu mati atau ditangkap kiper: skill kembali ke slotnya. Kalau teman yang mendapat bola, luncuran selesai.
    const gagal=this.phase!=='play'||o&&o.gk&&o.team!==p.team&&(o.hold||o.caught);if(gagal||o&&o.team===p.team){if(gagal)this.isi[p.team][p.supS]=1;p.sup=false;p.vx*=.2;p.vz*=.2;return this.set(p,'run')}
    const x=b.x-p.x,z=b.z-p.z,D=hyp(x,z)||.01,v=Math.max(34,(o?hyp(o.vx,o.vz):hyp(b.vx,b.vz))+12),k=Math.min(v*dt,Math.max(0,D-.5));p.h=Math.atan2(z,x);p.vx=x/D*v;p.vz=z/D*v;p.x+=x/D*k;p.z+=z/D*k;this.superHit(p)}
  // Semua lawan di jalur roboh, bola pasti direbut
  superHit(p){const b=this.b,o=b.owner;for(const q of this.p)if(q.team!==p.team&&!q.gk&&this.hurtable(q)&&hyp(q.x-p.x,q.z-p.z)<1.5){this.knock(q,p.h+rnd(-.5,.5),1.2,3);this.emit('mow',{q,p})}
    if(hyp(b.x-p.x,b.z-p.z)<1.7&&b.y<2.4&&!(b.owner&&(b.owner.st==='leap'||b.owner.team===p.team))){p.sup=false;p.vx*=.2;p.vz*=.2;p.hit=p.won=true;p.noBall=0;this.set(p,'run');b.y=R;b.vy=0;this.own(p);this.emit('tackle',{t:p.team,p,x:b.x,z:b.z,sup:1})}}
  slideHit(p){
    if(p.hit||this.phase!=='play'||p.t>.6||this.b.owner&&this.b.owner.st==='leap')return;const b=this.b,o=b.owner,fx=p.x+Math.cos(p.h)*.7,fz=p.z+Math.sin(p.h)*.7,reach=p.sk.sleding?1.25:1;
    if(b.y<.6&&hyp(b.x-fx,b.z-fz)<reach&&!(o&&(o.team===p.team||o.gk&&o.hold||o.st==='wind'))){// Peluang sleding di bawah tackle biasa. Kalau gagal, lawan melompatinya atau tetap kena kakinya sambil mempertahankan bola.
      const hu=this.orang[p.team];if(o&&rnd()>clamp((hu?.52:.19)+(p.S.def-o.S.atk)*.006+(p.sk.sleding?.08:0),hu?.2:.12,.64)){p.hit=true;if(rnd()<.5)this.emit('evade',{p:o,q:p});else{this.set(o,'stumble',.25);this.hurt(o,5);this.emit('kena',{p,q:o})}return}p.hit=true;p.won=true;b.owner=null;b.last=p;b.recv=null;b.vx=Math.cos(p.h)*8+rnd(-2,2);b.vz=Math.sin(p.h)*8+rnd(-2,2);b.vy=rnd(1.5);
      if(o){o.noBall=1.1;this.set(o,'fall',1.1);o.vx=Math.cos(p.h)*7;o.vz=Math.sin(p.h)*7;this.hurt(o,8+p.fis*6)}p.noBall=.3;this.tambahIsi(p.team,.04);this.emit('tackle',{t:p.team,p,x:b.x,z:b.z,q:o,sl:1});if(o)this.palsu(p,o);return}
    for(const q of this.p)if(q.team!==p.team&&q.st!=='fall'&&hyp(q.x-fx,q.z-fz)<.62){p.hit=true;q===o&&(b.owner=null,b.vx=q.vx,b.vz=q.vz);if(q===o||rnd()<.5)this.foul(p,q,rnd()<.65?1:0);else{this.set(q,'stumble');this.hurt(q,3)}return}
  }
  // berat menurut aturan: 0 cukup peluit, 1 kuning, 2 merah
  foul(p,q,berat){
    if(this.lihat(p,q))return this.tiup(p,q,berat);
    this.knock(q,p.h,1.2,3);this.anger(.06,p);this.provoke(q,p,.8);if(!this.balik(p,q))this.buta(p,q)}
  // ---------- wasit ----------
  // Patokannya aturan sepak bola normal. Tiap kejadian dinilai sekali, dan dengan peluang TK.SALAH keputusannya bertolak belakang dengan aturan.
  // Selama wasit tergeletak tidak ada yang meniup peluit, dan bola mati berjalan sesuai aturan.
  awas(){return!this.ref.off&&this.ref.st!=='fall'&&!this.adu}
  // Satu keputusan jenis k. Hasilnya true kalau wasit memutuskan kebalikan dari aturan.
  vonis(k,s=TK.SALAH){if(!this.awas())return false;const v=rnd()<s;(this.putus[k]=this.putus[k]||[0,0])[v?1:0]++;return v}
  // Pelanggaran asli p ke q: ditiup atau dibiarkan
  lihat(p){return this.awas()&&!this.vonis('pelanggaran',this.pk(p,'wasit')||p.sk&&p.sk.emas?1-(1-TK.SALAH)*.5:TK.SALAH)}
  // Seberapa besar akibat tiap keputusan yang salah. Lemparan ke dalam cuma bikin kesal, gol yang dianulir bikin satu kampung marah.
  // Tim t dirugikan keputusan k: harga dirinya turun, skillnya lebih cepat penuh, dan yang temperamennya tinggi mendatangi wasit
  zalim(t,k,d={}){const r=this.ref,w=(d.anulir?1.6:BOBOT[k]||.8)*(d.pen?1.5:1);this.salah[t]++;this.tambahIsi(t,.05*w);this.harga(t,-.9*w);this.anger(.015*w);
    const A=this.mates(t).filter(p=>!p.gk&&!p.ko&&!p.nanti&&!(this.dead&&this.dead.tk===p)&&hyp(p.x-r.x,p.z-r.z)<26).sort((a,c)=>hyp(a.x-r.x,a.z-r.z)-hyp(c.x-r.x,c.z-r.z));
    if(w>.7&&this.time>this.protesT+9){this.protes=t;this.protesT=this.time+4;this.ngeluh=A.slice(0,3)}
    if(!this.orang[t]&&w>.7&&this.salah[t]>2){let c=null,s=0;for(const p of A){const T=this.tmp(p),v=T*T*rnd(.5,1)*(.6+.9*this.will[t]);if(v>s){s=v;c=p}}if(c&&rnd()<s*.16)c.madW=this.time+6}
    this.emit('curang',{t,k,w,...d})}
  // Pelanggaran jelas tapi tidak ditiup: penonton naik darah, korban dan temannya terpancing
  buta(p,q){this.anger(.05,p);this.gusar(q,p,.15);if(!this.awas())return;this.dosa={t:p.team,k:'langgar',at:this.time};this.salah[q.team]++;this.harga(q.team,-.25);this.tambahIsi(q.team,.03);this.emit('buta',{p,q})}
  // Korban malah dituduh pura-pura jatuh
  balik(p,q){if(this.phase!=='play'||!this.awas()||rnd()>.2)return false;this.tiup(q,p,0,'diving');return true}
  // Rebutan bersih: menurut aturan main terus, wasit bisa menyebutnya pelanggaran
  palsu(p,o){if(this.phase!=='play'||o.gk||!this.vonis('tekel bersih'))return false;this.tiup(p,o,0,'palsu');return true}
  // Bola diblok badan. Sesekali memang kena tangan.
  tangan(p,b){if(this.phase!=='play'||p.gk||!this.awas())return false;const t=1-p.team,d=this.dir[t],nyata=b.y>.5&&rnd()<.25,balik=this.vonis('tangan');
    if(nyata===balik){if(nyata){this.dosa={t:p.team,k:'tangan',at:this.time};this.zalim(t,'lolostangan',{p})}return false}
    const pen=p.x*d>this.hx-this.boxD&&Math.abs(p.z)<this.boxW;if(pen)this.restart('penalty',t,d*(this.hx-clamp(this.boxD*.67,5,11)),0);else this.restart('freekick',t,clamp(p.x,-this.hx+1,this.hx-1),clamp(p.z,-this.hz+.5,this.hz-.5));
    if(nyata)this.emit('sah',{k:'tangan',p,pen});else this.zalim(p.team,'tangan',{p,pen});return true}
  // Garis offside untuk tim t: orang kedua dari belakang, bola, atau garis tengah, mana yang paling dekat ke gawang lawan. Lapangan 4 dan 5 orang tidak memakai offside.
  garis(t){if(this.o.size.n<6)return 1e9;const d=this.dir[t];let a=-1e9,c=-1e9;for(const o of this.p)if(o.team!==t&&!o.ko){const x=o.x*d;if(x>a){c=a;a=x}else if(x>c)c=x}return Math.max(c,this.b.x*d,0)}
  // Posisi penerima dinilai saat bola ditendang. Yang jelas di belakang garis tidak dinilai, jadi hanya offside asli dan posisi tipis yang diputuskan wasit.
  posisi(p,q,mati){if(q.gk||mati==='throw'||mati==='corner'||mati==='goalkick')return null;const d=this.dir[p.team],m=q.x*d-this.garis(p.team);return m>.25?{q,at:this.time,nyata:true}:m>-1.5&&q.x*d>2&&(q.x-p.x)*d>4?{q,at:this.time,nyata:false}:null}
  cekOff(p){const O=this.offs;if(!O)return false;this.offs=null;if(p!==O.q||this.phase!=='play'||this.time-O.at>4||!this.awas())return false;
    const o=1-p.team;if(O.nyata===this.vonis('offside')){if(O.nyata){this.dosa={t:p.team,k:'offside',at:this.time};this.zalim(o,'lolosoff',{p})}return false}
    this.restart('freekick',o,clamp(p.x,-this.hx+1,this.hx-1),clamp(p.z,-this.hz+.5,this.hz-.5));if(O.nyata)this.emit('sah',{k:'offside',p});else this.zalim(p.team,'offside',{p});return true}
  // Gol: alasan dianulir, atau '' kalau disahkan. Golnya tidak sah kalau di serangan yang sama ada pelanggaran yang tadi dibiarkan.
  batal(t){const D=this.dosa,k=D&&D.t===t&&this.time-D.at<8?D.k:'',salah=this.vonis('gol');this.dosa=null;return{kotor:k,anulir:salah?k?'':['offside','tangan','langgar'][Math.floor(rnd(this.o.size.n<6?1:0,3))]:k,salah}}
  // Peluit saat gol dianulir: selebrasi berhenti, bola untuk tim yang kebobolan
  lanjutAnulir(){const g=this.gInfo,t=g.team,d=this.dir[t];this.gInfo=null;for(const p of this.p)if(!p.ko)this.set(p,'run');this.phase='play';this.b.last=this.gkOf(1-t);this.restart('freekick',1-t,d*(this.hx-this.boxD*.75),clamp(g.z,-this.boxW*.6,this.boxW*.6));this.protes=t;this.protesT=this.time+3.5}
  gusar(q,p,k){for(const o of this.p)if(o.team===q.team&&o!==q&&!o.ko&&hyp(o.x-q.x,o.z-q.z)<14)this.provoke(o,p,k)}
  // Peluit untuk pelanggaran p ke q, dengan berat menurut aturan. palsu: 'palsu' = tidak ada pelanggaran, 'diving' = p sebenarnya korban. Yang rugi selalu tim p.
  tiup(p,q,berat,palsu=''){
    if(palsu!=='diving')this.set(q,'fall',palsu?1.1:0);if(!palsu)this.hurt(q,11);this.st[p.team].foul++;const d=this.dir[q.team],x=clamp(q.x,-this.hx+1,this.hx-1),z=clamp(q.z,-this.hz+.5,this.hz-.5);
    const pen=x*d>this.hx-this.boxD&&Math.abs(z)<this.boxW;this.emit('foul',{p,q,pen,palsu});this.anger(.02,p);this.lost+=.15;this.hukum(p,q,berat);
    if(pen)this.restart('penalty',q.team,d*(this.hx-clamp(this.boxD*.67,5,11)),0);else this.restart('freekick',q.team,x,z);
    if(palsu)this.zalim(p.team,palsu,{p,q,pen})
  }
  // Kartu juga keputusan yang bisa terbalik: yang harusnya bebas malah kuning, yang harusnya kuning dibiarkan, yang harusnya merah cuma kuning
  hukum(p,q,berat,wasit=0){let k=berat;if(this.vonis('kartu'))k=berat===1?0:1;if(k)this.kartu(p,q,k>1,berat,wasit)}
  // Kuning kedua berarti merah, kecuali wasitnya pura-pura lupa
  kartu(p,q,merah,harus=1,wasit=0){
    p.yel++;const lagi=p.yel>1,usir=!(wasit&&p.sk&&p.sk.wibawa)&&(merah||lagi&&!this.vonis('kuning kedua'))&&this.bisaUsir(p),takut=lagi&&!usir&&!wasit;this.emit('kartu',{p,q,n:p.yel,takut,merah:usir,harus,wasit});
    if(usir){p.usir=true;this.antre=this.antre.filter(a=>a.p!==p);this.out.push(p);this.harga(p.team,-4);this.anger(.05,p)}if(takut){this.anger(.1,p);if(q)this.gusar(q,p,.35)}}
  // Kiper tidak diusir, dan tiap tim selalu tersisa minimal dua pemain selain kiper
  bisaUsir(p){return!p.gk&&!p.ko&&!this.out.includes(p)&&this.mates(p.team).filter(q=>q!==p&&!q.gk&&!q.ko&&!this.out.includes(q)).length>1}
  // ---------- flying kick ----------
  // Pemain hanya bisa menendang sambil terbang (jumpkick); 'punch' tinggal dipakai penonton. Otomatis menerjang lawan atau penonton terdekat di depan.
  foes(p){const f=this.fans.filter(f=>f.st!=='fall'&&!f.leave);return p.team===undefined?[]:[...this.p.filter(o=>o.team!==p.team),...f]}
  hurt(q,v){if(q.hp===undefined)return;const a=q.hp;v*=(1.25-q.fis*.35)*(q.sk&&q.sk.kuat?.75:1)*(this.pk(q,'baja')?.7:1);q.dmg=v;q.hp=Math.max(q.gk?15:0,q.hp-v);if(q.hp<10&&!q.gk)return this.faint(q);if(q.hp>0&&q.hp<42&&rnd()<v*(q.hp<25?.02:.01))this.injure(q);else if(a>=40&&q.hp<40)this.emit('limp',{q})}
  // Boleh menendang sekarang? Saat bola mati sasarannya hanya wasit, dan pengambil bola tidak bisa ikut.
  bisaTendang(c){const ph=this.phase;if(!c||c.gk||c.ko||c.nanti||c.st!=='run'||c.cd>0||this.adu)return false;if(ph==='play'||ph==='riot')return true;return(ph==='dead'&&this.dead.tk!==c||ph==='set'&&this.setp.tk!==c)&&this.bidik(c)===this.ref}
  hurtable(q){return!q.off&&q.st!=='fall'&&q.st!=='leap'&&!(q.safe>this.time)}
  // Satu sasaran di depan sampai 6,5 meter, lebih jauh dari jangkauan tackle. Pembawa bola didahulukan. Wasit ikut dihitung kalau pemainnya dikendalikan orang dan menghadap ke arahnya.
  bidik(p){
    let q=null,s=1e9;const hidup=this.phase==='play'||this.phase==='riot';if(hidup)for(const o of this.foes(p))if(this.hurtable(o)&&!o.ko){const x=o.x-p.x,z=o.z-p.z,e=hyp(x,z),g=Math.abs(angd(Math.atan2(z,x),p.h));if(e>6.5||e>2.5&&g>1.9)continue;const v=e+g*1.3-(o===this.b.owner?2:0);if(v<s){s=v;q=o}}
    const r=this.ref;if(this.orang[p.team]&&this.phase!=='riot'&&this.hurtable(r)){const x=r.x-p.x,z=r.z-p.z,e=hyp(x,z),g=Math.abs(angd(Math.atan2(z,x),p.h));if(e<6.5&&(g<1.1||e<1.6||!hidup)&&e+g*1.3+.5<s)q=r}
    return q}
  flyKick(p,q=this.bidik(p)){
    // Menendang orang berarti melepas bola
    const b=this.b;if(b.owner===p){b.owner=null;b.last=p;b.recv=null;b.vx=p.vx*.7;b.vz=p.vz*.7;p.noBall=.6}
    if(q)p.h=Math.atan2(q.z-p.z,q.x-p.x);this.set(p,'jumpkick');p.hit=false;p.kt=q;p.cd=1.5;p.mad=null;
    const v=q?8:7;p.vx=Math.cos(p.h)*v;p.vz=Math.sin(p.h)*v;this.emit('swing',{p});
  }
  // Wasit roboh. Selama ia tergeletak semua bebas. Menurut aturan penendangnya kena kartu merah begitu ia bangun.
  tendangWasit(p){const r=this.ref,t=p.team;Object.assign(r,{st:'fall',t:0,dur:3.4,vx:Math.cos(p.h)*7,vz:Math.sin(p.h)*7,h:p.h+Math.PI,oleh:p,sp:0});r.jatuh++;p.madW=0;this.offs=null;
    this.harga(t,5);this.tambahIsi(t,.08);this.anger(.14,p);this.protesT=0;const C=TK.WASITCEDERA;if(rnd()<C[Math.min(r.jatuh,C.length)-1]){r.cedera=true;r.koT=this.time;r.dur=1e6;for(const o of this.p)o.madW=0}this.emit('wasit',{p,n:r.jatuh,x:r.x,z:r.z,cedera:r.cedera})}
  // Wasit cedera sudah di luar lapangan. Mulai sekarang tidak ada peluit pelanggaran, dan bola mati mengikuti aturan yang sebenarnya.
  tanpaWasit(){const r=this.ref;if(this.med&&this.med.p===r)this.med=null;Object.assign(r,{off:true,lift:0,st:'run',vx:0,vz:0,sp:0,oleh:null});this.protesT=0;this.celetuk=[2.5,8];this.emit('tanpaWasit',{})}
  // Sebagian pemain merasa lebih enak begini, sebagian lagi tidak
  stepCeletuk(dt){const C=this.celetuk;if(!C||!C.length)return;for(let i=0;i<C.length;i++)C[i]-=dt;if(C[0]>0||this.phase==='riot')return;C.shift();const A=this.p.filter(p=>!p.gk&&!p.ko&&p!==this.nyeletuk);if(A.length){const p=this.nyeletuk=A[Math.floor(rnd(A.length))];this.emit('celetuk',{p,setuju:C.length?true:rnd()<.5})}}
  bangunWasit(){const r=this.ref,p=r.oleh;Object.assign(r,{st:'run',t:0,vx:0,vz:0,safe:this.time+6,oleh:null});
    if(!p||!this.p.includes(p)||p.ko)return;this.st[p.team].foul++;this.hukum(p,null,2,1);
    if(this.phase==='play')this.restart('freekick',1-p.team,clamp(p.x,-this.hx*.8,this.hx*.8),clamp(p.z,-this.hz+.5,this.hz-.5))}
  // Pemain komputer yang tidak terima mendatangi wasit lalu menendangnya
  kejarWasit(p,dt){const r=this.ref,ph=this.phase;if(!this.hurtable(r)||!/^(play|dead|set)$/.test(ph)||this.b.owner===p||ph==='dead'&&this.dead.tk===p||ph==='set'&&this.setp.tk===p){p.madW=0;return false}
    if(hyp(r.x-p.x,r.z-p.z)<2.6&&p.cd<=0&&p.st==='run'){this.flyKick(p,r);return true}this.go(p,r.x,r.z,dt,true);return true}
  // Selama melayang badan mengejar sasarannya. Beloknya terbatas, jadi lawan yang berbelok tajam masih bisa lolos.
  terbang(p,dt){const q=p.kt;if(!q||p.hit||p.t>.56||q.ko||!this.hurtable(q))return false;const x=q.x+(q.vx||0)*.08-p.x,z=q.z+(q.vz||0)*.08-p.z,D=hyp(x,z),v=clamp((D-.5)/.1,hyp(q.vx||0,q.vz||0)+1.5,13.5);
    p.h+=clamp(angd(Math.atan2(z,x),p.h),-8*dt,8*dt);p.vx=Math.cos(p.h)*v;p.vz=Math.sin(p.h)*v;p.x=clamp(p.x+p.vx*dt,-this.hx-2.2,this.hx+2.2);p.z=clamp(p.z+p.vz*dt,-this.hz-2.2,this.hz+2.2);return true}
  kickHit(p){
    if(p.hit||p.t<.1||p.t>.6)return;const w=this.ref;if(p.kt===w){if(this.hurtable(w)&&hyp(w.x-p.x,w.z-p.z)<1.5){p.hit=p.won=true;this.tendangWasit(p)}return}
    if(this.phase!=='play'&&this.phase!=='riot')return;
    for(const q of this.foes(p)){if(!this.hurtable(q))continue;const dx=q.x-p.x,dz=q.z-p.z;if(hyp(dx,dz)>1.5||Math.abs(angd(Math.atan2(dz,dx),p.h))>1)continue;
      p.hit=true;p.won=true;const fan=q.team===undefined;this.st[p.team].hit++;const seen=!fan&&this.phase==='play'&&this.lihat(p,q);
      // Flying kick paling menyakitkan, tapi paling jarang membuat bola lepas
      const f=9*(p.sk.gelut?1.3:1)*(.7+.45*p.S.pow/100);if(seen)this.hurt(q,f);else if(q===this.b.owner&&rnd()>(this.orang[p.team]?.45:.2)){this.set(q,'stumble',.5);q.safe=this.time+1.4;this.hurt(q,f*2.2)}else this.knock(q,p.h,2.1,f);if(!fan){this.anger(.08,p);this.provoke(q,p,.6);this.harga(p.team,.6);this.harga(q.team,-.8);this.tambahIsi(p.team,.03)}
      this.emit('punch',{p,q,seen,fan,x:q.x,z:q.z});if(seen)this.tiup(p,q,2);else if(!fan&&this.phase==='play'&&!this.balik(p,q))this.buta(p,q);return}
  }
  knock(q,h,dur,force){
    this.hurt(q,force*2.2);
    const b=this.b;if(b.owner===q){b.owner=null;b.recv=null;q.caught=false;q.hold=0;b.vx=Math.cos(h)*4+rnd(-2,2);b.vz=Math.sin(h)*4+rnd(-2,2);b.vy=1.5;b.y=clamp(b.y,R,1);b.last=q}
    this.set(q,'fall',dur);q.vx=Math.cos(h)*force;q.vz=Math.sin(h)*force;q.h=h+Math.PI;q.noBall=dur;q.safe=this.time+dur+1.1;
  }
  // ---------- meter kemarahan dan kerusuhan ----------
  anger(v,p){const a=this.stage();
    // Kalau kedua tim sama-sama main keras, meter terisi sampai dua setengah kali lebih cepat
    if(p){this.ruf[p.team]=Math.min(1.5,this.ruf[p.team]+v*3.2);v*=1+1.5*this.both()}
    this.heat=clamp(this.heat+v*.31*this.hk,0,1);if(p){p.prov=(p.prov||0)+v;
      if(this.phase==='play'&&this.heat>.55&&this.time>this.fanCd&&rnd()<(this.heat-.4)*1.1){this.fanCd=this.time+9;this.invade(this.heat>.8?3:2,p);this.emit('invade',{p})}}
    const z=this.stage();if(z>a&&z<3)this.emit('stage',{z})}
  both(){return Math.min(1,this.ruf[0],this.ruf[1])}
  // ---------- pride dan siasat ----------
  harga(t,v){const a=this.pride[t],n=this.pride[t]=clamp(a+v,0,100);if(a>=25&&n<25)this.emit('pride',{t})}
  // Laga berhenti di tengah jalan: pride habis, pemain kurang, atau wasitnya kabur. Semuanya berakhir dengan pertarungan.
  cekHenti(){if(!this.sebab){const t=this.pride[0]<=0?0:this.pride[1]<=0?1:-1;if(t>=0){this.sebab='pride';this.kalap=t}
      else for(let t=0;t<2;t++)if(this.mates(t).length<(TK.MINIM[this.o.size.n]||0)){this.sebab='kurang';this.kalap=t}}
    if(!this.sebab)return false;this.startRiot(true);return true}
  // Keinginan memancing keributan, 0 sampai 1. Tim jago ingin menang lewat bola, tim yang kalah kelas ingin menang lewat otot.
  // Yang tertinggal makin kasar menjelang akhir: mengurangi pemain lawan, membuat laga berhenti, atau berakhir dengan pertarungan.
  nafsu(t){const U=this.unggul[t],def=this.score[1-t]-this.score[t],pr=Math.min(1,this.clock/90);return clamp(.36-.24*U.bola+.08*U.otot+(def>0?.13+.12*Math.min(3,def)+.34*pr:def<0?-.18:0)+(this.pride[t]<25?.12:0)+Math.min(.12,this.salah[t]*.005),0,1)}
  // Tim yang sedang mencari ribut memilih seorang pemain temperamen tinggi untuk menerjang lawan, paling sering lawan yang paling jago
  incar(t){const o=this.b.owner,r=this.role?this.role[t]:{};let B=null,s=0;for(const p of this.mates(t)){if(p.gk||p===o||p===r.chase||p.st!=='run'||p.mad||p.cd>0)continue;for(const q of this.mates(1-t)){if(q.gk||q.ko||!this.hurtable(q))continue;const e=hyp(q.x-p.x,q.z-p.z);if(e>9)continue;const v=this.tmp(p)*8+(q.q.rtg-75)*.25+(q===o?3:0)-e*.6+rnd(3);if(!B||v>s){s=v;B=[p,q]}}}if(B){B[0].mad=B[1];B[0].madT=3.5}}
  mood(dt){
    for(let t=0;t<2;t++)this.ruf[t]=Math.max(0,this.ruf[t]-this.ruf[t]*.055*dt);if((this.hardT-=dt)>0)return;this.hardT=.5;
    for(let t=0;t<2;t++){const M=this.mates(t),tp=M.reduce((s,p)=>s+this.tmp(p),0)/(M.length||1),def=this.score[1-t]-this.score[t],hu=this.orang[t],w=this.will[t]=this.nafsu(t)*(hu?.55:1);
      const k=w>.54?'ribut':w<.46?'bola':this.siasat[t]||'bola';if(!hu&&this.clock>1&&k!==this.siasat[t]){const a=this.siasat[t];this.siasat[t]=k;this.emit('siasat',{t,k,a,def})}
      if(!hu&&k==='ribut'&&(this.buruT[t]-=.5)<0){this.buruT[t]=rnd(14,22)/(.4+w);this.incar(t)}
      const to=clamp(Math.max(0,w-.14)*.95+Math.min(1,this.ruf[1-t])*tp*.38,0,1);this.hard[t]+=(to-this.hard[t])*.25;
      if(this.ruf[t]>.45&&this.time-this.hardS[t]>28){this.hardS[t]=this.time;this.emit('keras',{t,both:this.ruf[1-t]>.45,def})}}
  }
  // Seberapa kasar pemain ini sekarang: niat tim dikali temperamennya. Di depan wasit yang tidak tegas, pemain malah lebih berani.
  agg(p){const T=this.tmp(p);return(this.hard[p.team]*(.15+1.5*T*T)+this.heat*.2*T)*.4}
  // Terpancing: makin tinggi temperamen, makin mungkin mengejar dan membalas pelakunya
  provoke(q,p,k){if(q.gk||!q.S||q.mad)return;const T=this.tmp(q);if(p.sk&&p.sk.provokator)k*=1.8;if(rnd()<k*T*T*1.25){q.mad=p;q.madT=3+5*T;this.emit('panas',{q,p})}}
  stage(){return this.phase==='riot'?3:this.heat<.3?0:this.heat<.62?1:2}
  villain(){return this.p.reduce((a,c)=>(c.prov||0)>(a.prov||0)?c:a)}
  invade(n,target){
    const sx=this.hx-Math.abs(target.x)<this.hz-Math.abs(target.z)?Math.sign(target.x)||1:0,sz=Math.sign(target.z)||-1;
    for(let i=0;i<n;i++){const id=[...Array(18).keys()].find(k=>!this.fans.some(f=>f.id===k));if(id===undefined)return;
      if(this.cage){const g=(id%2?1:-1)*this.hx*.5,x=g+rnd(-1.5,1.5),z=-this.hz-2.8-rnd(1.5);this.fans.push({id,x,z,x0:x,z0:z,gate:g,vx:0,vz:0,h:Math.PI/2,st:'run',t:0,dur:9,ph:rnd(6),life:0,cd:rnd(.6),spd:rnd(6.6,8),target,leave:false,safe:0});continue}
      const x=sx?sx*(this.hx+4.4):clamp(target.x+rnd(-11,11),-this.hx,this.hx),z=sx?clamp(target.z+rnd(-9,9),-this.hz,this.hz):sz*(this.hz+3.2);
      this.fans.push({id,x,z,x0:x,z0:z,vx:0,vz:0,h:Math.atan2(-z,-x),st:'run',t:0,dur:9,ph:rnd(6),life:0,cd:rnd(.6),spd:rnd(6.6,8),target,leave:false,safe:0})}
  }
  stepFans(dt){
    for(const f of this.fans){f.t+=dt;f.life+=dt;f.cd-=dt;f.ph+=this.stride(hyp(f.vx,f.vz))*dt;
      if(f.st!=='run'&&f.t>f.dur){if(f.st==='fall')f.leave=true;this.set(f,'run')}
      if(this.phase!=='riot'&&(f.life>9||this.phase!=='play'))f.leave=true;
      if(f.st==='fall'){const k=Math.exp(-3.5*dt);f.vx*=k;f.vz*=k;f.x+=f.vx*dt;f.z+=f.vz*dt;continue}
      if(!this.p.includes(f.target)||this.phase==='riot'&&!this.hurtable(f.target)&&f.st==='run'){let s=1e9;for(const q of this.p){if(!this.hurtable(q))continue;const e=hyp(q.x-f.x,q.z-f.z)-(q.prov||0)*38;if(e<s){s=e;f.target=q}}}
      const q=f.target;let gx=f.leave?f.x0:q.x,gz=f.leave?f.z0:q.z;const door=f.gate!==undefined&&(f.z>-this.hz-.3)!==(gz>-this.hz-.3);if(door){const near=Math.abs(f.x-f.gate)<1;gx=f.gate;gz=-this.hz+(near?(f.leave?-2:2):(f.leave?1:-1.4))}
      const dx=gx-f.x,dz=gz-f.z,d=hyp(dx,dz)||1;
      if(f.st==='punch'){f.vx*=.9;f.vz*=.9;if(!f.hit&&f.t>.12&&f.t<.32&&d<1.5&&this.hurtable(q)&&!f.leave){f.hit=true;this.knock(q,f.h,1.5,5);q.prov=(q.prov||0)*.45;this.emit('fanhit',{q,x:q.x,z:q.z});if(this.phase!=='riot')f.leave=true}}
      else{const idle=!f.leave&&!this.hurtable(q)&&d<2.2,v=idle?0:f.leave?5.5:f.spd,k=1-Math.exp(-7*dt);f.vx+=(dx/d*v-f.vx)*k;f.vz+=(dz/d*v-f.vz)*k;f.h+=clamp(angd(Math.atan2(dz,dx),f.h),-10*dt,10*dt);
        if(!f.leave&&!door&&d<1.25&&f.cd<=0&&this.hurtable(q)){f.h=Math.atan2(dz,dx);this.set(f,'punch');f.hit=false;f.cd=1.1}}
      f.x+=f.vx*dt;f.z+=f.vz*dt;
      for(const o of this.fans)if(o!==f&&o.st!=='fall'){const ex=f.x-o.x,ez=f.z-o.z,e=hyp(ex,ez);if(e<.7&&e>0){f.x+=ex/e*(.7-e)*.5;f.z+=ez/e*(.7-e)*.5}}
      if(f.leave&&!door&&d<1)f.gone=true}
    if(this.fans.some(f=>f.gone))this.fans=this.fans.filter(f=>!f.gone);
  }
  // paksa: laga langsung dihentikan setelah kerusuhan ini
  startRiot(paksa=false){
    const b=this.b,v=this.kalap>=0?this.mates(this.kalap).reduce((a,c)=>this.tmp(c)>this.tmp(a)?c:a):this.villain();this.phase='riot';this.riotT=0;this.wave=0;this.riots++;this.ribut=true;this.lost+=3;if(this.add)this.add=Math.min(10,this.add+3);this.bubar=paksa||this.riots>1;if(this.bubar&&!this.sebab)this.sebab='rusuh';this.offs=null;this.heat=1;this.charge=[null,null];if(b.owner){b.owner.hold=0;b.owner.caught=false;b.vx=b.owner.vx;b.vz=b.owner.vz;b.y=Math.min(b.y,1);b.owner=null}b.recv=null;b.cross=false;
    this.vil=v;for(const f of this.fans)f.leave=false;this.invade(10,v);this.emit('riot',{p:v,sebab:this.sebab,t:this.kalap});
  }
  stepRiot(dt){
    this.riotT+=dt;if(this.riotT>1.2&&this.wave<1){this.wave=1;this.invade(8,this.villain())}
    if(!this.bubar)this.heat=clamp(1-Math.max(0,this.riotT-2.5)/2.5*.6,.4,1);
    if(this.riotT<=5)return;
    for(const p of this.p){p.prov=0;p.mad=null;if(p.st!=='fall')this.set(p,'run')}for(const f of this.fans)f.leave=true;
    // Kerusuhan kedua: laga dihentikan, pemenangnya ditentukan lewat baku hantam
    if(this.bubar){this.phase='over';this.emit('bubar',{p:this.vil,sebab:this.sebab,t:this.kalap});return}
    // Kerusuhan pertama hanya peringatan: warga dilerai, bola untuk tim yang bukan biang kerok, dan meter tidak kembali ke nol
    const b=this.b,t=this.vil?1-this.vil.team:0;this.fanCd=this.time+14;this.phase='play';this.heat=.4;this.ruf=[0,0];
    this.restart('freekick',t,clamp(b.x,-this.hx*.55,this.hx*.55),clamp(b.z,-this.hz*.7,this.hz*.7));this.emit('calm',{t})
  }
  brawl(p,dt){ // semua pemain ikut ribut, sebagian lebih berani
    let q=null,s=p.gk?24:70;for(const o of this.foes(p))if(this.hurtable(o)){const e=hyp(o.x-p.x,o.z-p.z)+(o.team===undefined?3:0)+((o.id+p.id)%3)*1.5;if(e<s){s=e;q=o}}
    if(!q){this.move(p,0,0,0,dt);return}const e=hyp(q.x-p.x,q.z-p.z);
    if(p.cd<=0&&p.st==='run'&&e<(p.id%2?1.5:3)&&rnd()<dt*3.2){this.flyKick(p);return}
    if(e<1.15){this.move(p,0,0,0,dt);this.face(p,q.x,q.z,dt)}else this.go(p,q.x,q.z,dt,e>5);
  }
  temper(p,dt){ // makin panas, makin sering menendang lawan
    if(this.phase!=='play'||p.cd>0||p.st!=='run'||p.gk||this.b.owner===p)return false;const g=this.agg(p);if(g<.12)return false;
    for(const q of this.p)if(q.team!==p.team&&!q.gk&&this.hurtable(q)&&hyp(q.x-p.x,q.z-p.z)<1.8){if(rnd()<(g-.08)*(this.orang[p.team]?.35:.46)*Math.min(1.1,this.gy(p).hit)*(q===this.b.owner?1.5:1)*dt){this.flyKick(p);return true}break}
    return false;
  }
  revenge(p,dt){ // korban mengejar pelaku sebentar
    p.madT-=dt;const q=p.mad;if(p.madT<0||this.phase!=='play'||!this.p.includes(q)||this.b.owner===p||q.st==='fall'){if(p.madT<0||!this.p.includes(q))p.mad=null;return false}
    const e=hyp(q.x-p.x,q.z-p.z);if(e>9)return false;if(e<1.2&&p.cd<=0&&p.st==='run'){this.flyKick(p);return true}this.go(p,q.x,q.z,dt,true);return true;
  }
  // Yang diusir berjalan sendiri ke garis samping (pergi), yang ditandu langsung hilang
  sendOff(){const T=new Set(this.out.map(p=>p.team));for(const p of this.out){if(p.usir&&!p.ko){const e=this.tepi(p),g=this.bayang(p,e);this.pergi.push(g);this.emit('usir',{p,g})}this.gone[p.team].push(p.rid);this.lines[p.team]=this.lines[p.team].map(a=>a.filter(i=>i!==p.rid));this.p=this.p.filter(q=>q!==p);const b=this.b;if(b.owner===p)b.owner=null;if(b.recv===p)b.recv=null;for(const q of this.p)if(q.mad===p)q.mad=null;
      if(this.ctrl[p.team]===p){this.ctrl[p.team]=this.near(p.team,b.x,b.z);this.charge[p.team]=null}}this.out=[];
    // Pelatih komputer menata ulang barisan yang berkurang; pemain manusia memilih formasinya sendiri
    for(const t of T)if(!this.orang[t]){const ids=TK.tac.flat(this.lines[t]);if(ids.length)this.setLineup(t,TK.tac.fill(this.o.teams[t],ids,TK.tac.PRE[this.plan[t]||'imbang'].c(ids.length)))}}
  referee(dt){const r=this.ref,b=this.b,riot=this.phase==='riot';r.t+=dt;if(r.tp>0)r.tp-=dt;/* tp: sisa waktu meniup peluit sambil menunjuk */this.stepCeletuk(dt);if(r.off||r.lift)return;
    if(r.st==='fall'){const k=Math.exp(-3.5*dt);r.vx*=k;r.vz*=k;r.x=clamp(r.x+r.vx*dt,-this.hx-2,this.hx+2);r.z=clamp(r.z+r.vz*dt,-this.hz-2,this.hz+2);if(r.t>r.dur)this.bangunWasit();return}
    const tx=riot?this.hx+2:b.x*.82+5,tz=riot?-this.hz-2:b.z*.6-6,e=hyp(tx-r.x,tz-r.z),sp=e>2?Math.min(7,(e-1.5)*1.4):0;r.sp+=(sp-r.sp)*Math.min(1,dt*5);r.vx=r.vz=0;if(e>.1){r.vx=(tx-r.x)/e*r.sp;r.vz=(tz-r.z)/e*r.sp;r.x+=r.vx*dt;r.z+=r.vz*dt}r.ph+=this.stride(r.sp)*dt;
    const a=r.sp>1?Math.atan2(tz-r.z,tx-r.x):Math.atan2(b.z-r.z,b.x-r.x);r.h+=angd(a,r.h)*Math.min(1,dt*7)}
  own(p){
    const b=this.b;b.cross=false;if(b.passBy&&p.team===b.passBy.team&&p!==b.passBy){this.st[p.team].passOk++;p.got=this.time;this.tambahIsi(p.team,.015)}
    const turn=!b.last||b.last.team!==p.team;if(turn){this.turnT=this.time;this.turnB=p.team}b.tiger=b.magic=null;b.owner=p;b.last=p;b.recv=null;b.passBy=null;b.curl=0;p.hold=0;p.think=turn?.3:.15;
    p.terima=this.time;if(this.orang[p.team]){const c=this.ctrl[p.team];if(p.gk){if(c)c.buf=null}else this.oper(c,p);this.ctrl[p.team]=p;this.siapkan(p)}
    const o=1-p.team;if(turn&&this.orang[o]){const c=this.ctrl[o];if(!c||c.gk||hyp(c.x-b.x,c.z-b.z)>14)this.ctrl[o]=this.near(o,b.x,b.z)}
    if(this.dosa&&p.team!==this.dosa.t)this.dosa=null;if(this.cekOff(p))return;
    if(p.buf){const a=p.buf;p.buf=null;if(this.orang[p.team])this.act(p,a)}
  }
  // Bola sampai selagi Shoot masih ditahan: langsung ditendang dengan tenaga yang sudah terkumpul. Arahnya ikut stik saat bola disentuh.
  // Kalau baru ditekan sesaat, pemain mengontrol bola dulu seperti biasa supaya tenaganya masih bisa diisi.
  siapkan(p){const t=p.team,c=this.charge[t],I=this.inp&&this.inp[t];if(!this.niat(p))return;if(!p.buf&&c.t>=.12){p.buf={k:'shoot',pw:clamp((c.t+.08)/this.full(),.3,1),x:0,z:0,t:1};this.charge[t]=null}
    if(p.buf&&I&&hyp(I.x,I.z)>.25){p.buf.x=I.x;p.buf.z=I.z}}
  // ---------- bola ----------
  predict(){
    const b=this.b;this.path.length=0;if(b.owner)return;if(b.cross)b.land=b.landAt-this.time;
    let {x,y,z,vx,vy,vz}=b;const h=.1;
    for(let i=0;i<32;i++){this.path.push({x,y,z,t:i*h});
      if(y>R+.02||vy>.5){vy-=G*h;y+=vy*h;if(y<R){y=R;vy=Math.abs(vy)*this.sf.e;if(vy<1)vy=0;vx*=.8;vz*=.8}}
      else{const v=hyp(vx,vz),n=Math.max(0,v-this.drag(v)*h);if(v>0){vx*=n/v;vz*=n/v}}
      vz+=b.curl*h*(y>.3?1:0);x+=vx*h;z+=vz*h;if(this.cage){const s={x,y,z,vx,vy,vz};this.wall(s);({x,y,z,vx,vy,vz}=s)}}
  }
  meet(p){const v=this.top(p,true)*.93;for(const s of this.path){if(s.y>(p.gk?2:this.b.cross?2.35:1.5)||this.b.cross&&s.t<this.b.land-.3)continue;const d=Math.max(0,hyp(s.x-p.x,s.z-p.z)-.5);if(d/v<=s.t+.02)return s}const e=this.path[this.path.length-1]||this.b;return{x:e.x,z:e.z,y:0,t:4+hyp(e.x-p.x,e.z-p.z)/v}}
  chase(p,dt){const m=this.meet(p);this.go(p,clamp(m.x,-this.hx-.5,this.hx+.5),clamp(m.z,-this.hz-.5,this.hz+.5),dt,m.t<2.5);}
  ball(dt){
    const b=this.b,o=b.owner;
    if(o){
      if(this.phase==='set'){if(this.setp.type==='throw'){b.x=o.x;b.z=o.z;b.y=1.75}return}
      if(o.gk&&this.inBox(o)&&(o.hold||b.y>.5||o.caught)){o.caught=true;b.x=o.x+Math.cos(o.h)*.38;b.z=o.z+Math.sin(o.h)*.38;b.y=o.st==='dive'?.35:1.15;b.vx=b.vz=b.vy=0;return}
      const v=hyp(o.vx,o.vz),k=o.st==='wind'?.48:.5+(v>5.6?.5:.18)*(.5+.5*Math.sin(o.ph*1.0)),q=1-Math.exp(-20*dt),px=b.x,pz=b.z;
      b.x+=(o.x+Math.cos(o.h)*k-b.x)*q;b.z+=(o.z+Math.sin(o.h)*k-b.z)*q;b.y+=(R+(o.y||0)-b.y)*(o.y?1:q);if(this.cage){b.z=clamp(b.z,-this.hz+R,this.hz-R);if(Math.abs(b.z)>=this.gw)b.x=clamp(b.x,-this.hx+R,this.hx-R)}b.vx=(b.x-px)/dt;b.vz=(b.z-pz)/dt;b.vy=0;
      this.bounds();return;
    }
    const n=Math.max(1,Math.ceil(hyp(b.vx,b.vy,b.vz)*dt/.09)),h=dt/n;
    for(let i=0;i<n;i++){
      const ox=b.x;b.x+=b.vx*h;b.z+=b.vz*h;b.y+=b.vy*h;b.vz+=b.curl*h;if(b.cx){if(b.tiger||b.magic)b.vx+=b.cx*h;else b.cx=0}
      if(b.y<=R){b.y=R;if(b.vy<-1.1){const s=-b.vy;b.vy=s*this.sf.e;let w=.79;if(b.weak){w=Math.min(.45,Math.sqrt(.6*this.sf.dec*Math.max(2,b.shotD-b.reach))/Math.max(1,hyp(b.vx,b.vz)));b.weak=false;b.magic=null;b.curl=0;b.vy*=.5}b.vx*=w;b.vz*=w;b.curl*=.3;const k=this.sf.bump*Math.min(1,s/7)*(b.passBy?.3:1);b.vx+=rnd(-k,k);b.vz+=rnd(-k,k);b.vy*=1+rnd(-.2,.2)*this.sf.bump;if(s>2.5)this.emit('bounce',{x:b.x,z:b.z,v:s})}else b.vy=0}
      if(b.y>R+.005||b.vy>0)b.vy-=G*h*(b.tiger?.1:1);
      else{let dec=this.drag(hyp(b.vx,b.vz));let air=false;if(this.wet>.4)for(const p of this.puddles)if(hyp(b.x-p.x,b.z-p.z)<p.r){dec*=1.8;air=true}if(!air)for(const p of this.turf)if(hyp(b.x-p.x,b.z-p.z)<p.r){const k=this.o.surface.kd;dec*=k?k[p.tall?0:1]:p.tall?1.5:.72;break}
        const v=hyp(b.vx,b.vz),nv=Math.max(0,v-dec*h);if(v>0){b.vx*=nv/v;b.vz*=nv/v}
        if(v>3&&this.sf.bump>.3){const a=rnd(-1,1)*this.sf.bump*(b.passBy?.12:.55)*Math.sqrt(h);const c=Math.cos(a),s=Math.sin(a),x=b.vx;b.vx=x*c-b.vz*s;b.vz=x*s+b.vz*c}}
      this.posts(ox);
      if(this.phase==='goal'||this.inNet){this.net();continue}
      if(this.cage){const v=this.wall(b);if(v>1){b.curl=0;b.tiger=b.magic=null;if(b.cross){b.cross=false;b.recv=null}if(v>3.5)this.emit('wall',{x:b.x,y:b.y,z:b.z,v})}}
      if(this.phase==='play'){if(this.touch(h))return;if(this.bounds())return}
    }
  }
  posts(){
    const b=this.b,r=R+.07;for(const s of[-1,1]){const px=s*this.hx,dx=b.x-px;if(Math.abs(dx)>r)continue;
      let hit=false;
      if(b.y<this.gh+.07)for(const k of[-1,1]){const dz=b.z-k*this.gw,d=hyp(dx,dz);if(d<r&&d>0){const nx=dx/d,nz=dz/d,vn=b.vx*nx+b.vz*nz;if(vn<0){b.vx-=1.65*vn*nx;b.vz-=1.65*vn*nz;hit=-vn}}}
      if(Math.abs(b.z)<this.gw){const dy=b.y-this.gh,d=hyp(dx,dy);if(d<r&&d>0){const nx=dx/d,ny=dy/d,vn=b.vx*nx+b.vy*ny;if(vn<0){b.vx-=1.65*vn*nx;b.vy-=1.65*vn*ny;hit=-vn}}}
      if(hit>3){b.curl=0;b.cx=0;this.emit('post',{v:hit})}}
  }
  net(){const b=this.b,s=Math.sign(b.x),dep=1.5;if(Math.abs(b.x)<this.hx)return;
    if(Math.abs(b.x)>this.hx+dep){b.x=s*(this.hx+dep);b.vx*=-.12;b.vz*=.3}if(Math.abs(b.z)>this.gw-.12){b.z=Math.sign(b.z)*(this.gw-.12);b.vz*=-.15}if(b.y>this.gh-.15){b.y=this.gh-.15;b.vy=-.5}b.vx*=.985;b.vz*=.985}
  bounds(){
    const b=this.b;if(this.phase!=='play')return false;const lt=b.last?b.last.team:0;
    if(Math.abs(b.x)>this.hx+R){
      const s=Math.sign(b.x),att=this.dir[0]===s?0:1;
      if(Math.abs(b.z)<this.gw&&b.y<this.gh){if(this.mbah[1-att]>0){this.bless(1-att,s);return true}this.goal(att);return true}
      // Terakhir kena penyerang berarti goal kick, terakhir kena yang bertahan berarti corner
      const gk=lt===att,tukar=this.vonis('bola keluar');
      if(gk!==tukar)this.restart('goalkick',1-att,s*(this.hx-Math.min(5.5,this.boxD*.5)),(Math.sign(b.z)||1)*this.gw*.8);
      else{this.st[att].corner++;this.restart('corner',att,s*(this.hx-.25),Math.sign(b.z||1)*(this.hz-.25))}if(tukar)this.zalim(gk?1-att:att,gk?'corner':'goalkick');return true}
    if(Math.abs(b.z)>this.hz+R&&!(b.magic&&Math.abs(b.z)<this.hz+9)){const tukar=this.vonis('bola keluar');this.restart('throw',tukar?lt:1-lt,clamp(b.x,-this.hx+1,this.hx-1),Math.sign(b.z)*(this.hz+.05));if(tukar)this.zalim(1-lt,'lemparan');return true}
    return false;
  }
  goal(t){
    if(this.adu)return this.hasilAdu(true);
    const b=this.b;let p=b.last;const own=p.team!==t;
    if(own&&b.shooter&&b.shooter.team===t&&this.time-b.shotT<2.5)p=b.shooter;
    const og=p.team!==t,{anulir,kotor,salah}=this.batal(t);if(!anulir)this.score[t]++;this.phase='goal';this.gt=0;if(b.owner){b.owner.hold=0;b.owner=null}b.recv=null;this.charge=[null,null];
    this.gInfo={team:t,p:og?this.near(t,b.x,b.z):p,by:p,og,min:this.menit(),anulir,benar:!salah,x:b.x,z:b.z};this.lost+=.4;for(const q of this.p)if(!q.ko)this.set(q,'run');
    if(anulir){this.emit('anulir',this.gInfo);if(salah)this.zalim(t,anulir,{p:this.gInfo.p,gol:1,anulir:1});return}
    this.goals.push(this.gInfo);this.harga(t,11);this.harga(1-t,-10);this.tambahIsi(1-t,.15);this.anger(.04);this.emit('goal',this.gInfo);if(kotor)this.zalim(1-t,'golkotor',{p:this.gInfo.p,a:kotor});
  }
  afterGoal(){this.kickoff(1-this.gInfo.team)}
  inBox(p){const d=this.dir[p.team];return p.x*d<-this.hx+this.boxD&&Math.abs(p.z)<this.boxW}
  touch(h){
    const b=this.b,v=hyp(b.vx,b.vz);
    // Tenaga skill habis begitu bola melambat, supaya bola bisa diambil lagi
    if(b.tiger&&b.weak&&hyp(b.x-b.x0,b.z-b.z0)>b.reach){b.tiger=null;b.vx*=.35;b.vz*=.35;b.vy=0;b.last=b.shooter}
    if(b.tiger&&(v<16||this.time-b.shotT>2.4))b.tiger=null;if(b.magic&&(v<11||this.time-b.shotT>2.2))b.magic=null;
    if(b.tiger)for(const p of this.p)if(p.team!==b.tiger.team&&this.hurtable(p)&&b.y<2&&hyp(b.x-p.x,b.z-p.z)<(p.gk?.95:.9)){
      // Naga menembus paling banyak dua orang. Orang ketiga, kiper sekalipun, menghentikannya.
      if(b.mow>1){b.tiger=null;b.vx*=-.14;b.vz=b.vz*.1+rnd(-3,3);b.vy=rnd(1.5,3);b.last=p;b.recv=null;b.curl=0;this.set(p,'stumble');p.noBall=.5;this.emit('tahan',{p});if(p.gk)this.emit('save',{p,v});return false}
      if(p.gk&&rnd()<b.sv){b.tiger=null;b.vx*=-.18;b.vz=(Math.sign(b.z-p.z)||1)*rnd(5,9);b.vy=rnd(2,4);b.last=p;b.recv=null;this.set(p,'fall',.8);p.noBall=.8;this.emit('save',{p,v});return false}
      this.knock(p,Math.atan2(b.vz,b.vx),p.gk?.9:1.1,p.gk?2:3);b.vx*=.93;b.vz*=.93;b.mow++;this.emit('mow',{q:p,p:b.tiger})}
    for(const p of this.p){
      if(b.tiger&&p!==b.tiger)continue;
      if(b.magic&&(!p.gk||b.beat))continue; // pisang melewati semua kecuali kiper
      if(p.noBall>0)continue;
      if(p.st==='fall'||p.st==='stumble'||p.st==='slide')continue;
      const dx=b.x-p.x,dz=b.z-p.z,d=hyp(dx,dz);
      if(p.st==='leap'){if(d<1.4&&Math.abs(b.y-(p.y||0)-.5)<1.4){this.own(p);return true}continue}
      if(p.gk&&this.inBox(p)&&!(b.last&&b.last.team===p.team&&v<14&&b.last!==p&&b.recv===p)){
        const dv=p.st==='dive';
        if(Math.abs(dx)<.6&&(dv?dz*Math.sign(p.dz)>-.6&&Math.abs(dz)<1.25:Math.abs(dz)<.68)&&b.y<(dv?2.15:2.5)){
          if(b.magic){if(rnd()>=b.sv){b.beat=true;continue}b.magic=null}
          if(b.hd&&rnd()<b.hd*1.1){b.hd=0;p.noBall=.6;continue} // sundulan jarak dekat lolos dari tangan kiper
          // Bola pelan ditangkap, bola kencang lebih sering ditepis atau memantul
          const pc=v<9?1:clamp(.92-v*.032+(b.far||0)*.16-(dv?.15:0)+(p.S.def-85)*.008,.05,1);
          if(rnd()<pc){if(v>12)this.emit('save',{p,v,held:true});p.vx*=.3;p.caught=true;this.own(p);p.hold=.01;return true}
          const d=this.dir[p.team],sd=Math.sign(dz)||(rnd()<.5?1:-1),q=rnd();b.curl=0;b.last=p;b.recv=null;b.cross=false;
          if(v>19&&q<.1){b.vx*=.6;b.vz*=.6;b.vy*=.6;p.noBall=.6;this.emit('save',{p,v,slip:true});return false} // lolos dari tangan
          if(q<.65){b.vx=d*clamp(v*rnd(.2,.42),3,11);b.vz=sd*rnd(1,6);b.vy=rnd(.5,3.5)} // memantul ke depan
          else{b.vx=-d*rnd(1,3);b.vz=sd*rnd(6,10);b.vy=rnd(1.5,4)} // ditepis ke samping
          this.emit('save',{p,v});p.noBall=.8;return false}
        continue}
      const aim=b.cross&&b.recv===p;if(p.st==='dive'||d>(aim?1.75:1.15))continue;
      if(d<(b.last&&b.last.team===p.team&&b.last!==p&&this.niat(p)?1.1:.78)&&(b.y<1.15||b.y<1.8&&v>15&&this.md[p.team]==='bus'&&b.last&&b.last.team!==p.team)){
        if(v>17&&b.recv!==p&&this.time-b.shotT<1){ // blok tembakan
          if(d<(this.md[p.team]==='bus'&&b.last.team!==p.team?.76:.5)){const cl=this.md[p.team]==='bus';b.vx=cl?this.dir[p.team]*rnd(9,14):b.vx*-.25;b.vz=b.vz*.3+rnd(-4,4)*(cl?1.6:1);b.vy=rnd(1,4)+(cl?1.5:0);b.last=p;b.recv=null;b.curl=0;p.noBall=.3;this.emit('block',{});if(this.tangan(p,b))return false}continue}
        this.own(p);p.caught=false;return true}
      // Umpan silang: hanya bisa diduel saat turun; bek yang kalah posisi sering kalah lompat
      if(b.cross&&b.recv){if(b.vy>-.5&&b.y>1.15)continue;
        if(p.team!==b.recv.team&&b.y>1.15&&d<1.15){const k=hyp(b.recv.x-b.x,b.recv.z-b.z)<2.4?.16+this.lvl(p).tackle*.07:.32;if(rnd()>k*[1,1.4,1.75][this.kepala(p)]*[1,.7,.5][this.kepala(b.recv)]){p.noBall=.5;continue}}}
      if(b.y>=1.15&&b.y<(aim?2.75:2.5)&&d<(aim?1.75:1.15)&&b.vy<3){if(this.cekOff(p))return true;
        const gd=hyp(this.dir[p.team]*this.hx-p.x,p.z);
        const ch=this.charge[p.team];if(!p.buf&&ch&&this.orang[p.team]&&p===this.ctrl[p.team])p.buf={k:ch.k,pw:clamp(ch.t/this.full(ch.k),.25,1),x:0,z:rnd(-.7,.7),t:1},this.charge[p.team]=null;if(p.buf&&p.buf.k==='shoot')this.siapkan(p);
        if(p.buf&&this.orang[p.team]){const a=p.buf;b.last=p;this.act(p,a);return true}
        if(this.orang[p.team]&&p===this.ctrl[p.team]){b.vx*=.25;b.vz*=.25;b.vy=-2.5;b.last=p;p.noBall=.12;continue}
        if(gd<13&&rnd()<.85){this.shoot(p,rnd(.2,.6),rnd(-1,1),false);return true}
        if(p.x*this.dir[p.team]<-this.hx*.4){this.kickTo(p,p.x+this.dir[p.team]*13,p.z+rnd(-8,8),true);return true}
        b.vx*=.25;b.vz*=.25;b.vy=-2.5;b.last=p;p.noBall=.12}
    }
    return false;
  }
  // ---------- kecerdasan ----------
  roles(t){
    const b=this.b,M=this.mates(t),r=(this.role=this.role||[{},{}])[t];r.chase=r.press=r.cover=r.help=null;if(this.phase!=='play')this.jobs=null;
    const md=this.md[t]=TK.tac.mode(this.lines[t]);if(this.phase!=='play')return;
    if(!b.owner){
      if(b.recv&&b.recv.team===t&&!b.recv.gk)r.chase=b.recv;
      else{let bt=1e9;for(const p of M){if(p.gk||p.st==='fall')continue;const m=this.meet(p).t;if(m<bt){bt=m;r.chase=p}}r.ct=bt;
        // Parkir bus: bola lepas di luar kotak dibiarkan, kecuali memang tidak ada yang mengejar
        if(md==='bus'&&r.chase&&this.still<1&&!this.home(t,4)&&TK.tac.mode(this.lines[1-t])!=='bus'&&!(b.last&&b.last.team===t&&hyp(r.chase.x-b.x,r.chase.z-b.z)<3))r.chase=null}
    }else if(b.owner.team!==t){
      const d=this.dir[t],s=M.filter(p=>!p.gk&&p.st!=='fall').map(p=>({p,d:hyp(p.x-b.x,p.z-b.z)+((p.x-b.x)*d>0?3:0)})).sort((a,c)=>a.d-c.d);
      if(md==='total'){r.press=s[0]&&s[0].p;return}
      if(md==='bus'){const few=s.length<5;if(this.home(t,few?2.5:5)){r.press=s[0]&&s[0].p;if(this.home(t,few?-2.5:0))r.cover=s[1]&&s[1].p}return}
      r.press=s[0]&&s[0].p;r.cover=s[1]&&s[1].p;if(b.x*d<-this.hx*.25)for(const q of s.slice(2))if(q.p.line===0&&q.d<16){r.help=q.p;break} // bek ekstra menutup jalur tembak
      if(this.press2&&this.press2[t]&&this.ctrl[t]===r.press){r.press=r.cover;r.cover=null}
    }
  }
  // ---------- naluri bertahan dan menyerang ----------
  // Tim mana yang sedang menguasai bola; bola lepas dihitung milik yang akan sampai lebih dulu
  attack(){const b=this.b;if(b.owner)return b.owner.team;if(b.recv)return b.recv.team;const r=this.role||[{},{}],a=r[0].ct??9,c=r[1].ct??9;return Math.abs(a-c)<.25&&b.last?b.last.team:a<c?0:1}
  // Tugas dibagi ulang tiap seperempat detik supaya pemain tidak bolak-balik
  tasks(t){
    const J=this.jobs=this.jobs||[{at:-9,m:new Map()},{at:-9,m:new Map()}],j=J[t],atk=this.attack()===t;
    if(this.time-j.at<.25&&j.atk===atk)return j;if(j.atk!==atk)j.m=new Map();j.at=this.time;j.atk=atk;
    const b=this.b,d=this.dir[t],o=b.owner,r=this.role[t],M=this.mates(t).filter(p=>!p.gk&&p!==o&&p.st!=='fall'),F=this.mates(1-t).filter(p=>!p.gk&&!p.ko),old=j.m,N=j.m=new Map(),bx=b.x*d;
    if(!atk){
      // Bertahan: lawan yang paling dekat ke gawang dijaga lebih dulu, satu lawan satu penjaga
      const free=M.filter(p=>p!==r.press&&p!==r.cover&&p!==r.help&&p!==r.chase).sort((a,c)=>a.u-c.u),gx=-d*this.hx;
      if(free.length>3&&bx>-this.hx*.55)free.pop(); // satu penyerang tetap di depan untuk serangan balik
      for(const q of F.filter(q=>q!==o&&q.x*d<this.hx*.1).sort((a,c)=>hyp(a.x-gx,a.z)-hyp(c.x-gx,c.z))){
        let g=null,s=22;for(const p of free){const e=hyp(p.x-q.x,p.z-q.z)+((p.x-q.x)*d>0?2:0)-(old.get(p)&&old.get(p).q===q?3:0)+(p.line===2?3:0);if(e<s){s=e;g=p}}
        if(g){const h=old.get(g);N.set(g,h&&h.q===q?h:{k:'jaga',q,x:q.x,z:q.z,at:this.time});free.splice(free.indexOf(g),1)}}
      for(const p of free)N.set(p,{k:'blok'});
    }else{
      // Menyerang: penyerang terdepan berlari ke belakang bek, yang dekat bola membuka sudut operan, bek terakhir berjaga
      const S=[...M].sort((a,c)=>c.u-a.u),n=S.length,quick=this.turnB===t&&this.time-this.turnT<4,nr=Math.max(1,Math.round(n*.3))+(quick&&n>3?1:0),rest=n>2?Math.max(1,Math.round(n*.25)):bx>0&&n>1?1:0,ld=Math.max(-this.hx,...F.map(q=>q.x*d)),near=o||b;
      const taken=[];S.forEach((p,i)=>{const h=old.get(p);
        if(i>=n-rest){N.set(p,{k:'aman'});return}
        const run=i<nr,x0=run?clamp(Math.min(Math.max(bx+8,ld+(quick||Math.sin(this.time*1.1+p.id*2.4)>-.2?2.5:-4)),bx+24),-this.hx*.5,this.hx-5):clamp(bx+(i%2?9:3),-this.hx*.7,this.hx-9),z0=run?clamp(p.w*this.W*.9+(Math.abs(p.w)<.05?(p.id%2?1:-1)*this.gw:0),-this.hz+2.5,this.hz-2.5)*(bx>this.hx*.45?.55:1):clamp(near.z+(p.w*this.W-near.z>0?1:-1)*(8+p.id%3),-this.hz+2.5,this.hz-2.5);
        let B=null,bs=-99;for(let c=-1;c<17;c++){let x,z;if(c<0){if(!h||h.x===undefined)continue;x=h.x*d;z=h.z}else{const a=c*.785,R0=(c===16?0:c<8?4:8.5)*(this.cage?.75:1);x=clamp(x0+Math.cos(a)*R0,-this.hx+3,this.hx-3);z=clamp(z0+Math.sin(a)*R0,-this.hz+1.5,this.hz-1.5)}
          let fd=8;for(const q of F)fd=Math.min(fd,hyp(q.x+q.vx*.5-x*d,q.z+q.vz*.5-z));const bl=hyp(b.x-x*d,b.z-z);let md=8;for(const q of taken)md=Math.min(md,hyp(q.x-x*d,q.z-z));
          const s=fd*.8+Math.min(this.lane(b.x,b.z,x*d,z,t),3)*1.1+md*.3-hyp(x-x0,z-z0)*.1-hyp(p.x-x*d,p.z-z)*.05-(bl<6?(6-bl)*.5:bl>24?(bl-24)*.15:0)+clamp(x-bx,-8,14)*.1+(c<0?.5:0);if(s>bs){bs=s;B={k:run?'lari':'bantu',x:x*d,z}}}
        taken.push(B);N.set(p,B)})}
    return j}
  // Penyerang menunggu di garis offside sampai umpannya ditendang, dan yang terlanjur lewat kembali dulu
  sejajar(p,s){const b=this.b;if(this.o.size.n<6||this.phase!=='play'||b.recv===p||this.attack()!==p.team)return s;const d=this.dir[p.team],g=this.garis(p.team)-.5;return s.x*d>g?{...s,x:g*d,fast:s.fast||p.x*d>g+1}:s}
  // Tujuan pemain p menurut tugasnya; null berarti ikut letak formasi
  job(p){
    const t=p.team,b=this.b,d=this.dir[t];if(this.phase!=='play'||this.md[t]||this.naif===t)return null;
    const J=this.tasks(t).m.get(p),s=this.spot(p);if(!J)return s;const gx=-d*this.hx,bx=b.x*d;
    if(J.k==='jaga'){const Q=J.q,lag=1-Math.exp(-(this.time-J.at)/.8);J.at=this.time;J.x+=(Q.x-J.x)*lag;J.z+=(Q.z-J.z)*lag;const q={x:J.x,z:J.z},vx=0,vz=0,l=hyp(gx-q.x,q.z)||1,k=l<this.boxD*1.3?1.9:l<this.L*.4?3.8:6.5,e=hyp(b.x-q.x,b.z-q.z)||1,x=q.x+vx+(gx-q.x)/l*k+(b.x-q.x)/e*k*.45,z=q.z+vz-q.z/l*k+(b.z-q.z)/e*k*.45;return{x,z,fast:l<this.L*.45&&hyp(p.x-x,p.z-z)>3.5||(p.x-q.x)*d>2}}
    if(J.k==='blok'){ // tetap di antara bola dan gawang; kembali kencang kalau tertinggal
      const lim=p.line===2?bx+4:bx-3,x=Math.max(-this.hx+this.boxD*.6,Math.min(s.x*d,lim));return{x:x*d,z:s.z*.8+b.z*.2,fast:p.line!==2&&p.x*d>bx+1||p.x*d>x+9}}
    if(J.k==='aman'){const x=clamp(bx-this.L*.2,-this.hx*.72,this.hx*.12);return{x:x*d,z:s.z*.6+b.z*.25,fast:false}}
    if(J.k==='lari'){const w=this.wide(p);if(w)return w;return{x:J.x,z:J.z,fast:hyp(p.x-J.x,p.z-J.z)>2,burst:true}}
    return{x:J.x,z:J.z,fast:hyp(p.x-J.x,p.z-J.z)>2.5,burst:true}}
  // Bola ada di sekitar kotak penalti tim t
  home(t,m){const b=this.b;return b.x*this.dir[t]<-this.hx+this.boxD+m&&Math.abs(b.z)<this.boxW+m}
  // Parkir bus: semua berbaris rapat di dalam kotak, menutup garis dari bola ke gawang
  bus(p){const b=this.b,t=p.team,d=this.dir[t];
    // Bola direbut: satu atau dua pelari paling kencang menyambut serangan balik
    if(this.phase==='play'&&(b.owner||b.recv)&&(b.owner||b.recv).team===t&&!(b.owner&&b.owner.gk&&!b.owner.hold)){const f=this.mates(t).filter(q=>!q.gk&&q!==b.owner).sort((a,c)=>c.spd-a.spd).slice(0,this.o.size.n>5?2:1),j=f.indexOf(p);if(j>=0)return{x:clamp(b.x*d+13-j*3,-this.hx+4,this.hx-7)*d,z:clamp(b.z*.3+(j?-1:1)*this.W*.2,-this.hz+2,this.hz-2),fast:true}}
    const M=this.mates(t).filter(q=>!q.gk).sort((a,c)=>a.w-c.w||a.id-c.id),n=M.length,i=M.indexOf(p),rows=n>4?2:1,r=i%rows,k=Math.floor(i/rows),c=Math.ceil((n-r)/rows),gx=-d*this.hx,bz=clamp(b.z,-this.boxW,this.boxW);
    const dep=this.boxD*(rows>1?[.32,.6][r]:.5),far=Math.max(dep+1,Math.abs(b.x-gx)),sh=bz*clamp(dep/far,0,1)*.9,sp=(c-1)*(rows>1?1.35:1.5);
    return{x:gx+d*dep,z:clamp(sh+(c>1?(k/(c-1)-.5)*sp:0)+(rows>1&&r?.45:0),-this.boxW+.5,this.boxW-.5),fast:hyp(p.x-gx-d*dep,p.z)>this.boxD}}
  // Total attack: semua mengepung pemegang bola dari segala arah
  swarm(p,dt,L){const b=this.b,o=b.owner,D0=hyp(b.x-p.x,b.z-p.z),ld=clamp(D0/16,.1,.7),M=this.mates(p.team).filter(q=>!q.gk),i=M.indexOf(p),near=this.role[p.team].press===p,a=i/M.length*6.283+.4,r=near?.2:.95+(i%3)*.5;
    if(o.gk&&this.inBox(o)){const x=o.x+this.dir[o.team]*(5+i%3*1.6);return this.go(p,x,o.z+(i-(M.length-1)/2)*2.2,dt,true)}
    this.go(p,b.x+o.vx*ld+Math.cos(a)*r,b.z+o.vz*ld+Math.sin(a)*r,dt,true);const D=hyp(b.x-p.x,b.z-p.z);
    if(p.cd<=0&&p.st==='run'&&D<1.35&&rnd()<L.tackle*this.gy(p).tackle*dt*(this.cage?near?1.2:.3:near?2.6:1.5)*(1+this.heat)){this.steal(p,1.1/L.tackle+.6)}}
  spot(p){
    const b=this.b,t=p.team,d=this.dir[t],at=b.owner?b.owner.team===t:b.recv?b.recv.team===t:b.last?b.last.team===t:false;
    const bx=this.phase==='dead'?this.dead.x:b.x,bz=this.phase==='dead'?this.dead.z:b.z,bu=clamp(bx*d/this.L,-.5,.5);
    if(this.md[t]==='bus'&&!(this.phase==='set'&&this.setp.type==='kickoff'))return this.bus(p);
    const sp=this.phase==='dead'?this.dead:this.phase==='set'?this.setp:null,mine=sp?sp.team===t:at;
    let u=mine?p.u+bu*.72+(p.line===2?.09+this.L*.0006:.09):p.u*.78+bu*(p.line===2?.4:.62)+.02,w=p.w*(mine?1:.74)+bz/this.W*(mine?.14:.36);
    if(sp&&sp.type==='kickoff'){u=Math.min(p.u*.66,.47);w=p.w}
    if(sp&&sp.type==='corner'){w=p.w*.42;if(mine&&p.u>.3)u=.87+p.w*.08}
    if(sp&&sp.type==='penalty')u=Math.min(u,.5+(this.hx-this.boxD-2)/this.L);
    if(mine&&!sp)w+=Math.sin(this.time*.6+p.id*2.1)*.05,u+=Math.sin(this.time*.45+p.id*1.7)*.035;
    const box=this.wide(p);if(box)return box;
    let x=(clamp(u,.07,.91)-.5)*this.L*d,z=clamp(w,-.46,.46)*this.W;
    if(!mine){const bk=p.line===0,c=bk?.8:.6;let q=null,qd=bk?11:9;for(const o of this.p)if(o.team!==t&&!o.gk&&o!==b.owner){const e=hyp(o.x-x,o.z-z);if(e<qd){qd=e;q=o}}
      if(q){const gx=-d*this.hx,l=hyp(gx-q.x,q.z)||1;x=x*(1-c)+(q.x+(gx-q.x)/l*1.5)*c;z=z*(1-c)+(q.z-q.z/l*1.5)*c}}
    return{x,z};
  }
  // Saat bola di sayap, penyerang dan gelandang masuk kotak menyambut umpan silang
  wide(p){const b=this.b,d=this.dir[p.team];if(this.md[p.team]==='bus'||this.phase!=='play'||p.u<.36||!(b.owner||b.recv)||(b.owner||b.recv).team!==p.team||b.owner===p)return null;
    if(!b.cross&&(b.x*d<this.hx*.42||Math.abs(b.z)<this.boxW*.6))return null;
    const s=Math.sign(b.z)||1;return{x:d*(this.hx-5.5-(p.id%3)*2.6),z:clamp(p.w*this.boxW*1.3-s*1.5,-this.boxW*.75,this.boxW*.75),fast:true}}
  ai(p,dt){
    const b=this.b,t=p.team,d=this.dir[t],L=this.lvl(p),r=this.role[t];
    if(p.st==='wind'||p.st==='kick'||p.st==='tackle'||p.st==='header'||p.st==='throw'||p.st==='jumpkick'){this.move(p,p.vx,p.vz,hyp(p.vx,p.vz)*(p.st==='jumpkick'?.97:p.st==='wind'?.94:.8),dt,10,true);return}
    if(this.phase==='riot')return this.brawl(p,dt);
    const pn=this.pen();if(pn&&this.phase==='set'&&!p.gk&&p!==pn.tk)return this.barisPen(p,dt);
    if(p.madW>this.time&&this.kejarWasit(p,dt))return;
    if(this.phase==='dead'&&this.protes===t&&this.time<this.protesT&&this.dead.tk!==p&&this.ngeluh.includes(p)&&this.awas()){const r=this.ref,i=this.ngeluh.indexOf(p)*1.1-1.1,a=Math.atan2(b.z-r.z,b.x-r.x)+i;if(hyp(r.x-p.x,r.z-p.z)<1.7){this.move(p,0,0,0,dt);return this.face(p,r.x,r.z,dt)}return this.go(p,r.x+Math.cos(a)*1.5,r.z+Math.sin(a)*1.5,dt,true)}
    if(pn&&!p.gk&&p!==pn.tk)return this.barisPen(p,dt);
    if(this.temper(p,dt))return;
    if(p.mad&&this.revenge(p,dt))return;
    if(this.phase==='set'&&this.setp.tk===p){if(!this.setp.run)p.vx=p.vz=0;return}
    if(this.phase==='dead'&&this.dead.tk===p){this.go(p,this.dead.x,this.dead.z,dt,true);return}
    if(p.gk)return this.keeper(p,dt,L);
    if(b.owner===p&&this.phase==='play')return this.dribble(p,dt,L);
    if(p===r.chase&&!(b.cross&&b.recv&&b.recv.team!==t&&this.time-b.recvT<.25+L.react)){this.chase(p,dt);return}
    if(this.md[t]==='total'&&this.phase==='play'&&b.owner&&b.owner.team!==t)return this.swarm(p,dt,L);
    if(this.md[t]==='total'&&this.phase==='play'&&!b.owner&&!(b.recv&&b.recv.team===t)&&p!==r.chase){const m=this.meet(p),i=p.id%5;return this.go(p,m.x+Math.cos(i*1.26)*1.8,m.z+Math.sin(i*1.26)*1.8,dt,true)}
    if(p===r.press){
      const o=b.owner;if(!o||o.gk){const s=this.spot(p);return this.go(p,s.x,s.z,dt)}
      const gx=-d*this.hx-b.x,l=hyp(gx,b.z)||1,D=hyp(b.x-p.x,b.z-p.z),k=D>4?2.4:.25;
      this.go(p,b.x+o.vx*.25+gx/l*k,b.z+o.vz*.25-b.z/l*k,dt,D>2.4);
      if(p.cd<=0&&p.st==='run'){if(D<1.35&&rnd()<.8*L.tackle*this.gy(p).tackle*dt*(this.md[t]==='bus'?this.cage?8:5:1.35)*(1+this.heat)){this.steal(p,.9/L.tackle+.35)}
        else if(D>1.4&&D<2.6&&!this.orang[t]&&(o.sprint||this.agg(p)>.4)&&rnd()<L.tackle*this.gy(p).slide*(p.sk.sleding?1.8:1)*dt*.16*(1+this.heat+this.agg(p)*4)){this.face(p,b.x+o.vx*.25,b.z+o.vz*.25,1);this.slide(p)}}
      return}
    if(p===r.cover){const gx=-d*this.hx-b.x,l=hyp(gx,b.z)||1,k=Math.min(6,l*.5);return this.go(p,b.x+gx/l*k,b.z-b.z/l*k,dt,l<25)}
    if(p===r.help){const gx=-d*this.hx-b.x,l=hyp(gx,b.z)||1,k=Math.min(2.6,l*.4);return this.go(p,b.x+gx/l*k,b.z-b.z/l*k,dt,true)}
    const s=this.sejajar(p,this.job(p)||this.spot(p));
    // Lepas dari penjagaan: dash pendek begitu ada ruang yang mau dituju
    if(s.burst&&hyp(s.x-p.x,s.z-p.z)>4&&rnd()<dt*1.6){const f=this.near(1-t,p.x,p.z);if(f&&hyp(f.x-p.x,f.z-p.z)<3.5){p.h=Math.atan2(s.z-p.z,s.x-p.x);this.doDash(p)}}
    this.go(p,s.x,s.z,dt,s.fast);
  }
  lane(x1,z1,x2,z2,t){let m=9;const dx=x2-x1,dz=z2-z1,l=dx*dx+dz*dz||1;for(const o of this.p)if(o.team!==t){const k=clamp(((o.x-x1)*dx+(o.z-z1)*dz)/l,0,1);if(k<.04)continue;m=Math.min(m,hyp(x1+dx*k-o.x,z1+dz*k-o.z)/(.6+k*.6))}return m}
  // Lebih dari separuh pemain di belakang: main serangan balik, bola cepat dibuang ke depan
  deep(t){const L=this.lines[t];return L[0].length>.55*(L[0].length+L[1].length+L[2].length)}
  bestPass(p,max=34){
    const d=this.dir[p.team],deep=this.deep(p.team),pk=deep?.15:.085;if(deep)max=Math.max(max,46);const G=this.garis(p.team);let best={q:null,s:-9,clear:0};
    for(const q of this.mates(p.team)){if(q===p||q.gk||q.ko)continue;const l=hyp(q.x-p.x,q.z-p.z);if(l<3.5||l>max)continue;
      const c=this.lane(p.x,p.z,q.x,q.z,p.team),pr=(q.x-p.x)*d,s=Math.min(c,3.2)*.75+pr*pk-Math.abs(l-13)*.03+rnd(.35)-(q.x*d>G+.25?1:0);if(s>best.s)best={q,s,clear:c,l,pr}}
    return best;
  }
  // Sportif: kalau ada yang tergeletak atau menunggu diganti terlalu lama, bola dibuang keluar supaya bisa diurus
  perluOut(){if(this.cage||this.phase!=='play')return false;const t=this.time;return this.p.some(p=>p.ko&&t-p.koT>7)||this.antre.some(a=>t-a.at>12)}
  dribble(p,dt,L){
    if(this.perluOut()&&!this.orang[p.team]&&hyp(this.dir[p.team]*this.hx-p.x,p.z)>16){this.emit('buang',{p});return this.kickTo(p,p.x+this.dir[p.team]*4,(Math.sign(p.z)||1)*(this.hz+7),true)}
    const d=this.dir[p.team],gx=d*this.hx,gd=hyp(gx-p.x,p.z),foe=this.near(1-p.team,p.x,p.z),fd=foe?hyp(foe.x-p.x,foe.z-p.z):9;
    if(p.think<=0){
      p.think=L.think*rnd(.7,1.4);
      const range=clamp(this.L*.3,13,25),open=Math.abs(p.z)<this.gw+(gd*.65);
      if(gd<range&&open){const cl=this.lane(p.x,p.z,gx,0,p.team),pr=(1-gd/range)*1.1+.2+(cl>1?.2:-.14);
        if(rnd()<pr){const g=this.gkOf(1-p.team),aim=g.z>.2?-1:g.z<-.2?1:rnd()<.5?-1:1;return this.shoot(p,clamp(rnd(.38,.62)+gd*.008,0,.85),aim*rnd(.6,1),rnd()<.3)}}
      const m=this.bestPass(p);
      if(m.q){const g=this.gy(p),need=(fd<1.7?1.15:fd<3?2.1:3.1)+g.need+(p.sk.gocek?.25:0);if(m.s>need)return this.passTo(p,m.q,m.clear<1.2||m.l>28||m.l>17&&rnd()<g.lob?'lob':m.pr>4&&rnd()<g.through?'through':'pass',rnd(.2,.6))}
      if(fd<(this.deep(p.team)?2.6:1.6)&&p.x*d<-this.hx*(this.deep(p.team)?.3:.55))return this.kickTo(p,p.x+d*this.L*.35,p.z*1.1,true);
      if(this.canCross(p)&&p.x*d>this.hx*.58&&rnd()<this.gy(p).cross&&this.cross(p,rnd()))return;
      if(Math.abs(p.z)>this.boxW*.9&&p.x*d>this.hx*.72){const c=this.near(p.team,gx-d*6,0,p);if(c&&hyp(c.x-gx,c.z)<14)return this.passTo(p,c,'lob')}
    }
    let x=gx-d*2-p.x,z=-p.z*(gd<this.L*.35?1:.25);const l=hyp(x,z)||1;x/=l;z/=l;
    for(const o of this.p)if(o.team!==p.team){const ex=p.x-o.x,ez=p.z-o.z,e=hyp(ex,ez);if(e<4.5&&e>0&&-ex*d>-.8){const k=(4.5-e)*.42;x+=ex/e*k*.35;z+=(Math.sign(ez)||(p.id%2?1:-1))*k*.8}}
    if(Math.abs(p.z)>this.hz-2)z-=Math.sign(p.z)*1.2;
    const spr=this.can(p)&&p.stam>(p.sprint?.08:.3)&&(fd>2||p.sprint);this.tire(p,spr,dt);if(this.phase==='play'&&rnd()<dt*(fd<2.8?.9:.12))this.doDash(p);const da=p.dash>this.time;this.move(p,x,z,this.top(p,spr)*.95,dt,da?60:this.sf.acc*.8);
  }
  throwOut(p){const d=this.dir[p.team],m=this.bestPass(p,this.L*.5);p.hold=0;p.caught=false;m.q?this.passTo(p,m.q,m.clear<2||m.l>26?'lob':'pass'):this.kickTo(p,p.x+d*this.L*.45,rnd(-8,8),true)}
  // Berapa detik lagi bola sampai di garis x
  tiba(x){const b=this.b,D=x-b.x;if(!b.cx)return D/b.vx;const q=b.vx*b.vx+2*b.cx*D;return q<0?9:(-b.vx+Math.sign(b.cx)*Math.sqrt(q))/b.cx}
  keeper(p,dt,L){
    const b=this.b,d=this.dir[p.team],gx=-d*this.hx;
    if(b.owner===p&&this.phase==='play'){p.hold+=dt;this.move(p,0,0,0,dt);this.face(p,p.x+d*5,p.z*.5,dt);if(p.st==='run'&&p.hold>1.3)this.throwOut(p);return}
    if(p.st==='dive')return;
    if(this.phase==='play'&&!b.owner&&b.recv===p)return this.chase(p,dt);
    if(this.phase==='play'&&!b.owner&&(b.vx*d<-3||b.cx)){
      const T=this.tiba(gx+d*.35),z=b.z+b.vz*T+.5*b.curl*T*T,y=b.y+b.vy*T-.5*G*T*T;
      const since=this.time-b.shotT;
      if(T>0&&T<1.8&&Math.abs(z)<this.gw+.9&&y<this.gh+.7&&(since>(p.react??.2)||since>3)){
        if(p.guess){const I=p.guess;p.guess=0;/* tebakan benar: terbang ke jalur bola, tapi tidak selalu cukup cepat */p.dz=z*I>.2?I*Math.min(Math.abs(z-p.z)/Math.max(T-.05,.1),rnd(5,14)*(this.cage?.72:1)):I*6.2;p.dy=rnd(.4,1.6);this.set(p,'dive');return}
        const tp=clamp(this.tiba(p.x),0,2),zz=b.z+b.vz*tp+(b.magic&&b.sv>.5?.5*b.curl*tp*tp:0)+(since<3?p.mis||0:0),dz=zz-p.z,a=Math.abs(dz);
        const R=clamp(this.gw/3.3,1,1.32),far=since<3?b.far||0:0,yy=clamp(b.y+b.vy*tp-.5*G*tp*tp,0,3);
        if(a>.6&&tp<.5+a*.05&&a<(4.2+far)*R){const V=(5.2+far*.5)*R;p.dz=clamp(dz/Math.max(tp,.12),-V,V);p.dy=yy;p.vx=0;this.set(p,'dive');this.emit('dive',{});return}
        this.move(p,(gx+d*.5-p.x)*.3,dz,Math.min(5.3+far*1.4,a*7),dt,34,true);p.jump=yy>1.75&&tp<.35?this.time+.4:p.jump;this.face(p,b.x,b.z,dt);return}
    }
    const bd=hyp(b.x-gx,b.z),near=b.x*d<-this.hx+this.boxD*.95&&Math.abs(b.z)<this.boxW;
    if(this.phase==='play'&&!b.owner&&near&&hyp(b.vx,b.vz)<14){const m=this.meet(p),o=this.role[1-p.team];if((b.cross?hyp(m.x-gx,m.z)<this.boxD*.3&&hyp(m.x-p.x,m.z-p.z)<2.2:m.t<(o.ct??9)+.1)&&!(b.recv&&b.recv.team===p.team)){this.go(p,m.x,m.z,dt,true);return}}
    const rush=b.owner&&b.owner.team!==p.team&&near&&bd<this.boxD*.62;
    if(this.phase==='play'&&rush&&b.owner){this.go(p,b.x,b.z,dt,true);if(hyp(b.x-p.x,b.z-p.z)<1.05&&p.cd<=0&&this.inBox(p)){p.cd=.7;if(rnd()<.5&&b.owner.st!=='leap'){b.owner.noBall=.6;this.set(b.owner,'stumble');b.owner=null;this.own(p);p.hold=.01;p.caught=true}}return}
    const k=this.phase==='set'&&this.setp.type==='penalty'?.2:bd>14&&bd<34?clamp(1.1+(bd-14)*.03,.6,1.7):clamp(bd*.09,.6,this.boxD*.45),l=bd||1;
    const x=gx+(b.x-gx)/l*k,z=clamp(b.z/l*k*1.15,-this.gw*.8,this.gw*.8);
    const dx=x-p.x,dz=z-p.z+Math.sin(this.time*1.7+p.id)*.12,D=hyp(dx,dz);this.move(p,dx,dz,Math.min(5.6,D*3.2),dt,D>2?20:11,true);p.rdy=this.phase==='play'&&bd<34;this.face(p,b.x,b.z,dt);p.stam=1;
  }
}
TK.Match=Match;TK.hyp=hyp;TK.clamp=clamp;TK.angd=angd;
}
