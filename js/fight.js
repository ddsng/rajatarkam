// Babak berantem: 3 lawan 3 bergiliran, tampak samping. Tidak menyentuh DOM atau three.js.
// Kondisi pemain dari laga (hp 0..100) menentukan nyawa awal di sini.
{
const C=TK.clamp,G=24,WALL=10.5,rnd=Math.random;
// s: ancang-ancang, a: aktif, r: pemulihan (detik). lvl dipakai untuk merangkai kombo dari ringan ke berat.
const MV={
  jab:  {n:'Jab',s:.07,a:.07,r:.12,rg:1.3,dmg:5,stun:.3,push:1.6,lvl:1},
  hook: {n:'Hook',s:.16,a:.08,r:.25,rg:1.45,dmg:11,stun:.42,push:3.4,lvl:3},
  kick: {n:'Tendangan',s:.13,a:.08,r:.2,rg:1.7,dmg:8,stun:.36,push:2.8,lvl:2},
  round:{n:'Tendangan putar',s:.25,a:.1,r:.33,rg:1.85,dmg:14,stun:.5,push:5,kd:1,lvl:4},
  upper:{n:'Uppercut',s:.1,a:.13,r:.42,rg:1.25,dmg:13,stun:.5,push:2,kd:1,vy:7.5,lvl:4},
  sweep:{n:'Sapuan',s:.15,a:.09,r:.3,rg:1.65,dmg:8,stun:.4,push:1.5,kd:1,low:1,lvl:3},
  air:  {n:'Tendangan udara',s:.07,a:.6,r:.05,rg:1.5,dmg:9,stun:.42,push:3,over:1,lvl:2},
  grab: {n:'Bantingan',s:.11,a:.06,r:.34,rg:1.12,dmg:13,stun:.5,push:4,kd:1,vy:5,grab:1,lvl:5},
  // Spesial khas tiap klub (tenaga 40), dan ultimate dengan nama jurus pemainnya (tenaga penuh)
  rush: {n:'Seruduk banteng',s:.16,a:.42,r:.35,rg:1.35,dmg:15,stun:.6,push:7,kd:1,vy:5,cost:40,dash:10.5,lvl:6},
  flash:{n:'Tendangan kilat',s:.09,a:.36,r:.3,rg:1.6,dmg:13,stun:.55,push:5,kd:1,vy:4,cost:40,dash:14,lvl:6},
  sandal:{n:'Sandal melayang',s:.2,a:.04,r:.28,rg:0,dmg:13,stun:.5,push:4,cost:40,lvl:6},
  ulti: {n:'Ultimate',s:.3,a:.55,r:.5,rg:1.75,dmg:32,stun:.8,push:9,kd:1,vy:8.5,cost:100,dash:15,lvl:9,ulti:1}
};
class Fight{
  constructor(o){this.o=o;this.emit=o.emit||(()=>{});this.lv=o.level;this.sides=[0,1].map(t=>({team:t,i:0,list:o.teams[t]}));this.f=[null,null];this.shots=[];this.bout=0;this.stop=0;this.time=0;this.hits=[0,0];for(const t of[0,1])this.enter(t);this.start()}
  enter(t){const s=this.sides[t],p=s.list[s.i],max=Math.round(C(p.hp,18,100));this.f[t]={t,p,x:0,y:0,vx:0,vy:0,dir:t?-1:1,st:'idle',tm:0,dur:0,mv:null,hp:max,max,red:max,en:s.i?40:15,guard:100,done:false,combo:0,safe:0,buf:null,crouch:false,block:false,walk:0,ph:0,ai:{t:0,x:0,z:0,blk:false,k:null}}}
  start(){this.bout++;this.phase='intro';this.pt=0;this.clock=60;this.shots=[];this.f.forEach((f,t)=>{f.x=t?2.6:-2.6;f.y=0;f.vx=f.vy=0;f.dir=t?-1:1;f.combo=0;f.guard=100;f.safe=0;this.to(f,'idle')});this.emit('bout',{n:this.bout,a:this.f[0].p,b:this.f[1].p})}
  to(f,st,dur=0){f.st=st;f.n=((f.n||0)+1)%9;f.tm=0;f.dur=dur;if(st!=='atk')f.mv=null}
  free(f){return f.st==='idle'}
  step(dt,inp){
    this.time+=dt;this.pt+=dt;if(this.stop>0){this.stop-=dt;return}
    const[a,b]=this.f;
    if(this.phase==='intro'&&this.pt>1.9){this.phase='fight';this.pt=0;this.emit('go')}
    const live=this.phase==='fight';if(live){this.clock-=dt;if(this.clock<=0)this.finish(a.hp/a.max===b.hp/b.max?(rnd()<.5?0:1):a.hp/a.max>b.hp/b.max?0:1,true)}
    this.flip=!this.flip;const ord=this.flip?[a,b]:[b,a];
    for(const f of ord){const o=this.f[1-f.t];f.tm+=dt;f.safe-=dt;f.red+=(f.hp-f.red)*Math.min(1,dt*2.2);if(f.st!=='block')f.guard=Math.min(100,f.guard+13*dt);
      f.orang=!!inp[f.t];this.control(f,o,live?(inp[f.t]||this.brain(f,o,dt)):null,dt);this.body(f,o,dt)}
    const d=b.x-a.x,ad=Math.abs(d);if(ad<.85&&Math.abs(a.y-b.y)<1.3&&a.st!=='down'&&b.st!=='down'){const s=Math.sign(d)||1,k=(.85-ad)/2;a.x-=s*k;b.x+=s*k}
    for(const f of this.f)f.x=C(f.x,-WALL,WALL);
    if(live){for(const f of ord)this.strike(f,this.f[1-f.t]);this.fly(dt)}
    if(this.phase==='ko'&&this.pt>2.6)this.next();
  }
  control(f,o,I,dt){
    f.block=f.crouch=false;f.walk=0;
    if(f.st==='atk'){const m=MV[f.mv],T=m.s+m.a+m.r;
      if(m.dash&&f.tm>m.s&&f.tm<m.s+m.a)f.vx=f.dir*m.dash;
      if(f.mv==='air'){if(f.y<=0&&f.tm>.12){this.to(f,'idle');return}}
      else if(f.tm>=T){this.to(f,'idle')}
      else{if(I)this.want(f,I);if(f.done&&f.tm>m.s+m.a*.5&&f.buf&&MV[f.buf.k].lvl>=m.lvl&&(f.buf.k!==f.mv||f.mv==='jab')){this.attack(f,f.buf.k)}return}}
    if(f.st==='hit'||f.st==='stag'||f.st==='bk'){if(I)this.want(f,I);if(f.st==='bk'&&I)f.crouch=I.z>.5;if(f.tm>=f.dur)this.to(f,'idle');else return}
    if(f.st==='down'){if(f.y<=0&&f.tm>f.dur&&f.hp>0){f.safe=.45;this.to(f,'idle')}else return}
    if(f.st==='win'||f.st==='lose')return;
    if(f.y<=0)o.combo=0;
    if(f.y<=0)f.dir=o.x>=f.x?1:-1;
    if(!I){f.vx*=.8;return}
    this.want(f,I);
    if(f.buf&&f.buf.t>0){f.buf.t-=dt;if(this.attack(f,f.buf.k))return}
    if(f.y>0)return;
    f.crouch=I.z>.5;f.block=I.sprint||I.x*f.dir<-.45;
    if(I.z<-.6&&!f.up){f.vy=8.6;f.y=.01;f.vx=(Math.abs(I.x)>.3?Math.sign(I.x):0)*4.2;f.up=true;this.emit('jump',{f});return}f.up=I.z<-.6;
    const v=f.crouch||I.sprint?0:Math.abs(I.x)>.3?I.x*(I.x*f.dir>0?3.7:2.7)*(.85+f.p.spd*.25)*(f.p.inj?.72:1):0;f.vx=v;f.walk=v*f.dir;
  }
  // Empat tombol: pukul, tendang, spesial, ultimate. Ditekan beruntun menjadi rangkaian yang makin berat.
  want(f,I){const e=k=>I[k].pressed,dn=I.z>.5,cur=f.st==='atk'?f.mv:'',sp=['rush','flash','sandal'][f.p.club|0];let k=null;
    if(e('through'))k=f.en>=100?'ulti':null;else if(e('lob'))k=f.en>=40?sp:null;
    else if(e('shoot'))k=dn?'sweep':cur==='kick'||cur==='hook'?'round':'kick';
    else if(e('pass')){f.jb=cur==='jab'?(f.jb||0)+1:0;k=dn?'upper':cur==='jab'?(f.jb>1?'hook':'jab'):cur==='kick'?'hook':cur==='hook'?'upper':'jab'}
    if(k)f.buf={k,t:.24}}
  attack(f,k){if(f.y>0)k='air';const m=MV[k];if(k==='air'&&f.st==='atk')return false;if(m.cost){if(f.en<m.cost)return false;f.en-=m.cost;if(m.ulti)this.stop=.85;this.emit('special',{f,m})}
    f.buf=null;this.to(f,'atk');f.mv=k;f.done=false;f.vx=k==='air'?f.vx:f.dir*(k==='jab'?1.2:2.2);this.emit('swing',{f,m});return true}
  body(f,o,dt){
    if(f.y>0||f.vy>0){f.vy-=G*dt;f.y+=f.vy*dt;if(f.y<=0){f.y=0;f.vy=0;this.emit('land',{f})}}
    else if(f.st!=='idle')f.vx*=Math.exp(-(f.st==='atk'&&MV[f.mv].dash?0:7)*dt);
    f.x+=f.vx*dt;f.ph+=Math.abs(f.vx)*dt*2.4}
  strike(f,o){
    if(f.st!=='atk'||f.done)return;const m=MV[f.mv];
    if(f.mv==='sandal'){if(f.tm>=m.s){f.done=true;this.shots.push({t:f.t,x:f.x+f.dir*.7,y:1.35,v:f.dir*9.5,a:0})}return}
    if(f.tm<m.s||f.tm>m.s+m.a)return;if(Math.abs(o.x-f.x)>m.rg||Math.abs(o.y-f.y)>(f.mv==='upper'?2.2:f.mv==='air'?1.9:1.15)||(o.x-f.x)*f.dir<-.2)return;
    if(m.grab&&(o.y>0||o.st==='hit'||o.st==='bk'))return;this.hit(f,o,m)}
  fly(dt){for(const s of this.shots){s.x+=s.v*dt;s.a+=dt*18;const f=this.f[s.t],o=this.f[1-s.t];if(Math.abs(s.x)>WALL+3)s.dead=true;else if(Math.abs(o.x-s.x)<.5&&o.y<1&&!(o.crouch&&this.free(o)&&!o.block)&&o.st!=='down'&&o.safe<=0){s.dead=true;this.hit(f,o,MV.sandal)}}this.shots=this.shots.filter(s=>!s.dead)}
  hit(f,o,m){
    if(o.st==='down'||o.safe>0||this.phase!=='fight')return;f.done=true;o.kena=f.mv;const guard=!m.grab&&!m.ulti&&(o.block&&this.free(o)||o.st==='bk')&&o.y<=0&&!(m.low&&!o.crouch)&&!(m.over&&o.crouch),dir=Math.sign(o.x-f.x)||f.dir;
    if(m.ulti)this.emit('ulti',{f,o});const wall=Math.abs(o.x)>WALL-.3;if(wall)f.vx-=dir*m.push*.8;
    if(guard){o.guard-=m.dmg*2.1;o.hp=Math.max(1,o.hp-m.dmg*.16);o.en=Math.min(100,o.en+4);f.en=Math.min(100,f.en+3);o.vx=dir*m.push*.9;
      if(o.guard<=0){o.guard=60;this.to(o,'stag',1);this.emit('break',{o})}else this.to(o,'bk',.2+m.dmg*.008);this.stop=.035;this.emit('hit',{f,o,m,guard:true});return}
    f.combo++;this.hits[f.t]++;const heavy=m.dmg>10,dm=m.dmg*(.82+.32*f.p.fis)*(.92+.12*(f.p.atk??65)/100)*(1.15-.23*(o.p.def??65)/100)*Math.max(.35,Math.pow(.87,f.combo-1))*(o.st==='stag'?1.15:1)*(o.orang&&!f.orang?[.75,.88,.92][this.lv]:1);o.hp=Math.max(0,o.hp-dm);f.en=Math.min(100,f.en+(m.cost?0:m.dmg*1.6));o.en=Math.min(100,o.en+m.dmg*.9);o.vx=dir*m.push;o.buf=null;
    if(m.kd||o.y>0||o.hp<=0||f.combo>=6){this.to(o,'down',.75);o.vy=m.vy||(o.y>0?3.5:3);o.y=Math.max(o.y,.01)}else{this.to(o,'hit',m.stun);o.lo=!!m.low}
    this.stop=.02+.006*m.dmg;this.emit('hit',{f,o,m,heavy,combo:f.combo});if(o.hp<=0)this.finish(f.t,false)}
  finish(t,time){if(this.phase!=='fight')return;this.phase='ko';this.pt=0;this.winSide=t;const w=this.f[t],l=this.f[1-t];if(time){l.hp=0;this.to(l,'down',.8);l.vy=2;l.y=.01}this.stop=time?0:.28;this.emit('ko',{w,l,time})}
  next(){const t=this.winSide,w=this.f[t],s=this.sides[1-t];s.i++;w.p.hpF=w.hp;
    if(s.i>=s.list.length){this.phase='done';this.to(w,'win');this.emit('done',{t,left:this.sides[t].list.length-this.sides[t].i});return}
    w.red=w.hp;this.enter(1-t);this.start()}
  // ---------- lawan komputer ----------
  // telat: detik sebelum serangan lawan disadari. giat: peluang bertindak setiap kali berpikir; sisanya diam, jadi ada celah untuk diserang.
  brain(f,o,dt){
    const q=f.ai,L=[.24,.42,.7][this.lv],telat=[.3,.2,.1][this.lv],giat=[.58,.78,.92][this.lv],I=f.I||(f.I={x:0,z:0,sprint:false,...Object.fromEntries(['pass','shoot','lob','through'].map(k=>[k,{pressed:false}]))});
    for(const k of['pass','shoot','lob','through'])I[k].pressed=false;q.t-=dt;
    const d=Math.abs(o.x-f.x),press=(k,down)=>{I[k].pressed=true;I.z=down?1:0},th=o.st==='atk'&&o.tm<MV[o.mv].s+MV[o.mv].a&&d<MV[o.mv].rg+.7||this.shots.some(s=>s.t!==f.t&&Math.abs(s.x-f.x)<2.6);
    q.lihat=th?(q.lihat||0)+dt:0;if(th&&!q.seen&&q.lihat>telat){q.seen=true;if(this.free(f)&&rnd()<L*.8){q.blk=true;q.t=.3;const m=o.mv&&MV[o.mv];q.low=m&&m.low?rnd()<L:false;if(m&&m.over&&rnd()<L*.6){q.blk=false;press('pass',true);return I}}}if(!th)q.seen=false;
    if(f.st==='atk'&&f.done&&rnd()<L*dt*22){press(f.en>=100?'through':f.en>=40&&rnd()<.35?'lob':rnd()<.5?'pass':'shoot');return I}
    if(q.t<=0){q.t=[.4,.27,.16][this.lv]*(.7+rnd()*.7);q.blk=false;q.low=false;const r=rnd();q.x=0;I.z=0;
      if(o.st==='down'||o.safe>0){q.x=d<2?-f.dir*(r<.4?1:0):r<.5?f.dir:0}
      else if(d>2.7){if(f.en>=100&&d<6&&r<.2+L*.2)press('through');else if(f.en>=40&&d<6&&r<.12+L*.1)press('lob');else if(r<.88)q.x=f.dir;else if(r<.93)I.z=-1}
      else if(rnd()>giat)q.x=0;
      else if(d>1.6){if(r<.28)press('shoot');else if(r<.36){I.z=-1;q.x=f.dir}else if(r<.8)q.x=f.dir;else{q.x=-f.dir;q.t+=.1}}
      else if(o.y>.4&&r<L)press('pass',true);else if(f.en>=100&&r<.3)press('through');else if(r<.42)press('pass');else if(r<.62)press('shoot',rnd()<.35);else if(f.en>=40&&r<.7)press('lob');else if(r<.78)press('pass',true);else if(r<.93)q.x=-f.dir}
    if(f.y>.5&&f.vy<1&&d<1.9&&f.st!=='atk')I.shoot.pressed=true;
    I.x=q.x;I.sprint=q.blk;if(q.blk)I.z=q.low?1:0;return I}
}
TK.Fight=Fight;TK.MOVES=MV;
// Susun jagoan sesuai pilihan. Nyawa mereka adalah sisa kondisi dari laga.
TK.fighter=(m,p)=>({id:p.id,name:p.name,num:p.num,hp:p.hp,inj:p.inj,club:m.o.teams[p.team].club??TK.TEAMS.indexOf(m.o.teams[p.team]),jurus:p.q.jurus,fis:p.fis+(p.sk.gelut?.25:0),atk:p.S.atk,def:p.S.def,tmp:p.S.tmp,spd:p.spd-.9+.75});
// Kalau laga dihentikan, skornya tidak dihitung lagi: pemenangnya adalah pemenang baku hantam.
TK.tally=(score,F)=>{const ko=[F.sides[1].i,F.sides[0].i],tot=[score[0]+ko[0],score[1]+ko[1]];return{ko,tot,w:F.winSide,seri:tot[0]===tot[1]}};
// Pilihan komputer: tiga pemain dengan sisa tenaga dan fisik terbaik
// Pemain yang pingsan tidak ikut, kecuali tidak ada yang lain
TK.canFight=(m,t)=>{const A=m.p.filter(p=>p.team===t),B=A.filter(p=>!p.ko);return B.length?B:A};
TK.pickFighters=(m,t)=>TK.canFight(m,t).sort((p,q)=>(q.hp+q.fis*20+(q.sk.gelut?12:0)-(q.inj?15:0))-(p.hp+p.fis*20+(p.sk.gelut?12:0)-(p.inj?15:0))).slice(0,3).map(p=>p.id);
}
