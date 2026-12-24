// Kampung di sekitar lapangan: rumah, warung, gerobak, pohon tropis, dan warga, semuanya benda 3D.
// Semua digabung jadi beberapa benda besar. Goyangan daun, jemuran, dan gerak badan warga dihitung kartu grafis.
{
const T=THREE,C=h=>new T.Color(h),PI=Math.PI;
let seed=11;const sr=(a=1,b)=>{seed=(seed*16807)%2147483647;const r=seed/2147483647;return b===undefined?r*a:a+r*(b-a)},ap=a=>a[Math.floor(sr(a.length))];
// Perakit bentuk. gk: ayunan, kibaran, fase. Untuk warga ditambah sendi (sh), sumbu putar (ax), dan irama (ph).
class Rakit{
  constructor(warga){this.w=warga;this.p=[];this.n=[];this.c=[];this.k=[];this.sh=[];this.ax=[];this.ph=[];this.lampu=[];this.sg=[];this.sv=[];this.f=0;this.ir=[0,0];this.at(0,0)}
  at(x,z,ry=0,s=1,y=0){this.q=new T.Quaternion().setFromEuler(new T.Euler(0,ry,0));this.B=new T.Matrix4().compose(new T.Vector3(x,y,z),this.q,new T.Vector3(s,s,s));this.f=sr(6.28);return this}
  // o.g: fungsi goyangan, o.t: warna di bagian atas, o.s: sendi [pangkal, sumbu]
  put(P,color,o={}){
    const c=C(color),t=o.t&&C(o.t),e=new T.Vector3(),a=[new T.Vector3(),new T.Vector3(),new T.Vector3()],u=new T.Vector3(),v=new T.Vector3();let y0=1e9,y1=-1e9;if(t)for(let i=1;i<P.length;i+=3){y0=Math.min(y0,P[i]);y1=Math.max(y1,P[i])}
    let S,A;if(o.s){S=new T.Vector3(...o.s[0]).applyMatrix4(this.B);A=new T.Vector3(...o.s[1]).applyQuaternion(this.q)}
    for(let i=0;i<P.length;i+=9){for(let j=0;j<3;j++)a[j].set(P[i+j*3],P[i+j*3+1],P[i+j*3+2]).applyMatrix4(this.B);u.subVectors(a[1],a[0]);v.subVectors(a[2],a[0]);e.crossVectors(u,v).normalize();if(o.up&&e.y<0)e.negate();
      for(let j=0;j<3;j++){const x=P[i+j*3],y=P[i+j*3+1],z=P[i+j*3+2],g=o.g?o.g(x,y,z):[0,0],q=t?c.clone().lerp(t,(y-y0)/(y1-y0||1)):c;this.p.push(a[j].x,a[j].y,a[j].z);this.n.push(e.x,e.y,e.z);this.c.push(q.r,q.g,q.b);
        if(this.w){this.sh.push(...(S?[S.x,S.y,S.z]:[0,0,0]));this.ax.push(...(A?[A.x,A.y,A.z]:[0,0,0]));this.ph.push(...this.ir)}else this.k.push(g[0],g[1],this.f)}}
    return this}
  add(g,color,pos=[0,0,0],rot=[0,0,0],scl=[1,1,1],o){const q=g.index?g.toNonIndexed():g;q.applyMatrix4(new T.Matrix4().compose(new T.Vector3(...pos),new T.Quaternion().setFromEuler(new T.Euler(...rot)),new T.Vector3(...scl)));if(o&&o.b){const a=q.attributes.position;for(let i=0;i<a.count;i++){const x=a.getX(i),y=a.getY(i),z=a.getZ(i),r=1+o.b*Math.sin(x*5.1+y*7.3+z*3.7);a.setXYZ(i,pos[0]+(x-pos[0])*r,pos[1]+(y-pos[1])*r,pos[2]+(z-pos[2])*r)}}this.put(q.attributes.position.array,color,o);g.dispose();q.dispose();return this}
  box(w,h,d,c,p,r,o){return this.add(new T.BoxGeometry(w,h,d),c,p,r,undefined,o)}
  cyl(a,b,h,n,c,p,r,o){return this.add(new T.CylinderGeometry(a,b,h,n),c,p,r,undefined,o)}
  // Tabung tanpa tutup untuk lengan, kaki, dan tiang yang ujungnya tidak terlihat
  pipa(a,b,h,n,c,p,r,o){return this.add(new T.CylinderGeometry(a,b,h,n,1,true),c,p,r,undefined,o)}
  bola(r,c,p,s,o){return this.add(new T.SphereGeometry(r,8,6),c,p,undefined,s,o)}
  ico(r,c,p,s,d=0,o){return this.add(new T.IcosahedronGeometry(r,d),c,p,undefined,s,o)}
  // Tulisan di papan warung dan gerobak: baris ke-i pada satu gambar bersama
  sign(i,w,h,x,y,z){const v=[[-w/2,-h/2],[w/2,-h/2],[w/2,h/2],[-w/2,-h/2],[w/2,h/2],[-w/2,h/2]];for(const[a,b]of v){const q=new T.Vector3(x+a,y+b,z).applyMatrix4(this.B);this.sg.push(q.x,q.y,q.z);this.sv.push(a>0?1:0,1-(i+(b>0?.04:.96))/8)}return this}
  lamp(x,y,z){const q=new T.Vector3(x,y,z).applyMatrix4(this.B);this.lampu.push(q.x,q.y,q.z);return this}
  // Dibagi per petak supaya petak di luar layar tidak ikut digambar
  petak(w=30){const m={},P=this.p;for(let i=0;i<P.length;i+=9){const k=Math.round((P[i]+P[i+3]+P[i+6])/3/w)+'/'+Math.round((P[i+2]+P[i+5]+P[i+8])/3/w/1.6);(m[k]=m[k]||[]).push(i/9)}
    return Object.values(m).map(L=>{const r=new Rakit(this.w);for(const[n,d]of this.w?[['p',9],['n',9],['c',9],['sh',9],['ax',9],['ph',6]]:[['p',9],['n',9],['c',9],['k',9]]){const a=new Float32Array(L.length*d),s=this[n];L.forEach((t,j)=>{for(let q=0;q<d;q++)a[j*d+q]=s[t*d+q]});r[n]=a}const g=r.geo();g.computeBoundingSphere();g.boundingSphere.radius+=1.5;return g})}
  geo(){const g=new T.BufferGeometry(),s=(n,a,k)=>g.setAttribute(n,new T.Float32BufferAttribute(a,k));s('position',this.p,3);s('normal',this.n,3);s('color',this.c,3);if(this.w){s('sh',this.sh,3);s('ax',this.ax,3);s('ph',this.ph,2)}else s('gk',this.k,3);return g}
}
// ---------- pohon tropis ----------
const ayun=(h,k)=>(x,y)=>[k*Math.pow(Math.max(0,y)/h,2),0];
function batang(R,h,lean,r0,r1,c,k){const P=[],n=6,m=6,pt=(i,j)=>{const t=i/n,a=j/m*2*PI,r=r0+(r1-r0)*t;return[lean*t*t+Math.cos(a)*r,h*t,Math.sin(a)*r]};for(let i=0;i<n;i++)for(let j=0;j<m;j++){const a=pt(i,j),b=pt(i,j+1),d=pt(i+1,j),e=pt(i+1,j+1);P.push(...a,...d,...b,...b,...d,...e)}R.put(P,c[0],{t:c[1],g:ayun(h,k)})}
// Pelepah kelapa: tulang melengkung dengan helai daun di dua sisinya
function kelapa(R,x,z,h,jauh=0,s=1){
  R.at(x,z,sr(6.28),s);const lean=sr(-1.5,1.5),K=.8*h/8;batang(R,h,lean,.24,.13,['#8a7355','#a8926e'],K);const n=jauh?9:12,H=jauh?6:9;
  for(let i=0;i<n;i++){const low=i%3===0,a=i/n*2*PI+sr(.3),L=sr(2.7,3.4),up=low?.25:sr(.9,1.5),dr=low?2.6:sr(2,2.6),ca=Math.cos(a),sa=Math.sin(a),S=t=>[lean+ca*L*t*(1-.12*t),h+up*t*1.6-dr*t*t,sa*L*t*(1-.12*t)],P=[],Q=[];
    for(let j=1;j<=H;j++){const t=j/(H+.4),b=S(t-(jauh?.07:.045)),e=S(t+(jauh?.075:.05)),l=(jauh?.95:.78)*(1-Math.abs(t-.42)*.95),m=S(Math.min(1.08,t+.1));for(const d of[-1,1])P.push(...b,...e,m[0]-sa*l*d,m[1]-.34*l-.1,m[2]+ca*l*d)}
    for(let j=0;j<4;j++){const b=S(j/4),e=S((j+1)/4),w=.045*(1-j/5);Q.push(b[0]-sa*w,b[1]+.02,b[2]+ca*w,b[0]+sa*w,b[1]+.02,b[2]-ca*w,...e)}
    const g=(X,Y,Z)=>[K,.42*Math.hypot(X-lean,Z)/L];R.put(P,low?'#7d8a3c':ap(['#3f7d33','#4c8f38','#5a9c3e']),{g,up:1,t:low?'#93943f':'#79b64a'});R.put(Q,'#a7b457',{g,up:1})}
  if(!jauh)for(let i=0;i<4;i++){const a=i*1.6;R.ico(.19,i%2?'#7c8f34':'#b08a3a',[lean+Math.cos(a)*.27,h-.22,Math.sin(a)*.27],undefined,0,{g:()=>[K,0]})}}
function pisang(R,x,z,s=1){
  R.at(x,z,sr(6.28),s);const h=1.7;R.cyl(.1,.17,h,6,'#8fa04c',[0,h/2,0],undefined,{t:'#a9bd5a',g:ayun(h,.05)});
  for(let i=0;i<8;i++){const a=i/8*2*PI+sr(.4),L=sr(1.6,2.2),up=sr(1.3,2),dr=sr(1.1,1.9),ca=Math.cos(a),sa=Math.sin(a),S=t=>[ca*L*t,h-.1+up*t*1.3-dr*t*t,sa*L*t],P=[],n=5;
    for(let j=0;j<n;j++){const t=j/n,u=(j+1)/n,b=S(t),e=S(u),w0=.36*Math.sin(PI*Math.min(1,t+.04)),w1=.36*Math.sin(PI*Math.min(1,u+.02));for(const d of[-1,1]){const p=[b[0]-sa*w0*d,b[1]+w0*.35,b[2]+ca*w0*d],q=[e[0]-sa*w1*d,e[1]+w1*.35,e[2]+ca*w1*d];P.push(...b,...e,...p,...p,...e,...q)}}
    R.put(P,ap(['#4f9a3a','#62ab42','#478c37']),{up:1,t:'#93cc55',g:(X,Y,Z)=>[.07*Math.min(1,Math.max(0,Y)),.36*Math.hypot(X,Z)/L]})}}
function rindang(R,x,z,s=1,c=['#2f6a2c','#5c9a3c'],jauh=0){
  R.at(x,z,sr(6.28),s);const h=2.6,g=(X,Y)=>[.42*Math.pow(Math.max(0,Y)/5,1.5),Y>2?.1:0];R.cyl(.17,.3,h,6,'#6f5a41',[0,h/2,0],undefined,{g});R.cyl(.08,.14,1.5,5,'#6f5a41',[.45,2.7,.1],[0,0,-.7],{g});
  for(const[a,b,d,r]of[[0,4.3,0,1.55],[1.25,3.55,.3,1.15],[-1.2,3.65,-.2,1.2],[.2,3.5,1.15,1.1],[-.2,3.6,-1.2,1.1],[.5,5.1,-.2,1]])if(!jauh||r>1.15)R.ico(jauh?r*1.15*sr(.9,1.1):r*sr(.9,1.1),c[0],[a,b,d],[1,.82,1],1,{t:c[1],b:.07,g})}
function bambu(R,x,z,s=1){R.at(x,z,sr(6.28),s);for(let i=0;i<9;i++){const a=i*.7,h=sr(5.5,8),lx=Math.cos(a)*sr(.8,2),lz=Math.sin(a)*sr(.8,2),S=t=>[Math.cos(a)*.25+lx*t*t,h*t,Math.sin(a)*.25+lz*t*t],P=[],D=[],g=(X,Y)=>[1.1*Math.pow(Math.max(0,Y)/7,2),.14*Y/7];
    for(let j=0;j<4;j++){const b=S(j/4),e=S((j+1)/4),w=.05;P.push(b[0]-w,b[1],b[2],b[0]+w,b[1],b[2],e[0]+w,e[1],e[2],b[0]-w,b[1],b[2],e[0]+w,e[1],e[2],e[0]-w,e[1],e[2])}
    for(let j=0;j<11;j++){const b=S(.35+j*.062),q=sr(6.28),l=sr(.5,.95);D.push(b[0],b[1]+.08,b[2],b[0],b[1]-.08,b[2],b[0]+Math.cos(q)*l,b[1]-l*.55,b[2]+Math.sin(q)*l)}R.put(P,'#9aa648',{g});R.put(D,ap(['#5f9440','#78ab4a']),{g,up:1})}}
const semak=(R,x,z,s=1,c)=>{R.at(x,z,sr(6.28),s);const q=c||ap(['#3f7a33','#568f3a','#8c3f3a','#6d9a3c']);for(let i=0;i<3;i++)R.ico(sr(.35,.55),q,[sr(-.5,.5),.32,sr(-.3,.3)],[1,.8,1],0,{t:'#8cc04c',b:.08,g:(X,Y)=>[.14*Y,.05]})};
// ---------- bangunan ----------
// Atap bertingkat baris genteng. rx: setengah panjang bubungan; sama dengan A berarti atap pelana
function atap(R,A,B,rx,y,h,n,c,c2){for(let i=0;i<n;i++){const t=i/n,u=(i+1)/n,o=.07,a0=A+(rx-A)*t+(rx<A?o:.05),a1=A+(rx-A)*u,b0=B*(1-t)+o,b1=B*(1-u),y0=y+h*t-.03,y1=y+h*u+.03,P=[];
    for(const d of[-1,1]){P.push(-a0*d,y0,b0*d,a0*d,y0,b0*d,a1*d,y1,b1*d,-a0*d,y0,b0*d,a1*d,y1,b1*d,-a1*d,y1,b1*d);if(rx<A)P.push(a0*d,y0,b0*d,a0*d,y0,-b0*d,a1*d,y1,-b1*d,a0*d,y0,b0*d,a1*d,y1,-b1*d,a1*d,y1,b1*d)}R.put(P,i%2?c:c2,{up:1})}
  R.box(rx*2+.2,.14,.2,c2,[0,y+h,0])}
function jendela(R,L,x,y,z,w,h,night){R.box(w+.16,h+.16,.06,'#f3ead6',[x,y,z]);(night?L:R).box(w,h,.08,night?'#ffcf7a':'#3c5560',[x,y,z+.01]);R.box(.05,h,.1,'#f3ead6',[x,y,z+.01]);for(const d of[-1,1])R.box(w*.5,h+.05,.05,'#6d8f86',[x+d*(w*.5+w*.27),y,z+.05],[0,d*-.35,0])}
function rumah(R,L,x,z,ry,night,j){
  const dw=['#ecdcb8','#7fb8a6','#dc9f8c','#efe8d6','#b3c98a','#7fb0cc','#e8c36a'][(j*3+1)%7],W=j%3===1?6.6:8,D=5.4,kayu=j%3===1,H=2.8,gt=[['#b4543a','#a04630'],['#96604a','#84523e'],['#c0673f','#aa5534'],['#8d4a3c','#7b3e32']][j%4];L.at(x,z,ry);R.at(x,z,ry);
  R.box(W+.7,.3,D+2.6,'#b9b3a4',[0,.15,.9]);
  if(kayu){R.box(W,H,D,'#9b7148',[0,H/2+.2,0]);for(let i=0;i<=11;i++)R.box(.07,H,.05,'#7d5836',[-W/2+i*W/11,H/2+.2,D/2+.02])}else{R.box(W,H,D,dw,[0,H/2+.2,0]);R.box(W+.04,.75,D+.04,'#8b8577',[0,.6,0])}
  R.box(1.05,2.1,.1,'#6b4527',[0,1.3,D/2+.03]);R.box(.06,2.1,.13,'#4f321b',[0,1.3,D/2+.03]);for(const d of[-1,1])jendela(R,L,d*W*.31,1.75,D/2+.02,.95,1,night);
  if(j%3===2)atap(R,W/2+.7,D/2+.75,W*.2,H+.2,1.9,6,...gt);else{atap(R,W/2+.55,D/2+.7,W/2+.55,H+.2,kayu?1.35:1.8,6,...(kayu?['#a9785a','#94a0a4']:gt));const h=kayu?1.35:1.8,P=[];for(const d of[-1,1])P.push(d*W/2,H+.2,D/2,d*W/2,H+.2,-D/2,d*W/2,H+.2+h*.86,0);R.put(P,kayu?'#8a6340':dw)}
  // teras: tiang dan atap depan yang landai
  const y=H+.12,z0=D/2+.45,z1=D/2+2.2,a=W/2+.35;for(let i=0;i<3;i++){const u=i/3,v=(i+1)/3,q=[z0+(z1-z0)*u,z0+(z1-z0)*v+.05],s=[y-.62*u,y-.62*v];R.put([-a,s[0],q[0],-a,s[1],q[1],a,s[1],q[1],-a,s[0],q[0],a,s[1],q[1],a,s[0],q[0]],i%2?gt[0]:gt[1],{up:1})}
  for(const d of[-1,-.36,.36,1])R.cyl(.07,.08,2.4,6,kayu?'#6b4a2c':'#f1ead8',[d*(W/2),1.3,z1-.15]);R.box(1.5,.09,.42,'#8d6238',[W*.3,.75,D/2+.8]);for(const d of[-.6,.6])R.box(.08,.42,.36,'#6b4a2c',[W*.3+d,.52,D/2+.8]);
  R.cyl(.2,.15,.32,7,'#b5603c',[-W*.42,.46,z1-.4]).ico(.34,'#4c8f38',[-W*.42,.9,z1-.4],undefined,0,{t:'#8cc04c',g:()=>[.02,.02]});R.lamp(0,2.35,z1-.3)}
function jemuran(R,x,z,ry,w=4.5){R.at(x,z,ry);for(const d of[-1,1])R.cyl(.04,.05,2,5,'#a98a55',[d*w/2,1,0]);R.box(w,.02,.02,'#e8e4d8',[0,1.92,0]);const cs=['#e9e4d6','#4f86b8','#c9524a','#e6b84a','#6aa874','#b487b8'];for(let i=0;i<6;i++){const X=-w/2+.5+i*(w-.7)/6,q=new T.PlaneGeometry(.56,i%3===1?1.05:.75,2,4),h=i%3===1?1.05:.75;q.translate(X+.1,1.92-h/2,0);R.put(q.toNonIndexed().attributes.position.array,cs[(i+Math.floor(sr(6)))%6],{up:0,g:(a,y)=>[0,.55*(1.92-y)]})}}
function kain(R,w,h,y,z,cs,k=.12){const n=Math.round(w/.5);for(let i=0;i<n;i++){const q=new T.PlaneGeometry(w/n,h,1,3);q.translate(-w/2+(i+.5)*w/n,y-h/2,z);R.put(q.toNonIndexed().attributes.position.array,cs[i%2],{g:(a,b)=>[0,k*(y-b)/h]})}}
function warung(R,L,x,z,ry,night,j){
  R.at(x,z,ry);L.at(x,z,ry);const W=5.4,D=3,cs=[['#d8483c','#f6efe0'],['#2f8f6b','#f6efe0'],['#e0a52e','#f6efe0']][j%3];
  R.box(W+.3,.16,D+1.6,'#a99a80',[0,.08,.5]);R.box(W,2.4,.1,'#a67c4e',[0,1.35,-D/2]);for(const d of[-1,1])R.box(.1,2.4,D*.8,'#96703f',[d*W/2,1.35,-.3]);for(let i=0;i<=9;i++)R.box(.05,2.4,.04,'#86602f',[-W/2+i*W/9,1.35,-D/2+.07]);
  for(const d of[-1,1])for(const e of[-1,1])R.pipa(.06,.07,2.75+(e<0?.45:0),6,'#8a6a3a',[d*(W/2+.02),1.4+(e<0?.2:0),e*D/2]);
  // atap seng miring dan terpal bergaris di depannya
  for(let i=0;i<8;i++){const a=-W/2-.35+i*(W+.7)/8,b=a+(W+.7)/8;R.put([a,3.2,-D/2-.3,a,2.72,D/2+.25,b,2.72,D/2+.25,a,3.2,-D/2-.3,b,2.72,D/2+.25,b,3.2,-D/2-.3],i%2?'#9aa4a8':'#b0774e',{up:1})}
  {const n=11,y0=2.7,y1=2.25,z0=D/2+.2,z1=D/2+1.25;for(let i=0;i<n;i++){const a=-W/2-.3+i*(W+.6)/n,b=a+(W+.6)/n;R.put([a,y0,z0,a,y1,z1,b,y1,z1,a,y0,z0,b,y1,z1,b,y0,z0],cs[i%2],{up:1,g:(X,Y,Z)=>[0,.05*(Z-z0)]})}for(const d of[-1,1])R.cyl(.035,.04,2.2,5,'#8a6a3a',[d*W/2,1.1,z1-.05])}R.at(x,z,ry);kain(R,W+.6,.3,2.26,D/2+1.25,cs,.2);
  // meja jualan: stoples, gelas, buah, dan jajanan renteng yang bergoyang
  R.box(W-.5,.95,.6,'#b98a55',[0,.6,D/2-.2]).box(W-.3,.07,.78,'#d9b27a',[0,1.1,D/2-.2]);const js=['#e6b84a','#c9524a','#f2e3b4','#7fae4a','#d98a3a','#b9dbe4'];for(let i=0;i<8;i++){const X=-W/2+.6+i*.6;R.pipa(.12,.12,.28,6,js[i%6],[X,1.28,D/2-.2]).cyl(.09,.1,.05,7,'#d63b36',[X,1.44,D/2-.2])}
  for(let i=0;i<9;i++){const X=-W/2+.45+i*.56;for(let k=0;k<3;k++)R.box(.2,.2,.03,js[(i+k)%6],[X,2.35-k*.23,D/2-.05],undefined,{g:(a,y)=>[.05*(2.5-y),.03]})}
  for(const e of[.62])R.box(W-1,.08,.34,'#a5743f',[0,.52,D/2+e]).box(.08,.4,.3,'#7d5630',[-W/2+.9,.32,D/2+e]).box(.08,.4,.3,'#7d5630',[W/2-.9,.32,D/2+e]);
  R.box(2.7,.55,.06,'#7d5630',[0,3.18,D/2+.1]).sign(j%3,2.6,.47,0,3.18,D/2+.14);if(night)L.box(W-.4,.9,.04,'#ffc870',[0,1.9,-D/2+.12]);R.lamp(-1.2,2.4,D/2+.4).lamp(1.2,2.4,D/2+.4)}
function gerobak(R,j,diam=true){ // memakai letak R yang sudah ditentukan
  const c=['#2f86c4','#2c9a63','#c8402f','#e2a21f'][j%4];R.box(1.7,.75,.8,c,[0,.85,0]).box(1.74,.1,.84,'#f3ead6',[0,1.25,0]).box(1.1,.6,.62,'#cfe6ee',[-.2,1.6,0]).box(1.16,.06,.7,'#f3ead6',[-.2,1.92,0]);for(const z of[-.36,.36])for(const x of[-.78,.42])R.box(.05,.75,.05,'#f3ead6',[x,1.6,z]);
  for(let i=0;i<4;i++)R.ico(.1,['#d9a45a','#f1d9a0','#b97a44','#7fae4a'][(i+j)%4],[-.6+i*.27,1.4,.2]);R.cyl(.16,.18,.36,8,'#a9b2b8',[.62,1.48,.05]).cyl(.17,.17,.04,8,'#8b9499',[.62,1.68,.05]);
  for(const z of[-.44,.44])R.cyl(.36,.36,.06,12,'#2a2622',[-.35,.36,z],[PI/2,0,0]).cyl(.1,.1,.08,8,'#c9c2b4',[-.35,.36,z],[PI/2,0,0]);for(const z of[-.3,.3])R.box(.75,.06,.06,'#8d6238',[1.15,1.12,z]);if(diam)R.box(.07,.5,.07,'#8d6238',[.7,.25,.3]).box(.07,.5,.07,'#8d6238',[.7,.25,-.3]);
  R.sign(3+j%4,1.5,.42,0,.88,.41);
  if(j%2){R.cyl(.03,.03,1.5,5,'#8b8f94',[0,2.6,0]);const n=10,P=[[],[]];for(let i=0;i<n;i++){const a=i/n*2*PI,b=(i+1)/n*2*PI,r=1.35;P[i%2].push(0,3.5,0,Math.cos(a)*r,2.98,Math.sin(a)*r,Math.cos(b)*r,2.98,Math.sin(b)*r)}R.put(P[0],c,{up:1}).put(P[1],'#f6efe0',{up:1})}
  else{for(const x of[-.85,.85])R.box(.05,1.2,.05,'#8d6238',[x,1.9,-.36]).box(.05,1.2,.05,'#8d6238',[x,1.9,.36]);R.box(2.1,.08,1.25,c,[0,2.52,0],[.07,0,0]).box(2.14,.05,.12,'#f3ead6',[0,2.46,.62])}R.lamp(0,2.35,.4)}
// ---------- warga ----------
const KULIT=['#c98f62','#a86f45','#8f5a38','#d9a577','#b57d50'],BAJU=['#c9443c','#2f6fb0','#e8dfc8','#3f8f62','#e0a93a','#7a5a9a','#3b4250','#d98aa0','#5aa6a0','#f2f2ec','#8a4b3a'],BAWAH=['#3a4458','#5a4634','#27303c','#7a6a4c','#4a5a3c'];
// Menghadap +z. o: baju, tp (0 laki-laki, 1 kerudung, 2 caping, 3 peci, 4 anak), duduk, jalan, kipas
function orang(R,x,z,ry,o={}){
  const tp=o.tp===undefined?ap([0,0,1,0,4,0,3,0,2,1,0,4]):o.tp,s=(tp===4?.68:1)*sr(.94,1.05),kl=ap(KULIT),bj=o.baju||ap(BAJU),bw=ap(BAWAH),f=o.f===undefined?sr(6.28):o.f;R.at(x,z,ry,s,o.y||0);R.ir=o.jalan?[f,-o.jalan]:o.duduk?[f,.12]:[f,sr(.5,1)];const J=o.duduk?-.42:0,ln=o.jalan?.5:0;
  if(o.duduk)for(const d of[-1,1])R.box(.15,.15,.46,bw,[d*.11,.47,.22]).box(.13,.42,.13,o.duduk>1?bw:kl,[d*.11,.22,.42]).box(.13,.08,.24,'#3b2a20',[d*.11,.04,.48]);
  else if(tp===1||tp===3&&!o.jalan&&sr()<.6){R.pipa(.19,.25,.82,8,tp===1?ap(BAJU):ap(['#5a3f7a','#3f6a5a','#8a3f3a']),[0,.47,0]);for(const d of[-1,1])R.box(.1,.08,.22,'#3b2a20',[d*.09,.04,.06])}
  else for(const d of[-1,1]){const q={s:[[d*.1,.86,0],[ln*d,0,0]]};R.pipa(.085,.07,.5,5,bw,[d*.1,.63,0],undefined,q).pipa(.06,.05,.36,5,tp===4||sr()<.5?kl:bw,[d*.1,.22,0],undefined,q).box(.1,.08,.23,'#3b2a20',[d*.1,.04,.05],undefined,q)}
  R.pipa(.17,.19,.6,8,bj,[0,1.12+J,0],undefined,undefined);R.cyl(.2,.17,.12,8,bj,[0,1.44+J,0]);
  for(const d of[-1,1]){const a=o.setang?0:o.jalan?(o.dorong?0:.55*-d):o.kipas?(d>0?.55:0):sr()<.75?1:.5,q={s:[[d*.22,1.44+J,0],[o.jalan||o.kipas?a:-a,0,d*(o.jalan||o.kipas?0:.12)]]};
    if(o.dorong||o.kipas&&d>0||o.setang){R.pipa(.05,.045,.52,5,bj,[d*.22,1.3+J,.22],[-1.05,0,0],q).ico(.06,kl,[d*.22,1.18+J,.47],undefined,0,q);if(o.kipas)R.box(.34,.02,.26,'#d9b26a',[d*.22,1.2+J,.62],undefined,q)}
    else R.pipa(.06,.05,.3,5,bj,[d*.235,1.31+J,0],[0,0,d*.12],q).pipa(.045,.038,.28,5,tp===1?bj:kl,[d*.262,1.04+J,.01],[0,0,d*.05],q).ico(.055,kl,[d*.27,.88+J,.02],undefined,0,q)}
  R.pipa(.06,.07,.12,5,kl,[0,1.53+J,0]);const y=1.7+J;R.bola(.145,kl,[0,y,0],[.92,1.12,1]);for(const d of[-1,1])R.box(.03,.045,.02,'#1c1512',[d*.055,y+.015,.135]);
  if(tp===1){const k=ap(BAJU);R.bola(.175,k,[0,y+.02,-.035],[1,1.12,.98]);R.cyl(.12,.27,.32,8,k,[0,y-.24,0])}
  else{const r=ap(['#1a1512','#2a1d16','#1a1512','#55504c']);R.bola(.158,r,[0,y+.055,-.03],[1,.95,1]);if(tp===2)R.add(new T.ConeGeometry(.4,.24,10),'#d9b26a',[0,y+.2,0]);if(tp===3)R.cyl(.135,.145,.14,9,'#20232c',[0,y+.17,-.01])}R.ir=[0,0]}
function motor(R,c){for(const x of[-.62,.62])R.cyl(.29,.29,.1,12,'#1f1d1c',[x,.29,0],[PI/2,0,0]).cyl(.12,.12,.12,8,'#c4c8cc',[x,.29,0],[PI/2,0,0]);R.box(.75,.3,.26,c,[-.35,.68,0]).box(.75,.1,.28,'#2a2624',[-.38,.87,0]).box(.5,.16,.2,'#3a3a3c',[0,.42,0]).box(.16,.62,.3,c,[.42,.72,0],[0,0,.35]).box(.06,.06,.62,'#2a2624',[.36,1.06,0]).box(.14,.16,.18,'#f6f0d8',[.52,.95,0]).box(.5,.05,.06,'#b8bcc0',[-.5,.3,.15])}
function sepeda(R){for(const x of[-.55,.55])R.add(new T.TorusGeometry(.32,.025,4,14),'#2a2624',[x,.34,0]).box(.6,.012,.012,'#c4c8cc',[x,.34,0],[0,0,.6]).box(.6,.012,.012,'#c4c8cc',[x,.34,0],[0,0,-.7]);const b='#3f6a5a';R.box(.85,.04,.04,b,[.02,.78,0]).box(.62,.04,.04,b,[-.3,.56,0],[0,0,.8]).box(.72,.04,.04,b,[.2,.56,0],[0,0,-.75+PI/2*0+1.75]).box(.05,.66,.04,b,[.5,.66,0],[0,0,.2]).box(.2,.05,.16,'#2a2624',[-.4,.86,0]).box(.05,.05,.5,'#b8bcc0',[.42,1,0])}
// ---------- susunan ----------
TK.Kampung={Rakit,orang,motor,sepeda,gerobak,
  // r: {x0,x1 rentang mendatar, z garis penonton, sisi: jarak samping, dz panjang samping, warga: jumlah penonton}
  susun(o,night){
    seed=(o.id||1)*7919+13;const R=new Rakit(),L=new Rakit(),G=new Rakit(true),{x0,x1,z}=o,W=x1-x0,asap=[],zr=z-6.2;
    // jalan tanah dan halaman
    {const P=[],n=Math.ceil(W/3),e=i=>[x0+i*W/n,zr+1.7+Math.sin(i*1.7)*.35,zr-1.7+Math.sin(i*2.3)*.4];for(let i=0;i<n;i++){const a=e(i),b=e(i+1);P.push(a[0],0,a[1],b[0],0,b[1],b[0],0,b[2],a[0],0,a[1],b[0],0,b[2],a[0],0,a[2])}R.at(0,0,0,1,-.035).put(P,'#a58560',{up:1});const Q=[];for(let i=0;i<n;i++){const a=e(i),b=e(i+1);for(const d of[.7,-.7])Q.push(a[0],.01,zr+d+.16,b[0],.01,zr+d+.16,b[0],.01,zr+d-.16,a[0],.01,zr+d+.16,b[0],.01,zr+d-.16,a[0],.01,zr+d-.16)}R.put(Q,'#8f704d',{up:1})}
    const tanah=(x,q,r,c='#a08258')=>{const P=[],n=11;for(let i=0;i<n;i++){const f=k=>{const a=k%n/n*2*PI,u=r*(.85+.18*Math.sin(k%n*2.4));return[Math.cos(a)*u,0,Math.sin(a)*u*.6]};P.push(0,0,0,...f(i+1),...f(i))}R.at(x,q,0,1,-.045).put(P,c,{up:1})};
    // baris depan: warung dan rumah berselang-seling, dengan halaman, jemuran, dan tanaman di sela-selanya
    const zh=zr-6.8,ur=o.urut||[2,0,1,0,3,0,0,1,0];let x=x0+4,i=0,h=0,k=0;while(x<x1-4){const q=ur[i++%ur.length];
      if(q===1||q===2){warung(R,L,x+2.8,zh+2.6,sr(-.06,.06),night,k++);tanah(x+2.8,zh+5,3.6);kelapa(R,x+6.6,zh-1,sr(6.5,8.5));pisang(R,x-.6,zh+.4,1.1);x+=8.2}
      else if(q===3){jemuran(R,x+2.6,zh+2.2,sr(-.2,.2));pisang(R,x+.6,zh-.6,1.25);pisang(R,x+2.4,zh-1.6,1.1);pisang(R,x+4.6,zh-.7,1.3);rindang(R,x+3,zh-5,1.2);x+=6.4}
      else{rumah(R,L,x+4.4,zh-.6,sr(-.05,.05),night,h++);tanah(x+4.4,zh+4,3.8);asap.push([x+6.4,zh-2.6]);if(h%2)jemuran(R,x+9.7,zh+1.6,.25,2.8);else semak(R,x+9.4,zh+2.6,1.2);(h%3?rindang:kelapa)(R,x+9.8,zh-2.8,h%3?sr(.95,1.2):sr(7,9));x+=11.2}
      if(sr()<.6)semak(R,x-.6,zh+3.6,.8)}
    // kebun di belakang rumah sampai cakrawala
    for(let a=x0-4;a<x1+4;a+=sr(3.4,5.2)){const q=sr();if(q<.45)kelapa(R,a,zh-sr(6,12),sr(8,11),1);else if(q<.62)bambu(R,a,zh-sr(6,9),1.1);else if(q<.86)rindang(R,a,zh-sr(6,11),sr(1.2,1.6),ap([['#2f6a2c','#5c9a3c'],['#3a7434','#77ab42'],['#28603a','#4c9150']]),1);else pisang(R,a,zh-5,1.4)}
    for(let a=x0-14;a<x1+14;a+=sr(3.6,5.4)){R.at(a,zh-sr(16,26),sr(6),sr(1.6,2.5));const c=ap([['#3d7440','#6da254'],['#336a45','#5a9560']]);for(const[u,v,r]of[[0,1.6,1.5],[1.4,1.2,1.1],[-1.3,1.3,1.2]])R.ico(r,c[0],[u,v,0],[1,.95,1],0,{t:c[1],b:.08,g:(X,Y)=>[.2*Math.max(0,Y),.05]})}
    // dua sisi samping
    if(o.sisi)for(const s of[-1,1]){const X=o.sisi*s;for(let q=z+2,n=0;q<z+o.dz;q+=11.5,n++){if(n%3===1){warung(R,L,X+s*5,q,-s*PI/2,night,k++)}else rumah(R,L,X+s*8,q,-s*PI/2,night,h++);kelapa(R,X+s*sr(2.5,4),q+5.6,sr(6.5,9));(n%2?pisang:semak)(R,X+s*2.4,q+4.4,1.2);rindang(R,X+s*14,q+3,1.5,undefined,1);kelapa(R,X+s*sr(13,17),q-3,sr(8,10),1);bambu(R,X+s*19,q,1.1)}
      for(let a=0;a<o.dz;a+=4.6){R.at(X+s*sr(22,27),z+a,sr(6),sr(1.7,2.4));for(const[u,v,r]of[[0,1.6,1.5],[1.2,1.2,1.1]])R.ico(r,'#3d7440',[u,v,0],[1,.95,1],0,{t:'#6da254',b:.08,g:(X,Y)=>[.2*Math.max(0,Y),.05]})}}
    // pagar bambu rendah, bolong-bolong seperti pagar kampung
    if(!o.arena)for(let a=x0+16;a<x1-16;a+=2.4)if(Math.sin(a*.31+1)>-.55){R.at(a,z+.55);R.cyl(.045,.05,.85,5,'#b89a5c',[0,.42,0]);R.pipa(.03,.03,2.4,4,'#c9ac6c',[1.2,.7,0],[0,0,PI/2+.02]).pipa(.03,.03,2.4,4,'#b0925a',[1.2,.4,0],[0,0,PI/2-.02])}
    // gerobak pedagang, masing-masing dengan penjual dan pembelinya
    const gr=o.gerobak||[];gr.forEach(([a,b,j,ry=0])=>{G.at(a,b,ry);gerobak(G,j);const c=Math.cos(ry),s=Math.sin(ry),P=(u,v)=>[a+u*c+v*s,b-u*s+v*c];orang(G,...P(1.05,-.75),ry+.2,j%4===2?{tp:3,kipas:1,jalan:0,baju:'#f2f2ec'}:{tp:ap([0,2,3]),baju:'#f2f2ec'});orang(G,...P(-.5,1.15),ry+PI-.3,{tp:4});if(j%2)orang(G,...P(.5,1.3),ry+PI+.25,{tp:1});if(j%4===2)asap.unshift([...P(.6,0),1])});
    // penonton: kelompok kecil dengan jarak lega, sebagian duduk
    let left=o.warga;while(left>0){const a=sr(o.w0,o.w1);if(gr.some(q=>Math.abs(q[0]-a)<2.4&&Math.abs(q[1]-z)<3))continue;const n=Math.min(left,1+Math.floor(sr(3.4)));for(let j=0;j<n;j++){const d=sr()<.22;orang(G,a+j*sr(.7,.95),z-sr(.2,1.3),sr(-.35,.35),{duduk:d?1:0,y:d?-.24:0})}left-=n}
    for(const s of[-1,1])for(let j=0;j<(o.samping||0);j++)orang(G,(o.lebar+sr(.2,1.8))*s,(o.sz||0)+sr(-1,1)*(o.sr||8),-s*PI/2+sr(-.3,.3),{});
    if(!o.arena){G.at(o.w0+3,zr+2.6,.35);motor(G,'#c8402f');G.at(o.w0+4.3,zr+2.7,.3);motor(G,'#2f6fb0');G.at(o.w1-5,zr+2.7,-.2);sepeda(G)}
    return{R,L,G,asap,zr}},
  // Warga yang lewat di jalan tanah. Semuanya menghadap +x
  lewat(){seed=4242;/* [bentuk, laju, lajur] */const mk=f=>{const G=new Rakit(true);f(G);return G},H=PI/2;return[
    [mk(G=>{G.at(.9,0,PI);gerobak(G,0,false);orang(G,-.95,0,H,{jalan:5.2,dorong:1,tp:2,baju:'#e8dfc8'})}),1.05,0],
    [mk(G=>{G.at(0,0);motor(G,'#2c9a63');orang(G,-.1,0,H,{duduk:2,setang:1,tp:0,y:.42,f:0});orang(G,-.62,0,H,{duduk:2,tp:1,y:.46,f:1})}),6.2,.7],
    [mk(G=>{for(const[a,b,f]of[[0,0,0],[-1.1,.5,1.5],[-2,-.3,3]])orang(G,a,b,H,{jalan:11,tp:4,f});G.at(.75,.05);G.add(new T.TorusGeometry(.3,.07,5,12),'#1f1d1c',[0,.34,0])}),3.1,-.6],
    [mk(G=>{G.at(0,0);sepeda(G);orang(G,-.32,0,H,{duduk:2,setang:1,tp:2,y:.4,f:2,baju:'#8a4b3a'});G.at(-.75,0);G.box(.4,.35,.5,'#c9a25c',[0,1,0]);G.ico(.2,'#5a9c3e',[0,1.25,0],[1,.7,1.2])}),2.6,.2],
    [mk(G=>{orang(G,0,0,H,{jalan:4.6,tp:1,f:0});G.at(0,0);G.cyl(.34,.22,.2,9,'#d9b26a',[0,1.98,0]);for(let i=0;i<5;i++)G.ico(.12,['#e0a93a','#c9443c','#7fae4a'][i%3],[Math.cos(i*1.3)*.17,2.12,Math.sin(i*1.3)*.17]);orang(G,-.9,.35,H,{jalan:6.4,tp:4,f:1})}),.95,-.9]]}
};
}
