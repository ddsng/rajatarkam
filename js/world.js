// Dunia kampung: lapangan, gawang, dan suporter 3D di depan kampung 3D (js/kampung.js). Hanya langit dan gunung yang berupa gambar (js/bg-*.js, lihat tools/bake.html).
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
const uT={value:0},uC={value:0},uA={value:1},uW={value:1},tenang=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion:reduce)').matches;
const goyang=(m,kode,atr='')=>{const C='#include <begin_vertex>';m.onBeforeCompile=s=>{s.uniforms.uT=uT;s.uniforms.uC=uC;s.uniforms.uW=uW;s.vertexShader='uniform float uT,uC,uW;'+atr+'\n'+s.vertexShader.replace(C,C+'\n'+kode)};m.customProgramCacheKey=()=>'g'+kode;return m};
// Angin: pucuk pohon condong dan bergoyang, daun dan kain berkibar. uW menguat saat hujan
const ANGIN='{float an=uW*(.7+.3*sin(uT*.31+position.x*.05));transformed.x+=gk.x*an*(.35+sin(uT*1.5+gk.z)+.4*sin(uT*3.3+gk.z*2.));transformed.z+=gk.x*an*.4*sin(uT*.8+gk.z*1.3);transformed.y+=gk.y*an*sin(uT*3.1+position.x*1.3+position.z*.9);transformed.z+=gk.y*an*.9*cos(uT*2.3+position.x*1.1+gk.z);}';
// Warga: lengan dan kaki berputar di sendinya. ph.y negatif berarti ayunan tetap (berjalan, mengipas), positif berarti penonton yang bersorak
const SENDI=`{float A=length(ax);float so=clamp(uC*1.6*(.55+.45*sin(ph.x*7.+uT*.5))+smoothstep(.45,.75,sin(uT*.6+ph.x*5.)),0.,1.);
  if(A>.001){vec3 K=ax/A,v=transformed-sh;float r=A*(ph.y<0.?sin(uT*-ph.y+ph.x):2.6*so+.3*so*sin(uT*9.+ph.x)+.07*sin(uT*1.7+ph.x));v=v*cos(r)+cross(K,v)*sin(r)+K*dot(K,v)*(1.-cos(r));transformed=sh+v;}
  if(ph.y>0.){transformed.y+=ph.y*abs(sin(uT*4.2+ph.x))*(.03+.1*so+.28*uC);transformed.x+=position.y*.07*sin(uT*1.5+ph.x);}else if(ph.y<0.)transformed.y+=abs(sin(uT*-ph.y+ph.x))*.04;}`;
