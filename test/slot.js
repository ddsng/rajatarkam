// node test/slot.js : tiga slot skill, Mbah yang dipanggil sendiri, dan super tackle 50 meter
globalThis.window=globalThis;const fs=require('fs'),vm=require('vm'),R=__dirname+'/../js/';for(const f of['config','tactics','match'])vm.runInThisContext(fs.readFileSync(R+f+'.js','utf8'),f);
const ok=(n,c,x='')=>{if(!c)process.exitCode=1;console.log(c?'ok   ':'GAGAL',n,x)},H=Math.hypot,NM=['through','skill2','skill3'];
const tombol=(i=-1)=>{const I={x:0,z:0,sprint:false};for(const k of['pass','shoot','lob','jump',...NM])I[k]={held:false,pressed:false,released:false};if(i>=0)I[NM[i]].pressed=true;return I};
const mk=(s=3,humans=[true,false],E=[])=>{const m=new TK.Match({size:TK.SIZES[s],surface:TK.surface(TK.SIZES[s]),teams:[TK.TEAMS[0],TK.TEAMS[1]],lineups:[0,1].map(t=>TK.tac.preset(TK.TEAMS[t],TK.SIZES[s].n,'imbang')),minutes:4,rule:0,level:TK.LEVELS[1],humans,emit:(e,d)=>E.push([e,d])});m.phase='play';m.E=E;m.dropT=1e9;return m};
const F=(m,t)=>m.mates(t).filter(p=>!p.gk);
// ---------- slot ----------
{const m=mk(),c=F(m,0)[0];m.own(c);m.bag[0]=['naga','mbah','lompat'];m.step(1/60,[tombol(2),null]);
 ok('tombol ketiga memakai slot ketiga',c.st==='leap'&&m.bag[0].join()==='naga,mbah,',m.bag[0].join());
 m.items=[{id:1,k:'pisang',x:c.x,z:c.z,t:1}];m.set(c,'run');c.y=0;m.own(c);m.drops(1/60);ok('ikon baru mengisi slot yang kosong',m.bag[0].join()==='naga,mbah,pisang',m.bag[0].join());
 m.items=[{id:2,k:'lompat',x:c.x,z:c.z,t:1}];for(let i=0;i<5;i++)m.drops(1/60);ok('penuh: ikon tidak terambil dan pemain diberi tahu sekali',m.items.length===1&&m.E.filter(e=>e[0]==='penuh').length===1);
 m.items=[];m.bag[0]=['','naga'];const n=m.E.length;m.step(1/60,[tombol(0),null]);ok('slot kosong tidak memakai skill lain',m.bag[0].join()===',naga'&&m.E.slice(n).some(e=>e[0]==='nope'&&e[1].w==='kosong'));
 m.bag[0]=['pisang','','pisang'];m.set(c,'run');m.own(c);m.b.owner=c;m.use(0,c,0,0,'pisang',2);for(let i=0;i<40&&m.punya(0).length>1;i++)m.step(1/60,[tombol(),null]);ok('dua skill sama: yang ditekan yang terpakai',m.bag[0].join()==='pisang,,',m.bag[0].join())}
