// node test/lawan.js [laga] : peluang menang orang melawan komputer di baku hantam. Pemain tiruan bereaksi seperti orang: telat, sering asal tekan, jarang menangkis.
globalThis.window=globalThis;const fs=require('fs'),vm=require('vm'),path=require('path');for(const f of['config','tactics','match','fight'])vm.runInThisContext(fs.readFileSync(path.join(__dirname,'../js/'+f+'.js'),'utf8'),f);
const rnd=Math.random,mk=(hp,fis)=>[0,1,2].map(i=>({id:i,name:'P'+i,num:i,hp,fis,spd:.75,club:i})),K=['pass','shoot','lob','through'];
// cps: tekanan tombol per detik, tangkis: peluang menangkis, telat: detik sebelum bereaksi, spesial: ingat memakai tenaga
const ORANG={pemula:{cps:2.6,tangkis:.05,telat:.4,spesial:.25},biasa:{cps:3.6,tangkis:.2,telat:.3,spesial:.6},mahir:{cps:5,tangkis:.45,telat:.22,spesial:.95}};
function orang(q){const I={x:0,z:0,sprint:false};for(const k of K)I[k]={pressed:false};let t=0,cd=0,lihat=0,blk=0,arah=0;return(f,o,dt)=>{for(const k of K)I[k].pressed=false;I.z=0;t-=dt;cd-=dt;blk-=dt;const d=Math.abs(o.x-f.x);
  if(o.st==='atk'&&d<2.4){lihat+=dt;if(lihat>q.telat&&lihat-dt<=q.telat&&rnd()<q.tangkis*2)blk=.35}else lihat=0;
  if(t<=0){t=.25+rnd()*.3;arah=d>1.5?f.dir:rnd()<.12?-f.dir:0}
  I.x=arah;I.sprint=blk>0;if(blk<=0&&cd<=0&&d<1.9+rnd()){cd=(.6+rnd()*.8)/q.cps;const r=rnd();if(f.en>=100&&rnd()<q.spesial)I.through.pressed=true;else if(f.en>=40&&rnd()<q.spesial*.3)I.lob.pressed=true;else if(r<.55)I.pass.pressed=true;else I.shoot.pressed=true}
  return I}}
const N=+process.argv[2]||120;
for(const[nm,q]of Object.entries(ORANG)){const r=[];for(const lv of[0,1,2]){let w=0,T=0,ko=0;for(let i=0;i<N;i++){const F=new TK.Fight({teams:[mk(75,.75),mk(80,.85)],level:lv}),B=orang(q);let k=0;for(;k<60*600&&F.phase!=='done';k++)F.step(1/60,[B(F.f[0],F.f[1],1/60),null]);if(F.phase!=='done')throw Error('tidak selesai');if(F.winSide===0)w++;T+=k/60;ko+=F.sides[1].i}r.push(`${TK.LEVELS[lv].name} ${Math.round(w/N*100)}% (${(ko/N).toFixed(1)} tumbang, ${(T/N).toFixed(0)} dtk)`)}console.log(nm.padEnd(7),r.join(' | '))}
