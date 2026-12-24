// Dunia kampung: lapangan, gawang, dan suporter 3D di depan latar statis yang sudah dipanggang (js/bg-*.js, lihat tools/bake.html).
{
const T=THREE,C=h=>new T.Color(h);
let seed=7;const sr=(a=1,b)=>{seed=(seed*16807)%2147483647;const r=seed/2147483647;return b===undefined?r*a:a+r*(b-a)};
// Gabungkan banyak bentuk jadi satu geometri berwarna supaya ringan digambar
class Kit{
  constructor(){this.p=[];this.n=[];this.c=[]}
  add(g,color,pos=[0,0,0],rot=[0,0,0],scl=[1,1,1]){
    g=g.index?g.toNonIndexed():g;const m=new T.Matrix4().compose(new T.Vector3(...pos),new T.Quaternion().setFromEuler(new T.Euler(...rot)),new T.Vector3(...scl));
    g.applyMatrix4(m);g.computeVertexNormals();const c=C(color),a=g.attributes.position;
    for(let i=0;i<a.count;i++){this.p.push(a.getX(i),a.getY(i),a.getZ(i));this.n.push(g.attributes.normal.getX(i),g.attributes.normal.getY(i),g.attributes.normal.getZ(i));this.c.push(c.r,c.g,c.b)}
    g.dispose();return this}
  box(w,h,d,c,p,r,s){return this.add(new T.BoxGeometry(w,h,d),c,p,r,s)}
  cyl(a,b,h,n,c,p,r,s){return this.add(new T.CylinderGeometry(a,b,h,n),c,p,r,s)}
  ico(r,c,p,rot,s,d=0){return this.add(new T.IcosahedronGeometry(r,d),c,p,rot,s)}
  geo(){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(this.n,3));g.setAttribute('color',new T.Float32BufferAttribute(this.c,3));return g}
}
// Cel shading: tiga tingkat terang
const gm3=new T.DataTexture(new Uint8Array([150,150,150,205,205,205,255,255,255,255,255,255]),4,1,T.RGBFormat);gm3.minFilter=gm3.magFilter=T.NearestFilter;gm3.needsUpdate=true;TK.grad=gm3;
const vmat=()=>new T.MeshToonMaterial({vertexColors:true,gradientMap:gm3});
const SKY={pagi:{fog:'#bcd6e6',sun:'#fff7df',si:.78,hs:'#e4f4ff',hg:'#9fc07a',hi:.5,dir:[-28,46,24]},
  sore:{fog:'#d8b48c',sun:'#ffd29a',si:.86,hs:'#ffe2d0',hg:'#a88a78',hi:.6,dir:[-46,26,16]},
  malam:{fog:'#141c3c',sun:'#eef2ff',si:.92,hs:'#a9b8ff',hg:'#5f6796',hi:.6,dir:[18,50,26]}};

