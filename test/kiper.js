// node test/kiper.js [ulang] : persentase gol tanpa bek, di dalam dan di luar kotak penalti, untuk semua ukuran lapangan
// "jago" = arah ke sudut dan power di zona hijau, "asal" = arah dan power acak
globalThis.window=globalThis;const fs=require('fs'),vm=require('vm'),path=require('path');for(const f of['config','tactics','match'])vm.runInThisContext(fs.readFileSync(path.join(__dirname,'../js/'+f+'.js'),'utf8'),f);
const N=+process.argv[2]||400,rn=(a,b)=>a+Math.random()*(b-a);
for(const size of TK.SIZES.filter((_,i)=>process.argv[3]===undefined||i===+process.argv[3]))for(const jago of[true,false]){const r=[];let bd;for(const e of[-.5,-.15,2,6,11,17]){let gol=0;for(let i=0;i<N;i++){let sv=false;
  const n=size.n,m=new TK.Match({size,surface:TK.surface(size),teams:[TK.TEAMS[i%3],TK.TEAMS[(i+1)%3]],lineups:[0,1].map(t=>TK.tac.preset(TK.TEAMS[(i+t)%3],n,'imbang')),minutes:4,rule:0,level:TK.LEVELS[1],humans:[true,false],emit:e=>{if(e==='save')sv=true}});
  m.phase='play';bd=m.boxD;const q=m.mates(0),p=q[1+i%(n-1)],g=m.gkOf(1),d=e<0?bd*(1+e):bd+e;for(const q of m.p)if(q!==p&&q!==g){q.x=-m.hx+4;q.z=(q.id-7)*3}
  p.x=m.hx-d;p.z=rn(-7,7);p.h=0;m.b.owner=p;m.b.x=p.x+.4;m.b.z=p.z;m.b.last=p;m.ctrl[0]=p;const I={x:0,z:0,...Object.fromEntries(['pass','shoot','lob','punch','jump'].map(k=>[k,{}]))};
  for(let k=0;k<70;k++){m.keeper(g,1/60,m.lvl(g));g.t+=1/60}m.shoot(p,jago?rn(.5,.75):rn(.3,.95),jago?(Math.random()<.5?-1:1)*rn(.75,1):rn(-1,1),false);
  for(let k=0;k<150&&m.phase==='play';k++){p.noBall=9;m.step(1/60,[I,null]);if(sv)break}if(m.phase==='goal')gol++}
  r.push(`${e<0?'dalam':'luar'} ${(e<0?bd*(1+e):bd+e).toFixed(0)}m ${Math.round(gol/N*100)}%`)}
  console.log(size.n+'org',jago?'jago':'asal',r.join(' | '))}
