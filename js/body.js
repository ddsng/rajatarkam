// Demo cara 2: badan, wajah, dan rambut dari model VRoid (js/vroid-data.js), dipasang ke tulang game.
// Tubuh pemain: satu kulit utuh yang ditarik 22 tulang, lengkap dengan jersey, celana, kaus kaki, sepatu, tangan berjari, wajah, dan rambut.
// Menghadap +x, atas +y, kanan pemain +z. Indeks 0 = kiri, 1 = kanan.
{
const T=THREE,{Kit}=TK,PI=Math.PI,/* iPad berkibor mengaku sebagai Mac dengan layar sentuh */low=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>1&&/Mac/.test(navigator.platform),mix=(a,b,t)=>TK.mix(hex(a),hex(b),t),hex=c=>'#'+new T.Color(c).getHexString();
const seg=n=>low?Math.max(5,n>11?Math.round(n*.175)*4:Math.round(n*.8)):n,TX=low?512:1024;
// ---------- tulang ----------
const B={pelvis:0,spine:1,chest:2,neck:3,head:4,ua:[5,6],fa:[7,8],ha:[9,10],fi:[11,12],th:[13,14],sh:[15,16],ft:[17,18],to:[19,20],hem:21};
const DIM={hipY:.915,hipZ:.088,thigh:.40,shin:.407,ankle:.108,shY:1.358,shZ:.155,ua:.235,fa:.24,ball:.12};
const REST=[[0,.95,0],[0,1.102,0],[0,1.2,0],[-.008,1.409,0],[.006,1.498,0],...[-1,1].map(e=>[0,DIM.shY,e*DIM.shZ]),...[-1,1].map(e=>[0,DIM.shY-DIM.ua,e*DIM.shZ]),...[-1,1].map(e=>[0,DIM.shY-DIM.ua-DIM.fa,e*DIM.shZ]),...[-1,1].map(e=>[0,DIM.shY-DIM.ua-DIM.fa-.073,e*DIM.shZ]),
  ...[-1,1].map(e=>[0,DIM.hipY,e*DIM.hipZ]),...[-1,1].map(e=>[0,DIM.hipY-DIM.thigh,e*DIM.hipZ]),...[-1,1].map(e=>[0,DIM.ankle,e*DIM.hipZ]),...[-1,1].map(e=>[.125,.035,e*DIM.hipZ]),[0,1.0,0],[-.004,1.598,0],...[-1,1].map(e=>[0,DIM.shY-DIM.ua-DIM.fa-.118,e*DIM.shZ]),...[-1,1].map(e=>[.0236,DIM.shY-DIM.ua-DIM.fa-.0023,e*(DIM.shZ-.0106)])];
const U=y=>y<=.95?y:.95+(y-.95)*.92;
const PAR=[-1,0,1,2,3,2,2,5,6,7,8,9,10,0,0,13,14,15,16,17,18,0,4,11,12,9,10];
const skeleton=()=>{const b=REST.map((r,i)=>{const o=new T.Bone(),p=PAR[i]<0?[0,0,0]:REST[PAR[i]];o.position.set(r[0]-p[0],r[1]-p[1],r[2]-p[2]);return o});PAR.forEach((p,i)=>p>=0&&b[p].add(b[i]));return b};
// ---------- atlas warna (satuan 1024) ----------
const A={jer:[0,0,1024,480],face:[0,480,448,448],sho:[448,480,320,200],sock:[768,480,256,200],slv:[448,680,256,160],arm:[704,680,160,160],leg:[864,680,160,160],shoe:[448,840,256,120],
  iris:[708,844,104,112],white:[816,844,64,56],line:[884,844,136,40],brow:[884,888,136,28],lash:[816,904,64,52]},SW={};
['sole','glove','skin','skin2','dark','hem','trim','short','lace','ear','hand'].forEach((k,i)=>SW[k]=[8+i*48+20,960+32]);
const uv=(r,u,v)=>{const a=A[r];return[(a[0]+3+(a[2]-6)*u)/1024,1-(a[1]+3+(a[3]-6)*v)/1024]},sw=k=>[SW[k][0]/1024,1-SW[k][1]/1024];
// ---------- penyusun kulit ----------
class Skin{
  constructor(){this.p=[];this.u=[];this.si=[];this.sw=[];this.ix=[];this.nm=[];this.ik=[];this.w1=1;this.hd=null}
  v(p,u,w){this.p.push(...p);this.u.push(...u);this.ik.push(this.w1);const a=w.length>1?w:[...w,[0,0]];this.si.push(a[0][0],a[1][0],0,0);this.sw.push(a[0][1],a[1][1],0,0);return this.p.length/3-1}
  // Selimut dari cincin ke cincin. ring: {c,a,b,w,e}, a dan b setengah sumbu elips; tx(psi 0..1, t 0..1, i) memberi uv
  loft(rs,n,tx,cap=3){
    const s0=this.p.length/3,m=n+1,L=rs.length;
    rs.forEach((r,j)=>{for(let i=0;i<=n;i++){const q=i/n*PI*2;let c=Math.cos(q),s=Math.sin(q);if(r.e){c=Math.sign(c)*Math.pow(Math.abs(c),r.e);s=Math.sign(s)*Math.pow(Math.abs(s),r.e)}
      const p=[0,1,2].map(k=>r.c[k]+r.a[k]*c+r.b[k]*s);if(r.f)r.f(p);this.v(p,tx(i/n,r.t??j/(L-1),j),r.w)}});
    const a=rs[0],b=rs[1],D=[0,1,2].map(k=>rs[L-1].c[k]-a.c[k]),N=[a.a[1]*a.b[2]-a.a[2]*a.b[1],a.a[2]*a.b[0]-a.a[0]*a.b[2],a.a[0]*a.b[1]-a.a[1]*a.b[0]].map((v,k)=>v||(b.a[(k+1)%3]*b.b[(k+2)%3]-b.a[(k+2)%3]*b.b[(k+1)%3])),up=N[0]*D[0]+N[1]*D[1]+N[2]*D[2]>0;
    const tri=(x,y,z)=>up?this.ix.push(x,y,z):this.ix.push(x,z,y);
    for(let j=0;j<L-1;j++)for(let i=0;i<n;i++){const q=s0+j*m+i;tri(q,q+1,q+m);tri(q+1,q+m+1,q+m)}
    for(const[on,j]of[[cap&1,0],[cap&2,L-1]])if(on){const r=rs[j],k=this.v([...r.c],tx(.5,j?1:0,j),r.w);for(let i=0;i<n;i++)j?tri(s0+j*m+i,s0+j*m+i+1,k):tri(s0+i+1,s0+i,k)}
    this.nm.push([s0,this.p.length/3]);return this}
  geo(){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));g.setAttribute('uv',new T.Float32BufferAttribute(this.u,2));g.setAttribute('skinIndex',new T.Uint16BufferAttribute(this.si,4));g.setAttribute('skinWeight',new T.Float32BufferAttribute(this.sw,4));g.setAttribute('ik',new T.Float32BufferAttribute(this.ik,1));g.setIndex(this.ix);g.computeVertexNormals();
    // satukan normal di sambungan supaya mulus
    const N=g.attributes.normal,P=g.attributes.position;for(const[a,b]of this.nm){const m={};for(let i=a;i<b;i++){const k=[P.getX(i),P.getY(i),P.getZ(i)].map(v=>Math.round(v*4e3)).join();(m[k]=m[k]||[]).push(i)}for(const k in m)if(m[k].length>1){let x=0,y=0,z=0;for(const i of m[k]){x+=N.getX(i);y+=N.getY(i);z+=N.getZ(i)}const l=Math.hypot(x,y,z)||1;for(const i of m[k])N.setXYZ(i,x/l,y/l,z/l)}}
    // wajah memakai normal bola telur, supaya bayangannya satu bidang bersih seperti gambar anime
    if(this.hd){const[a,b]=this.hd;for(let i=a;i<b;i++){const x=(P.getX(i)-HC[0])/.0150,y=(P.getY(i)-HC[1])/.026,z=(P.getZ(i)-HC[2])/.0125,l=Math.hypot(x,y,z)||1,k=.86;let X=x/l*k+N.getX(i)*(1-k),Y=y/l*k+N.getY(i)*(1-k),Z=z/l*k+N.getZ(i)*(1-k);const m=Math.hypot(X,Y,Z)||1;N.setXYZ(i,X/m,Y/m,Z/m)}}
    g.boundingSphere=new T.Sphere(new T.Vector3(0,.95,0),2.4);return g}
}
const R=(y,rx,rz,w,cx=0,cz=0,o={})=>({c:[cx,y,cz],a:[rx,0,0],b:[0,0,rz],w,...o});
// Bentuk kepala: dahi membulat, rahang menyempit, dagu, hidung, pelipis. la -90..90 derajat, ph 0 = depan
const HC=[.012,U(1.585)+.119,0];
const headAt=(la,ph,k=1)=>{const y=Math.sin(la),c=Math.cos(la),f=Math.cos(ph),s=Math.sin(ph),t=Math.max(0,-y),g=(a,b,q)=>Math.exp(-((a/q)**2+(b/q)**2)),h=f>0?f:0;
  // muka turun lurus sampai dagu, rahang meruncing, belakang kepala membulat lalu masuk ke leher
  const cf=t>0?c*(1-h)+Math.pow(c,.62)*h:c;let X=f*(f>0?cf*.113:c*.129),Z=s*c*.1075,Y=y*(y>0?.139:.152);
  Z*=1-.29*Math.pow(t,1.8);if(f<0)X*=1-.52*Math.pow(t,1.15);else X*=1-.07*f*f*(1-t)-.10*Math.pow(t,2.2);
  if(f<0)Y*=1-.24*t*Math.min(1,-f*2);
  if(f>0){const z=Z;X+=.017*g(z*1.9,Y+.04,.017)+.009*g(z*2.2,Y+.02,.022)+.005*g(z,Y+.082,.02)+.010*g(z*.9,Y+.13,.022);X-=.005*(g(z-.043,Y+.002,.022)+g(z+.043,Y+.002,.022));X+=.003*g(z*.4,Y-.034,.02);
    // pipi sedikit menonjol, lalu cekung ke arah rahang
    for(const e of[-1,1]){const q=g(z-e*.074,Y+.035,.026);Z+=e*.0035*q}}
  return[X*k,Y*k,Z*k]};
