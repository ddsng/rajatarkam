// Cermin laga untuk main online. Device Pemain 1 menghitung laga lalu memotretnya; device Pemain 2 memasang potret itu ke laga di layarnya.
// Di layar Pemain 2 semuanya dibalik: timnya menjadi tim 0 dan lapangannya diputar setengah lingkaran, jadi seluruh tampilan tetap sama seperti main biasa.
// Saat adu penalti lapangannya tidak diputar, karena semua tendangan ke gawang yang sama. Tidak menyentuh DOM.
{
const ST=['run','wind','kick','tackle','slide','stumble','fall','dive','header','throw','punch','jumpkick','leap','joy','sad'],PI=Math.PI,cl=(v,a,b)=>v<a?a:v>b?b:v,sud=h=>{h%=PI*2;return h>PI?h-PI*2:h<-PI?h+PI*2:h};
const d2=v=>Math.round(v*100)/100||0,d3=v=>Math.round(v*1000)/1000||0,num=v=>Number.isFinite(+v)?+v:0,id=p=>p?p.id:-1,UK=32,FASE=['set','play','dead','goal','riot','half','over','adu'];
const buf=new ArrayBuffer(16384),V=new DataView(buf),U=new Uint8Array(buf),TE=new TextEncoder(),TD=new TextDecoder();
const orang=(o,p,i,time,pergi)=>{V.setUint8(o,i);V.setUint8(o+1,p.q?p.q.id:0);V.setUint8(o+2,Math.max(0,ST.indexOf(p.st)));
  V.setUint8(o+3,(p.ko?1:0)|(p.inj?2:0)|(p.yel?4:0)|(p.sup?8:0)|(p.caught?16:0)|(p.dash>time?32:0)|(p.nanti?64:0)|(pergi?128:0));V.setUint8(o+4,(p.buf&&p.buf.k==='shoot'?1:0)|(p.hold>0?2:0)|(p.pant?4:0)|(p.cd>0?8:0)|(p.team?16:0)|(p.gk?32:0));
  const s=(k,v,m=32767)=>V.setInt16(o+k,Math.round(cl(v||0,-m,m)));s(5,p.x*100);s(7,p.z*100);s(9,sud(p.h||0)*1e4);s(11,p.vx*100);s(13,p.vz*100);V.setUint8(o+15,cl(Math.round((p.lift||p.y||0)*50),0,255));
  V.setUint16(o+16,cl(Math.round((p.t||0)*1000),0,65535));V.setUint16(o+18,cl(Math.round((p.dur||1)*1000),0,65535));V.setFloat32(o+20,p.ph||0);V.setUint8(o+24,cl(Math.round((p.hp??100)*2.5),0,250));V.setUint8(o+25,cl(Math.round((p.stam??1)*250),0,250));s(26,p.dz*1000);V.setUint8(o+28,cl(Math.round((p.kp||0)*200),0,200))};
const badan=a=>[d2(a.x),d2(a.z),d3(sud(a.h||0)),d2(a.ph||0),d2(a.sp||0),d2(a.vx||0),d2(a.vz||0),d2(a.t||0),d2(Math.min(a.dur||1,999))];
const isiBadan=(a,s,o={})=>{const n=i=>num(a[i]);o.x=n(0)*s;o.z=n(1)*s;o.h=sud(n(2)+(s<0?PI:0));o.ph=n(3);o.sp=n(4);o.vx=n(5)*s;o.vz=n(6)*s;o.t=n(7);o.dur=n(8)||1;return o};
const C=TK.Cermin={ST};
// ---------- memotret (Pemain 1) ----------
let urut=0;
C.potret=(m,w)=>{const b=m.b,r=m.ref,g=m.phase==='goal'&&m.gInfo,A=m.adu,S=m.phase==='set'||A?m.setp:null,D=m.phase==='dead'?m.dead:null,M=m.med,P=m.p,Q=m.pergi;
  V.setUint8(0,1);V.setUint32(1,++urut);V.setFloat64(5,w);V.setFloat64(13,m.time);V.setUint8(21,P.length+Q.length);let o=22;for(const p of P){orang(o,p,p.id,m.time);o+=UK}for(const p of Q){orang(o,p,p.id,m.time,true);o+=UK}
  const j={f:Math.max(0,FASE.indexOf(m.phase)),c:d2(m.clock),H:m.half,a:m.add,e:d3(m.heat),r:m.riots,w:[m.rain?1:0,d2(m.wet)],s:m.score,b:[d2(b.x),d2(b.y),d2(b.z),d2(b.vx),d2(b.vy),d2(b.vz),id(b.owner),id(b.recv),id(b.last),(b.cross?1:0)|(b.tiger?2:0)|(b.magic?4:0),d2(b.cross?b.landAt||0:0)],
    i:m.isi.map(a=>a.map(v=>Math.floor(v*1000)/1000)),g:m.mbah.map(d2),C:m.ctrl.map(id),h:m.charge.map(c=>c?[c.k,d2(c.t)]:0),R:[...badan(r),Math.max(0,ST.indexOf(r.st)),d2(r.lift||0),(r.off?1:0)|(r.cedera?2:0),d2(r.tp||0)],D:m.dir};
  if(m.bubar)j.u=1;if(S)j.o=[S.type,S.team,id(S.tk),d2(S.x),d2(S.z),S.back||0,S.run?1:0];if(D)j.d=[D.type,D.team,id(D.tk),d2(D.x),d2(D.z)];if(m.phase==='goal')j.G=[d2(m.gt||0),g.team,id(g.p),id(g.by),g.anulir||''];if(m.phase==='riot')j.V=id(m.villain());
  if(m.sapi)j.S=[...badan(m.sapi),m.sapi.st];if(M)j.M=[...badan(M),M.k,d2(M.z0)];if(m.fans.length)j.F=m.fans.map(f=>[f.id,...badan(f),Math.max(0,ST.indexOf(f.st))]);if(Q.length)j.P=Q.map(q=>[q.id,d2(q.tiba||0),d2(q.gz)]);
  if(A)j.A=[A.t,A.n,A.s,A.log.map(l=>l.map(v=>v?1:0)),A.fase,A.w<9?d2(A.w):9,A.juara];if(m.antre.length)j.q=m.antre.map(a=>[a.t,id(a.p),a.rid,a.id]);
  const e=TE.encode(JSON.stringify(j));U.set(e,o);return U.slice(0,o+e.length)};
// Keadaan yang jarang berubah, dikirim lewat jalur yang pasti sampai
C.lambat=m=>({bag:m.bag,lines:m.lines,gone:m.gone,subs:m.subs,wear:m.wear.map(w=>Object.entries(w).map(([k,v])=>[+k,Math.round(v)])),gr:m.grudge.map(Math.round),sh:m.st.map(s=>s.shots),sebab:m.sebab,kalap:m.kalap,gol:m.goals.map(g=>[g.team,id(g.p),g.p.name,id(g.by),g.by.name,g.og?1:0,String(g.min)]),siapa:m.p.map(p=>[p.id,p.rid])});
const adaR=o=>o&&typeof o==='object'&&'rid'in o;
// Kejadian: pemain diganti nomor pengenalnya
C.kemas=(m,d)=>{const o={};for(const k in d){const v=d[k];if(v===undefined||typeof v==='function')continue;
    if(v===null||typeof v!=='object'||Array.isArray(v))o[k]=v;else if(v===m.ref)o[k]={_:'r'};else if(v.id>=60)o[k]={_:v.id,b:badan(v),t:v.team,q:v.q.id,z:d2(v.gz)};else if(adaR(v))o[k]={_:v.id,r:v.rid,d:Math.round(v.dmg||0),h:Math.round(v.hp)};else o[k]={f:v.id??-1,n:String(v.name||''),d:Math.round(v.dmg||0),x:d2(v.x||0),z:d2(v.z||0)}}return o};
// ---------- memasang (Pemain 2) ----------
const tukar=a=>Array.isArray(a)?[a[1],a[0]]:[0,0];
C.Layar=class{
  constructor(m){this.m=m;this.n=m.p.length;this.o={};for(const p of m.p)this.o[p.id]=p;this.semua=m.p.slice();this.akhir=null;this.sk=0;m.antre=[];m.pergi=[]}
  id(i){return i>=0&&i<this.n?(i+this.n/2)%this.n:i}
  org(i){return this.o[this.id(i)]||null}
  tim(t){return t===0||t===1?1-t:t}
  // Samakan nama pemain di tempat ini dengan yang sedang bermain di device Pemain 1
  siapa(p,rid){if(!p||p.rid===rid)return false;const q=this.m.o.teams[p.team].squad.find(q=>q.id===rid);if(!q)return false;this.m.who(p,q);return true}
  baca(ab){const d=new DataView(ab),n=d.getUint8(21);if(d.getUint8(0)!==1||n>60||ab.byteLength<22+n*UK+2)return null;const j=JSON.parse(TD.decode(new Uint8Array(ab,22+n*UK))),f=FASE[j.f]||'play',s=j.A?1:-1,P=[];
    for(let i=0,o=22;i<n;i++,o+=UK){const g=k=>d.getInt16(o+k),a=d.getUint8(o+3),c=d.getUint8(o+4),du=d.getUint16(o+18);P.push({id:this.id(d.getUint8(o)),rid:d.getUint8(o+1),st:ST[d.getUint8(o+2)]||'run',ko:!!(a&1),inj:!!(a&2),yel:a&4?1:0,sup:!!(a&8),caught:!!(a&16),lari:!!(a&32),nanti:!!(a&64),pergi:!!(a&128),sh:!!(c&1),hold:c&2?1:0,pant:!!(c&4),cd:c&8?1:0,team:c&16?0:1,gk:!!(c&32),
      x:g(5)/100*s,z:g(7)/100*s,h:sud(g(9)/1e4+(s<0?PI:0)),vx:g(11)/100*s,vz:g(13)/100*s,y:d.getUint8(o+15)/50,t:d.getUint16(o+16)/1000,dur:du===65535?1e6:du/1000,ph:d.getFloat32(o+20),hp:d.getUint8(o+24)/2.5,stam:d.getUint8(o+25)/250,dz:g(26)/1000*s,kp:d.getUint8(o+28)/200})}
    return{seq:d.getUint32(1),w:d.getFloat64(5),time:d.getFloat64(13),s,f,P,j}}
  // a = potret yang sedang berlaku, b = potret sesudahnya (boleh kosong), k = posisi di antara keduanya
  pasang(a,b,k){const m=this.m,L=(x,y)=>x+(y-x)*k;if(b&&b.s!==a.s)b=null;m.time=b?L(a.time,b.time):a.time;
    if(a!==this.akhir){this.akhir=a;this.keadaan(a)}
    const B=b&&(b.peta||(b.peta=new Map(b.P.map(p=>[p.id,p]))));
    for(const p of a.P){const o=this.o[p.id];if(!o)continue;const q=B&&B.get(p.id);if(q&&Math.hypot(q.x-p.x,q.z-p.z)<2.2){o.x=L(p.x,q.x);o.z=L(p.z,q.z);o.y=L(p.y,q.y);o.h=p.h+sud(q.h-p.h)*k;o.vx=L(p.vx,q.vx);o.vz=L(p.vz,q.vz);o.ph=q.ph>=p.ph?L(p.ph,q.ph):p.ph;o.t=q.st===p.st&&q.t>=p.t?L(p.t,q.t):p.t}else{o.x=p.x;o.z=p.z;o.y=p.y;o.h=p.h;o.vx=p.vx;o.vz=p.vz;o.ph=p.ph;o.t=p.t}
      if(o.ko){o.lift=o.y;o.y=0}else o.lift=0}
    const u=m.b,x=a.j.b,y=b&&b.j.b,s=a.s,n=i=>num(x[i]),l=i=>y&&Math.abs(num(y[i])-n(i))<4?L(n(i),num(y[i])):n(i);u.x=l(0)*s;u.y=l(1);u.z=l(2)*s;u.vx=n(3)*s;u.vy=n(4);u.vz=n(5)*s;
    this.antara(m.ref,a.j.R,b&&b.j.R,k,s);if(m.sapi)this.antara(m.sapi,a.j.S,b&&b.j.S,k,s);if(m.med)this.antara(m.med,a.j.M,b&&b.j.M,k,s);
    if(m.fans.length)for(const f of m.fans)this.antara(f,f.a,b&&b.j.F&&b.j.F.find(q=>q[0]===f.id)?.slice(1),k,s)}
  antara(o,a,b,k,s){isiBadan(a,s,o);if(!b)return;const q=isiBadan(b,s,this.tmp=this.tmp||{});if(Math.hypot(q.x-o.x,q.z-o.z)>2.2)return;o.x+=(q.x-o.x)*k;o.z+=(q.z-o.z)*k;o.h+=sud(q.h-o.h)*k;if(q.ph>=o.ph)o.ph+=(q.ph-o.ph)*k;if(q.t>=o.t)o.t+=(q.t-o.t)*k}
  // Bagian potret yang tidak dihaluskan
  keadaan(a){const m=this.m,j=a.j,s=a.s,T=t=>this.tim(t);
    m.phase=a.f;m.clock=num(j.c);m.half=j.H===2?2:1;m.add=num(j.a);m.heat=cl(num(j.e),0,1);m.riots=num(j.r);m.bubar=!!j.u;m.rain=!!j.w[0];m.wet=cl(num(j.w[1]),0,1);m.score=tukar(j.s).map(v=>num(v)|0);m.isi=tukar(j.i).map(a=>[0,1].map(i=>cl(num(a&&a[i]),0,1)));m.mbah=tukar(j.g).map(num);
    const D=tukar(j.D).map(num);m.dir=D.map(v=>v*s<0?-1:1);
    const ada=[],keluar=[];for(const p of a.P){let o=this.o[p.id];if(p.pergi){if(!o){const q=m.o.teams[p.team].squad.find(q=>q.id===p.rid);if(!q)continue;o=this.o[p.id]={id:p.id,q,num:q.num,name:q.name}}o.team=p.team;o.gk=false;o.nanti=null;keluar.push(o)}else{if(!o)continue;ada.push(o)}
      o.st=p.st;o.dur=p.dur;o.ko=p.ko;o.inj=p.inj;o.yel=p.yel;o.sup=p.sup;o.caught=p.caught;o.dash=p.lari?1e9:0;o.nanti=p.nanti?{}:null;o.buf=p.sh?{k:'shoot',t:1}:null;o.hold=p.hold;o.pant=p.pant;o.cd=p.cd;o.hp=p.hp;o.stam=p.stam;o.dz=p.dz;o.kp=p.kp}
    if(ada.length!==m.p.length||ada.some(o=>!m.p.includes(o)))m.p=this.semua.filter(o=>ada.includes(o));m.pergi=keluar;for(const[i,t,z]of j.P||[]){const o=this.o[i];if(o){o.tiba=num(t);o.gz=num(z)*s}}
    const b=m.b,x=j.b,F=x[9]|0;b.owner=this.org(x[6]);b.recv=this.org(x[7]);b.last=this.org(x[8]);b.cross=!!(F&1);b.tiger=F&2?b.owner||b.last||{}:null;b.magic=F&4?{}:null;b.landAt=num(x[10]);
    m.ctrl=tukar(j.C).map(i=>this.org(i));m.charge=tukar(j.h).map(c=>c&&typeof c[0]==='string'?{k:c[0],t:num(c[1])}:null);
    const S=j.o,Q=j.d,G=j.G,A=j.A,r=m.ref,R=j.R;m.setp=S?{type:S[0],team:T(S[1]),tk:this.org(S[2]),x:num(S[3])*s,z:num(S[4])*s,back:num(S[5]),run:S[6]?{}:null,t:0}:m.setp;if(Q)m.dead={type:Q[0],team:T(Q[1]),tk:this.org(Q[2]),x:num(Q[3])*s,z:num(Q[4])*s,t:0};
    if(G){m.gt=num(G[0]);const p=this.org(G[2]);if(p)m.gInfo={...(m.gInfo||{}),team:T(G[1]),p,by:this.org(G[3])||p,anulir:G[4]}}
    r.st=ST[R[9]]||'run';r.lift=num(R[10]);r.off=!!(R[11]&1);r.cedera=!!(R[11]&2);r.tp=num(R[12]);
    m.sapi=j.S?Object.assign(m.sapi||{},{st:String(j.S[9])}):null;m.med=j.M?Object.assign(m.med||{},{k:num(j.M[9]),z0:num(j.M[10])*s}):null;const fl=m.fans;m.fans=(j.F||[]).filter(f=>f[0]>=0&&f[0]<18).map(f=>Object.assign(fl.find(o=>o.id===f[0])||{id:f[0]},{a:f.slice(1),st:ST[f[10]]||'run'}));
    m.adu=A?{t:T(A[0]),n:tukar(A[1]).map(num),s:tukar(A[2]).map(num),log:tukar(A[3]).map(l=>(l||[]).map(Boolean)),fase:A[4],w:num(A[5]),juara:T(A[6])}:null;
    this.jahat=this.org(j.V);m.antre=(j.q||[]).map(([t,p,rid,id])=>({t:T(t),p:this.org(p),rid,id})).filter(a=>a.p)}
  // Keadaan yang jarang berubah
  lambat(d){const m=this.m,ok=k=>TK.POWERS[k];m.bag=tukar(d.bag).map((b,t)=>(b||[]).filter(ok).length===TK.SLOT?b.filter(ok):m.bag[t]);const ang=a=>(a||[]).map(num);m.lines=tukar(d.lines).map(L=>[0,1,2].map(i=>ang(L&&L[i])));m.gone=tukar(d.gone).map(ang);m.subs=tukar(d.subs).map(num);m.wear=tukar(d.wear).map(w=>Object.fromEntries((w||[]).map(([k,v])=>[num(k),num(v)])));m.grudge=tukar(d.gr).map(num);tukar(d.sh).forEach((v,t)=>m.st[t].shots=num(v));
    m.sebab=/^(pride|kurang|rusuh)$/.test(d.sebab)?d.sebab:'';m.kalap=this.tim(num(d.kalap));const org=(i,n)=>{const p=this.org(i);return{id:p?p.id:-1,name:p&&m.o.teams[p.team].squad.some(q=>q.name===n)?n:p?p.name:''}};
    m.goals=(d.gol||[]).map(g=>({team:this.tim(g[0]),p:org(g[1],g[2]),by:org(g[3],g[4]),og:!!g[5],min:String(g[6]).replace(/[^\d+]/g,'').slice(0,5)}))}
  // Nama pemain disamakan sekaligus, dipakai saat masuk di tengah laga
  samakan(d){for(const[i,r]of d.siapa||[])this.siapa(this.org(num(i)),num(r))}
  buka(e,d,s=this.m.adu?1:-1){const m=this.m,o={};
    for(const k in d){const v=d[k];if(/^(t|team|juara)$/.test(k)&&typeof v==='number')o[k]=this.tim(v);else if((k==='x'||k==='z')&&typeof v==='number')o[k]=v*s;else if(k==='h'&&typeof v==='number')o[k]=sud(v+(s<0?PI:0));else if(k==='min')o[k]=String(v).replace(/[^\d+]/g,'').slice(0,5);
      else if(Array.isArray(v))o[k]=v.length===2?[num(v[1]),num(v[0])]:v.map(num);
      else if(v&&typeof v==='object'){if(v._==='r')o[k]=m.ref;else if(v._>=60){const t=this.tim(v.t),q=m.o.teams[t].squad.find(q=>q.id===v.q);if(!q)return null;o[k]=this.o[v._]=Object.assign(this.o[v._]||{},isiBadan(v.b,s),{id:v._,team:t,q,num:q.num,name:q.name,st:'run',gz:num(v.z)*s,tiba:0,gk:false})}
        else if('_'in v){const p=this.org(v._);if(!p)return null;if(e==='sub'||p.rid!==v.r)this.siapa(p,v.r);p.dmg=num(v.d);o[k]=p}else o[k]={id:v.f,name:v.n,dmg:num(v.d),x:num(v.x)*s,z:num(v.z)*s,S:{tmp:0}}}
      else o[k]=v}return o}
};
// ---------- tombol Pemain 2 ----------
const TB=C.TB=['pass','shoot','lob','through','skill2','jump'];
// Tiap tekanan dan lepasan dihitung, jadi tetap terbaca walaupun satu kiriman hilang di jalan
C.Tombol=class{
  constructor(){this.u=TB.map(()=>[0,0]);this.n=0}
  tulis(I){const a=new Uint8Array(20),d=new DataView(a.buffer);a[0]=2;d.setUint32(1,++this.n);let h=0;if(I){d.setInt8(5,Math.round(cl(I.x,-1,1)*127));d.setInt8(6,Math.round(cl(I.z,-1,1)*127));TB.forEach((k,i)=>{const b=I[k],u=this.u[i];if(b.pressed)u[0]=(u[0]+1)&255;if(b.released)u[1]=(u[1]+1)&255;if(b.held)h|=1<<i});if(I.sprint)h|=64}a[7]=h;TB.forEach((k,i)=>{a[8+i*2]=this.u[i][0];a[9+i*2]=this.u[i][1]});return a}
};
C.Terima=class{
  constructor(){this.n=0;this.at=-1e9;this.a=null;this.u=null;this.I={x:0,z:0,sprint:false,...Object.fromEntries(TB.map(k=>[k,{held:false,pressed:false,released:false}]))}}
  masuk(ab,now){const d=new DataView(ab);if(ab.byteLength!==20||d.getUint8(0)!==2)return;const n=d.getUint32(1);if(n<=this.n&&this.n-n<1e6)return;this.n=n;this.at=now;this.a=new Uint8Array(ab.slice(0));if(!this.u)this.u=[...this.a.slice(8)]}
  // Buang tekanan yang terkumpul selama jeda
  bersih(){if(this.a)this.u=[...this.a.slice(8)];for(const k of TB)Object.assign(this.I[k],{held:false,pressed:false,released:false})}
  baca(now,s){const I=this.I,a=this.a,hidup=a&&now-this.at<500,d=a&&new DataView(a.buffer);let x=hidup?d.getInt8(5)/127:0,z=hidup?d.getInt8(6)/127:0;const l=Math.hypot(x,z);if(l>1){x/=l;z/=l}I.x=x*s||0;I.z=z*s||0;I.sprint=!!(hidup&&a[7]&64);
    TB.forEach((k,i)=>{const b=I[k],h=!!(hidup&&a[7]&1<<i);let tk=false,lp=false;if(a){tk=a[8+i*2]!==this.u[i*2];lp=a[9+i*2]!==this.u[i*2+1];this.u[i*2]=a[8+i*2];this.u[i*2+1]=a[9+i*2]}
      // Ketukan singkat yang tiba sekaligus: ditekan sekarang, dilepas pada gambar berikutnya
      const was=b.held;if(tk&&!h){b.pressed=true;b.held=true;b.released=false;b.tunda=true}else if(b.tunda&&!h){b.tunda=false;b.pressed=false;b.released=true;b.held=false}else{b.tunda=false;b.pressed=h&&(tk||!was);b.released=!h&&was;b.held=h}});return I}
};
}