// ---------- Mbah ----------
for(const s of[0,3]){let gol=0,blok=0,jauh=0,diam=0;const N=60;for(let i=0;i<N;i++){const E=[],m=mk(s,[true,false],E),d=m.dir[0],c=F(m,0)[0];m.bag[0]=['mbah'];m.mbah[0]=0;
  const kirim=()=>{m.b.owner=null;m.b.recv=null;Object.assign(m.b,{x:-(m.hx-2)*d,z:0,y:1,vx:-26*d,vy:1,vz:0,last:F(m,1)[0]});for(const p of m.p)p.noBall=.5};
  if(i%2){kirim();for(let k=0;k<20;k++)m.step(1/60,[tombol(),null]);if(E.some(e=>e[0]==='goal')&&!E.some(e=>e[0]==='mbah'))diam++;continue}
  m.step(1/60,[tombol(0),null]);kirim();let x=0;for(let k=0;k<200;k++){m.step(1/60,[tombol(),null]);if(m.b.owner&&k>30)break;x=Math.max(x,(m.b.x+m.hx*d)*d)}if(E.some(e=>e[0]==='goal'))gol++;if(E.some(e=>e[0]==='mbah')&&!m.mbah[0])blok++;jauh+=x/(N/2)}
 ok(TK.SIZES[s].n+'org: Mbah tidak bekerja kalau belum dipanggil',diam===N/2,`${diam}/${N/2} gol`);ok(TK.SIZES[s].n+'org: setelah dipanggil, bola dipantulkan jauh ke depan',!gol&&blok===N/2&&jauh>TK.SIZES[s].L*.4,`${blok}/${N/2} diblok, rata-rata ${jauh.toFixed(0)} dari ${TK.SIZES[s].L} m`)}
{const m=mk();m.bag[0]=['mbah','mbah'];m.step(1/60,[tombol(0),null]);const w=m.use(0,m.ctrl[0],0,0,'mbah',1);ok('Mbah kedua tidak terbuang selama yang pertama berjaga',w==='sudah'&&m.punya(0).length===1);let t=0;while(m.mbah[0]>0&&t<30){m.phase='play';m.drops(1/60);t+=1/60}ok('Mbah berjaga 10 detik',Math.abs(t-TK.MBAH)<.3,t.toFixed(1)+' dtk')}
// ---------- super tackle ----------
for(const D of[8,25,40,49]){let dapat=0,T=0,ganti=0;const N=60;for(let i=0;i<N;i++){const m=mk(),d=m.dir[0],a=Math.random()*.7-.35,c=F(m,0)[3],q=F(m,1)[3];q.x=D/2*d;q.z=Math.sin(a)*D/2;c.x=q.x-Math.cos(a)*D*d;c.z=q.z-Math.sin(a)*D;c.st=q.st='run';m.b.x=q.x;m.b.z=q.z;m.own(q);m.ctrl[0]=c;m.bag[0]=['tekel'];const w=m.use(0,c,0,0,'tekel',0);let k=0;while(!w&&k++<240&&m.phase==='play'&&!(m.b.owner&&m.b.owner.team===0)){m.step(1/60,[tombol(),null]);if(m.ctrl[0]!==c&&c.sup&&c.st==='slide')ganti++}if(m.b.owner&&m.b.owner.team===0){dapat++;T+=k/60}}
 ok(`super tackle dari ${D} m selalu mendapat bola`,dapat===N&&!ganti,`${dapat}/${N}, ${(T/dapat).toFixed(1)} dtk`)}
{const m=mk(),d=m.dir[0],c=F(m,0)[0],q=F(m,1)[0];q.x=30*d;c.x=-22*d;q.z=c.z=0;m.b.x=q.x;m.own(q);m.bag[0]=['tekel'];ok('lebih dari 50 m: ditolak dan tidak hilang',m.use(0,c,0,0,'tekel',0)==='jarak'&&m.punya(0).length===1);
 m.own(F(m,0)[1]);ok('teman memegang bola: ditolak dan tidak hilang',m.use(0,c,0,0,'tekel',0)==='lawan'&&m.punya(0).length===1)}
{let dapat=0,N=60;for(let i=0;i<N;i++){const m=mk(),d=m.dir[0],c=F(m,0)[0];m.b.owner=null;m.b.recv=null;Object.assign(m.b,{x:0,z:0,y:1,vx:-d*18,vz:6,vy:9,last:F(m,1)[0]});c.x=-28*d;c.z=8;c.st='run';for(const p of m.p)if(p!==c)p.noBall=3;m.bag[0]=['tekel'];m.use(0,c,0,0,'tekel',0);for(let k=0;k<200&&m.b.owner!==c;k++)m.step(1/60,[tombol(),null]);if(m.b.owner===c)dapat++}ok('bola lambung lawan juga terkejar',dapat===N,`${dapat}/${N}`)}
{const m=mk(),d=m.dir[0],c=F(m,0)[0],q=F(m,1)[0];q.x=20*d;c.x=-20*d;q.z=c.z=0;m.b.x=q.x;m.own(q);m.bag[0]=['tekel'];m.use(0,c,0,0,'tekel',0);m.step(1/60,[tombol(),null]);const g=m.gkOf(1);m.own(g);g.hold=.1;g.caught=true;m.step(1/60,[tombol(),null]);ok('bola keburu ditangkap kiper: skill kembali',m.bag[0].join()==='tekel'&&c.st==='run'&&!c.sup)}
// ---------- komputer ----------
{const P={};let macet=0;for(let g=0;g<6;g++){const E=[],m=mk(3,[false,false],E);m.dropT=2;for(let i=0;i<60*230;i++){m.step(1/60);if(m.phase==='half')m.second();if(m.phase==='goal'&&m.gt>1)m.afterGoal();if(m.p.some(p=>p.sup&&p.st==='slide'&&p.t>3.4))macet++}for(const[e,d]of E)if(e==='power')P[d.k]=(P[d.k]||0)+1}
 ok('komputer memakai Mbah dan super tackle',P.mbah>0&&P.tekel>0&&!macet,JSON.stringify(P))}