const faceUV=ph=>{let q=((ph+PI)%(2*PI)+2*PI)%(2*PI)-PI;return .5-Math.max(-1,Math.min(1,q/1.32))*.5};
// ---------- badan dari model ----------
const b64=(t,C)=>{const b=atob(t),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new C(u.buffer)};
const buka=k=>{const m=VRD.m[k],g=new T.BufferGeometry(),p=b64(m.p,Int16Array),f=new Float32Array(p.length);for(let i=0;i<p.length;i++)f[i]=p[i]/16000;g.setAttribute('position',new T.BufferAttribute(f,3));g.setAttribute('normal',new T.BufferAttribute(b64(m.nm,Int8Array),3,true));g.setAttribute('uv',new T.BufferAttribute(b64(m.u,Uint16Array),2,true));
  if(m.si){g.setAttribute('skinIndex',new T.BufferAttribute(b64(m.si,Uint8Array),4));g.setAttribute('skinWeight',new T.BufferAttribute(b64(m.sw,Uint8Array),4,true))}g.setAttribute('ik',new T.BufferAttribute(new Uint8Array(m.n).fill(1),1));
  g.setIndex(new T.BufferAttribute(b64(m.ix,Uint16Array),1));g.boundingSphere=new T.Sphere(new T.Vector3(0,m.si?.95:.1,0),m.si?2.4:.4);
  // rambut ikut tulang kepala; makin jauh dari kulit kepala makin ikut tulang ayun
  if(!m.si){const P=g.attributes.position,n=m.n,si=new Uint8Array(n*4),sw=new Uint8Array(n*4);for(let i=0;i<n;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i),d=Math.hypot((x-.002)/.122,(y-.105)/.118,z/.104),t=Math.max(0,Math.min(1,(d-1.06)/.62)),k=Math.round(t*t*(3-2*t)*235);P.setXYZ(i,x+.006,y+1.545,z);si[i*4]=4;si[i*4+1]=22;sw[i*4]=255-k;sw[i*4+1]=k}
    g.setAttribute('skinIndex',new T.BufferAttribute(si,4));g.setAttribute('skinWeight',new T.BufferAttribute(sw,4,true));g.boundingSphere.set(new T.Vector3(0,.95,0),2.4)}
  // garis tinta memakai titik yang sama, tetapi tanpa lapisan mata
  let t=g;if(m.tinta){t=new T.BufferGeometry();for(const a in g.attributes)t.setAttribute(a,g.attributes[a]);t.setIndex(new T.BufferAttribute(g.index.array.slice(0,m.tinta),1));t.boundingSphere=g.boundingSphere}return{g,t}};
const bodies={};
// [dekat, jauh], masing-masing {g: model, t: garis tinta}
TK.bodyGeo=()=>bodies.b||(bodies.b=[buka('b0'),buka('b1')]);
// Letak sendi pada model asli (berdiri dengan tangan terentang). Dari sini dihitung pasangan ke tulang game,
// sekaligus postur: 0 kurus, 1 atletis, 2 kekar, 3 gempal
const inv={};
TK.bodyInv=(bd,gk)=>{const key=bd+(gk?'g':'');if(inv[key])return inv[key];
  const w=[.95,1,1.07,1.15][bd],d=[.95,1,1.09,1.22][bd],l=[.94,1,1.13,1.12][bd],kp=[.985,1,1,1.01][bd],M=(a,q)=>{const m=new T.Matrix4().set(q[0],q[1],q[2],0,q[3],q[4],q[5],0,q[6],q[7],q[8],0,0,0,0,1);return m.multiply(new T.Matrix4().makeTranslation(-a[0],-a[1],-a[2]))},
    S=(x,y,z)=>[x,0,0,0,y,0,0,0,z],L=(e,r,p)=>[r,0,0,0,0,-e*p,0,e*r,0],O=REST.map(r=>[r[0],r[1]+.047,r[2]]),I=[];
  I[0]=M(O[0],S(d,1,w));I[1]=M(O[1],S(d,1,w));I[2]=M(O[2],S((d+1)/2,1,(w*2+1)/3));I[3]=M(O[3],S(.5+l/2,1,.5+l/2));I[4]=M([.006,1.545,0],S(kp,kp,kp));I[22]=M([-.004,1.645,0],S(kp,kp,kp));I[21]=M(O[21],S(d*1.01,1,w*1.01));
  [-1,1].forEach((e,i)=>{const h=gk?1.22:1,ft=S(.96*(1+(l-1)*.4),.893,.98*(1+(l-1)*.4));
    I[5+i]=M([.004,1.405,e*.147],L(e,l,1.068));I[7+i]=M([.006,1.3995,e*.367],L(e,l,.968));I[9+i]=M([.022,1.396,e*.615],L(e,h,h));I[11+i]=M([.022,1.396,e*(.615+.073/h)],L(e,h,h));I[23+i]=M([.022,1.396,e*(.615+.118/h)],L(e,h,h));I[25+i]=M([.022+.0236/h,1.396-.0106/h,e*(.615+.0023/h)],L(e,h,h));
    I[13+i]=M([.006,.964,e*.084],S(l,1.034,l));I[15+i]=M([-.001,.577,e*.062],S(l*.98,.893,l*.98));I[17+i]=M([-.032,.121,e*.049],ft);I[19+i]=M([-.032+.125/ft[0],.121-.073/.893,e*.049],ft)});
  return inv[key]=I};
