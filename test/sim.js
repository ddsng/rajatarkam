// node test/sim.js [bagian jumlahBagian] : memainkan laga komputer lawan komputer untuk semua ukuran, permukaan, dan jumlah pemain
globalThis.window=globalThis;const fs=require('fs'),vm=require('vm'),path=require('path');
for(const f of['config','tactics','match'])vm.runInThisContext(fs.readFileSync(path.join(__dirname,'../js/'+f+'.js'),'utf8'),f);
const btn=()=>({held:false,pressed:false,released:false});
function bot(){const k={through:btn(),pass:btn(),shoot:btn(),lob:btn(),punch:btn(),jump:btn(),x:0,z:0,sprint:false};
  return()=>{for(const n of['through','pass','shoot','lob','punch','jump']){const b=k[n],h=b.held?Math.random()>.08:Math.random()<.008;b.pressed=h&&!b.held;b.released=!h&&b.held;b.held=h}if(Math.random()<.03){const a=Math.random()*6.28;k.x=Math.cos(a);k.z=Math.sin(a);k.sprint=Math.random()<.5}return k}}
function play(n,size,surf,human,lv=1,rain=false,rule=0){
 
  const ev={};let stuck=0,maxStuck=0;
  const m=new TK.Match({size:TK.SIZES[size],surface:TK.surface(TK.SIZES[size]),rain,shift:true,teams:[TK.TEAMS[1],TK.TEAMS[0]],lineups:[TK.tac.preset(TK.TEAMS[1],n,'imbang'),TK.tac.cpu(TK.TEAMS[0],n)],minutes:4,rule,level:TK.LEVELS[lv],humans:[human,false],emit:(e,d)=>{const k=e==='restart'?d.type:e==='kick'&&d.cross?'cross':e==='kick'&&d.shot?(d.head?'headshot':'shot'):e==='punch'?(d.card?'kartu_'+d.card:'punch'):e;if(e==='goal'&&m.b.last&&m.b.last.st==='header')ev.headgoal=(ev.headgoal||0)+1;ev[k]=(ev[k]||0)+1}});
  const b=human?bot():null;let i=0;
  for(;i<60*60*12&&m.phase!=='over';i++){m.step(1/60,[b&&b(),null]);if(m.phase==='half')m.second();if(m.phase==='goal'&&m.gt>1)m.afterGoal();
    for(const p of m.p)if(![p.x,p.z,p.vx,p.h,m.b.x,m.b.y].every(Number.isFinite))throw Error('NaN '+m.phase);
    for(const f of m.fans)if(!Number.isFinite(f.x+f.z))throw Error('NaN penonton');if(m.cage&&(Math.abs(m.b.z)>m.hz+.2||Math.abs(m.b.x)>m.hx+2))throw Error('bola keluar kurungan '+[m.phase,m.b.x.toFixed(2),m.b.y.toFixed(2),m.b.z.toFixed(2),m.hx,m.hz,m.b.owner&&m.b.owner.gk,m.b.owner&&m.b.owner.st]);ev.panasMaks=Math.max(ev.panasMaks||0,+m.heat.toFixed(2));
    if(stuck===170&&process.env.V)console.log('DIAM',m.p.map(p=>[p.team,p.gk?'K':'',p.st,p.hp|0,p===m.ctrl[p.team]?'C':'',p===m.role[p.team].chase?'R':'',Math.hypot(p.x-m.b.x,p.z-m.b.z).toFixed(1),p.noBall.toFixed(1),p.mad?'M':''].join(' ')).join(' | '),m.b.x,m.b.z,m.b.y);stuck=m.phase==='play'&&!m.b.owner&&Math.hypot(m.b.vx,m.b.vz)<.05?stuck+1:0;maxStuck=Math.max(maxStuck,stuck)}
  if(m.phase!=='over')throw Error('laga tidak selesai');
  return{m,ev,maxStuck:maxStuck/60}}
const shard=+process.argv[2]||0,of=+process.argv[3]||1;
let g=0,c=0,sh=0,on=0,worst=0,job=0;
for(let z=0;z<4;z++)for(let s=0;s<12;s++){if(job++%of!==shard)continue;
  const n=TK.SIZES[z].n,r=play(n,z,0,s%2===1,s%3,(s>>1)%2===0,(z+(s>>1))%4===3?1:0);c++;g+=r.m.score[0]+r.m.score[1];for(const a of r.m.st){sh+=a.shots;on+=a.on}worst=Math.max(worst,r.maxStuck);
  console.log(r.m.free?'TARKAM':'WASIT',n+'org',s%2?'manusia':'cpu',r.m.score.join('-'),'tembak',r.m.st.map(a=>a.shots+'/'+a.on).join(' '),'umpan',r.m.st.map(a=>a.passOk+'/'+a.pass).join(' '),JSON.stringify(r.ev),'diam',r.maxStuck.toFixed(1))}
play(11,3,0,true);play(4,0,0,true);
if(worst>15){console.log('GAGAL bola diam terlalu lama');process.exitCode=1}
console.log(`== bagian ${shard}: laga ${c}, gol ${(g/c).toFixed(2)}, tembakan ${(sh/c).toFixed(1)}, tepat ${(on/c).toFixed(1)}, diam maks ${worst.toFixed(1)} dtk`);
