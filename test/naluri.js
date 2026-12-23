// node test/naluri.js [org] [laga] : tim dengan naluri baru melawan tim yang hanya ikut letak formasi, dan seberapa rapat lawan dijaga
globalThis.window=globalThis;const fs=require('fs'),vm=require('vm'),path=require('path');for(const f of['config','tactics','match'])vm.runInThisContext(fs.readFileSync(path.join(__dirname,'../js/'+f+'.js'),'utf8'),f);
const T=TK.tac,n=+process.argv[2]||7,N=+process.argv[3]||20,w=[0,0,0],g=[0,0],sh=[0,0],jg=[[0,0],[0,0]],be=[[0,0],[0,0]],si=TK.SIZES.find(s=>s.n>=n);let diam=0;
for(let i=0;i<N;i++){const nv=i%2,m=new TK.Match({size:si,surface:TK.SURFACES[0],teams:[TK.TEAMS[i%3],TK.TEAMS[i%3]],lineups:[0,1].map(()=>T.preset(TK.TEAMS[i%3],n,'imbang')),minutes:4,rule:0,level:TK.LEVELS[1],humans:[false,false]});m.coach=()=>{};m.dropT=1e9;m.naif=nv;let k=0;
  for(let s=0;s<60*720&&m.phase!=='over';s++){m.step(1/60);if(m.phase==='half')m.second();if(m.phase==='goal'&&m.gt>1)m.afterGoal();diam=Math.max(diam,m.still||0);
    const o=m.b.owner;if(m.phase==='play'&&o&&!o.gk&&++k%20===0){const t=1-o.team,d=m.dir[t],c=+(t===nv);
      for(const q of m.mates(o.team))if(!q.gk&&q!==o&&q.x*d<-m.hx*.25){jg[c][1]++;if(m.mates(t).some(p=>!p.gk&&Math.hypot(p.x-q.x,p.z-q.z)<3.5&&(p.x-q.x)*d<.8))jg[c][0]++}
      const a=+(o.team===nv);for(const q of m.mates(o.team))if(!q.gk&&q!==o){be[a][1]++;const f=m.near(t,q.x,q.z);if(Math.hypot(f.x-q.x,f.z-q.z)>3&&m.lane(o.x,o.z,q.x,q.z,o.team)>1.3)be[a][0]++}}}
  const a=m.score[1-nv],b=m.score[nv];g[0]+=a;g[1]+=b;w[a>b?0:a===b?1:2]++;sh[0]+=m.st[1-nv].shots;sh[1]+=m.st[nv].shots}
const pc=a=>Math.round(a[0]/a[1]*100)+'%';console.log(`${n}org naluri vs formasi: menang ${w.join('-')}, gol ${(g[0]/N).toFixed(1)}-${(g[1]/N).toFixed(1)}, tembakan ${(sh[0]/N).toFixed(0)}-${(sh[1]/N).toFixed(0)}, lawan terjaga ${pc(jg[0])} vs ${pc(jg[1])}, teman bebas dioper ${pc(be[0])} vs ${pc(be[1])}, diam ${diam.toFixed(1)}`);