// ---------- rambut: tempurung mengikuti kepala ditambah helai lancip yang melengkung ----------
class Strand extends Kit{
  // al: arah keliling (0 depan), el: ketinggian di kepala, dir: arah tumbuh, len, r tebal, drop: tarikan ke bawah
  lock(p,dir,len,r,c,o={}){const n=6,m=o.n||6,d=new T.Vector3(...dir).normalize(),q=new T.Vector3(...p),rows=[],bend=new T.Vector3(...(o.bend||[0,0,0])),out=new T.Vector3(q.x-HC[0]+.02,q.y-HC[1],q.z).normalize();
    for(let j=0;j<=m;j++){const t=j/m,w=r*(j?1:.12)*(o.shape?o.shape(t):Math.pow(1-t,.8)*(1+.5*t)),s=new T.Vector3().crossVectors(d,out).normalize(),h=new T.Vector3().crossVectors(s,d).normalize();rows.push([...Array(n)].map((_,i)=>{const a=i/n*PI*2;return q.clone().addScaledVector(s,Math.cos(a)*w).addScaledVector(h,Math.sin(a)*w*(o.flat||.55))}));q.addScaledVector(d,len/m);d.addScaledVector(bend,1/m).normalize()}
    const lo=new T.Color(mix(c,'#0a0612',.3)),mi=new T.Color(c),hi=new T.Color(mix(c,'#ffffff',.2)),C=t=>t<.35?lo.clone().lerp(mi,t/.35):t<.6?mi.clone().lerp(hi,(t-.35)/.25):hi.clone().lerp(mi,(t-.6)/.4),ax=rows.map(r=>r.reduce((a,b)=>a.add(b),new T.Vector3()).multiplyScalar(1/n));
    const put=(j,i)=>{const v=rows[j][i%n],k=v.clone().sub(ax[j]),cc=C(j/m);if(k.lengthSq()<1e-9)k.copy(rows[j-1][i%n]).sub(ax[j-1]);k.normalize();this.p.push(v.x,v.y,v.z);this.n.push(k.x,k.y,k.z);this.c.push(cc.r,cc.g,cc.b)};
    const e1=rows[1][1].clone().sub(rows[1][0]),e2=rows[2][0].clone().sub(rows[1][0]),f=e1.cross(e2).dot(rows[1][0].clone().add(rows[1][1]).multiplyScalar(.5).sub(ax[1]))>0;
    for(let j=0;j<m;j++)for(let i=0;i<n;i++){const t=f?[[j,i],[j,i+1],[j+1,i],[j,i+1],[j+1,i+1],[j+1,i]]:[[j,i],[j+1,i],[j,i+1],[j,i+1],[j+1,i],[j+1,i+1]];t.forEach(x=>put(...x))}return this}
  // Untai lebar yang rebah di kepala dari (a0,e0) ke (a1,e1), lalu ujungnya terangkat ke arah tip sepanjang tl
  flow(a0,e0,a1,e1,w,c,o={}){const m=o.m||4,mt=o.mt||3,L=o.l0??.03,H=o.l1??.09,tl=o.tl??.05,pts=[],outs=[],pt=(t)=>{const el=e0+(e1-e0)*t,al=a0+(a1-a0)*(o.ease?t*t*(3-2*t):t),k=1+L+(H-L)*Math.sin(t*PI/2)+(o.puff||0)*Math.sin(t*PI),p=headAt(el,al,k);return new T.Vector3(p[0]+HC[0],p[1]+HC[1],p[2])};
    for(let j=0;j<=m;j++){const p=pt(j/m);pts.push(p);outs.push(new T.Vector3(p.x-HC[0],p.y-HC[1]+.01,p.z).normalize())}
    const d=pts[m].clone().sub(pts[m-1]).normalize(),tp=new T.Vector3(...(o.tip||[0,-1,0])).normalize();for(let j=1;j<=mt;j++){d.lerp(tp,j/mt*.75).normalize();const p=pts[pts.length-1].clone().addScaledVector(d,tl/mt),u=outs[m].clone().addScaledVector(d,-outs[m].dot(d)).normalize();pts.push(p);outs.push(u)}
    const N=pts.length-1,n=5,rows=pts.map((p,j)=>{const t=j/N,a=pts[Math.max(0,j-1)],b=pts[Math.min(N,j+1)],g=b.clone().sub(a).normalize(),side=new T.Vector3().crossVectors(g,outs[j]).normalize(),up=new T.Vector3().crossVectors(side,g).normalize();if(up.dot(outs[j])<0)up.negate();
      const W=w*(t<.5?.62+.76*t:Math.pow(Math.max(0,(1-t)/.5),.72)),h=W*(o.flat||.42);return{c:p,r:[[1,-.15],[.52,.62],[-.1,.95],[-.62,.5],[-1,-.15]].map(([x,y])=>p.clone().addScaledVector(side,x*W).addScaledVector(up,y*h)).concat([p.clone().addScaledVector(up,-h*.7)]),up,side}});
    const lo=new T.Color(mix(c,'#0a0612',.38)),mi=new T.Color(c),hi=new T.Color(mix(c,'#ffffff',.26)),K=n+1,C=t=>t<.3?lo.clone().lerp(mi,t/.3):t<.42?mi:t<.56?hi:mi;
    const V=(j,i)=>{const q=rows[j],v=q.r[i%K],k=v.clone().sub(q.c).addScaledVector(q.up,-.0001);if(k.lengthSq()<1e-9)k.copy(q.up);k.normalize();const cc=i%K===n?lo:C(j/N);this.p.push(v.x,v.y,v.z);this.n.push(k.x,k.y,k.z);this.c.push(cc.r,cc.g,cc.b)};
    // arah segitiga diuji sekali supaya sisi luar selalu menghadap keluar
    const A=rows[1].r[1],B2=rows[1].r[2],Cc=rows[2].r[1],f=B2.clone().sub(A).cross(Cc.clone().sub(A)).dot(rows[1].up)>0;
    for(let j=0;j<N;j++)for(let i=0;i<K;i++){const q=f?[[j,i],[j,i+1],[j+1,i],[j,i+1],[j+1,i+1],[j+1,i]]:[[j,i],[j+1,i],[j,i+1],[j,i+1],[j+1,i],[j+1,i+1]];q.forEach(z=>V(...z))}return this}
  at(al,el,k=1){const p=headAt(el,al,k);return[p[0]+HC[0],p[1]+HC[1],p[2]]}
  // Tempurung: hanya di atas garis rambut; bulk = tebal
  cap(c,bulk,o={}){const nl=low?9:11,np=low?28:36,g=new T.BufferGeometry(),P=[],Nn=[],I=[],col=[],lo=new T.Color(mix(c,'#0a0612',.22)),hi=new T.Color(mix(c,'#ffffff',.16)),mi=new T.Color(c),
      fr=o.front??.082,sd=o.side??-.034,bk=o.back??-.075,KN=[[0,fr],[.5,fr-.004],[.86,fr-.018],[1.06,fr-.05],[1.17,sd],[1.36,sd-.004],[1.5,.004],[1.72,.012],[1.95,-.03],[2.4,bk],[PI,bk]],
      line=ph=>{const a=Math.abs(ph);for(let i=1;i<KN.length;i++)if(a<=KN[i][0]+1e-6){const t=(a-KN[i-1][0])/(KN[i][0]-KN[i-1][0]),q=t*t*(3-2*t);return KN[i-1][1]+(KN[i][1]-KN[i-1][1])*q}return bk};
    for(let j=0;j<=nl;j++)for(let i=0;i<=np;i++){const ph=PI-i/np*PI*2,y0=line(ph);let l0=Math.asin(Math.max(-.9,Math.min(.95,y0/(y0>0?.139:.152))));if(Math.abs(ph)>PI/2&&y0<0)l0*=1.12;const la=j<2?l0+j*.012:l0+(PI/2-l0)*Math.pow((j-1)/(nl-1),.9),b=headAt(la,ph),l=Math.hypot(...b),k=j===0?0:Math.min(1,.35+(j-1)/2.2),s=j===0?.985:1+(bulk*(o.w?o.w(la,ph):1)*k+.0025)/l;P.push(b[0]*s+HC[0],b[1]*s+HC[1],b[2]*s);const q=o.tint?o.tint(la,ph):0,cc=q>0?mi.clone().lerp(hi,q):q<0?mi.clone().lerp(lo,-q):mi;col.push(cc.r,cc.g,cc.b)}
    for(let j=0;j<nl;j++)for(let i=0;i<np;i++){const q=j*(np+1)+i,m=np+1;I.push(q,q+1,q+m,q+1,q+m+1,q+m)}
    g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();const N=g.attributes.normal;let s=0;for(let i=0;i<N.count;i++)s+=N.getX(i)*(P[i*3]-HC[0])+N.getY(i)*(P[i*3+1]-HC[1])+N.getZ(i)*P[i*3+2];const f=s<0?-1:1;
    for(let k=0;k<I.length;k+=3)for(const i of f>0?[I[k],I[k+1],I[k+2]]:[I[k],I[k+2],I[k+1]]){this.p.push(P[i*3],P[i*3+1],P[i*3+2]);this.n.push(N.getX(i)*f,N.getY(i)*f,N.getZ(i)*f);this.c.push(col[i*3],col[i*3+1],col[i*3+2])}return this}
}
const hairs={};
// Mengembalikan [rambut tetap, rambut yang ikut berayun] relatif ke tulang kepala
const hairLama=(L,kit)=>{
  const c=L.hc,key=[L.h,c,L.ac==='i',L.h==='t'?kit.a+kit.b:'',L.topi].join();if(hairs[key])return hairs[key];
  const h=new Strand(),s=new Strand(),out=(al,el,u=0)=>{const x=Math.cos(al)*Math.cos(el),z=Math.sin(al)*Math.cos(el);return[x,Math.sin(el)+u,z]},shine=(la,ph)=>{const a=Math.sin(ph*9)*.05;return la>.72+a&&la<.95+a?.9:la<.1?-.7:0};
  const J=(i,k=1)=>((i*37%11)/11-.5)*k;
  switch(L.h){
    case'j':{h.cap(c,.018,{tint:shine});const R3=low?1:0; // jabrik: ujung runcing ke atas dan ke belakang
      for(let i=0;i<8;i++){const a=1.75+i/7*2.78;h.flow(a,.55,a,-.05-J(i,.12),.043,c,{l1:.12,tl:.06+J(i,.03),tip:[Math.cos(a)*.6,-.75,Math.sin(a)*.6]})}
      for(let i=0;i<8;i++){const a=1.3+i/7*3.68;h.flow(a,1.05,a+J(i,.2),.42,.047,c,{l1:.17,tl:.1+J(i+2,.04),tip:[Math.cos(a)*1,.28,Math.sin(a)*1]})}
      const sp=t=>t<.35?1:Math.pow((1-t)/.65,.85);
      for(let i=0;i<13;i++){const a=i/13*PI*2+.2,e=.72+(i%3)*.16,k=Math.cos(a);h.lock(h.at(a,e,.95),[k*.8-.5,.62+J(i,.35),Math.sin(a)*.95],.135+J(i,.06)-k*.02,.036,c,{bend:[-.45,.35,0],shape:sp,flat:.6})}
      for(let i=0;i<6;i++){const a=i/6*PI*2+.5;h.lock(h.at(a,1.2,.95),[Math.cos(a)*.45-.6,.85,Math.sin(a)*.6],.145+J(i+3,.05),.038,c,{bend:[-.6,.1,0],shape:sp,flat:.65})}
      for(const[z,q,l]of[[-.62,-.8,.05],[-.3,-.42,.062],[.02,-.1,.07],[.34,.3,.06],[.66,.74,.05]])h.flow(z*.6,1.2,q,.56,.034,c,{l1:.16,tl:l,tip:[.35,-1,Math.sin(q)*.5-.12]});
      for(const e of[-1,1])h.flow(e*1.25,.8,e*1.33,.12,.026,c,{l1:.08,tl:.045,tip:[.15,-1,0]});break}
    case'p':{h.cap(c,.02,{tint:shine}); // poni menyapu ke samping
      for(let i=0;i<8;i++){const a=1.7+i/7*2.88;h.flow(a,.5,a,-.18,.045,c,{l1:.1,tl:.05+J(i,.03),tip:[Math.cos(a)*.25,-1,Math.sin(a)*.25]})}
      for(let i=0;i<8;i++){const a=1.35+i/7*3.58;h.flow(a+.2,1.25,a,.3,.05,c,{l1:.15,tl:.045,tip:[Math.cos(a)*.5,-.7,Math.sin(a)*.5]})}
      for(const[a,q,e,l]of[[-.2,-1.0,.42,.055],[0,-.62,.5,.062],[.15,-.26,.52,.066],[.35,.1,.53,.066],[.55,.44,.52,.058],[.8,.82,.46,.05]])h.flow(a+.5,1.3,q,e,.038,c,{l1:.15,tl:l,tip:[.28,-1,-.42],ease:1});
      for(const e of[-1,1])h.flow(e*1.2,.9,e*1.3,.1,.03,c,{l1:.1,tl:.055,tip:[.1,-1,0]});break}
    case'c':h.cap(c,.012,{front:.078,tint:(la,ph)=>la<.35?-.9:shine(la,ph)}); // cepak: helai pendek rebah ke depan
      for(let i=0;i<18;i++){const a=i*2.4,e=.72+(i%4)*.2;h.flow(a,e+.18,a*.96,e-.05,.026,c,{l0:.05,l1:.11,m:2,mt:2,tl:.026,tip:[.8,.45,Math.sin(a)*.4]})}for(let i=0;i<7;i++)h.flow(-.6+i*.2,.98,-.62+i*.207,.7,.021,c,{l0:.05,l1:.12,m:2,mt:2,tl:.03,tip:[.7,.7,(i-3)*.1]});break;
    case'k':{h.cap(c,.05,{front:.07,back:-.05,side:-.005,tint:la=>la<.3?-.6:0});for(let i=0;i<70;i++){const y=1-1.42*(i+.5)/70,a=i*2.39996,r=Math.sqrt(1-Math.min(1,y*y)),x=Math.cos(a)*r;if(x>.45&&y<.38)continue;const k=.178,p=[x*k*.95+HC[0]-.018,y*k*.94+HC[1]+.045,Math.sin(a)*r*k];h.add(new T.IcosahedronGeometry(.036+(i%4)*.004,1),mix(c,i%3?'#ffffff':'#0a0612',i%3?.05*(i%4):.14),p)}break}
    case'g':h.cap(c,.02,{back:-.09,tint:shine}); // gondrong: dua lapis, lapis bawah berayun
      for(let i=0;i<10;i++){const a=1.5+i/9*3.28;s.lock(h.at(a,.12+(i%2)*.14,1.05),[Math.cos(a)*.3,-1,Math.sin(a)*.34],.25+J(i,.06),.05,c,{bend:[-.1,-.2,0],shape:t=>t<.6?1:1-(t-.6)*2.45,flat:.42})}
      for(let i=0;i<8;i++){const a=1.55+i/7*3.18;h.flow(a*.98,1.3,a,.1,.052,c,{l1:.13,tl:.09+J(i,.04),tip:[Math.cos(a)*.3,-1,Math.sin(a)*.3]})}
      for(const e of[-1,1])for(let i=0;i<3;i++)h.flow(e*.12,1.32-i*.05,e*(.5+i*.32),.44-i*.13,.037,c,{l1:.16,puff:.03,tl:.07+i*.015,tip:[.12,-1,e*.12],ease:1});break;
    case'm':h.cap(mix(c,L.sk,.55),.003,{front:.08});for(let i=0;i<9;i++){const u=i/8,e=.72+u*2.0,al=e>PI/2?PI:0,el=e>PI/2?PI-e:e,p=h.at(al,el,1),d=[Math.cos(e)*.8-.2,Math.sin(e)+.25,0];for(const z of[-.02,.02])h.lock([p[0],p[1]-.008,z],[d[0],d[1],z*6],.14+.05*Math.sin(u*PI),.034,c,{bend:[-.4,.1,0],flat:.7})}break;
    case'b':h.cap(c,.02,{tint:shine}); // belah tengah: tirai kiri dan kanan
      for(let i=0;i<8;i++){const a=1.7+i/7*2.88;h.flow(a,.5,a,-.16,.046,c,{l1:.1,tl:.05+J(i,.02),tip:[Math.cos(a)*.2,-1,Math.sin(a)*.2]})}
      for(let i=0;i<6;i++){const a=1.5+i/5*3.28;h.flow(a,1.3,a,.3,.055,c,{l1:.14,tl:.045,tip:[Math.cos(a)*.4,-.8,Math.sin(a)*.4]})}
      for(const e of[-1,1]){for(let i=0;i<4;i++)h.flow(e*.08,1.3-i*.06,e*(.42+i*.27),.5-i*.11,.036,c,{l1:.17,puff:.045,tl:.055+i*.006,tip:[.1,-1,e*(.35-i*.08)],ease:1})}break;
    case'w':h.cap(c,.013,{front:.082,tint:(la,ph)=>la<.4?-.9:shine(la,ph)}); // jambul: disisir tinggi ke belakang
      for(let i=0;i<7;i++){const z=(i-3)/3;h.lock(h.at(z*.72,.72,1.0),[.55,1,z*.16],.17-Math.abs(z)*.035,.04,c,{bend:[-2.2,.25,0],shape:t=>t<.75?1+.4*Math.sin(t*4):2.2-1.95*t,flat:.6})}
      for(let i=0;i<9;i++){const a=(i-4)*.36;h.flow(a*.8,.95,PI-a*.75,1.0-Math.abs(a)*.12,.04,c,{l0:.1,l1:.13,puff:.1,m:5,tl:.05,tip:[-1,-.2,0]})}
      for(let i=0;i<7;i++){const a=2+i/6*2.28;h.flow(a,.9,a,.18,.042,c,{l1:.07,tl:.04,tip:[-.4,-1,0]})}
      for(const e of[-1,1])for(let i=0;i<2;i++)h.flow(e*(.95+i*.1),.72-i*.24,e*2.1,.55-i*.24,.032,c,{l0:.05,l1:.07,tl:.04,tip:[-1,-.2,0]});break;
    case't':{h.cap(c,.012,{front:.05,back:-.07});const g=L.topi||kit.a,b=L.topi?mix(g,'#ffffff',.25):kit.b,bk=L.topi?-1:1;h.cap(g,.03,{front:.045,back:.028,side:.03,tint:(la)=>la<.42?-.35:la>1&&la<1.2?.7:0});
      for(const e of[-1,1])for(let i=0;i<4;i++)h.lock(h.at(e*(1.55+i*.42),.02,1.03),out(e*(1.55+i*.42),-.7),.07,.026,c);
      const br=new T.CylinderGeometry(.098,.098,.011,18,1,false,-.35,PI+.7);h.add(br,g,[HC[0]+.093*bk-(bk<0?.02:0),HC[1]+.052-(bk<0?.03:0),0],[0,bk<0?PI:0,bk<0?.35:-.2],[1.12,1,1.02]).add(new T.CylinderGeometry(.099,.099,.006,18,1,false,-.35,PI+.7),mix(g,'#0a0612',.45),[HC[0]+.0915*bk-(bk<0?.02:0),HC[1]+.045-(bk<0?.03:0),0],[0,bk<0?PI:0,bk<0?.35:-.2],[1.1,1,1]).ico(.012,b,[HC[0]-.004,HC[1]+.172,0],[0,0,0],[1,.6,1],1);
      h.add(new T.CircleGeometry(.026,14),b,[HC[0]+.137,HC[1]+.098,0],[0,PI/2,0]);break}
    case'd':{h.cap(c,.012,{front:.05,back:-.07});const g=L.topi||'#26242c';h.cap(g,.024,{front:.05,back:-.035,side:.012,tint:la=>la<.3?-.4:la>.9&&la<1.1?.5:0}); // kain diikat menutup rambut, simpulnya di belakang
      h.ico(.022,g,[HC[0]-.142,HC[1]-.01,0]);for(const e of[-1,1])h.lock([HC[0]-.14,HC[1]-.012,e*.012],[-.5,-.8,e*.55],.15,.024,g,{flat:.3,bend:[0,-.7,0]});break}
    case'y':h.cap(c,.012,{front:.121,side:-.02,back:-.085,tint:shine}); // rambut tua: dahi botak, sisanya disisir ke belakang dan tebal di samping
      for(let i=0;i<9;i++){const a=(i-4)*.2;h.flow(a*.95,1.02,PI-a*.8,1.1-Math.abs(a)*.14,.036,c,{l0:.05,l1:.1,puff:.035,m:5,tl:.045,tip:[-1,-.15,0]})}
      for(const e of[-1,1])for(let i=0;i<4;i++)h.flow(e*(1.2+i*.12),.78-i*.2,e*(2.05+i*.1),.5-i*.2,.038,c,{l0:.05,l1:.09,tl:.05,tip:[-1,-.35,e*.25]});
      for(let i=0;i<7;i++){const a=2+i/6*2.28;h.flow(a,.8,a,.02,.042,c,{l1:.07,tl:.04,tip:[-.5,-1,0]})}break;
    case'o':break}
  if(L.ac==='i'){const w=(y,r)=>{const p=[...Array(33)].map((_,i)=>{const a=i/32*PI*2,q=headAt(Math.asin(y/.138),a,1);const l=Math.hypot(q[0],q[2]);return[q[0]*(1+r/l)+HC[0],y+HC[1],q[2]*(1+r/l)]});return p},a=w(.052,.012),b=w(.088,.013),col=new T.Color('#f7f6f0');for(let i=0;i<32;i++)for(const v of[a[i],b[i],a[i+1],a[i+1],b[i],b[i+1]]){h.p.push(...v);const l=Math.hypot(v[0]-HC[0],v[2]);h.n.push((v[0]-HC[0])/l,0,v[2]/l);h.c.push(col.r,col.g,col.b)}
    for(const e of[-1,1])h.lock([HC[0]-.128,HC[1]+.07,e*.008],[-.7,-.7,e*.5],.13,.016,'#e9e6da',{flat:.3,bend:[0,-.8,0]})}
  const fin=k=>{if(!k.p.length)return null;const g=k.geo();g.translate(-REST[4][0],-REST[4][1],0);return g};
  return hairs[key]=[fin(h),fin(s)]};
