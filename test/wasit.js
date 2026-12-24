// node test/wasit.js : wasit amatir, pergantian dan tandu saat bola keluar, waktu tambahan, petir, dan jauhnya super jump
globalThis.window=globalThis;const fs=require('fs'),vm=require('vm'),path=require('path');const R=path.join(__dirname,'../js');for(const f of['config','tactics','match'])vm.runInThisContext(fs.readFileSync(path.join(R,f+'.js'),'utf8'),f);
const ok=(n,c,x='')=>{if(!c)process.exitCode=1;console.log(c?'ok   ':'GAGAL',n,x)};
const mk=(s,o={},emit=()=>{})=>{const n=TK.SIZES[s].n,m=new TK.Match({size:TK.SIZES[s],surface:TK.surface(TK.SIZES[s]),teams:[TK.TEAMS[0],TK.TEAMS[1]],lineups:[0,1].map(t=>TK.tac.preset(TK.TEAMS[t],n,'imbang')),minutes:4,rule:1,level:TK.LEVELS[1],humans:[false,false],...o,emit:(e,d)=>emit(e,d,m)});return m};
const jalan=(m,f=()=>{})=>{let k=0;while(m.phase!=='over'&&k++<60*1200){m.step(1/60);f(m);if(m.phase==='goal'&&m.gt>3)m.afterGoal();if(m.phase==='half')m.second()}return m.phase==='over'};
// 1. laga penuh dengan wasit
{let foul=0,buta=0,kartu=0,takut=0,merah=0,usir=0,tanpaKeluar=0,ganti=0,tandu=0,tanduMain=0,jam=0,add=[],salah=0,selesai=0,N=8;
 for(let i=0;i<N;i++){let riot=false;const m=mk(i%2?3:1,{shift:true},(e,d,m)=>{if(e==='foul')foul++;if(e==='buta')buta++;if(e==='kartu'){kartu++;if(d.takut||d.merah)takut++;if(d.merah)merah++}if(e==='usir')usir++;if(e==='riot')riot=true;
   if(e==='sub'&&d.g){ganti++;if(m.phase==='play'&&!m.cage)tanpaKeluar++}if(e==='tandu'){tandu++;if(m.phase==='play'&&!m.cage)tanduMain++}if(e==='tambahan'){add.push(d.n);if(d.n<1||d.n>(riot?10:5))salah++}});
  let c=m.clock,ph=m.phase,h=1;if(jalan(m,m=>{if(m.half!==h){h=m.half;riot=false}else if(ph!=='play'&&m.phase!=='play'&&m.clock!==c)jam++;c=m.clock;ph=m.phase;}))selesai++}
 ok('semua laga selesai',selesai===N,`${selesai}/${N}`);ok('wasit sering melewatkan pelanggaran',buta>foul,`ditiup ${foul}, lolos ${buta}`);ok('kartu kuning sering, termasuk yang seharusnya merah',kartu/N>2&&takut>0,`${(kartu/N).toFixed(1)} per laga, ${takut} seharusnya merah`);
 ok('setiap kartu merah berakhir dengan pemain diusir',usir===merah,`${merah} merah, ${usir} diusir`);ok('pergantian hanya saat bola keluar',ganti>0&&!tanpaKeluar,`${ganti} pergantian`);ok('tandu hanya masuk saat bola keluar',tandu>0&&!tanduMain,`${tandu} kali`);ok('jam berhenti saat bola keluar',!jam);ok('waktu tambahan 1 sampai 5, atau 10 kalau rusuh',add.length>0&&!salah,add.join(' '))}