// Gerak ringan dihitung kartu grafis: waktu (uT) dan ramainya penonton (uC) dikirim sekali per gambar, lalu titik-titiknya digoyang di shader
const uT={value:0},uC={value:0},uA={value:1},tenang=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion:reduce)').matches;
const goyang=(m,kode,cari='#include <begin_vertex>')=>{m.onBeforeCompile=s=>{s.uniforms.uT=uT;s.uniforms.uC=uC;s.vertexShader='uniform float uT,uC;\n'+s.vertexShader.replace(cari,cari+'\n'+kode)};m.customProgramCacheKey=()=>'g'+kode;return m};
// Bayangan awan yang lewat pelan di atas tanah. q: ukuran x, awal x, ukuran z, awal z dari gambar tanah dalam meter
const awan=(m,q)=>{m.onBeforeCompile=s=>{s.uniforms.uT=uT;s.uniforms.uA=uA;s.fragmentShader='uniform float uT,uA;\n'+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
  {float X=vUv.x*${q[0].toFixed(2)}+${q[1].toFixed(2)},Z=${q[3].toFixed(2)}-vUv.y*${q[2].toFixed(2)};float n=sin(X*.11+uT*.17)+sin(Z*.15-uT*.07+sin(X*.06)*1.5)+.5*sin((X+Z)*.21+uT*.2);diffuseColor.rgb*=1.-.2*uA*smoothstep(.5,1.35,n);}`)};m.customProgramCacheKey=()=>'a'+q.join();return m};
// Latar dimuat hanya untuk waktu yang dipakai
const clampW=v=>v<0?0:v>1?1:v;
const load=k=>(load[k]=load[k]||new Promise(ok=>{if(TK.BG&&TK.BG[k])return ok(TK.BG[k]);const e=document.createElement('script');e.src=`js/bg-${k}.js`;e.onload=()=>ok(TK.BG[k]);e.onerror=()=>{load[k]=null;ok(null)};document.head.append(e)}));
const tcache={};
const tex=(k,n)=>{const id=k+n;if(tcache[id])return tcache[id];const t=tcache[id]=new T.Texture();t.keep=true;t.wrapS=n==='far'?T.RepeatWrapping:T.MirroredRepeatWrapping;t.anisotropy=8;t.ready=load(k).then(b=>b&&new Promise(ok=>{const i=new Image();i.onload=()=>{t.image=i;t.needsUpdate=true;ok(i)};i.onerror=()=>ok(null);i.src=b[n]}));return t};
TK.World=class{
  constructor(scene){this.scene=scene;this.g=null;
    this.hemi=new T.HemisphereLight();this.sun=new T.DirectionalLight();this.sun.castShadow=true;const s=this.sun.shadow;s.mapSize.set(2048,2048);s.camera.left=-52;s.camera.right=52;s.camera.top=40;s.camera.bottom=-40;s.camera.near=1;s.camera.far=140;s.bias=-.0006;s.normalBias=.03;
    scene.add(this.hemi,this.sun,this.sun.target);this.cheer=0}
  build(o){
    this.diam=0;if(this.g){this.scene.remove(this.g);this.g.traverse(m=>{m.geometry&&m.geometry.dispose();if(m.material){m.material.map&&!m.material.map.keep&&m.material.map.dispose();m.material.dispose()}})}
    seed=o.size.L*31+7;const g=this.g=new T.Group(),{L,W}=o.size,hx=L/2,hz=W/2,sf=o.surface,k=SKY[o.time],night=o.time==='malam';
    this.o=o;this.k=k;
    this.scene.fog=new T.Fog(k.fog,75,290);this.tm=[];this.wk=-1;
    this.hemi.color.set(k.hs);this.hemi.groundColor.set(k.hg);this.sun.color.set(k.sun);this.dir=new T.Vector3(...k.dir);
    const id=this.id=o.time;this.scene.background=C(k.fog);
    // langit, awan, dan gunung: satu gambar melingkar
    const sk=new T.Mesh(new T.SphereGeometry(420,64,20,0,6.2832,34*Math.PI/180,60*Math.PI/180),new T.MeshBasicMaterial({map:tex(id,'far'),side:T.BackSide,fog:false,depthWrite:false}));this.tm.push(sk.material);tex(id,'far').repeat.x=-1;tex(id,'far').offset.x=1.25;sk.renderOrder=-9;g.add(sk);this.sk=sk;
    const M=this.mg=new T.Group();g.add(M);
    // tanah sekitar dan lapangan
    const gt=new T.CanvasTexture(this.turf(1024,1024,85));gt.wrapS=gt.wrapT=T.RepeatWrapping;gt.repeat.set((L+40)/12,(W+96)/12);gt.anisotropy=8;const gm=new T.Mesh(new T.PlaneGeometry(L+40,W+96),awan(new T.MeshToonMaterial({map:gt,gradientMap:gm3}),[12,-(L+40)/2,12,35+(W+96)/2]));gm.rotation.x=-Math.PI/2;gm.position.set(0,-.06,35);gm.receiveShadow=true;g.add(gm);this.gt=gt;
    const pm=new T.Mesh(new T.PlaneGeometry(L+8,W+8),awan(new T.MeshToonMaterial({map:this.pitchTex(o,sf),gradientMap:gm3}),[L+8,-(L+8)/2,W+8,(W+8)/2]));pm.rotation.x=-Math.PI/2;pm.receiveShadow=true;M.add(pm);this.pt=pm.material.map;
    this.pd=[];for(const p of o.puddles||[]){const m=new T.Mesh(new T.CircleGeometry(p.r,9),new T.MeshPhongMaterial({color:'#8fd0f5',transparent:true,opacity:.62,shininess:120,specular:'#ffffff'}));m.rotation.x=-Math.PI/2;m.rotation.z=p.r*9;m.scale.y=.65;m.position.set(p.x,.018,p.z);m.receiveShadow=true;M.add(m);this.pd.push(m)}
    // desa dan penonton: gambar tegak di tiga sisi lapangan
    const X=hx+15,Z=-hz-9;this.strip(M,'near',X*2,22.4,0,Z,0,.5-X/164);for(const e of[-1,1]){this.strip(M,'near',hz*2+58,22.4,e*X,Z+hz+29,-e*Math.PI/2,e<0?.02:.55);this.strip(M,'crowd',hz*2+3,2.93,e*(hx+4.7),0,-e*Math.PI/2,e<0?.3:.7)}this.strip(M,'crowd',hx*2+9.4,2.93,0,-hz-3.9,0,0);
    this.goals(M,o);if(o.size.cage)this.cage(M,o);else this.grass(M,o);this.lamps(M,hx,hz,night);this.fans(M,hx,hz,o.teams);this.warga(M,g,hx,hz,night);this.ring(g,o);
    tex(id,'near').ready&&load('rumput').then(b=>{if(!b||this.g!==g)return;const i=new Image();i.onload=()=>{if(this.g===g)for(const[t,q]of[[this.gt,85],[this.pt,this.ps],[this.at,40]])if(t!==this.pt||!o.size.cage)this.weave(t,i,q)};i.src=b.grass});
    {const v=[];for(let i=0;i<2600;i++){const x=sr(-45,45),y=sr(0,30),z=sr(-30,48);v.push(x,y,z,x-.12,y-.9,z)}const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(v,3));this.rain=new T.LineSegments(q,new T.LineBasicMaterial({color:'#dbe7ee',transparent:true,opacity:.42}));this.rain.frustumCulled=false;g.add(this.rain)}
    this.wet(o.wet||0);
    this.scene.add(g);
  }
  // Cuaca: 0 cerah, 1 hujan deras. Mengubah warna, genangan, dan tirai hujan tanpa membangun ulang lapangan.
  wet(w){
    if(Math.abs(w-this.wk)<.004)return;this.wk=w;const k=this.k,night=this.id==='malam',t=C('#ffffff').lerp(C(night?'#8d93a8':'#a3a9ae'),w),f=C(k.fog).lerp(C('#8f9ba3'),night?0:.6*w);
    for(const m of this.tm)m.color.copy(t);this.scene.fog.color.copy(f);this.scene.background.copy(f);this.hb=this.hemi.intensity=k.hi+.1*w;this.sun.intensity=k.si*(1-.38*w);
    this.rain.visible=w>.03;this.rain.material.opacity=.42*w;for(const m of this.pd){const s=clampW((w-.25)/.75);m.visible=s>0;m.material.opacity=.62*s;m.scale.set(.5+.5*s,.65*(.5+.5*s),1)}}
  // Papan gambar dari latar panggangan. w meter lebarnya, u0 titik mulai pada gambar.
  strip(g,n,w,h,x,z,ry,u0,s=1){const W=(n==='near'?164:20)*s,nr=n==='near',q=new T.PlaneGeometry(w,h*s,Math.ceil(w/(nr?2.5:.8)),nr?6:1),uv=q.attributes.uv;for(let i=0;i<uv.count;i++)uv.setX(i,u0+uv.getX(i)*w/W);
    // Penonton berjingkrak, makin heboh saat ada sorakan, ditambah ombak dari kiri ke kanan. Pucuk pohon melambai tertiup angin.
    const m=new T.Mesh(q,goyang(new T.MeshBasicMaterial({map:tex(this.id,n),transparent:true,alphaTest:.25,fog:false,side:T.DoubleSide}),nr?'transformed.x+=pow(max(0.,uv.y-.34),1.4)*(.9*sin(uT*.9+position.x*.16)+.35*sin(uT*2.3+position.x*.5));':'{float h=fract(sin(floor(position.x*1.25)*12.9898)*43758.5);transformed.y+=uv.y*(abs(sin(uT*3.6+h*6.283))*(.1+.42*uC)+(.05+.35*uC)*max(0.,sin(position.x*.22-uT*2.2)));transformed.x+=uv.y*.06*sin(uT*1.7+h*9.);}'));this.tm.push(m.material);m.position.set(x,h*s/2-.04,z);m.rotation.y=ry;m.renderOrder=n==='near'?-3:-2;g.add(m);return m}
  // Kanvas rumput dasar dengan bercak alami yang menyambung di tepinya
  turf(w,h,s){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.fillStyle='#5f7f3b';x.fillRect(0,0,w,h);for(let i=0;i<70;i++){const X=sr(w),Y=sr(h),r=sr(.4,2.2)*s,k=sr();for(const a of[-w,0,w])for(const b of[-h,0,h]){const q=x.createRadialGradient(X+a,Y+b,0,X+a,Y+b,r);q.addColorStop(0,k<.4?'rgba(62,88,34,.5)':k<.75?'rgba(118,140,66,.45)':'rgba(128,104,66,.4)');q.addColorStop(1,'rgba(95,127,59,0)');x.fillStyle=q;x.fillRect(X+a-r,Y+b-r,r*2,r*2)}}return c}
  // Jalin serat rumput asli ke tekstur, 3 meter per ubin
  weave(t,img,s){const c=t.image,x=c.getContext('2d'),n=Math.max(8,Math.round(s*3)),q=document.createElement('canvas');q.width=q.height=n;const y=q.getContext('2d');y.drawImage(img,0,0,n,n);{const d=y.getImageData(0,0,n,n),a=d.data;let m=0;for(let i=0;i<a.length;i+=4)m+=a[i+1];m/=n*n;for(let i=0;i<a.length;i+=4){const v=118+(a[i+1]-m)*1.5;a[i]=v+(a[i]-a[i+1])*.35;a[i+1]=v;a[i+2]=v+(a[i+2]-a[i+1])*.2}y.putImageData(d,0,0)}x.save();x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='overlay';x.globalAlpha=.85;x.fillStyle=x.createPattern(q,'repeat');x.fillRect(0,0,c.width,c.height);x.restore();t.needsUpdate=true}
  // Arena berantem: depan gawang yang dikelilingi penonton
  ring(g,o){
    const {gw,gh}=o.size,A=this.ag=new T.Group();A.visible=false;g.add(A);const c=this.turf(1760,960,40),x=c.getContext('2d'),sp=(px,py,rx,ry,col)=>{x.save();x.translate(px*40,py*40);x.scale(rx*40,ry*40);const q=x.createRadialGradient(0,0,.1,0,0,1);q.addColorStop(0,col);q.addColorStop(1,'rgba(150,110,66,0)');x.fillStyle=q;x.fillRect(-1,-1,2,2);x.restore()};
    sp(22,6.2,gw*.75,3.4,'rgba(150,108,64,.95)');for(let i=0;i<16;i++)sp(sr(9,35),sr(9,16),sr(1,3),sr(.5,1.3),'rgba(152,112,68,.7)');x.strokeStyle='rgba(250,249,240,.8)';x.lineWidth=5;const w2=gw/2+3.4;x.beginPath();x.moveTo(0,240);x.lineTo(1760,240);x.moveTo((22-w2)*40,240);x.lineTo((22-w2)*40,440);x.lineTo((22+w2)*40,440);x.lineTo((22+w2)*40,240);x.stroke();
    const t=this.at=new T.CanvasTexture(c);t.anisotropy=8;const m=new T.Mesh(new T.PlaneGeometry(44,24),new T.MeshToonMaterial({map:t,gradientMap:gm3}));m.rotation.x=-Math.PI/2;m.position.set(0,-.01,0);m.receiveShadow=true;A.add(m);
    const q=new T.Group(),k=[this.net,this.nb,this.np];q.rotation.y=-Math.PI/2;this.goals(q,{size:{gw,gh,L:12}},[-1]);[this.net,this.nb,this.np]=k;A.add(q);
    this.strip(A,'crowd',30,2.93,0,-9.4,0,.15,1.2);for(const e of[-1,1])this.strip(A,'crowd',17,2.93,e*19.6,-3.2,-e*.95,e<0?.4:.9,1.2);this.strip(A,'near',120,22.4,0,-17,0,.12)}
  arena(on){if(this.ag){this.ag.visible=on;this.mg.visible=!on}}
  lamps(g,hx,hz,night){
    const lp=new Kit().cyl(.09,.13,8,8,'#8b8f94',[0,4,0]).box(1.9,.5,.2,'#5c6168',[0,8,0],[.35,0,0]).geo(),ls=[[-hx*.62,-hz-5.2,0],[hx*.62,-hz-5.2,0],[-hx-5.8,hz*.2,1.571],[hx+5.8,hz*.2,-1.571]];for(const l of ls){const m=new T.Mesh(lp,vmat());m.position.set(l[0],0,l[1]);m.rotation.y=l[2];g.add(m)}
    if(night){const gl=document.createElement('canvas');gl.width=gl.height=64;const q=gl.getContext('2d'),gr=q.createRadialGradient(32,32,2,32,32,32);gr.addColorStop(0,'rgba(255,250,225,1)');gr.addColorStop(.25,'rgba(255,240,190,.5)');gr.addColorStop(1,'rgba(255,240,190,0)');q.fillStyle=gr;q.fillRect(0,0,64,64);const tx=new T.CanvasTexture(gl);for(const l of ls){const s=new T.Sprite(new T.SpriteMaterial({map:tx,blending:T.AdditiveBlending,depthWrite:false,fog:false}));s.position.set(l[0],8,l[1]+.3);s.scale.setScalar(5.5);g.add(s)}}
    if(this.o.size.cage)return;const pl=new Kit();for(const a of[-1,1])for(const e of[-1,1])pl.cyl(.025,.03,1.4,5,'#e8d9a8',[a*hx,.7,e*hz]).box(.42,.28,.02,'#d22630',[a*hx+.22,1.24,e*hz]);g.add(new T.Mesh(pl.geo(),vmat()))}
  // Lapangan semen bercat yang sudah pudar dan retak, untuk street ball
  courtTex(o,sf){
    const {L,W,gw}=o.size,s=this.ps=Math.min(40,2600/(L+8)),c=document.createElement('canvas');c.width=(L+8)*s;c.height=(W+8)*s;const x=c.getContext('2d');x.scale(s,s);x.fillStyle='#96958e';x.fillRect(0,0,L+8,W+8);x.translate(4,4);
    const spot=(a,b,r,col,al)=>{const q=x.createRadialGradient(a,b,0,a,b,r);q.addColorStop(0,col);q.addColorStop(1,'rgba(0,0,0,0)');x.globalAlpha=al;x.fillStyle=q;x.fillRect(a-r,b-r,r*2,r*2);x.globalAlpha=1};
    x.fillStyle=sf.c1;x.fillRect(0,0,L,W);const m=W/2,bd=o.boxD,bw=o.boxW,r=Math.min(9,W*.145);x.fillStyle=sf.patch;x.fillRect(0,m-bw,bd,bw*2);x.fillRect(L-bd,m-bw,bd,bw*2);x.beginPath();x.arc(L/2,m,r,0,7);x.fill();
    // bekas pakai: cat pudar, noda, dan bercak semen yang terkelupas
    for(let i=0;i<60;i++)spot(sr(L),sr(W),sr(1.5,5),sr()<.5?'rgba(255,255,255,.5)':'rgba(20,30,34,.6)',sr(.12,.3));
    for(let i=0;i<90;i++){const a=sr(L),b=sr(W),q=sr(.08,.5);x.globalAlpha=sr(.25,.7);x.fillStyle='#a3a29a';x.beginPath();for(let k=0;k<9;k++){const t=k/9*6.283,u=q*sr(.5,1.1);x[k?'lineTo':'moveTo'](a+Math.cos(t)*u*1.4,b+Math.sin(t)*u)}x.fill()}x.globalAlpha=1;
    x.strokeStyle='rgba(30,34,38,.55)';for(let i=0;i<12;i++){let a=sr(L),b=sr(W),h=sr(6.283);x.lineWidth=sr(.025,.06);x.beginPath();x.moveTo(a,b);for(let k=0;k<14;k++){h+=sr(-.6,.6);a+=Math.cos(h)*.5;b+=Math.sin(h)*.5;x.lineTo(a,b)}x.stroke()}
    x.strokeStyle='#f7f5ea';x.lineWidth=.13;x.globalAlpha=.9;x.strokeRect(.07,.07,L-.14,W-.14);x.beginPath();x.moveTo(L/2,0);x.lineTo(L/2,W);x.stroke();x.beginPath();x.arc(L/2,m,r,0,7);x.stroke();for(const e of[0,L-bd])x.strokeRect(e,m-bw,bd,bw*2);x.fillStyle='#f7f5ea';for(const e of[L/2,5,L-5]){x.beginPath();x.arc(e,m,.17,0,7);x.fill()}
    const t=new T.CanvasTexture(c);t.anisotropy=8;return t}
  // Kurungan pagar kawat. Sisi dekat kamera dibuat tipis supaya permainan tetap terlihat.
  cage(g,o){
    const {L,W,gw,gh}=o.size,hx=L/2,hz=W/2,H=5,c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');x.strokeStyle='#eef1f2';x.lineWidth=5;x.beginPath();for(const d of[-64,0,64]){x.moveTo(d,0);x.lineTo(d+64,64);x.moveTo(d+64,0);x.lineTo(d,64)}x.stroke();
    const net=(w,h,px,py,pz,ry,op=.62)=>{const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(w/.42,h/.42);t.anisotropy=8;const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:t,transparent:true,opacity:op,side:T.DoubleSide,depthWrite:false,color:'#c9d1d6'}));m.position.set(px,py,pz);m.rotation.y=ry;m.renderOrder=2;g.add(m)};
    const k=new Kit(),P='#3a4450',B='#d9482f',rail=(a,b,z,y,r=.045)=>k.cyl(r,r,b-a,6,P,[(a+b)/2,y,z],[0,0,Math.PI/2]);
    // sisi jauh dengan dua pintu, tempat penonton menerobos saat rusuh
    const D=1.3,gt=[-hx*.5,hx*.5],e=[-hx,gt[0]-D,gt[0]+D,gt[1]-D,gt[1]+D,hx];for(let i=0;i<6;i+=2){const a=e[i],b=e[i+1],w=b-a;net(w,H,(a+b)/2,H/2,-hz,0);rail(a,b,-hz,2.5);k.box(w,.4,.07,B,[(a+b)/2,.2,-hz]);const n=Math.max(1,Math.round(w/4.5));for(let j=0;j<=n;j++)k.cyl(.06,.07,H,7,P,[a+w*j/n,H/2,-hz])}
    for(const q of gt){net(D*2,H-2.6,q,2.6+(H-2.6)/2,-hz,0);rail(q-D,q+D,-hz,2.6)}rail(-hx,hx,-hz,H);
    // belakang gawang
    for(const s of[-1,1]){const X=s*hx,w=hz-gw/2;for(const z of[-1,1]){net(w,H,X,H/2,z*(gw/2+w/2),Math.PI/2);k.box(.07,.4,w,B,[X,.2,z*(gw/2+w/2)]);for(let j=1;j<=3;j++)k.cyl(.06,.07,H,7,P,[X,H/2,z*(gw/2+w*j/3)])}net(gw,H-gh,X,gh+(H-gh)/2,0,Math.PI/2);k.cyl(.045,.045,W,6,P,[X,H,0],[Math.PI/2,0,0])}
    net(L,2.2,0,1.1,hz,0,.16);rail(-hx,hx,hz,.06,.07);
    const m=new T.Mesh(k.geo(),vmat());m.castShadow=true;g.add(m)}
  pitchTex(o,sf){
    if(o.size.cage)return this.courtTex(o,sf);
    const {L,W,gw}=o.size,s=this.ps=Math.min(24,2600/(L+8)),c=document.createElement('canvas');c.width=(L+8)*s;c.height=(W+8)*s;const x=c.getContext('2d');x.scale(s,s);
    x.fillStyle=sf.c1;x.fillRect(0,0,L+8,W+8);
    const blob=(px,py,r,col,al,n=11)=>{x.globalAlpha=al;x.fillStyle=col;x.beginPath();for(let i=0;i<n;i++){const a=i/n*6.283,q=r*sr(.84,1.08);x[i?'lineTo':'moveTo'](px+Math.cos(a)*q,py+Math.sin(a)*q)}x.fill();x.globalAlpha=1};
    for(let i=0;i<L*W/14;i++)blob(sr(L+8),sr(W+8),sr(.4,2.6),sr()<.5?sf.c2:sf.c3,sr(.25,.6));
    // rimbun lebih gelap, gundul bertanah dengan tepi rumput compang-camping
    for(const p of o.turf)if(p.tall){blob(p.x+L/2+4,p.z+W/2+4,p.r*1.05,sf.c3,.75,15);blob(p.x+L/2+4,p.z+W/2+4,p.r*.7,'#3d6228',.5)}
    for(const p of o.turf)if(!p.tall){const X=p.x+L/2+4,Y=p.z+W/2+4;blob(X,Y,p.r*1.08,'#7d8042',.8,38);blob(X,Y,p.r*.95,sf.patch,1,38);blob(X-p.r*.1,Y-p.r*.1,p.r*.62,sf.patch2,.7,30);for(let i=0;i<p.r*5;i++){const a=sr(6.283),q=p.r*sr(.1,.95);blob(X+Math.cos(a)*q,Y+Math.sin(a)*q,sr(.07,.2),sr()<.55?sf.c1:'#7d5d3c',1,6)}}
    // garis kapur, sengaja tidak lurus sempurna
    const line=pts=>{for(let q=0;q<2;q++){x.strokeStyle='#fbfaf2';x.globalAlpha=q?.55:.72;x.lineWidth=q?.07:.13;x.beginPath();pts.forEach((p,i)=>x[i?'lineTo':'moveTo'](p[0]+4+sr(-.035,.035),p[1]+4+sr(-.035,.035)));x.stroke()}x.globalAlpha=1};
    const seg=(a,b,c2,d)=>{const n=Math.ceil(Math.hypot(c2-a,d-b)/1.4);line([...Array(n+1)].map((_,i)=>[a+(c2-a)*i/n,b+(d-b)*i/n]))};
    const arc=(cx,cy,r,a,b)=>line([...Array(33)].map((_,i)=>[cx+Math.cos(a+(b-a)*i/32)*r,cy+Math.sin(a+(b-a)*i/32)*r]));
    seg(0,0,L,0);seg(0,W,L,W);seg(0,0,0,W);seg(L,0,L,W);seg(L/2,0,L/2,W);const m=W/2,bd=o.boxD,bw=o.boxW,r=Math.min(9,W*.145);arc(L/2,m,r,0,6.283);arc(L/2,m,.15,0,6.283);
    for(const e of[0,1]){const f=v=>e?L-v:v;seg(f(0),m-bw,f(bd),m-bw);seg(f(bd),m-bw,f(bd),m+bw);seg(f(bd),m+bw,f(0),m+bw);const b2=bd*.36,w2=gw/2+(bw-gw/2)*.35;seg(f(0),m-w2,f(b2),m-w2);seg(f(b2),m-w2,f(b2),m+w2);seg(f(b2),m+w2,f(0),m+w2);arc(f(Math.min(11,Math.max(5,bd*.67))),m,.13,0,6.283);
      for(const z of[0,W])arc(f(0),z,.8,e?(z?Math.PI:Math.PI/2):(z?-Math.PI/2:0),e?(z?Math.PI*1.5:Math.PI):(z?0:Math.PI/2))}
    const t=new T.CanvasTexture(c);t.anisotropy=8;return t;
  }
  // Rumput 3D dengan tinggi tidak rata; tanah gundul dibiarkan kosong
  grass(g,o){
    const {L,W}=o.size,b=new T.BufferGeometry(),v=[],n=[],c=[],A=C('#41642a'),B=C('#94b04f');for(let i=0;i<4;i++){const a=i*1.7,x=Math.cos(a)*.07,z=Math.sin(a)*.07,w=.035,l=(i%2?1:-1)*.06,h=[1,.72,.88,.6][i];v.push(x-w,0,z,x+w,0,z,x+l,h,z+.03);for(let q=0;q<3;q++){n.push(0,1,0);const k=q===2?B:A;c.push(k.r,k.g,k.b)}}
    b.setAttribute('position',new T.Float32BufferAttribute(v,3));b.setAttribute('normal',new T.Float32BufferAttribute(n,3));b.setAttribute('color',new T.Float32BufferAttribute(c,3));
    const list=[],put=(x,z,h)=>{for(const p of o.turf)if(!p.tall&&Math.hypot(x-p.x,z-p.z)<p.r*.95)return;list.push([x,z,h])};
    for(const p of o.turf)if(p.tall)for(let i=0;i<p.r*p.r*11;i++){const a=sr(6.283),q=p.r*Math.sqrt(sr());put(p.x+Math.cos(a)*q,p.z+Math.sin(a)*q,sr(.16,.4)*(1.25-q/p.r*.6))}
    for(const p of o.turf)if(!p.tall)for(let i=0;i<p.r*13;i++){const a=sr(6.283),q=p.r*sr(.96,1.25);put(p.x+Math.cos(a)*q,p.z+Math.sin(a)*q,sr(.08,.26))}
    for(let i=0;i<L*W*.5;i++)put(sr(-L/2-3.5,L/2+3.5),sr(-W/2-3.5,W/2+3.5),sr(.05,.17));for(let i=0;i<L*7;i++)put(sr(-L/2-6,L/2+6),(sr()<.6?-1:1)*(W/2+sr(1.2,5)),sr(.2,.5));
    const m=new T.InstancedMesh(b,new T.MeshToonMaterial({vertexColors:true,side:T.DoubleSide,gradientMap:gm3}),list.length),q=new T.Object3D();list.forEach((p,i)=>{q.position.set(p[0],0,p[1]);q.rotation.y=sr(6.28);q.scale.set(1+p[2]*1.6,p[2],1+p[2]*1.6);q.updateMatrix();m.setMatrixAt(i,q.matrix)});m.receiveShadow=true;g.add(m)}
  // Suporter dua kampung: papan spanduk, bendera raksasa, asap warna, dan konfeti
  fans(g,hx,hz,teams){
    const tx=['HAJAR TERUS!','SOTO BU TINI','DUEL TIGA DESA','SOUND PAK RW','JANGAN KASIH KENDOR','BENGKEL UDIN'],n=Math.round((hx*2-4)/8.5);
    for(let i=0;i<n;i++){const c=document.createElement('canvas');c.width=512;c.height=64;const x=c.getContext('2d'),t=teams[(i>>1)%2],s=i%2?tx[(i>>1)%6]:`AYO ${t.name.toUpperCase()}`,w=i%3===2;x.fillStyle=w?'#ffffff':t.a;x.fillRect(0,0,512,64);x.fillStyle=w?t.a:t.b;x.fillRect(0,0,14,64);x.fillRect(498,0,14,64);x.fillStyle=w?'#17131c':TK.lum(t.a)>.55?'#17131c':'#ffffff';let f=40;do x.font=`${f--}px "Dela Gothic One",Impact,sans-serif`;while(x.measureText(s).width>460);x.textAlign='center';x.textBaseline='middle';x.fillText(s,256,35);
      const m=new T.Mesh(new T.PlaneGeometry(8.1,1),new T.MeshBasicMaterial({map:new T.CanvasTexture(c)}));m.position.set(-hx+2+(i+.5)*(hx*2-4)/n,.52,-hz-2.4);m.rotation.x=-.12;g.add(m)}
    this.bf=[];for(let i=0;i<8;i++){const t=teams[i%2],q=new T.PlaneGeometry(4.2,2.7,8,1);q.translate(2.1,0,0);const m=new T.Mesh(q,new T.MeshBasicMaterial({color:t.a,side:T.DoubleSide})),X=(i-3.5)/4*hx*.98;const s=new T.Mesh(new T.PlaneGeometry(4.2,.75,8,1).translate(2.1,0,.02),new T.MeshBasicMaterial({color:t.b,side:T.DoubleSide}));m.add(s);m.position.set(X,5.2,-hz-5);const p=new T.Mesh(new T.CylinderGeometry(.05,.05,6.6,5),new T.MeshBasicMaterial({color:'#17131c'}));p.position.set(X,3.4,-hz-5);g.add(m,p);this.bf.push([m,s])}
    const sc=document.createElement('canvas');sc.width=sc.height=64;const y=sc.getContext('2d');y.fillStyle='#fff';for(const[a,b,r]of[[32,34,20],[18,38,13],[46,38,13],[28,20,13],[42,24,12]]){y.beginPath();y.arc(a,b,r,0,7);y.fill()}const st=new T.CanvasTexture(sc);
    this.sm=[...Array(28)].map((_,i)=>{const s=new T.Sprite(new T.SpriteMaterial({map:st,color:teams[i%2].a,transparent:true,opacity:0,depthWrite:false}));s.userData={x:(i%2?1:-1)*hx*(.25+.2*(i%4)/2),z:-hz-5.5,o:i/28};g.add(s);return s});
    const N=260,p=new Float32Array(N*3),cc=new Float32Array(N*3),cs=['#e3202c','#ffd21f','#1f63e0','#ffffff'].map(C);for(let i=0;i<N;i++){p[i*3]=sr(-22,22);p[i*3+1]=sr(0,16);p[i*3+2]=sr(-14,14);const q=cs[i%4];cc.set([q.r,q.g,q.b],i*3)}const cg=new T.BufferGeometry();cg.setAttribute('position',new T.BufferAttribute(p,3));cg.setAttribute('color',new T.BufferAttribute(cc,3));this.cf=new T.Points(cg,new T.PointsMaterial({size:.24,vertexColors:true}));this.cf.frustumCulled=false;this.cf.visible=false;this.cfT=0;g.add(this.cf)}
  // Kehidupan kampung di sekitar lapangan. Tiap jenis digabung jadi satu benda supaya ringan digambar.
  warga(M,g,hx,hz,night){
    const zb=-hz-3.1,A=(k,x,z,mat)=>{const m=new T.Mesh(k.geo?k.geo():k,mat||vmat());m.position.set(x,0,z);m.frustumCulled=false;M.add(m);return m},titik=(n,f)=>{const p=[];for(let i=0;i<n;i++)p.push(...f(i));const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(p,3));return q};
    // bendera plastik di tali sepanjang sisi jauh; malam hari talinya berlampu
    const P=[],K=[],U=[],n=Math.max(2,Math.round(hx*2/11)),tali=x=>{const u=((x+hx)/(hx*2)*n)%1;return 4.5-4*.62*u*(1-u)},W=['#e3202c','#ffffff','#ffd21f','#2a9d4a','#2b6fe0'].map(C);
    for(let x=-hx+.3,i=0;x<hx-.5;x+=.62,i++){const c=W[i%5];P.push(x,tali(x),0,x+.46,tali(x+.46),0,x+.23,tali(x+.23)-.56,0);U.push(0,0,0,0,0,1);for(let k=0;k<3;k++)K.push(c.r,c.g,c.b)}
    const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(P,3));q.setAttribute('color',new T.Float32BufferAttribute(K,3));q.setAttribute('uv',new T.Float32BufferAttribute(U,2));A(q,0,zb,goyang(new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}),'transformed.z+=uv.y*.3*sin(uT*4.+position.x*2.1);transformed.x+=uv.y*.12*sin(uT*2.6+position.x);transformed.y+=.07*sin(uT*1.3+position.x*.4);'));
    const tk=new Kit();for(let i=0;i<=n;i++)tk.cyl(.045,.06,4.6,6,'#d9b26a',[-hx+i*hx*2/n,2.3,0]);A(tk,0,zb);
    if(night){const c=document.createElement('canvas');c.width=c.height=32;const x=c.getContext('2d'),gr=x.createRadialGradient(16,16,1,16,16,16);gr.addColorStop(0,'#fff');gr.addColorStop(.35,'rgba(255,235,170,.8)');gr.addColorStop(1,'rgba(255,220,120,0)');x.fillStyle=gr;x.fillRect(0,0,32,32);const mp=new T.CanvasTexture(c),pt=(s,col,kode)=>goyang(new T.PointsMaterial({map:mp,size:s,color:col,transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false}),kode);
      const b=new T.Points(titik(Math.floor(hx*2/1.1),i=>{const x=-hx+.6+i*1.1;return[x,tali(x)+.05,.05]}),pt(2.4,'#ffe2a0','transformed.x+=0.;'));b.material.onBeforeCompile=s=>{s.uniforms.uT=uT;s.vertexShader='uniform float uT;\n'+s.vertexShader.replace('gl_PointSize = size;','gl_PointSize = size*(.65+.35*sin(uT*3.+position.x*2.4));')};b.material.customProgramCacheKey=()=>'lampu';b.position.z=zb;b.frustumCulled=false;M.add(b);
      // kunang-kunang
      const f=new T.Points(titik(34,()=>[sr(-hx-3,hx+3),sr(.4,2.2),(sr()<.6?-1:1)*(hz+sr(.5,2.5))]),pt(.34,'#d6ff7a','transformed+=vec3(sin(uT*.5+position.y*9.)*1.6,sin(uT*.8+position.x)*.5,cos(uT*.4+position.x*3.)*.8);'));f.frustumCulled=false;M.add(f)}
    // tukang balon, gerobak bakso, dan mobil bak pembawa sound: lalu-lalang di belakang penonton
    const bl=new Kit(),WB=['#e3202c','#ffd21f','#2b6fe0','#2a9d4a','#ff7ab8','#ffffff'];for(let i=0;i<13;i++){const a=i*2.4,d=.28*Math.sqrt(i);bl.ico(.34,WB[i%6],[Math.cos(a)*d*.9,4.1+Math.sin(a)*d*.75+(i%3)*.12,Math.sin(a)*.35],[0,0,0],[1,1.18,1],1)}bl.cyl(.012,.012,2.2,3,'#ffffff',[0,2.7,0]).cyl(.2,.26,.8,7,'#3b6ea8',[0,1.15,0]).ico(.17,'#b77a4c',[0,1.75,0],undefined,undefined,1).cyl(.3,.3,.04,9,'#d9b26a',[0,1.9,0]).cyl(.1,.09,.75,5,'#27303c',[-.1,.37,0]).cyl(.1,.09,.75,5,'#27303c',[.1,.37,0]);
    const bk=new Kit().box(1.7,.8,.8,'#2b8fd0',[0,.95,0]).box(1.7,.12,.86,'#ffffff',[0,1.4,0]).box(1.5,.7,.05,'#e8f6ff',[0,1.8,.36]).cyl(.03,.03,1.9,5,'#8b8f94',[0,2.3,0]).add(new T.ConeGeometry(1.55,.6,10),'#e3202c',[0,3.35,0]).cyl(1.56,1.56,.09,10,'#ffd21f',[0,3.04,0]).cyl(.34,.34,.08,12,'#27303c',[-.5,.34,.42],[Math.PI/2,0,0]).cyl(.34,.34,.08,12,'#27303c',[-.5,.34,-.42],[Math.PI/2,0,0]).cyl(.19,.24,.8,7,'#ffd21f',[-1.35,1.15,0]).ico(.17,'#a86a40',[-1.35,1.75,0],undefined,undefined,1).cyl(.18,.2,.1,8,'#e3202c',[-1.35,1.9,0]).cyl(.13,.11,.75,5,'#27303c',[-1.35,.37,0]);
    const mb=new Kit().box(1.5,1.25,1.7,'#1f8a5b',[1.7,1.25,0]).box(.75,.55,1.5,'#bfe3f2',[2.1,1.6,0]).box(3,.22,1.75,'#1f8a5b',[-.55,.85,0]);for(const x of[-1.5,-.55,.4])mb.box(.88,1.9,1.4,'#17131c',[x,1.95,0]).cyl(.33,.33,.06,12,'#ffd21f',[x,2.4,.72],[Math.PI/2,0,0]).cyl(.33,.33,.06,12,'#e3202c',[x,1.55,.72],[Math.PI/2,0,0]);for(const x of[-1.4,1.7])for(const z of[-.8,.8])mb.cyl(.4,.4,.22,12,'#27303c',[x,.4,z],[Math.PI/2,0,0]);mb.box(2.9,.5,.06,'#ffffff',[-.55,3.2,.6]).box(2.7,.34,.07,'#e3202c',[-.55,3.2,.62]);
    const Z=-hz-6.2,B=hx+17;this.lw=[[A(bl,-hx*.6,Z),.9,1],[A(bk,hx*.35,Z-.9),.75,-1],[A(mb,-B*1.3,Z-1.4),3.4,1]].map(([m,v,d])=>({m,v,d,B}));
    // ayam mencari makan di pinggir lapangan, kabur kalau bola atau pemain mendekat
    const ay=new Kit().ico(.2,'#ffffff',[0,.32,0],[0,0,0],[1.35,1,.95],1).ico(.105,'#ffffff',[.27,.55,0],undefined,undefined,1).cyl(.055,.08,.2,6,'#ffffff',[.21,.45,0],[0,0,-.5]).add(new T.ConeGeometry(.035,.1,5),'#ffb01e',[.39,.54,0],[0,0,-1.57]).box(.1,.08,.025,'#e3202c',[.27,.67,0]).box(.03,.07,.03,'#e3202c',[.34,.47,0]).box(.05,.24,.07,'#27303c',[-.28,.5,0],[0,0,.6]).cyl(.014,.014,.2,4,'#ffb01e',[0,.1,.07]).cyl(.014,.014,.2,4,'#ffb01e',[0,.1,-.07]).geo();
    const N=7;this.ay=new T.InstancedMesh(ay,vmat(),N);this.ay.instanceColor=new T.InstancedBufferAttribute(new Float32Array(N*3),3);this.ay.frustumCulled=false;this.ay.castShadow=true;M.add(this.ay);this.aq=[...Array(N)].map((_,i)=>{this.ay.setColorAt(i,C(['#ffffff','#d98a45','#fff1cf','#a8593a'][i%4]));const s=i<4?-1:1;return{x:sr(-hx*.8,hx*.8),z:s<0?-hz-sr(.9,1.7):hz+sr(1.1,2.4),z0:s<0?-hz-1.3:hz+1.8,h:sr(6.28),t:sr(3),v:0,s:sr(1.25,1.6)}});
    // daun kering terbawa angin
    this.dn=new T.InstancedMesh(new T.CircleGeometry(.13,5),new T.MeshBasicMaterial({color:night?'#4c5a34':'#b98a3c',side:T.DoubleSide}),18);this.dn.frustumCulled=false;M.add(this.dn);this.dq=[...Array(18)].map(()=>[sr(-hx,hx),sr(0,3.5),sr(-hz,hz),sr(.7,1.6),sr(6.28)]);
    // layang-layang, burung, dan asap dapur
    this.ly=night?[]:[['#e3202c','#ffd21f',-.45,15],['#2b6fe0','#ffffff',.1,18.500],['#2a9d4a','#ffd21f',.55,14]].map(([a,b,x,y],i)=>{const c1=C(a),c2=C(b),p=[0,1.1,0,-.8,.15,0,0,-1.1,0,0,1.1,0,0,-1.1,0,.8,.15,0],k=[];for(let j=0;j<6;j++){const c=j<3?c1:c2;k.push(c.r,c.g,c.b)}for(let j=0;j<6;j++){const y=-1.1-j*.42,w=.16;p.push(-w,y-.1,0,w,y-.1,0,0,y-.42,0);const c=j%2?c1:c2;for(let e=0;e<3;e++)k.push(c.r,c.g,c.b)}const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(p,3));G.setAttribute('color',new T.Float32BufferAttribute(k,3));const m=new T.Mesh(G,goyang(new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,fog:false}),'if(position.y<-1.1)transformed.x+=(-1.1-position.y)*.28*sin(uT*3.4+position.y*1.7);'));m.scale.setScalar(1.25);m.userData={x:x*hx*1.6,y,z:-hz-8.2,i};g.add(m);return m});
    const bg=new T.BufferGeometry();bg.setAttribute('position',new T.Float32BufferAttribute([0,0,.12,0,0,-.12,-.25,.32,-.75,0,0,.12,-.25,.32,.75,0,0,-.12,.3,0,0,-.3,0,.09,-.3,0,-.09],3));this.br=night?null:new T.InstancedMesh(bg,new T.MeshBasicMaterial({color:'#2b2f3a',side:T.DoubleSide,fog:false}),7);if(this.br){this.br.frustumCulled=false;g.add(this.br)}
    this.as=[...Array(4)].map((_,i)=>{const s=new T.Sprite(new T.SpriteMaterial({map:this.sm[0].material.map,color:night?'#5a607a':'#eef0f2',transparent:true,opacity:0,depthWrite:false}));s.userData={x:hx*.72,o:i/4};s.renderOrder=-1;M.add(s);return s});uA.value=night?0:1;this.O=new T.Object3D()}
  // Gerak warga. Hitungannya sedikit: belasan benda saja per gambar
  hidup(t,dt,m){const O=this.O,hx=this.o.size.L/2,hz=this.o.size.W/2,w=Math.max(0,this.wk);
    for(const[i,q]of this.lw.entries()){const p=q.m.position;p.x+=q.v*q.d*dt;if(p.x*q.d>q.B*(i>1?2.4:1))q.d*=-1;q.m.rotation.y=i?q.d>0?0:Math.PI:0;q.m.position.y=i>1?Math.abs(Math.sin(t*11))*.035:Math.abs(Math.sin(t*4+i))*.06;q.m.rotation.z=i?0:Math.sin(t*1.6)*.05;q.m.visible=i>1||w<.6}
    const b=m&&m.b;this.aq.forEach((a,i)=>{a.t-=dt;let d=9;if(b){d=Math.hypot(b.x-a.x,b.z-a.z);if(b.owner)d=Math.min(d,Math.hypot(b.owner.x-a.x,b.owner.z-a.z))}
      if(d<4.5){a.v=4.6;a.t=.7;a.h=(a.x>b.x?0:Math.PI)+(a.x>b.x?-1:1)*Math.sign(a.z)*-.25}else if(a.t<0){a.t=.8+Math.random()*2.6;a.v=Math.random()<.5?0:.55;a.h+=(Math.random()-.5)*2.4}
      a.x+=Math.cos(a.h)*a.v*dt;a.z+=Math.sin(a.h)*a.v*dt;a.z+=(Math.max(a.z0-.7,Math.min(a.z0+.7,a.z))-a.z)*Math.min(1,dt*4);if(Math.abs(a.x)>hx+1){a.x=Math.sign(a.x)*(hx+1);a.h=Math.PI-a.h}
      const pk=a.v?0:Math.max(0,Math.sin(t*5+i*2))*.75;O.position.set(a.x,a.v>2?Math.abs(Math.sin(t*17+i))*.16:0,a.z);O.rotation.set(0,-a.h,a.v>.1?Math.sin(t*(a.v>2?26:11)+i)*.12:-pk);O.scale.setScalar(a.s);O.updateMatrix();this.ay.setMatrixAt(i,O.matrix)});this.ay.instanceMatrix.needsUpdate=true;
    this.dq.forEach((q,i)=>{q[0]+=q[3]*dt*1.5;q[1]-=dt*.35;if(q[1]<.03){q[1]=.03;if((q[4]+=dt*.5)%6.28<dt)q[1]=3}if(q[0]>hx+4){q[0]=-hx-4;q[1]=1+Math.random()*3}const f=q[1]>.05;O.position.set(q[0],q[1]+(f?Math.sin(t*2+i)*.25+.25:0),q[2]+Math.sin(t*.7+i)*.8);O.rotation.set(f?t*2+i:-1.5,i,f?t*1.4:0);O.scale.setScalar(1);O.updateMatrix();this.dn.setMatrixAt(i,O.matrix)});this.dn.instanceMatrix.needsUpdate=true;
    for(const k of this.ly){const u=k.userData,s=t*.5+u.i*2;k.visible=w<.4;k.position.set(u.x+Math.sin(s)*3.2,u.y+Math.sin(s*1.7)*1.3,u.z);k.rotation.z=Math.cos(s)*-.35+Math.sin(t*2.1+u.i)*.08}
    if(this.br){this.br.visible=w<.4;const X=((t*3.2)%130)-65;for(let i=0;i<7;i++){const j=i-3;O.position.set(X-Math.abs(j)*1.5,20+Math.sin(t*.6)*1.2+Math.sin(i*4)*.4,-hz-14+j*1.300);O.rotation.set(0,0,0);O.scale.set(1.2,.3+Math.sin(t*9+i*1.3)*1.300,1.2);O.updateMatrix();this.br.setMatrixAt(i,O.matrix)}this.br.instanceMatrix.needsUpdate=true}
    for(const s of this.as){const u=(t*.09+s.userData.o)%1;s.position.set(s.userData.x+u*5+Math.sin(u*6)*.5,6+u*9,-hz-8.4);s.scale.setScalar(1.2+u*4);s.material.opacity=.42*Math.sin(u*Math.PI)*(1-w*.7)}}
  goals(g,o,sides=[-1,1]){
    const {gw,gh,L}=o.size,k=new Kit(),n=[],b='#ffffff',b2='#d9dde6',D=1.6;
    for(const s of sides){const X=s*L/2;
      for(const e of[-1,1]){k.cyl(.095,.1,gh+.1,10,b,[X,gh/2,e*gw/2]);for(const y of[.5,1.1,1.7])k.cyl(.09,.09,.05,7,b2,[X,y,e*gw/2]);k.cyl(.04,.04,gh*.75,5,b2,[X+s*D,gh*.375,e*gw/2]);
        const dx=D,dy=gh*.25;k.cyl(.035,.035,Math.hypot(dx,dy),5,b2,[X+s*D/2,gh*.875,e*gw/2],[0,0,s*(Math.PI/2-Math.atan2(-dy,dx))*1])}
      k.cyl(.095,.095,gw+.18,10,b,[X,gh,0],[Math.PI/2,0,0]);k.cyl(.035,.035,gw,5,b2,[X+s*D,gh*.75,0],[Math.PI/2,0,0]);
      const q=(x1,y1,z1,x2,y2,z2)=>n.push(X+s*x1,y1,z1,X+s*x2,y2,z2),h=gw/2,st=.32;
      for(let z=-h;z<=h+.01;z+=st){q(0,gh,z,D,gh*.75,z);q(D,gh*.75,z,D,0,z)}for(let i=0;i<=5;i++){const y=gh*.75*i/5;q(D,y,-h,D,y,h);const u=D*i/5,yy=gh-(gh*.25)*i/5;q(u,yy,-h,u,yy,h);for(const e of[-h,h]){q(u,0,e,u,yy,e);q(0,gh*i/5,e,D,gh*.75*i/5,e)}}}
    const m=new T.Mesh(k.geo(),vmat());m.castShadow=true;g.add(m);const l=new T.BufferGeometry();l.setAttribute('position',new T.Float32BufferAttribute(n,3));this.net=new T.LineSegments(l,new T.LineBasicMaterial({color:'#f7f7f2',transparent:true,opacity:.8}));this.nb=Float32Array.from(n);this.np=null;g.add(this.net);
  }
  // Jaring terdorong bola saat gol
  hitNet(x,y,z,v){this.np={x,y,z,k:Math.min(1.1,v/26),t:0}}
  netStep(dt){const q=this.np;if(!q)return;q.t+=dt;const a=this.net.geometry.attributes.position,e=q.t>1.4?0:q.k*Math.exp(-q.t*2.6)*Math.cos(q.t*9),s=Math.sign(q.x);for(let i=0;i<a.count;i++){const x=this.nb[i*3],y=this.nb[i*3+1],z=this.nb[i*3+2];if(x*s<0)continue;const d=Math.hypot(y-q.y,z-q.z),u=Math.min(1,Math.max(0,(x*s-this.o.size.L/2)/1.6));a.setX(i,x+s*e*u*Math.exp(-d*d*.7))}a.needsUpdate=true;if(!e)this.np=null}
  update(t,dt,fx,fz,m){
    if(!tenang){uT.value=t;uC.value+=(Math.min(1,this.cheer)-uC.value)*Math.min(1,dt*4);if(this.mg.visible)this.hidup(t,dt,m)}else if(!this.diam){this.diam=1;this.hidup(3,0,null)}
    for(const[i,[m,s]]of this.bf.entries()){m.rotation.y=Math.sin(t*1.3+i)*.35-.1;m.rotation.z=Math.sin(t*1.9+i*2)*.12;for(const q of[m,s]){const p=q.geometry.attributes.position;for(let j=0;j<p.count;j++)p.setZ(j,Math.sin(t*6+i-p.getX(j)*1.7)*.22*p.getX(j)/4+(q===s?.03:0));p.needsUpdate=true}}
    for(const[i,s]of this.sm.entries()){const u=(t*.16+s.userData.o)%1,h=Math.min(1,this.cheer);if(!(s.visible=h>.06||i%4<1))continue;s.position.set(s.userData.x+Math.sin(u*5+s.userData.o*30)*1.6+u*3,1+u*9,s.userData.z);s.scale.setScalar(1.5+u*6);s.material.opacity=(1-u)*.75*(.12+h*.88)}
    if(this.cfT>0){this.cfT-=dt;const p=this.cf.geometry.attributes.position;for(let i=0;i<p.count;i++){let y=p.getY(i)-dt*(1.6+i%5*.4);if(y<0)y+=16;p.setY(i,y);p.setX(i,p.getX(i)+Math.sin(t*3+i)*dt)}p.needsUpdate=true;this.cf.position.set(fx,0,fz)}this.cf.visible=this.cfT>0;
    this.netStep(dt);
    this.cheer=Math.max(0,this.cheer-dt*.22);
    if(this.fl>0){this.fl-=dt;this.hemi.intensity=this.hb+Math.max(0,this.fl)*1.6}
    if(this.rain.visible){this.rain.position.set(fx,-((t*26)%8)+4,fz)}
    this.sun.target.position.set(fx,0,fz*.5);this.sun.position.copy(this.sun.target.position).add(this.dir);
  }
};
TK.Kit=Kit;TK.vmat=vmat;
}