// Rambut model: [dekat, jauh]. Gaya yang tidak ada di model contoh (kribo, mohawk, topi) memakai bentuk buatan kode di atas rambut pendek
const GY={j:'H',p:'S',b:'M',g:'G',w:'W',c:'C',k:'C',m:'0',t:'C',d:'C',o:'0',y:'0'},rm={};
TK.vrHair=(L,kit)=>{const k=GY[L.h]||'S',r={vr:null,lama:null,ac:null};if(k!=='0')r.vr=rm[k]||(rm[k]=[buka('h'+k+'0'),buka('h'+k+'1')]);
  if('kmtdy'.includes(L.h)){const id='l'+[L.h,L.hc,L.sk,kit.a,kit.b,L.topi].join();r.lama=rm[id]||(rm[id]=(()=>{const g=hairLama({...L,ac:'-'},kit)[0].clone(),s={k:[.86,.86,.86,-.004,-.012],m:[.88,.86,.87,0,-.012],t:[.93,.90,.90,.002,-.012],d:[.93,.90,.90,.002,-.012],y:[.9,.87,.89,0,-.012]}[L.h];g.translate(REST[4][0]-HC[0],REST[4][1]-HC[1],0);g.scale(s[0],s[1],s[2]);g.translate(s[3],.104+s[4],0);return g})())}
  if(L.ac==='i'){const pd='cod'.includes(L.h),ik='ikat'+(L.ikat||'')+pd,W=new T.Color(L.ikat||'#f8f5ee');r.ac=rm[ik]||(rm[ik]=(()=>{const P=[],N=[],C=[],n=36,R=(a,y,o)=>{const c=Math.cos(a),s=Math.sin(a);return pd?[(c>0?.128:.124)*c*o+.002,y-.012+c*.012,.113*s*o]:[(c>0?.143:.137)*c*o+.002,y+c*.010,.129*s*o]};for(let i=0;i<n;i++){const a=i/n*PI*2,b=(i+1)/n*PI*2,q=[[a,0],[a,1],[b,0],[b,0],[a,1],[b,1]];for(const[t,u]of q){P.push(...R(t,.128+u*.03,1));N.push(Math.cos(t),0,Math.sin(t));C.push(W.r,W.g,W.b)}}
    // simpul dan dua ujung kain di belakang kepala
    for(const e of[-1,1]){const q=[[-.136,.146,e*.004],[-.136,.13,e*.018],[-.2,.05,e*.055],[-.136,.146,e*.004],[-.2,.05,e*.055],[-.185,.045,e*.022]];for(const s of[1,-1])for(const v of s>0?q:[...q].reverse()){P.push(...v);N.push(-1*s*.4,0,e*s);C.push(W.r*.9,W.g*.9,W.b*.9)}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));return g})())}
  return r};
