// node tools/bake.js <pagi|sore|malam|rumput> [folder pratinjau] : memanggang latar menjadi js/bg-<waktu>.js. Butuh puppeteer-core dan Chrome.
const P=require(process.env.PUP||'puppeteer-core'),fs=require('fs'),path=require('path'),[,,k,out]=process.argv,only=process.env.ONLY;
(async()=>{const b=await P.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:'new',protocolTimeout:600000,args:['--allow-file-access-from-files','--use-angle=metal','--disable-gpu-watchdog']});const p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.message));let nlog=0;p.on('console',m=>{if(nlog++<6)console.log(m.text().slice(0,400))});
await p.goto('file://'+path.join(__dirname,'bake.html'));const o={};
for(const n of k==='rumput'?['grass']:(only?[only]:['far','near','crowd'])){const t=Date.now();o[n]=await p.evaluate((n,k)=>bake[n](k),n,k);console.log(k,n,Math.round(o[n].length/1366)+' KB',Date.now()-t+' ms');if(out)fs.writeFileSync(path.join(out,`bg-${k}-${n}.`+(n==='grass'?'jpg':'webp')),Buffer.from(o[n].split(',')[1],'base64'))}
if(!only)fs.writeFileSync(path.join(__dirname,`../js/bg-${k}.js`),`(TK.BG=TK.BG||{}).${k}=${JSON.stringify(o)};\n`);
await Promise.race([b.close(),new Promise(r=>setTimeout(r,2500))]);process.exit(0)})().catch(e=>{console.log('GAGAL',e.message);process.exit(1)});
