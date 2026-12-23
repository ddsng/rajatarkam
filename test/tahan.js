// node test/tahan.js [bagian jumlah] : berapa lama kiper memegang bola. "diam" = pemain manusia tidak menekan apa pun.
globalThis.window=globalThis;const fs=require('fs'),vm=require('vm');for(const f of['config','tactics','match'])vm.runInThisContext(fs.readFileSync(__dirname+'/../js/'+f+'.js','utf8'),f);
const sh=+process.argv[2]||0,of=+process.argv[3]||1,BT=['pass','shoot','lob','through','punch','jump'];let j=0;
for(const hum of['komputer','diam','lari'])for(const size of TK.SIZES)for(const rule of[0,1]){if(j++%of!==sh)continue;let worst=0,why='',long=0;for(let g=0;g<4;g++){
 const A=TK.TEAMS[g%3],B=TK.TEAMS[(g+1)%3],m=new TK.Match({size,surface:TK.surface(size),shift:true,rain:g%2===1,teams:[A,B],lineups:[TK.tac.cpu(A,size.n),TK.tac.cpu(B,size.n)],minutes:4,rule,level:TK.LEVELS[1],humans:[hum!=='komputer',false]});
 const I={x:0,z:0,sprint:false};for(const k of BT)I[k]={held:false,pressed:false};let c=0,o=null;for(let i=0;i<60*400&&m.phase!=='over';i++){if(hum==='lari'&&i%40===0){const a=Math.random()*6.28;I.x=Math.cos(a);I.z=Math.sin(a)}
  m.step(1/60,[hum==='komputer'?null:I,null]);if(m.phase==='half')m.second();if(m.phase==='goal'&&m.gt>1)m.afterGoal();
  const q=m.b.owner;if(q&&q.gk&&m.phase==='play'){c=q===o?c+1/60:0;if(c>4&&c<4.02)long++;if(c>worst){worst=c;why=[q.team?'cpu':'tim0',q.st,'hold',q.hold.toFixed(1),'caught',!!q.caught,'x',(q.x*m.dir[q.team]+m.hx).toFixed(1),'z',q.z.toFixed(1),'mad',!!q.mad].join(' ')}}else c=0;o=q}}
 console.log((worst>4?'GAGAL ':'ok    ')+hum,size.n+'org',rule?'wasit':'tarkam','terlama',worst.toFixed(1),'dtk, >4 dtk:',long,'x',worst>4?why:'')}