let hTex;const hMat={};TK.vrHairMat=c=>{if(!hTex){hTex=new T.CanvasTexture(VRG.rambut);hTex.anisotropy=4;hTex.userData={keep:1}}const h={h:0,s:0,l:0},q=new T.Color(c);q.getHSL(h);q.setHSL(h.h,h.s*(h.l>.35?1.1:.9),Math.min(.92,h.l*1.06+.03));return hMat[c]||(hMat[c]=TK.manMat({map:hTex,color:q,alphaTest:.45,skinning:true,rambut:1}))};
// ---------- lukisan atlas ----------
const SPON={asi:'SD INPRES',banteng:'BENGKEL UDIN',kilat:'SOTO BU TINI',kali:'SOUND PAK RW'};
// Seragam digambar di kanvas, diunggah ke kartu grafis (TK.unggah dari main.js), lalu kanvasnya dikosongkan. Safari di iPad membatasi
// jumlah memori kanvas; kalau batasnya lewat, getContext memberi null dan game berhenti saat dimuat.
const atlases=new Map(),versi=()=>(TK.fontOK||0)+','+(TK.lambangOK||0),kerja=[document.createElement('canvas'),document.createElement('canvas')];
const lepas=(k,t)=>{t.dispose();atlases.delete(k)};
// Kartu grafis kadang direbut sistem saat pindah aplikasi: seragamnya digambar lagi
TK.atlasUlang=()=>{for(const t of atlases.values()){t.lukis();t.needsUpdate=true;TK.unggah&&TK.unggah(t)}};
TK.atlas=(o)=>{ // o: {kit, num, name, L, gk, bare, shoe, role, spon, seed}
  const key=JSON.stringify([o.kit.a,o.kit.b,o.kit.shorts,o.kit.style,o.kit.c,o.kit.sock,TK.lambangOK,o.num,o.name,o.L,o.gk,o.bare,o.shoe,o.role,TK.fontOK]);if(atlases.has(key))return atlases.get(key);
  const c=document.createElement('canvas'),lukis=()=>{c.width=c.height=TX;const x=c.getContext('2d');x.scale(TX/1024,TX/1024);const {kit,L}=o,a=hex(kit.a),b=hex(kit.b),sh=hex(kit.shorts),sk=L.sk,skD=mix(sk,'#7a2432',.3),skL=mix(sk,'#fff0dc',.28),INK='#17131c',lumi=q=>TK.lum(q)>.55;let sd=o.seed*7919+13;const r=(p=1,q)=>{sd=(sd*16807)%2147483647;const v=sd/2147483647;return q===undefined?v*p:p+v*(q-p)};
  const box=(k,f)=>{const[X,Y,W,H]=A[k];x.save();x.beginPath();x.rect(X,Y,W,H);x.clip();x.translate(X,Y);f(W,H);x.restore()},GB=VRG;
  // gambar abu-abu dari model diwarnai, bentuk tembus pandangnya dipertahankan
  const warnai=(k,im,col,f)=>{const[X,Y,W,H]=A[k],c=kerja[0],s=TX/1024;c.width=W*s;c.height=H*s;const y=c.getContext('2d');y.scale(s,s);y.imageSmoothingQuality='high';y.drawImage(im,0,0,W,H);y.globalCompositeOperation='multiply';y.fillStyle=col;y.fillRect(0,0,W,H);y.globalCompositeOperation='destination-in';y.drawImage(im,0,0,W,H);y.globalCompositeOperation='source-over';if(f)f(y,W,H);x.drawImage(c,X,Y,W,H)};
  // lipatan kain: guratan meruncing, gelap di satu sisi dan terang di sisi lain
  const fold=(x0,y0,x1,y1,w,al=.17,cx=0)=>{const mx=(x0+x1)/2+cx,my=(y0+y1)/2;for(const[k,col]of[[1,`rgba(18,8,40,${al})`],[-1,`rgba(255,255,255,${al*.85})`]]){x.fillStyle=col;x.beginPath();x.moveTo(x0,y0);x.quadraticCurveTo(mx+w*k,my+w*.4,x1,y1);x.quadraticCurveTo(mx+w*.12*k,my,x0,y0);x.fill()}};
  const mud=(W,y0,y1,n)=>{for(let i=0;i<n;i++){x.fillStyle=`rgba(122,78,40,${r(.12,.5)})`;x.beginPath();x.ellipse(r(W),r(y0,y1),r(1.5,7),r(1.5,5),r(3),0,7);x.fill()}};
  const txt=(s,X,Y,px,sx,fill,line,lw,max=999)=>{x.save();x.translate(X,Y);x.scale(sx,1);const F=p=>x.font=`${p}px "Dela Gothic One",Impact,sans-serif`;F(px);const mw=x.measureText(s).width*sx;if(mw>max)F(px*max/mw);x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';if(line){x.lineWidth=lw;x.strokeStyle=line;x.strokeText(s,0,0)}x.fillStyle=fill;x.fillText(s,0,0);x.restore()};
  box('jer',(W,H)=>{ // depan di u=.25 (x 256), belakang di x 768
    x.fillStyle=a;x.fillRect(0,0,W,H);const dk=mix(a,'#12082c',.2);
    if(kit.style==='garis'){x.fillStyle=b;for(let i=0;i<14;i++){const X=i*W/14+W/56;x.fillRect(X,0,W/28*1.02,H)}}
    else if(kit.style==='selempang'){x.fillStyle=b;for(const[m,e]of[[256,1],[768,-1]]){x.beginPath();x.moveTo(m-e*205,20);x.lineTo(m-e*110,20);x.lineTo(m+e*225,H-30);x.lineTo(m+e*130,H-30);x.fill()}x.fillRect(0,H-26,W,26)}
    else if(kit.style==='alumni'||kit.style==='kidul'){const A=kit.style==='alumni',c=hex(kit.c);
      // sisi badan, garis tipis dari kerah ke ketiak, dan pinggiran bawah
      x.fillStyle=A?b:c;for(const X of[0,512,1024]){x.beginPath();x.moveTo(X-30,H);x.quadraticCurveTo(X-10,H*.55,X-24,H*.24);x.lineTo(X+24,H*.24);x.quadraticCurveTo(X+10,H*.55,X+30,H);x.fill()}
      for(const m of[256,768])for(const e of[-1,1])for(const[d,w,k]of A?[[0,12,b],[15,5,c]]:[[0,8,b],[18,4,b]]){x.strokeStyle=k;x.lineWidth=w;x.beginPath();x.moveTo(m+e*(60+d),24);x.quadraticCurveTo(m+e*(120+d),96,m+e*(228+d*.4),150);x.stroke()}
      x.fillStyle=A?b:'#ffffff';x.fillRect(0,H-24,W,8);if(A){x.fillStyle=c;x.fillRect(0,H-32,W,4)}}
    else if(o.role!=='wasit'){x.fillStyle=b;for(const X of[0,512,1024]){x.beginPath();x.moveTo(X-34,H);x.quadraticCurveTo(X-6,H*.5,X-26,H*.2);x.lineTo(X+26,H*.2);x.quadraticCurveTo(X+6,H*.5,X+34,H);x.fill()}x.fillStyle=dk;for(let i=0;i<5;i++)for(const m of[256,768]){x.globalAlpha=.4;x.beginPath();x.moveTo(m-190,120+i*62);x.lineTo(m,178+i*62);x.lineTo(m+190,120+i*62);x.lineTo(m+190,138+i*62);x.lineTo(m,196+i*62);x.lineTo(m-190,138+i*62);x.fill()}x.globalAlpha=1}
    // jahitan bahu dan sisi
    x.strokeStyle='rgba(18,8,40,.35)';x.lineWidth=3;for(const X of[0,512,1024]){x.beginPath();x.moveTo(X,60);x.lineTo(X,H);x.stroke()}x.setLineDash([9,7]);x.beginPath();x.moveTo(0,H-14);x.lineTo(W,H-14);x.stroke();x.setLineDash([]);
    if(o.role==='wasit'){/* kerah hitam, lis kuning di bahu, dua saku berlis kuning */x.fillStyle=mix(a,'#ffffff',.1);x.fillRect(0,0,W,34);x.fillStyle=b;for(const X of[0,512,1024]){x.beginPath();x.moveTo(X-30,34);x.lineTo(X+30,34);x.lineTo(X+40,130);x.lineTo(X-40,130);x.fill()}for(const X of[118,302]){x.fillStyle=mix(a,'#ffffff',.1);x.fillRect(X,152,92,88);x.strokeStyle=INK;x.lineWidth=3;x.strokeRect(X,152,92,88);x.fillStyle=b;x.fillRect(X-2,150,96,17)}x.strokeStyle='rgba(0,0,0,.5)';x.lineWidth=4;x.beginPath();x.moveTo(256,34);x.lineTo(256,120);x.stroke();txt('WASIT',768,170,50,1.35,b)}
    else if(o.role==='warga'){if(o.seed%3===0){txt(['KOPI','DANGDUT','MUDIK','RT 05'][o.seed%4],256,190,44,1.3,lumi(a)?INK:'#fff')}}
    else if(kit.style==='alumni'||kit.style==='kidul'){const A=kit.style==='alumni',ink=A?b:'#ffffff',im=TK.lambangIm&&TK.lambangIm[A?'asi':'banteng'];
      if(im)x.drawImage(im,316,104,92,74);txt(o.num,162,150,52,1.25,ink);txt(A?'ALUMNI':'BANTENG',256,226,A?46:42,1.2,ink,null,0,250);txt(A?'SD INPRES':'KIDUL',256,272,A?38:42,1.2,ink,null,0,250);
      txt(String(o.name).toUpperCase(),768,112,38,1.25,ink,null,0,270);txt(o.num,768,254,208,1.25,ink,A?hex(kit.c):hex(kit.c),14,290)}
    else{const cN=kit.style==='garis'||kit.style==='selempang'||!lumi(a)?'#ffffff':INK,ln=cN===INK?'#ffffff':INK;
      if(o.spon){const px=36;x.fillStyle=mix(a,'#12082c',.1);if(kit.style!=='polos'){x.fillStyle=kit.style==='garis'?a:mix(a,'#ffffff',.1);x.beginPath();x.roundRect?x.roundRect(122,221,268,50,12):x.rect(122,221,268,50);x.fill()}txt(o.spon,256,247,px,1.12,lumi(a)&&kit.style!=='garis'?INK:'#ffffff',null,0,236)}
      // lambang desa di dada kiri
      x.save();x.translate(352,150);x.scale(1.25,1);x.fillStyle=b;x.strokeStyle=INK;x.lineWidth=4;x.beginPath();x.moveTo(-20,-24);x.lineTo(20,-24);x.lineTo(20,6);x.quadraticCurveTo(18,22,0,32);x.quadraticCurveTo(-18,22,-20,6);x.closePath();x.fill();x.stroke();x.fillStyle=a;x.beginPath();x.arc(0,0,10,0,7);x.fill();x.restore();txt(o.num,160,152,54,1.25,cN,ln,8);
      txt(String(o.name).toUpperCase(),768,118,40,1.3,cN,ln,8,250);txt(o.num,768,262,212,1.3,cN,ln,18,290)}
    // lipatan: pinggang, ketiak, dan tarikan bahu
    for(const m of[0,512,1024])for(let i=0;i<7;i++){const y=265+i*30,d=i%2?1:-1;fold(m-8,y,m-120-r(50),y+r(-34,20),9,.2);fold(m+8,y,m+120+r(50),y+r(-34,20),9,.2)}
    for(const m of[256,768]){for(const e of[-1,1]){fold(m+e*218,96,m+e*92,206,12,.2,e*14);fold(m+e*230,130,m+e*130,270,11,.16,e*12);fold(m+e*70,H-10,m+e*(52+r(30)),H-120,10,.2);fold(m+e*165,H-8,m+e*140,H-96,9,.18)}fold(m-60,H-36,m+75,H-60,8,.13)}
    x.fillStyle='rgba(24,10,52,.17)';for(const m of[256,768])for(const e of[-1,1]){const t=(...p)=>{x.beginPath();x.moveTo(m+e*p[0],p[1]);for(let i=2;i<p.length;i+=4)x.quadraticCurveTo(m+e*p[i],p[i+1],m+e*p[i+2],p[i+3]);x.closePath();x.fill()};
      t(256,120,170,170,120,150,190,205,256,230);t(256,300,190,300,96,336,190,330,256,352);t(256,372,170,366,60,402,176,398,256,424);t(150,H,130,420,96,372,104,430,112,H)}
    const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'rgba(18,8,40,0)');g.addColorStop(.7,'rgba(18,8,40,0)');g.addColorStop(1,'rgba(18,8,40,.16)');x.fillStyle=g;x.fillRect(0,0,W,H);
    // perlengkapan yang dilukis di baju: rompi parkir dan tali tas selempang
    if(L.rompi){const v=hex(L.rompi);x.fillStyle=v;for(const[p,q]of[[0,206],[306,1024]])x.fillRect(p,34,q-p,H*.72);x.fillStyle='#f3f1e6';x.fillRect(0,232,206,26);x.fillRect(306,232,718,26);for(const X of[110,372,650,860])x.fillRect(X,34,26,200);x.strokeStyle='rgba(18,8,40,.5)';x.lineWidth=5;x.strokeRect(-6,28,212,H*.72+6);x.strokeRect(306,28,800,H*.72+6)}
    if(L.tas){x.strokeStyle=hex(L.tas);x.lineWidth=26;for(const[p,q]of[[120,400],[904,620]]){x.beginPath();x.moveTo(p,30);x.lineTo(q,H-70);x.stroke()}x.fillStyle=hex(L.tas);x.beginPath();x.roundRect?x.roundRect(330,H-170,140,104,18):x.rect(330,H-170,140,104);x.fill();x.fillStyle='rgba(255,255,255,.25)';x.fillRect(346,H-134,108,6)}
    if(o.role!=='wasit')mud(W,H*.72,H,26)});
  box('slv',(W,H)=>{x.fillStyle=kit.style==='polos'&&o.role!=='warga'&&o.role!=='wasit'?a:a;x.fillRect(0,0,W,H);if(kit.style==='garis'){x.fillStyle=b;for(let i=0;i<4;i++)x.fillRect(i*W/4+W/16,0,W/8,H)}if(kit.style==='polos'&&!o.role){x.fillStyle=b;x.fillRect(0,0,28,H)}if(o.role==='wasit'){x.fillStyle=b;x.fillRect(0,0,20,H);x.fillRect(W-20,0,20,H)}if(kit.style==='alumni'){x.fillStyle=hex(kit.c);x.fillRect(0,H-36,W,6)}x.fillStyle=o.role==='warga'?mix(a,'#12082c',.18):b;x.fillRect(0,H-26,W,26);x.fillStyle='rgba(18,8,40,.35)';x.fillRect(0,H-30,W,4);for(let i=0;i<7;i++)fold(r(W),r(20,50),r(W),r(80,130),9,.19);fold(20,96,W-20,112,9,.16)});
  box('sho',(W,H)=>{x.fillStyle=sh;x.fillRect(0,0,W,H);const s2=o.role==='warga'?mix(sh,'#ffffff',.18):lumi(sh)?a:b;x.fillStyle=s2===sh?a:s2;x.fillRect(0,0,34,H);if(o.role!=='wasit')x.fillRect(0,H-15,W,15);x.fillStyle='rgba(18,8,40,.3)';x.fillRect(0,H-19,W,3);x.fillRect(34,0,4,H);for(let i=0;i<11;i++){const X=i/11*W+r(20);fold(X,r(8,40),X+r(-26,26),r(110,190),11,.2)}for(let i=0;i<4;i++)fold(i*80+10,24,i*80+76,46+r(20),9,.18);mud(W,H*.45,H,22)});
  box('sock',(W,H)=>{const s=o.bare?sk:o.gk?a:hex(kit.sock||b),t=lumi(s)?a:b;x.fillStyle=s;x.fillRect(0,0,W,H);if(!o.bare){x.fillStyle=o.role==='wasit'?mix(s,'#ffffff',.12):t===s?INK:t;x.fillRect(0,2,W,22);x.fillRect(0,34,W,7);x.strokeStyle='rgba(18,8,40,.13)';x.lineWidth=2;for(let i=0;i<W;i+=9){x.beginPath();x.moveTo(i,0);x.lineTo(i,H);x.stroke()}x.fillStyle='rgba(255,255,255,.18)';x.fillRect(0,56,50,82);for(let i=0;i<5;i++)fold(r(W),H-60+r(30),r(W),H-24+r(20),6,.25);mud(W,H*.35,H,34)}else{x.fillStyle=skD;x.globalAlpha=.3;x.fillRect(W-70,20,70,90);x.globalAlpha=1;mud(W,H*.5,H,16)}});
  box('leg',(W,H)=>{x.fillStyle=sk;x.fillRect(0,0,W,H);x.fillStyle=skD;x.globalAlpha=.35;x.beginPath();x.ellipse(W,H*.56,30,16,0,0,7);x.fill();x.globalAlpha=.5;x.beginPath();x.ellipse(0,H*.7,30,8,0,0,7);x.fill();x.fillStyle=skL;x.globalAlpha=.8;x.beginPath();x.ellipse(0,H*.53,18,14,0,0,7);x.fill();x.globalAlpha=.3;x.fillStyle=skD;x.fillRect(W*.42,0,12,H*.42);x.globalAlpha=1;if(o.seed%4===1){x.fillStyle='#fbf3e4';x.fillRect(4,H*.5,34,13)}mud(W,H*.4,H,8)});
  box('arm',(W,H)=>{x.fillStyle=sk;x.fillRect(0,0,W,H);x.fillStyle=skD;x.globalAlpha=.34;x.beginPath();x.ellipse(W,H*.4,34,13,0,0,7);x.fill();x.fillRect(W*.45,H*.45,9,H*.3);x.fillRect(W*.55,0,10,H*.3);x.globalAlpha=1;if(!o.gk&&o.seed%3===0&&o.role!=='warga'&&o.role!=='wasit'){x.fillStyle=b;x.fillRect(0,H*.8,W,17);x.fillStyle='rgba(18,8,40,.3)';x.fillRect(0,H*.8+15,W,3)}if(o.role!=='wasit'&&o.seed%5===2){x.fillStyle=INK;x.fillRect(0,H*.84,W,12)}});
  box('shoe',(W0,H)=>{const W=384;x.scale(W0/W,1);const f=o.role==='warga'?sk:hex(o.shoe),k=lumi(f)?mix(f,'#12082c',.72):'#ffffff';x.fillStyle=f;x.fillRect(0,0,W,H);if(o.role==='warga'){x.strokeStyle=o.shoe;x.lineWidth=14;x.beginPath();x.moveTo(150,0);x.quadraticCurveTo(210,20,180,H);x.moveTo(250,0);x.lineTo(180,60);x.stroke();return}
    x.fillStyle=mix(f,'#12082c',.22);x.fillRect(0,H*.72,W,H*.3);x.fillRect(0,0,58,H);x.fillStyle=k;for(let i=0;i<3;i++){x.beginPath();x.moveTo(126+i*34,H*.78);x.lineTo(150+i*34,H*.3);x.lineTo(163+i*34,H*.3);x.lineTo(140+i*34,H*.78);x.fill()}x.fillStyle=mix(f,'#12082c',.4);x.fillRect(96,0,150,20);x.strokeStyle='#ffffff';x.lineWidth=5;for(let i=0;i<5;i++){x.beginPath();x.moveTo(118+i*28,0);x.lineTo(126+i*28,24);x.stroke()}x.strokeStyle='rgba(18,8,40,.4)';x.lineWidth=3;x.beginPath();x.moveTo(296,0);x.quadraticCurveTo(272,50,296,H);x.stroke();mud(W,H*.45,H,22)});
  // wajah: gambar kulit dari model dikalikan warna kulit, lalu detail khas tiap pemain dilukis di atasnya
  box('face',(W,H)=>{x.fillStyle=sk;x.fillRect(0,0,W,H);x.globalCompositeOperation='multiply';x.imageSmoothingQuality='high';x.drawImage(GB.wajah,0,0,W,H);x.globalCompositeOperation='source-over';
    const M=W/2,my=H*.757,gl=mix(L.hc,'#0a0612',.5);x.lineCap='round';x.lineJoin='round';
    // mulut: senyum, tegang, atau meringis
    x.strokeStyle='#4a141c';x.lineWidth=3.2;if(L.mo===1||L.mo===3){x.fillStyle='#7a1c28';x.beginPath();x.moveTo(M-26,my-2);x.quadraticCurveTo(M,my+2,M+26,my-3);x.quadraticCurveTo(M+14,my+(L.mo===3?17:12),M,my+(L.mo===3?17:12));x.quadraticCurveTo(M-16,my+11,M-26,my-2);x.fill();x.save();x.clip();x.fillStyle='#fff';x.fillRect(M-30,my-5,60,L.mo===1?12:9);x.restore();x.stroke()}else{x.beginPath();x.moveTo(M-24,my+1);x.quadraticCurveTo(M+2,my+(L.mo===2?-1:5),M+24,my-1);x.stroke()}
    if(L.tua){/* kerutan dahi, kantung mata, dan lipatan pipi */x.strokeStyle=mix(skD,'#3a0f18',.35);x.lineWidth=2.4;x.globalAlpha=.75;for(const[y,w]of[[.2,70],[.245,86],[.29,64]]){x.beginPath();x.moveTo(M-w,H*y+5);x.quadraticCurveTo(M,H*y-7,M+w,H*y+5);x.stroke()}for(const e of[-1,1]){x.beginPath();x.moveTo(M+e*30,H*.665);x.quadraticCurveTo(M+e*56,H*.72,M+e*50,H*.79);x.moveTo(M+e*48,H*.585);x.quadraticCurveTo(M+e*78,H*.615,M+e*108,H*.58);x.stroke()}x.globalAlpha=1}
    if(L.ac==='k'&&!L.tua){x.fillStyle=gl;x.beginPath();x.moveTo(M-32,my-4);x.quadraticCurveTo(M-16,my-19,M,my-14);x.quadraticCurveTo(M+16,my-19,M+32,my-4);x.quadraticCurveTo(M+14,my-8,M,my-7);x.quadraticCurveTo(M-14,my-8,M-32,my-4);x.fill()}
    if(L.ac==='h'){x.save();x.translate(M,H*.645);x.rotate(-.06);x.fillStyle='#fbf0dc';x.strokeStyle=mix(skD,'#3a0f18',.6);x.lineWidth=2;x.beginPath();x.rect(-24,-6,48,12);x.fill();x.stroke();x.fillStyle='#dcc7a2';x.fillRect(-8,-5,16,10);x.restore()}
    if(L.ac==='s'){x.strokeStyle='#8c2a34';x.lineWidth=3.5;x.beginPath();x.moveTo(M+84,H*.66);x.lineTo(M+112,H*.72);x.moveTo(M+90,H*.71);x.lineTo(M+106,H*.67);x.stroke()}
    if(L.ac==='r')for(const e of[-1,1]){x.save();x.translate(M+e*100,H*.70);x.rotate(e*.25);x.fillStyle='#fbfbf6';x.strokeStyle=INK;x.lineWidth=2;x.fillRect(-9,-11,18,22);x.strokeRect(-9,-11,18,22);x.restore()}
    if(o.seed%4===2&&L.ac!=='k'){x.fillStyle=gl;for(let i=0;i<4;i++){x.globalAlpha=.05;const d=i*5;x.beginPath();x.moveTo(M-150+d*2,H*.70+d);x.quadraticCurveTo(M-70,my+4+d,M-28,my+9+d*.6);x.quadraticCurveTo(M,my+5+d,M+28,my+9+d*.6);x.quadraticCurveTo(M+70,my+4+d,M+150-d*2,H*.70+d);x.lineTo(M+130,H);x.lineTo(M-130,H);x.fill()}x.globalAlpha=1}});
  {const ir=mix(L.hc,['#a8622a','#8a5a3a','#6d5a78'][L.eye]||'#a8622a',.72);warnai('iris',GB.iris,mix(ir,'#ffffff',.18),(y,W,H)=>y.drawImage(GB.kilau,0,0,W,H));x.drawImage(GB.white,...A.white);warnai('line',GB.line,'#2a1a20');warnai('lash',GB.lash,'#2a1a20');const br=L.h==='o'?INK:mix(L.hc,'#0a0612',.45);warnai('brow',GB.brow,br,(y,W,H)=>{if(L.eye!==2){y.globalCompositeOperation='source-over';for(const d of[1.6,-1.2]){const c=kerja[1];c.width=W;c.height=H;const z=c.getContext('2d');z.drawImage(GB.brow,0,d,W,H);z.globalCompositeOperation='source-in';z.fillStyle=br;z.fillRect(0,0,W,H);y.drawImage(c,0,0,W,H)}}})}
  const col={sole:lumi(hex(o.shoe))?'#2a2632':'#f2f0ea',glove:mix(kit.b,'#ffffff',.86),skin:sk,skin2:mix(sk,skD,.55),dark:'#23202c',hem:mix(a,'#12082c',.5),trim:o.role==='wasit'?mix(a,'#ffffff',.1):o.role==='warga'?mix(a,'#12082c',.2):b,short:sh,lace:'#fff',ear:skD,hand:o.gk?mix(kit.b,'#ffffff',.86):sk};if(o.role==='warga')col.sole=hex(o.shoe);
  Object.keys(SW).forEach(k=>{x.fillStyle=col[k];x.fillRect(SW[k][0]-22,SW[k][1]-28,44,56)});
  };lukis();const t=new T.CanvasTexture(c),v=versi();t.anisotropy=4;t.lukis=lukis;t.versi=v;t.pakai=0;t.onUpdate=()=>{c.width=c.height=1};
  // Yang tidak dipakai siapa pun dilepas: yang digambar sebelum huruf atau lambang siap, dan yang terlama kalau sudah terlalu banyak
  for(const[k,q]of atlases)if(!q.pakai&&(q.versi!==v||atlases.size>70))lepas(k,q);
  atlases.set(key,t);TK.unggah&&TK.unggah(t);return t};