// 2. urutan pergantian: diminta saat bola hidup, terjadi saat bola keluar
{const E=[];const m=mk(3,{humans:[true,false]},(e,d)=>E.push([e,d]));m.phase='play';const p=m.mates(0).filter(p=>!p.gk)[3],n=p.name;p.x=5;p.z=6;const b=m.pull(p),L=m.left(0);for(let i=0;i<120;i++)m.step(1/60);
 ok('pemain tetap bermain sampai bola keluar',b&&p.name===n&&m.phase==='play'&&!m.pull(p)&&m.left(0)===L,`menunggu ${b&&b.name}`);
 m.restart('throw',0,0,m.hz);let g=null,t=0,d0=0;while(m.phase==='dead'&&t<12){m.step(1/60);t+=1/60;if(m.pergi[0]&&!g){g=m.pergi[0];d0=Math.abs(p.z)}}
 ok('pemain lama berjalan keluar, penggantinya masuk dari garis samping',g&&g.q.name===n&&g.tiba&&p.name===b.name&&d0>m.hz,`${n} keluar, ${p.name} masuk, bola dilanjutkan setelah ${t.toFixed(1)} dtk`);
 for(let i=0;i<60*6;i++)m.step(1/60);ok('pengganti ikut bermain',!p.nanti&&Math.abs(p.z)<m.hz&&!m.pergi.length)}
{const m=mk(3,{humans:[true,false]});m.phase='half';const p=m.mates(0).filter(p=>!p.gk)[2],b=m.pull(p);ok('di turun minum langsung berganti',p.name===b.name&&!m.pergi.length)}
// 3. petir
{const P=(rain,d)=>{const E=[];const m=mk(3,{rain,humans:[true,false]},(e,x)=>E.push(e));m.phase='play';const c=m.mates(0).filter(p=>!p.gk)[0],F=m.mates(1).filter(p=>!p.gk);for(const q of m.p)if(!q.gk&&q!==c){q.x=-m.hx*.9;q.z=q.team?m.hz*.9:-m.hz*.9}c.x=0;c.z=0;c.st='run';F.slice(0,3).forEach((q,i)=>{q.x=[d,-d,0][i];q.z=[0,0,d][i];q.st='run'});m.own(F[0]);m.bag[0]=['petir'];const w=m.use(0,c);return{w,E,F,m,c}};
 const a=P(true,6),b=P(false,6),j=P(true,14);ok('petir menyambar semua lawan di dekatnya',a.w===''&&a.E.filter(e=>e==='sambar').length===3&&a.F.slice(0,3).every(q=>q.hp<90&&q.hp>55&&q.st==='fall')&&a.F.slice(3).every(q=>q.hp===100)&&!a.m.b.owner&&!a.m.punya(0).length,'health '+a.F.slice(0,3).map(q=>Math.round(q.hp)).join(' '));
 ok('tetap bisa dipakai setelah hujan reda',b.w===''&&!b.m.punya(0).length&&b.E.filter(e=>e==='sambar').length===3);ok('tidak terbuang kalau tidak ada lawan di dekatnya',j.w==='jauh'&&j.m.punya(0).length===1);
 {const q=P(false,14);q.m.bag[0]=['petir','tekel'];ok('bertahan, tidak ada lawan di lingkaran: super tackle yang siap',q.m.next(0)==='tekel')}
 let n=[0,0];for(const r of[0,1]){const m=mk(3,{rain:!!r});m.phase='play';for(let i=0;i<3000;i++){m.items=[];m.dropT=0;m.b.owner=null;m.drops(1/60);if(m.items[0]&&m.items[0].k==='petir')n[r]++}}ok('ikon petir jatuh hanya kalau hujan',!n[0]&&n[1]>900,`kering ${n[0]}, hujan ${n[1]} dari 3000`)}
// 4. super jump
{const m=mk(3,{humans:[true,false]});m.phase='play';const c=m.mates(0).filter(p=>!p.gk)[0];for(const q of m.p)if(q!==c&&!q.gk){q.x=-m.hx*.9;q.z=m.hz*.9;q.st='fall';q.dur=99}c.x=0;c.z=0;c.h=0;c.st='run';m.own(c);m.bag[0]=['lompat'];m.use(0,c,1,0);let y=0;while(c.st==='leap'){m.step(1/60);y=Math.max(y,c.y)}ok('super jump sekitar 18 meter',c.x>16.5&&c.x<20&&m.b.owner===c,`${c.x.toFixed(1)} m, tinggi ${y.toFixed(1)} m`)}
