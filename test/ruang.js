// node test/ruang.js [folder js] [org] : berapa teman yang benar-benar bebas dioper saat tim membawa bola
globalThis.window=globalThis;const fs=require('fs'),vm=require('vm'),path=require('path');const R=process.argv[2]||path.join(__dirname,'../js');for(const f of['config','tactics','match'])vm.runInThisContext(fs.readFileSync(path.join(R,f+'.js'),'utf8'),f);
const T=TK.tac,o=[];for(const n of process.argv[3]?[+process.argv[3]]:[4,5,7,11]){const N=8,si=TK.SIZES.find(s=>s.n>=n);let k=0,a=0,b=0,f=0,sum=0,g=0,ld=0,ln=0;
 for(let i=0;i<N;i++){const m=new TK.Match({size:si,surface:TK.SURFACES[0],teams:[TK.TEAMS[i%3],TK.TEAMS[(i+1)%3]],lineups:[0,1].map(q=>T.preset(TK.TEAMS[(i+q)%3],n,'imbang')),minutes:4,rule:0,level:TK.LEVELS[1],humans:[false,false]});m.coach=()=>{};
  for(let s=0;s<60*720&&m.phase!=='over';s++){m.step(1/60);if(m.phase==='half')m.second();if(m.phase==='goal'&&m.gt>1)m.afterGoal();const p=m.b.owner;if(m.phase!=='play'||!p||p.gk||s%15)continue;const d=m.dir[p.team];let c=0,fw=0;
   for(const q of m.mates(p.team)){if(q===p||q.gk)continue;const l=Math.hypot(q.x-p.x,q.z-p.z);const e=m.near(1-p.team,q.x,q.z),D=e?Math.hypot(e.x-q.x,e.z-q.z):9;ld+=D;ln++;if(l>4&&l<28&&D>3.2&&m.lane(p.x,p.z,q.x,q.z,p.team)>1.4){c++;if((q.x-p.x)*d>1)fw=1}}
   k++;sum+=c;a+=c>0;b+=c>1;f+=fw}g+=m.score[0]+m.score[1]}
 const pc=x=>Math.round(x/k*100)+'%';o.push(`${n}org: ada teman bebas ${pc(a)}, dua atau lebih ${pc(b)}, di depan ${pc(f)}, jarak penjaga ${(ld/ln).toFixed(1)} m, gol ${(g/N).toFixed(1)}`)}
console.log(o.join('\n'));