// Cel shading khusus pemain: empat tingkat terang, bayangan sedikit ungu, dan cahaya tepi tipis
const ramp=new T.DataTexture(new Uint8Array([138,138,138,176,176,176,236,236,236,255,255,255].concat([255,255,255,255,255,255,255,255,255,255,255,255])),8,1,T.RGBFormat);ramp.minFilter=ramp.magFilter=T.NearestFilter;ramp.needsUpdate=true;
TK.manMat=({rambut,...o})=>{const m=new T.MeshToonMaterial({gradientMap:ramp,...o});if(rambut)m.defines={...m.defines,RAMBUT:1};m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <lights_fragment_begin>',T.ShaderChunk.lights_fragment_begin.replace(/receiveShadow/g,'(receiveShadow&&!muka)')).replace('void main() {','void main() {\nbool muka=false;\n#if defined(USE_MAP)&&!defined(RAMBUT)\nmuka=vUv.x<.4375&&vUv.y<.5312&&vUv.y>.094;\n#endif\n');s.fragmentShader=s.fragmentShader.replace('#include <tonemapping_fragment>','{float q=1.-clamp(dot(normalize(vViewPosition),normal),0.,1.);float up=smoothstep(-.25,.6,normal.y);gl_FragColor.rgb+=diffuseColor.rgb*smoothstep(.62,.74,q)*up*.26;}\n#include <tonemapping_fragment>')};return m};
Object.assign(TK,{BONE:B,DIM,skeleton,REST,SPON,HEADC:HC});
}