// Bayangan awan yang lewat pelan di atas tanah. q: ukuran x, awal x, ukuran z, awal z dari gambar tanah dalam meter
const awan=(m,q,gelap)=>{m.onBeforeCompile=s=>{s.uniforms.uT=uT;s.uniforms.uA=uA;s.fragmentShader='uniform float uT,uA;\n'+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
  {float X=vUv.x*${q[0].toFixed(2)}+${q[1].toFixed(2)},Z=${q[3].toFixed(2)}-vUv.y*${q[2].toFixed(2)};float n=sin(X*.11+uT*.17)+sin(Z*.15-uT*.07+sin(X*.06)*1.5)+.5*sin((X+Z)*.21+uT*.2);diffuseColor.rgb*=1.-.2*uA*smoothstep(.5,1.35,n);${gelap?`diffuseColor.rgb*=mix(vec3(1.),vec3(.42,.48,.7),smoothstep(3.,13.,max(abs(X)-${gelap[0].toFixed(1)},abs(Z)-${gelap[1].toFixed(1)})));`:''}}`)};m.customProgramCacheKey=()=>'a'+q.join()+gelap;return m};
// Awan di gambar langit bergeser pelan: dua salinan yang bergiliran, hanya di atas garis gunung. Malam hari diam supaya bulan tidak bergeser
const langit=(m,night)=>{if(night)return m;m.onBeforeCompile=s=>{s.uniforms.uT=uT;s.fragmentShader='uniform float uT;\n'+s.fragmentShader.replace('#include <map_fragment>',`{float k=smoothstep(.36,.62,vUv.y)*.05,a=fract(uT*.012),b=fract(a+.5);vec4 A=texture2D(map,vUv+vec2(k*(a-.5),0.)),B=texture2D(map,vUv+vec2(k*(b-.5),0.));diffuseColor*=mapTexelToLinear(mix(A,B,abs(a*2.-1.)));}`)};m.customProgramCacheKey=()=>'langit';return m};
// Latar dimuat hanya untuk waktu yang dipakai
const W1=C('#ffffff'),clampW=v=>v<0?0:v>1?1:v;
const load=k=>(load[k]=load[k]||new Promise(ok=>{if(TK.BG&&TK.BG[k])return ok(TK.BG[k]);const e=document.createElement('script');e.src=`js/bg-${k}.js`;e.onload=()=>ok(TK.BG[k]);e.onerror=()=>{load[k]=null;ok(null)};document.head.append(e)}));
const tcache={};
const tex=(k,n)=>{const id=k+n;if(tcache[id])return tcache[id];const t=tcache[id]=new T.Texture();t.keep=true;t.wrapS=T.RepeatWrapping;t.anisotropy=8;t.ready=load(k).then(b=>b&&new Promise(ok=>{const i=new Image();i.onload=()=>{t.image=i;t.needsUpdate=true;ok(i)};i.onerror=()=>ok(null);i.src=b[n]}));return t};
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
    const sk=new T.Mesh(new T.SphereGeometry(420,64,20,0,6.2832,34*Math.PI/180,60*Math.PI/180),langit(new T.MeshBasicMaterial({map:tex(id,'far'),side:T.BackSide,fog:false,depthWrite:false}),night));this.tm.push(sk.material);tex(id,'far').repeat.x=-1;tex(id,'far').offset.x=1.25;sk.renderOrder=-9;g.add(sk);this.sk=sk;
    const M=this.mg=new T.Group();g.add(M);
    // tanah sekitar dan lapangan
    const gt=new T.CanvasTexture(this.turf(1024,1024,85));gt.wrapS=gt.wrapT=T.RepeatWrapping;gt.repeat.set((L+150)/12,(W+150)/12);gt.anisotropy=8;const gm=new T.Mesh(new T.PlaneGeometry(L+150,W+150),awan(new T.MeshToonMaterial({map:gt,gradientMap:gm3}),[12,-(L+150)/2,12,15+(W+150)/2],night&&[hx,hz]));gm.rotation.x=-Math.PI/2;gm.position.set(0,-.06,15);gm.receiveShadow=true;g.add(gm);this.gt=gt;
    const pm=new T.Mesh(new T.PlaneGeometry(L+8,W+8),awan(new T.MeshToonMaterial({map:this.pitchTex(o,sf),gradientMap:gm3}),[L+8,-(L+8)/2,W+8,(W+8)/2]));pm.rotation.x=-Math.PI/2;pm.receiveShadow=true;M.add(pm);this.pt=pm.material.map;
    this.pd=[];for(const p of o.puddles||[]){const m=new T.Mesh(new T.CircleGeometry(p.r,9),new T.MeshPhongMaterial({color:'#8fd0f5',transparent:true,opacity:.62,shininess:120,specular:'#ffffff'}));m.rotation.x=-Math.PI/2;m.rotation.z=p.r*9;m.scale.y=.65;m.position.set(p.x,.018,p.z);m.receiveShadow=true;M.add(m);this.pd.push(m)}
    this.goals(M,o);if(o.size.cage)this.cage(M,o);else this.grass(M,o);this.lamps(M,hx,hz,night);this.pesta(M);this.warga(M,g,hx,hz,night);this.ring(g,o);
    tex(id,'far').ready&&load('rumput').then(b=>{if(!b||this.g!==g)return;const i=new Image();i.onload=()=>{if(this.g===g)for(const[t,q]of[[this.gt,85],[this.pt,this.ps],[this.at,40]])if(t!==this.pt||!o.size.cage)this.weave(t,i,q)};i.src=b.grass});
    {const v=[];for(let i=0;i<2600;i++){const x=sr(-45,45),y=sr(0,30),z=sr(-30,48);v.push(x,y,z,x-.12,y-.9,z)}const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(v,3));this.rain=new T.LineSegments(q,new T.LineBasicMaterial({color:'#dbe7ee',transparent:true,opacity:.42}));this.rain.frustumCulled=false;g.add(this.rain)}
    this.wet(o.wet||0);
    this.scene.add(g);
  }
  // Cuaca: 0 cerah, 1 hujan deras. Mengubah warna, genangan, dan tirai hujan tanpa membangun ulang lapangan.
  wet(w){
    if(Math.abs(w-this.wk)<.004)return;this.wk=w;const k=this.k,night=this.id==='malam',t=C('#ffffff').lerp(C(night?'#8d93a8':'#a3a9ae'),w),f=C(k.fog).lerp(C('#8f9ba3'),night?0:.6*w);
    uW.value=1+w*.9;for(const m of this.tm)m.color.copy(m.userData.c||W1).multiply(t);this.scene.fog.color.copy(f);this.scene.background.copy(f);this.hb=this.hemi.intensity=k.hi+.1*w;this.sun.intensity=k.si*(1-.38*w);
    this.rain.visible=w>.03;this.rain.material.opacity=.42*w;for(const m of this.pd){const s=clampW((w-.25)/.75);m.visible=s>0;m.material.opacity=.62*s;m.scale.set(.5+.5*s,.65*(.5+.5*s),1)}}
  // Memasang satu susunan kampung ke dalam grup. Mengembalikan letak asap dan jalan
  desa(M,o){
    const night=this.id==='malam',K=TK.Kampung.susun(o,night),mat=(c,warga)=>{const m=goyang(new T.MeshToonMaterial({vertexColors:true,gradientMap:gm3,side:warga?T.FrontSide:T.DoubleSide}),warga?SENDI:ANGIN,warga?'attribute vec3 sh,ax;attribute vec2 ph;':'attribute vec3 gk;');m.userData.c=C(night?c:'#ffffff');this.tm.push(m);return m},add=(g,m)=>{const q=new T.Mesh(g,m);q.frustumCulled=false;M.add(q);return q};
    {const m=mat('#7d88b4');for(const q of K.R.petak())add(q,m).frustumCulled=true}this.wm=this.wm||mat('#b4bbdc',1);for(const q of K.G.petak()){const w=add(q,this.wm);w.frustumCulled=w.castShadow=true}if(K.L.p.length)add(K.L.geo(),new T.MeshBasicMaterial({vertexColors:true}));
    const sg=[...K.R.sg,...K.G.sg];if(sg.length){const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(sg,3));q.setAttribute('uv',new T.Float32BufferAttribute([...K.R.sv,...K.G.sv],2));const m=new T.MeshBasicMaterial({map:this.tulis()});m.userData.c=C(night?'#c9c4d6':'#ffffff');this.tm.push(m);add(q,m)}
    if(night)this.lampion(M,[...K.R.lampu,...K.G.lampu]);return K}
  tulis(){if(this.tl)return this.tl;const c=document.createElement('canvas');c.width=512;c.height=1024;const x=c.getContext('2d');x.textAlign='center';x.textBaseline='middle';[['Warung Kopi','#fff4da','#8a2f22'],['Warung Nasi','#fff4da','#1f6a4c'],['Es Teh','#fff4da','#b06a10'],['Bakso','#ffffff','#1d5f94'],['Es Cendol','#ffffff','#1c7348'],['Sate','#ffffff','#99281c'],['Gorengan','#ffffff','#a86a08'],['','#fff','#fff']].forEach(([t,a,b],i)=>{x.fillStyle=a;x.fillRect(0,i*128,512,128);x.fillStyle=b;x.font='700 84px "Barlow Semi Condensed","Arial Narrow",sans-serif';x.fillText(t,256,i*128+68)});const t=this.tl=new T.CanvasTexture(c);t.keep=true;t.anisotropy=8;return t}
  // Cahaya bohlam di teras, warung, dan gerobak. Sinarnya berkedip pelan
  lampion(M,p){if(!this.bl){const c=document.createElement('canvas');c.width=c.height=32;const x=c.getContext('2d'),g=x.createRadialGradient(16,16,1,16,16,16);g.addColorStop(0,'#fff');g.addColorStop(.3,'rgba(255,225,150,.75)');g.addColorStop(1,'rgba(255,190,90,0)');x.fillStyle=g;x.fillRect(0,0,32,32);this.bl=new T.CanvasTexture(c)}this.bl.keep=true;
    const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(p,3));const m=new T.PointsMaterial({map:this.bl,size:2.6,color:'#ffd08a',transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false});m.onBeforeCompile=s=>{s.uniforms.uT=uT;s.vertexShader='uniform float uT;\n'+s.vertexShader.replace('gl_PointSize = size;','gl_PointSize = size*(.85+.15*sin(uT*2.+position.x*2.4));')};m.customProgramCacheKey=()=>'lampu';const b=new T.Points(q,m);b.frustumCulled=false;M.add(b)}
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
    this.desa(A,{id:5,arena:1,x0:-44,x1:44,z:-8.4,w0:-12,w1:11,warga:17,samping:5,lebar:14.5,sz:-4.5,sr:2.6,urut:[0,2,3,0,1,0,2],gerobak:[[-15.5,-10.6,1,.35],[14.6,-10.4,0,-.3]]})}
  arena(on){if(this.ag){this.ag.visible=on;this.mg.visible=!on}}
  lamps(g,hx,hz,night){
    const lp=new Kit().cyl(.09,.13,8,8,'#8b8f94',[0,4,0]).box(1.9,.5,.2,'#5c6168',[0,8,0],[.35,0,0]).geo(),ls=[[-hx*.62,-hz-5.2,0],[hx*.62,-hz-5.2,0],[-hx-5.8,hz*.2,1.571],[hx+5.8,hz*.2,-1.571]];for(const l of ls){const m=new T.Mesh(lp,vmat());m.position.set(l[0],0,l[1]);m.rotation.y=l[2];g.add(m)}
    if(night){const gl=document.createElement('canvas');gl.width=gl.height=64;const q=gl.getContext('2d'),gr=q.createRadialGradient(32,32,2,32,32,32);gr.addColorStop(0,'rgba(255,250,225,1)');gr.addColorStop(.25,'rgba(255,240,190,.5)');gr.addColorStop(1,'rgba(255,240,190,0)');q.fillStyle=gr;q.fillRect(0,0,64,64);const tx=new T.CanvasTexture(gl);for(const l of ls){const s=new T.Sprite(new T.SpriteMaterial({map:tx,blending:T.AdditiveBlending,depthWrite:false,fog:false}));s.position.set(l[0],8,l[1]+.3);s.scale.setScalar(5.5);g.add(s)}}
    if(this.o.size.cage)return;const pl=new Kit();for(const a of[-1,1])for(const e of[-1,1])pl.cyl(.025,.03,1.4,5,'#e8d9a8',[a*hx,.7,e*hz]);g.add(new T.Mesh(pl.geo(),vmat()))}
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
  // Konfeti saat gol
  pesta(g){
    const N=260,p=new Float32Array(N*3),cc=new Float32Array(N*3),cs=['#e3202c','#ffd21f','#1f63e0','#ffffff'].map(C);for(let i=0;i<N;i++){p[i*3]=sr(-22,22);p[i*3+1]=sr(0,16);p[i*3+2]=sr(-14,14);const q=cs[i%4];cc.set([q.r,q.g,q.b],i*3)}const cg=new T.BufferGeometry();cg.setAttribute('position',new T.BufferAttribute(p,3));cg.setAttribute('color',new T.BufferAttribute(cc,3));this.cf=new T.Points(cg,new T.PointsMaterial({size:.24,vertexColors:true}));this.cf.frustumCulled=false;this.cf.visible=false;this.cfT=0;g.add(this.cf)}
  // Kehidupan kampung di sekitar lapangan. Tiap jenis digabung jadi satu benda supaya ringan digambar.
  warga(M,g,hx,hz,night){
    const n=this.o.size.n||0,big=hx>40,titik=(n,f)=>{const p=[];for(let i=0;i<n;i++)p.push(...f(i));const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(p,3));return q},z0=-hz-(this.o.size.cage?1.7:2.4);this.wm=null;
    const gz=z0-1.9,K=this.desa(M,{id:n+1,x0:-hx-34,x1:hx+34,z:z0,w0:-hx*.92,w1:hx*.9,warga:Math.round(9+hx*.3),sisi:hx+(big?8:7),dz:hz*2+14,samping:big?5:3,lebar:hx+(this.o.size.cage?1.6:4.4),sz:0,sr:hz*.7,
      gerobak:(big?[[-.82,0],[-.42,1],[-.08,2],[.3,3],[.66,1],[.9,0]]:[[-.7,0],[.1,2],[.74,1]]).map(([a,j])=>[a*hx,gz,j,0])});
    if(night){const f=new T.Points(titik(34,()=>[sr(-hx-3,hx+3),sr(.4,2.2),(sr()<.6?-1:1)*(hz+sr(.5,2.5))]),goyang(new T.PointsMaterial({map:this.bl,size:.34,color:'#d6ff7a',transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false}),'transformed+=vec3(sin(uT*.5+position.y*9.)*1.6,sin(uT*.8+position.x)*.5,cos(uT*.4+position.x*3.)*.8);'));f.frustumCulled=false;M.add(f)}
    // warga yang lewat di jalan tanah
    const B=hx+30;this.lw=TK.Kampung.lewat().map(q=>[...q,q[0].geo()]).flatMap((q,i,a)=>[[...q,i],...(i&&big?[[...q,i,1]]:[])]).map(([G,v,dz,geo,i,lagi])=>{const m=new T.Mesh(geo,this.wm);m.frustumCulled=false;m.castShadow=true;m.position.set(([-.35,.1,.55,-.75,.25][i]+(lagi?.62:0))*hx*(lagi?-1:1),0,K.zr+(lagi?-dz:dz));M.add(m);if(G.sg.length){const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(G.sg,3));q.setAttribute('uv',new T.Float32BufferAttribute(G.sv,2));m.add(new T.Mesh(q,new T.MeshBasicMaterial({map:this.tulis(),color:night?'#c9c4d6':'#ffffff'})))}return{m,v:v*(lagi?.86:1),d:(i%2?-1:1)*(lagi?-1:1),B,motor:i===1}});
    // ayam mencari makan di pinggir lapangan, kabur kalau bola atau pemain mendekat
    const ay=new Kit().ico(.2,'#ffffff',[0,.32,0],[0,0,0],[1.35,1,.95],1).ico(.105,'#ffffff',[.27,.55,0],undefined,undefined,1).cyl(.055,.08,.2,6,'#ffffff',[.21,.45,0],[0,0,-.5]).add(new T.ConeGeometry(.035,.1,5),'#ffb01e',[.39,.54,0],[0,0,-1.57]).box(.1,.08,.025,'#e3202c',[.27,.67,0]).box(.03,.07,.03,'#e3202c',[.34,.47,0]).box(.05,.24,.07,'#27303c',[-.28,.5,0],[0,0,.6]).cyl(.014,.014,.2,4,'#ffb01e',[0,.1,.07]).cyl(.014,.014,.2,4,'#ffb01e',[0,.1,-.07]).geo();
    const N=7;this.ay=new T.InstancedMesh(ay,vmat(),N);this.ay.instanceColor=new T.InstancedBufferAttribute(new Float32Array(N*3),3);this.ay.frustumCulled=false;this.ay.castShadow=true;M.add(this.ay);this.aq=[...Array(N)].map((_,i)=>{this.ay.setColorAt(i,C(['#ffffff','#d98a45','#fff1cf','#a8593a'][i%4]));const s=i<4?-1:1;return{x:sr(-hx*.8,hx*.8),z:s<0?-hz-sr(.9,1.7):hz+sr(1.1,2.4),z0:s<0?-hz-1.3:hz+1.8,h:sr(6.28),t:sr(3),v:0,s:sr(1.25,1.6)}});
    // daun kering terbawa angin
    this.dn=new T.InstancedMesh(new T.CircleGeometry(.13,5),new T.MeshBasicMaterial({color:night?'#4c5a34':'#b98a3c',side:T.DoubleSide}),18);this.dn.frustumCulled=false;M.add(this.dn);this.dq=[...Array(18)].map(()=>[sr(-hx,hx),sr(0,3.5),sr(-hz,hz),sr(.7,1.6),sr(6.28)]);
    // layang-layang, burung, dan asap dapur
    this.ly=night?[]:[['#e3202c','#ffd21f',-.45,11],['#2b6fe0','#ffffff',.1,13],['#2a9d4a','#ffd21f',.55,10.5]].map(([a,b,x,y],i)=>{const c1=C(a),c2=C(b),p=[0,1.1,0,-.8,.15,0,0,-1.1,0,0,1.1,0,0,-1.1,0,.8,.15,0],k=[];for(let j=0;j<6;j++){const c=j<3?c1:c2;k.push(c.r,c.g,c.b)}for(let j=0;j<6;j++){const y=-1.1-j*.42,w=.16;p.push(-w,y-.1,0,w,y-.1,0,0,y-.42,0);const c=j%2?c1:c2;for(let e=0;e<3;e++)k.push(c.r,c.g,c.b)}const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(p,3));G.setAttribute('color',new T.Float32BufferAttribute(k,3));const m=new T.Mesh(G,goyang(new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,fog:false}),'if(position.y<-1.1)transformed.x+=(-1.1-position.y)*.28*sin(uT*3.4+position.y*1.7);'));m.scale.setScalar(1.25);m.userData={x:x*hx*1.6,y,z:-hz-8.2,i};g.add(m);return m});
    const bg=new T.BufferGeometry();bg.setAttribute('position',new T.Float32BufferAttribute([0,0,.12,0,0,-.12,-.25,.32,-.75,0,0,.12,-.25,.32,.75,0,0,-.12,.3,0,0,-.3,0,.09,-.3,0,-.09],3));this.br=night?null:new T.InstancedMesh(bg,new T.MeshBasicMaterial({color:'#2b2f3a',side:T.DoubleSide,fog:false}),7);if(this.br){this.br.frustumCulled=false;g.add(this.br)}
    const sc=document.createElement('canvas');sc.width=sc.height=64;const y=sc.getContext('2d');for(const[a,b,r]of[[32,34,20],[18,38,13],[46,38,13],[28,20,13],[42,24,12]]){const g=y.createRadialGradient(a,b,1,a,b,r);g.addColorStop(0,'rgba(255,255,255,.9)');g.addColorStop(1,'rgba(255,255,255,0)');y.fillStyle=g;y.fillRect(0,0,64,64)}const st=new T.CanvasTexture(sc);
    // asap panggangan sate dan asap dapur
    const at=K.asap.filter((q,i)=>q[2]||i%3===0).slice(0,big?5:3);this.as=at.flatMap(([x,z,dekat],j)=>[0,1,2].map(i=>{const s=new T.Sprite(new T.SpriteMaterial({map:st,color:night?'#7a80a0':'#f1f1ee',transparent:true,opacity:0,depthWrite:false}));s.userData={x,z,dekat,o:i/3+j*.17};M.add(s);return s}));uA.value=night?0:1;this.O=new T.Object3D()}
  // Gerak warga. Hitungannya sedikit: belasan benda saja per gambar
  hidup(t,dt,m){const O=this.O,hx=this.o.size.L/2,hz=this.o.size.W/2,w=Math.max(0,this.wk);
    for(const q of this.lw){const p=q.m.position;p.x+=q.v*q.d*dt;if(p.x*q.d>q.B)q.d*=-1;q.m.rotation.y=q.d>0?0:Math.PI;if(q.motor)p.y=Math.abs(Math.sin(t*13))*.03;q.m.visible=q.motor||w<.6}
    const b=m&&m.b;this.aq.forEach((a,i)=>{a.t-=dt;let d=9;if(b){d=Math.hypot(b.x-a.x,b.z-a.z);if(b.owner)d=Math.min(d,Math.hypot(b.owner.x-a.x,b.owner.z-a.z))}
      if(d<4.5){a.v=4.6;a.t=.7;a.h=(a.x>b.x?0:Math.PI)+(a.x>b.x?-1:1)*Math.sign(a.z)*-.25}else if(a.t<0){a.t=.8+Math.random()*2.6;a.v=Math.random()<.5?0:.55;a.h+=(Math.random()-.5)*2.4}
      a.x+=Math.cos(a.h)*a.v*dt;a.z+=Math.sin(a.h)*a.v*dt;a.z+=(Math.max(a.z0-.7,Math.min(a.z0+.7,a.z))-a.z)*Math.min(1,dt*4);if(Math.abs(a.x)>hx+1){a.x=Math.sign(a.x)*(hx+1);a.h=Math.PI-a.h}
      const pk=a.v?0:Math.max(0,Math.sin(t*5+i*2))*.75;O.position.set(a.x,a.v>2?Math.abs(Math.sin(t*17+i))*.16:0,a.z);O.rotation.set(0,-a.h,a.v>.1?Math.sin(t*(a.v>2?26:11)+i)*.12:-pk);O.scale.setScalar(a.s);O.updateMatrix();this.ay.setMatrixAt(i,O.matrix)});this.ay.instanceMatrix.needsUpdate=true;
    this.dq.forEach((q,i)=>{q[0]+=q[3]*dt*1.5;q[1]-=dt*.35;if(q[1]<.03){q[1]=.03;if((q[4]+=dt*.5)%6.28<dt)q[1]=3}if(q[0]>hx+4){q[0]=-hx-4;q[1]=1+Math.random()*3}const f=q[1]>.05;O.position.set(q[0],q[1]+(f?Math.sin(t*2+i)*.25+.25:0),q[2]+Math.sin(t*.7+i)*.8);O.rotation.set(f?t*2+i:-1.5,i,f?t*1.4:0);O.scale.setScalar(1);O.updateMatrix();this.dn.setMatrixAt(i,O.matrix)});this.dn.instanceMatrix.needsUpdate=true;
    for(const k of this.ly){const u=k.userData,s=t*.5+u.i*2;k.visible=w<.4;k.position.set(u.x+Math.sin(s)*3.2,u.y+Math.sin(s*1.7)*1.3,u.z);k.rotation.z=Math.cos(s)*-.35+Math.sin(t*2.1+u.i)*.08}
    if(this.br){this.br.visible=w<.4;const X=((t*3.2)%130)-65;for(let i=0;i<7;i++){const j=i-3;O.position.set(X-Math.abs(j)*1.5,11+Math.sin(t*.6)*1.2+Math.sin(i*4)*.4,-hz-14+j*1.300);O.rotation.set(0,0,0);O.scale.set(1.2,.3+Math.sin(t*9+i*1.3)*1.300,1.2);O.updateMatrix();this.br.setMatrixAt(i,O.matrix)}this.br.instanceMatrix.needsUpdate=true}
    for(const s of this.as){const q=s.userData,u=(t*(q.dekat?.22:.1)+q.o)%1,k=q.dekat?1:2.2;s.position.set(q.x+u*2.2*k+Math.sin(u*6+q.o*9)*.25*k,(q.dekat?1.7:4.6)+u*3.4*k,q.z);s.scale.setScalar((.5+u*1.7)*k);s.material.opacity=.5*Math.sin(Math.pow(u,.6)*Math.PI)*(1-w*.7)}}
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
