// Tembakan langsung (first time): umpan datar ke teman, Shoot ditekan sebelum bola sampai. node test/langsung.js [folder game]
globalThis.window=globalThis;const fs=require('fs'),vm=require('vm'),R=(process.argv[2]||__dirname+'/..')+'/js/';for(const f of['config','tactics','match'])vm.runInThisContext(fs.readFileSync(R+f+'.js','utf8'),f);const T=TK.tac;
let sd=7;Math.random=()=>{sd=sd+0x6D2B79F5|0;let t=Math.imul(sd^sd>>>15,1|sd);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const mk=()=>{const size=TK.SIZES[3],f=t=>T.fill(TK.TEAMS[t],[1,2,3,4,5,6,7,8,9,10],T.PRE.imbang.c(size.n-1)),m=new TK.Match({size,surface:TK.surface(size),teams:[TK.TEAMS[0],TK.TEAMS[1]],lineups:[f(0),f(1)],minutes:4,rule:0,level:TK.LEVELS[1],humans:[true,false]});m.coach=()=>{};return m};
const EV=['pass','shoot','lob','through','skill2','skill3','jump'];let semua=0,kena=0;
// tekan: detik setelah umpan ditekan; tahan: lama menahan Shoot; stik: arah setelah mengumpan
function uji(jarak,tekan,tahan,stik,jaga){let n=0,ok=0,j=0,gol=0,arah=0;const ap={};
  for(let g=0;g<40;g++){const m=mk();m.phase='play';m.dropT=1e9;m.items=[];const d=m.dir[0],M=m.mates(0).filter(p=>!p.gk),a=M[8],c=M[9],s=g%2?1:-1;for(const q of m.p)if(q!==a&&q!==c&&!q.gk){q.x=-d*m.hx*.6+q.id%5;q.z=(q.id*3)%40-20}
    c.x=d*(m.hx-15);c.z=s*3;a.x=c.x-d*jarak*.6;a.z=c.z+s*jarak*.8;a.h=Math.atan2(c.z-a.z,c.x-a.x);if(jaga){const e=m.mates(1).filter(p=>!p.gk)[0];e.x=c.x+d*2.2;e.z=c.z-s*.5}for(const p of[a,c])m.set(p,'run');m.b.x=a.x;m.b.z=a.z;m.own(a);m.ctrl[0]=a;
    const I={x:0,z:0,sprint:false};for(const k of EV)I[k]={held:false,pressed:false,released:false};let ow=-1,sh=-1;const s0=m.st[0].shots,ax=c.x-a.x,az=c.z-a.z,l=Math.hypot(ax,az);
    for(let i=0;i<240&&sh<0;i++){const t=i/60,q=(k,h)=>{I[k].pressed=h&&!I[k].held;I[k].held=h};q('pass',t<.08);q('shoot',t>=tekan&&t<tekan+tahan);if(t<.15){I.x=ax/l;I.z=az/l}else if(stik){I.x=d*.8;I.z=-s*.6}else I.x=I.z=0;m.step(1/60,[I,null]);if(ow<0&&m.b.owner&&m.b.owner!==a)ow=m.b.owner.team?-2:i;if(ow===-2)break;if(m.st[0].shots>s0)sh=i}
    n++;if(sh>=0&&(ow<0||(sh-ow)/60<=.35)){ok++;j+=ow<0?0:(sh-ow)/60;if(stik&&Math.sign(m.b.vz)===-s)arah++;for(let i=0;i<100&&m.phase!=='goal';i++)m.step(1/60,[I,null]);if(m.phase==='goal')gol++}else{const k=ow===-2?'direbut':sh<0?'tidak menembak':'telat';ap[k]=(ap[k]||0)+1}}
  semua+=n;kena+=ok;console.log(`umpan ${jarak} m, tekan ${tekan.toFixed(2)}, tahan ${tahan.toFixed(2)}, stik ${stik?'ke gawang':'diam     '}${jaga?', dijaga':''}: langsung ${String(Math.round(ok/n*100)).padStart(3)}% jeda ${(ok?j/ok:0).toFixed(2)} gol ${Math.round(gol/n*100)}%`,JSON.stringify(ap))}
for(const stik of[0,1])for(const[J,X]of[[10,[.03,.2,.4]],[20,[.03,.4,.75]],[32,[.1,.6,1.1]]])for(const t of X)for(const h of[.1,.3,.55])uji(J,t,h,stik,0);
for(const h of[.1,.3])uji(14,.4,h,1,1);
console.log('SEMUA',Math.round(kena/semua*100)+'%');if(kena/semua<.85)process.exitCode=1;
