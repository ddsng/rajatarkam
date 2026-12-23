// node test/tactics.js seimbang|ekstrem|aturan [ulang] : keseimbangan tiga klub, strategi ekstrem, dan pergantian pemain
globalThis.window=globalThis;const fs=require('fs'),vm=require('vm'),path=require('path'),assert=require('assert');
for(const f of['config','tactics','match'])vm.runInThisContext(fs.readFileSync(path.join(__dirname,'../js/'+f+'.js'),'utf8'),f);
const T=TK.tac,[job='aturan',N=8]=process.argv.slice(2);
function play(a,b,La,Lb,n,opt={}){const m=new TK.Match({size:TK.SIZES.find(s=>s.n>=n),surface:TK.SURFACES[0],teams:[TK.TEAMS[a],TK.TEAMS[b]],lineups:[La,Lb],minutes:4,rule:opt.rule||0,level:TK.LEVELS[1],humans:[false,false],emit:opt.emit});
  if(opt.fix)m.coach=()=>{};for(let i=0;i<60*720&&m.phase!=='over';i++){m.step(1/60);if(m.phase==='half')m.second();if(m.phase==='goal'&&m.gt>1)m.afterGoal()}assert.equal(m.phase,'over');return m}
const sum=(l,r)=>console.log(l,`menang ${r.w}-${r.d}-${r.l}, gol ${(r.a/r.n).toFixed(1)}-${(r.b/r.n).toFixed(1)}, tembakan ${(r.sa/r.n).toFixed(0)}-${(r.sb/r.n).toFixed(0)}, bola ${Math.round(r.p/r.n*100)}%`);
function series(l,a,b,ka,kb,n,opt){const r={w:0,d:0,l:0,a:0,b:0,sa:0,sb:0,p:0,n:0};for(let i=0;i<N;i++){const f=i%2,m=f?play(b,a,T.preset(TK.TEAMS[b],n,kb),T.preset(TK.TEAMS[a],n,ka),n,opt):play(a,b,T.preset(TK.TEAMS[a],n,ka),T.preset(TK.TEAMS[b],n,kb),n,opt),x=m.score[f],y=m.score[1-f];r.n++;r.a+=x;r.b+=y;x>y?r.w++:x<y?r.l++:r.d++;r.sa+=m.st[f].shots;r.sb+=m.st[1-f].shots;r.p+=m.st[f].poss/(m.st[0].poss+m.st[1].poss)}sum(l,r)}
if(job==='seimbang'){const k=+process.argv[4]||0,[a,b]=[[0,1],[1,2],[2,0]][k%3];for(const n of k>2?[11]:[5,7])series(`${TK.TEAMS[a].name} vs ${TK.TEAMS[b].name} ${n}org`,a,b,'imbang','imbang',n)}
if(job==='ekstrem')for(const k of(process.argv[4]||'imbang,serang,tahan,belakang,tengah,depan').split(','))for(const n of process.argv[5]?[+process.argv[5]]:[7,11])series(`${T.PRE[k].n} vs Seimbang ${n}org`,2,2,k,'imbang',n,{fix:true});
if(job==='aturan'){
  for(const t of TK.TEAMS)for(let k=2;k<=10;k++){const F=T.forms(k);assert(F.length>=3);for(const f of F){assert.equal(f.c.reduce((a,b)=>a+b),k);const L=T.fill(t,[1,2,3,4,5,6,7,8,9,10],f.c);assert(T.valid(L,k+1));assert.equal(T.name(L),f.id)}}
  for(const t of TK.TEAMS){assert.equal(t.squad.length,14);assert.equal(new Set(t.squad.map(p=>p.num)).size,14);for(const p of t.squad)for(const s of p.sk)assert(TK.SKILLS[s],s);
    for(let n=4;n<=11;n++)for(const k in T.PRE){let L=T.preset(t,n,k);assert(T.valid(L,n),k+n);for(let i=0;i<60;i++){const l=i*7%3;L=T.resize(t,L,l,i%4?1:-1);assert(T.valid(L,n));const o=T.flat(L)[0];L=T.move(L,o,(l+1)%3);const b=[1,2,3,4,5,6,7,8,9,10].find(x=>T.lineOf(L,x)<0);if(b)L=T.swap(L,o,b);assert(T.valid(L,n))}for(let i=0;i<11;i++)L=T.resize(t,L,2,1);assert.equal(T.name(L),`0-0-${n-1}`)}
    console.log(t.name,'7org',T.preset(t,7,'imbang').map((a,i)=>T.LINES[i]+': '+a.map(x=>t.squad[x].name).join(', ')).join(' | '));}
  const L=[1,0].map(t=>T.preset(TK.TEAMS[t],7,'imbang')),m=new TK.Match({size:TK.SIZES[2],surface:TK.SURFACES[0],teams:[TK.TEAMS[1],TK.TEAMS[0]],lineups:L,minutes:4,rule:0,level:TK.LEVELS[1],humans:[false,false]});
  const bench=()=>[1,2,3,4,5,6,7,8,9,10].filter(x=>T.lineOf(m.lines[0],x)<0),a=T.flat(m.lines[0])[0],b=bench()[0],p=m.p.find(q=>q.team===0&&q.rid===a);p.hp=30;
  assert(m.setLineup(0,T.swap(m.lines[0],a,b)));assert.equal(p.rid,b);assert.equal(p.hp,100);assert(m.setLineup(0,T.swap(m.lines[0],b,a)));assert.equal(p.hp,30);assert.equal(m.subs[0],2);
  for(let i=0;i<3;i++)assert(m.setLineup(0,T.swap(m.lines[0],T.flat(m.lines[0])[0],bench()[0])));assert(!m.setLineup(0,T.swap(m.lines[0],T.flat(m.lines[0])[0],bench()[0])),'jatah habis');
  m.out.push(m.p.find(q=>q.team===0&&!q.gk));m.step(1/60);assert.equal(T.flat(m.lines[0]).length,5);
  const ev={};for(let i=0;i<4;i++)play(i%3,(i+1)%3,T.cpu(TK.TEAMS[i%3],7),T.cpu(TK.TEAMS[(i+1)%3],7),9,{rule:i%2,emit:e=>ev[e]=(ev[e]||0)+1});console.log(JSON.stringify(ev));console.log('ATURAN LULUS')}
