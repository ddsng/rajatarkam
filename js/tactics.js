// Strategi: siapa main dan di garis mana. L = [belakang, tengah, depan], isinya id pemain (1 sampai 10). Kiper selalu id 0.
// Dibungkus fungsi, bukan blok { }: di Safari lama, fungsi di dalam blok paling luar tidak bisa melihat const di blok itu
(()=>{
const LINES=['Belakang','Tengah','Depan'];
// pola: k = jumlah pemain lapangan
const PRE={
  imbang:{n:'Seimbang',c:k=>{const b=Math.round(k*.4),f=Math.max(1,Math.round(k*.25));return[b,k-b-f,f]}},
  tahan:{n:'Bertahan',c:k=>{const b=Math.round(k*.6);return[b,k-b-1,1]}},
  serang:{n:'Menyerang',c:k=>{const f=Math.ceil(k*.45),b=Math.max(1,Math.round(k*.25));return[b,k-b-f,f]}},
  belakang:{n:'Semua di belakang',c:k=>[k,0,0]},
  tengah:{n:'Semua di tengah',c:k=>[0,k,0]},
  depan:{n:'Semua di depan',c:k=>[0,0,k]}};
// Pilihan formasi menurut jumlah pemain lapangan. Yang pertama adalah bawaan.
const FORM={
  3:[[1,1,1,'Seimbang','Satu orang di tiap garis.'],[2,0,1,'Serang balik','Bertahan berdua, lalu bola langsung ke depan.'],[1,0,2,'Menyerang','Dua penyerang menekan, belakang tinggal satu.'],[0,2,1,'Kuasai tengah','Unggul di tengah, tapi belakang terbuka.']],
  4:[[2,1,1,'Seimbang','Belakang aman, tengah dan depan terisi.'],[1,2,1,'Berlian','Unggul di tengah, umpan pendek lebih lancar.'],[1,1,2,'Menyerang','Dua penyerang, belakang tinggal satu.'],[3,0,1,'Serang balik','Rapat di belakang, lalu bola langsung ke depan.']],
  6:[[2,2,2,'Seimbang','Rata di semua garis.'],[3,2,1,'Rapat','Tiga bek, lawan susah masuk kotak.'],[2,3,1,'Kuasai tengah','Bola lebih lama dikuasai.'],[2,1,3,'Menyerang','Tiga penyerang, tengah agak kosong.'],[3,1,2,'Serang balik','Tiga bek dan dua penyerang yang siap lari.']],
  10:[[4,3,3,'Lebar','Dua sayap aktif, cocok untuk umpan silang.'],[4,4,2,'Seimbang','Dua baris rapat dan dua penyerang.'],[3,5,2,'Kuasai tengah','Lima orang di tengah.'],[5,4,1,'Rapat','Lima bek, menunggu lawan salah.'],[3,4,3,'Menyerang','Tiga penyerang, belakang agak terbuka.']]};
// Serang balik tersedia untuk berapa pun pemain yang tersisa: separuh bertahan, sedikitnya satu orang menunggu di depan
const counter=k=>{const q=(FORM[k]||[]).find(x=>x[3]==='Serang balik');if(q)return q.slice(0,3);const b=Math.ceil(k/2),f=Math.max(1,Math.round(k*.3));return[b,Math.max(0,k-b-f),Math.min(f,k-b)]};
const forms=k=>[...(FORM[k]||['imbang','tahan','serang'].map((q,i)=>[...PRE[q].c(k),PRE[q].n,['Rata di semua garis.','Lebih banyak pemain di belakang.','Lebih banyak pemain di depan.'][i]])),[...counter(k),'Serang balik','Rapat di belakang, lalu bola langsung ke depan.'],[k,0,0,'Parkir bus','Semua berkumpul di kotak penalti menutupi gawang. Susah kebobolan, susah mencetak gol.'],[0,0,k,'Total attack','Semua mengejar siapa pun yang memegang bola. Kalau lolos, kiper sendirian.']]
  .map(([b,m,f,n,t])=>({c:[b,m,f],id:[b,m,f].join('-'),n,t})).filter((x,i,a)=>a.findIndex(y=>y.id===x.id)===i);
const W=[{kuat:.2,sleding:.3,sundul:.1,gelut:.05},{umpan:.3,paru:.2,gocek:.1,silang:.1},{dingin:.3,geledek:.14,kencang:.22,gocek:.2,sundul:.16}];
const fit=(p,l)=>[p.fis*1.1+p.spd*.3,p.tek*1.3+p.fis*.2,p.spd*.7+p.tek*.6][l]+p.sk.reduce((a,k)=>a+(W[l][k]||0),0)+(p.garis===l?.7:0);
const copy=L=>L.map(a=>[...a]),counts=L=>L.map(a=>a.length),flat=L=>L.flat();
// Bagi pemain ke garis sesuai jumlah c; tiap pemain ditaruh di garis yang paling cocok
function fill(team,ids,c){
  const L=[[],[],[]],left=new Set(ids),av=[0,1,2].map(l=>team.squad.slice(1,11).reduce((a,p)=>a+fit(p,l),0)/10);
  while(L[0].length+L[1].length+L[2].length<c[0]+c[1]+c[2]){let b=null,s=-99;for(const id of left)for(let l=0;l<3;l++)if(L[l].length<c[l]){const v=fit(team.squad[id],l)-av[l];if(v>s){s=v;b=[id,l]}}left.delete(b[0]);L[b[1]].push(b[0])}
  // ASI punya bek sayap dan gelandang sayap tetap: Slamet dan Agus di kiri, Budi dan Asep di kanan
  if(team.id==='asi'){const U=[3,7,1,6,2,9,5,10,8,4];for(const a of L)a.sort((x,y)=>(U.indexOf(x)+1||6)-(U.indexOf(y)+1||6))}
  return L}
// Pemain inti. Cadangan (id 11 ke atas) hanya masuk lewat pergantian.
const ALL=[1,2,3,4,5,6,7,8,9,10];
const preset=(team,n,k,ids=ALL)=>team.id==='asi'&&n===11&&k==='imbang'&&ids===ALL?[[3,1,2,4],[7,6,5,8],[9,10]]:fill(team,ids,PRE[k].c(n-1));
const which=L=>{const c=counts(L).join(),k=flat(L).length;return Object.keys(PRE).find(x=>PRE[x].c(k).join()===c)||''};
const valid=(L,n)=>Array.isArray(L)&&L.length===3&&L.every(Array.isArray)&&flat(L).length===n-1&&new Set(flat(L)).size===n-1&&flat(L).every(i=>Number.isInteger(i)&&i>0&&i<16);
const lineOf=(L,id)=>L.findIndex(a=>a.includes(id));
function move(L,id,to){const f=lineOf(L,id);if(f<0||f===to||to<0||to>2)return L;const R=copy(L);R[f].splice(R[f].indexOf(id),1);R[to].push(id);return R}
// Tukar tempat dua pemain; salah satunya boleh cadangan
const swap=(L,a,b)=>L.map(r=>r.map(i=>i===a?b:i===b?a:i));
// Ubah jumlah pemain di satu garis; yang pindah adalah yang paling cocok
function resize(team,L,l,d){
  if(d>0){const o=[0,1,2].filter(x=>x!==l&&L[x].length).sort((a,b)=>L[b].length-L[a].length||Math.abs(a-1)-Math.abs(b-1));if(!o.length)return L;const s=o[0],id=L[s].reduce((a,b)=>fit(team.squad[b],l)-fit(team.squad[b],s)>fit(team.squad[a],l)-fit(team.squad[a],s)?b:a);return move(L,id,l)}
  if(!L[l].length)return L;const to=l===1?(L[0].length<=L[2].length?0:2):1,id=L[l].reduce((a,b)=>fit(team.squad[b],to)-fit(team.squad[b],l)>fit(team.squad[a],to)-fit(team.squad[a],l)?b:a);return move(L,id,to)}
// Letak dasar di lapangan: u 0..1 dari gawang sendiri, w -.5...5 melebar. Garis yang terlalu padat dibuat dua lapis.
function spots(L){
  const base=L[1].length?[.2,.42,.68]:[.23,.42,.62],r=[];
  L.forEach((a,l)=>a.forEach((id,k)=>{const c=a.length,wide=c===2?.42:c>5?.86:.74;r.push({id,l,u:base[l]+(c>5?(k%2?.075:-.045):c>2&&(k===0||k===c-1)?.04:0),w:c===1?0:(k/(c-1)-.5)*wide})}));return r}
// Formasi ekstrem mengubah perilaku tim: bus = menumpuk di kotak penalti, total = semua mengejar bola
const mode=L=>{const n=flat(L).length;return L[0].length===n?'bus':L[2].length===n?'total':''};
function cpu(team,n){const r=Math.random(),k=r<.55?'imbang':team.id==='kilat'?(r<.9?'serang':'depan'):team.id==='banteng'?(r<.8?'tahan':'serang'):r<.78?'tahan':'serang';return preset(team,n,k)}
TK.tac={LINES,mode,counter,PRE,forms,preset,fill,which,valid,counts,flat,copy,lineOf,move,swap,resize,spots,cpu,name:L=>counts(L).join('-')};
})();
