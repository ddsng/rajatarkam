// Dunia kampung: lapangan, gawang, dan suporter 3D di depan latar diam: langit, kebun, rumah, dan penonton berupa gambar yang sudah dipotret (js/bg-*.js, lihat tools/bake-kampung.js).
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
const H2=Math.PI/2,vmat=()=>new T.MeshToonMaterial({vertexColors:true,gradientMap:gm3});
const SKY={pagi:{fog:'#bcd6e6',sun:'#fff7df',si:.78,hs:'#e4f4ff',hg:'#9fc07a',hi:.5,dir:[-28,46,24]},
  sore:{fog:'#d8b48c',sun:'#ffd29a',si:.86,hs:'#ffe2d0',hg:'#a88a78',hi:.6,dir:[-46,26,16]},
  malam:{fog:'#141c3c',sun:'#eef2ff',si:.92,hs:'#a9b8ff',hg:'#5f6796',hi:.6,dir:[18,50,26]}};

TK.SKY=SKY;
// Latar dimuat hanya untuk waktu yang dipakai
// Ambil gambar latar satu tingkat lebih tajam dari pilihan bawaan
const tajam=s=>{s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>','diffuseColor*=mapTexelToLinear(texture2D(map,vUv,-.7));')};
const clampW=v=>v<0?0:v>1?1:v;
const load=k=>(load[k]=load[k]||new Promise(ok=>{if(TK.BG&&TK.BG[k])return ok(TK.BG[k]);const e=document.createElement('script');e.src=`js/bg-${k}.js`;e.onload=()=>ok(TK.BG[k]);e.onerror=()=>{load[k]=null;ok(null)};document.head.append(e)}));
const tcache={};
const tex=(k,n)=>{const id=k+n;if(tcache[id])return tcache[id];const t=tcache[id]=new T.Texture();t.keep=true;t.wrapS=T.RepeatWrapping;t.premultiplyAlpha=n!=='far';t.anisotropy=n==='far'?1:4;t.ready=load(k).then(b=>b&&new Promise(ok=>{const i=new Image();i.onload=()=>{t.image=i;t.needsUpdate=true;ok(i)};i.onerror=()=>ok(null);i.src=b[n]}));return t};
// Lembar gambar warga dan bangunan, dipakai bersama semua lapangan
const lembar=k=>{const id='latar-'+k;if(tcache[id])return tcache[id];const t=tcache[id]=new T.Texture(),i=new Image();t.keep=true;t.anisotropy=4;i.onload=()=>{t.image=i;t.needsUpdate=true;lembar.siap=(lembar.siap||0)+1};i.src=TK.LATAR[k].im;return t};
TK.siapkan=k=>load(k);
TK.World=class{
  constructor(scene){this.scene=scene;this.g=null;
    this.hemi=new T.HemisphereLight();this.sun=new T.DirectionalLight();this.sun.castShadow=true;const s=this.sun.shadow;s.mapSize.set(2048,2048);s.camera.left=-52;s.camera.right=52;s.camera.top=40;s.camera.bottom=-40;s.camera.near=1;s.camera.far=140;s.bias=-.0006;s.normalBias=.03;
    scene.add(this.hemi,this.sun,this.sun.target);this.cheer=0}
  build(o){
    if(this.g){this.scene.remove(this.g);this.g.traverse(m=>{m.geometry&&m.geometry.dispose();if(m.material){const t=m.material.map;if(t&&!t.keep){t.dispose();/* kanvas lapangan lama langsung dikosongkan */if(t.image&&t.image.getContext&&t.image.width>=1024)t.image.width=t.image.height=1}m.material.dispose()}})}
    seed=o.size.L*31+7;const g=this.g=new T.Group(),{L,W}=o.size,hx=L/2,hz=W/2,sf=o.surface,k={...SKY[o.time],...sf.langit},night=o.time==='malam';
    this.o=o;this.k=k;
    this.scene.fog=new T.Fog(k.fog,k.dekat||75,k.jauh||290);this.tm=[];this.wk=-1;this.rm=null;
    this.hemi.color.set(k.hs);this.hemi.groundColor.set(k.hg);this.sun.color.set(k.sun);this.dir=new T.Vector3(...k.dir);
    const id=this.id=sf.tempat||o.time,lg=sf.inpres&&night?'malam':id;/* lg: langit; malam di SD Inpres memakai langit malam *//* gambar tempat lain dilepas dari memori kartu grafis */for(const q in tcache)if(q!==lg+'far'&&(q.startsWith('latar-')?!sf.inpres:!/^(far|depan|rumah|kebun)$/.test(q.startsWith(id)?q.slice(id.length):'')))tcache[q].dispose();this.scene.background=C(k.fog);
    // langit, awan, dan gunung: satu gambar melingkar
    const sk=new T.Mesh(new T.SphereGeometry(420,64,20,0,6.2832,34*Math.PI/180,60*Math.PI/180),new T.MeshBasicMaterial({map:tex(lg,'far'),side:T.BackSide,fog:false,depthWrite:false}));this.tm.push(sk.material);tex(lg,'far').repeat.x=-1;tex(lg,'far').offset.x=1.25;sk.renderOrder=-9;g.add(sk);this.sk=sk;
    const M=this.mg=new T.Group();g.add(M);
    // tanah sekitar dan lapangan
    const gt=new T.CanvasTexture(this.turf(1024,1024,85));gt.wrapS=gt.wrapT=T.RepeatWrapping;const GW=id==='pantai'?L+32:L+150,GD=id==='pantai'?W+90:W+150;gt.repeat.set(GW/12,GD/12);gt.anisotropy=8;const gm=new T.Mesh(new T.PlaneGeometry(GW,GD,night?48:1,night?48:1),new T.MeshToonMaterial({map:gt,gradientMap:gm3,vertexColors:night}));if(night){const A=gm.geometry.attributes.position,k=[];for(let i=0;i<A.count;i++){const v=clampW((Math.max(Math.abs(A.getX(i))-hx,Math.abs(A.getY(i)-15)-hz)-3)/9);k.push(1-.58*v,1-.52*v,1-.3*v)}gm.geometry.setAttribute('color',new T.Float32BufferAttribute(k,3))}gm.rotation.x=-Math.PI/2;gm.position.set(0,-.06,id==='pantai'?34:15);gm.receiveShadow=true;g.add(gm);this.gt=gt;
    const pm=new T.Mesh(new T.PlaneGeometry(L+8,W+8),new T.MeshToonMaterial({map:this.pitchTex(o,sf),gradientMap:gm3}));/* lapangan selalu menang atas tanah di bawahnya, supaya tidak berebut tampil di HP dengan ketelitian kedalaman rendah */pm.material.polygonOffset=true;pm.material.polygonOffsetFactor=-1;pm.material.polygonOffsetUnits=-4;pm.rotation.x=-Math.PI/2;pm.receiveShadow=true;M.add(pm);this.pt=pm.material.map;
    // genangan: bentuknya tidak rata, dan semuanya satu objek supaya ringan
    this.pd=[];{const P=[];for(const p of o.puddles||[]){const f=p.r*9,c=Math.cos(f),d=Math.sin(f),t=i=>{const a=(i%22)/22*6.2832,r=p.r*(.86+.1*Math.sin(a*2+f)+.09*Math.sin(a*3+f*2)),u=Math.cos(a)*r,v=Math.sin(a)*r*.72;return[p.x+u*c-v*d,.018,p.z+u*d+v*c]};for(let i=0;i<22;i++)P.push(p.x,.018,p.z,...t(i+1),...t(i))}
      if(P.length){const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(P,3));q.computeVertexNormals();const m=new T.Mesh(q,new T.MeshPhongMaterial({color:'#8fd0f5',transparent:true,opacity:.62,shininess:120,specular:'#ffffff',polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-8}));m.receiveShadow=true;M.add(m);this.pd.push(m)}}
    if(sf.inpres)this.sekolah(M,hx,hz);this.goals(M,o);if(o.size.cage)this.cage(M,o);else this.grass(M,o);this.lamps(M,hx,hz,night);this.pesta(M);this.kampung(M,hx,hz);if(id==='pantai')this.laut(M,hx+16,hz+11);if(sf.kabut)this.kabut(M,hx,hz);this.ring(g,o);
    tex(id,'far').ready&&load('rumput').then(b=>{if(!b||this.g!==g)return;const i=new Image();i.onload=()=>{if(this.g===g&&!sf.polos)for(const[t,q]of[[this.gt,85],[this.pt,this.ps],[this.at,40]])if(t!==this.pt||!o.size.cage)this.weave(t,i,q)};i.src=b.grass});
    {const v=[];for(let i=0;i<2600;i++){const x=sr(-45,45),y=sr(0,30),z=sr(-30,48);v.push(x,y,z,x-.12,y-.9,z)}const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(v,3));this.rain=new T.LineSegments(q,new T.LineBasicMaterial({color:'#dbe7ee',transparent:true,opacity:.42}));this.rain.frustumCulled=false;g.add(this.rain)}
    this.wet(o.wet||0);
    this.scene.add(g);
  }
  // Cuaca: 0 cerah, 1 hujan deras. Mengubah warna, genangan, dan tirai hujan tanpa membangun ulang lapangan.
  wet(w){
    if(Math.abs(w-this.wk)<.004)return;this.wk=w;const k=this.k,night=this.o.time==='malam',t=C('#ffffff').lerp(C(night?'#8d93a8':'#a3a9ae'),w),f=C(k.fog).lerp(C('#8f9ba3'),night?0:.6*w);
    for(const m of this.tm){m.color.copy(t);m.userData.rona&&m.color.multiply(m.userData.rona)}this.scene.fog.color.copy(f);this.scene.background.copy(f);this.hb=this.hemi.intensity=k.hi+.1*w;this.sun.intensity=k.si*(1-.38*w);
    if(this.rm){const h=C(k.hs).multiplyScalar(this.hb),u=C(k.sun).multiplyScalar(this.sun.intensity);this.rm.color.copy(h.add(u))}
    this.rain.visible=w>.03;this.rain.material.opacity=.42*w;for(const m of this.pd){const s=clampW((w-.25)/.75);m.visible=s>0;m.material.opacity=.62*s;m.scale.set(.5+.5*s,.65*(.5+.5*s),1)}}
  // Satu lapis latar: papan gambar tegak. w lebar dalam meter, u0 meter awal pada gambar yang berulang tiap 96 meter.
  // Gambar 'depan' disusun dua baris (0-48 m dan 48-96 m), jadi papannya dipotong di tiap 48 meter.
  lapis(g,n,w,x,z,ry,u0,y=0){
    const d=n==='depan',h={depan:6,rumah:12,kebun:16}[n],P=[],U=[],I=[],L=d?48:96,e=1/4096;let a=0;
    while(a<w-.001){const v=((u0+a)%96+96)%96,k=Math.floor(v/L),l=Math.min(w-a,(k+1)*L-v),p=(v-k*L)/L,q=p+l/L,t=d?1-k*.5:1,b=d?t-.5:0,i=P.length/3;for(const[X,Y,s,r]of[[a,0,Math.max(e,p),b+e*4],[a+l,0,Math.min(1-e,q),b+e*4],[a+l,h,Math.min(1-e,q),t-e*4],[a,h,Math.max(e,p),t-e*4]]){P.push(X-w/2,Y-.35,0);U.push(s,r)}I.push(i,i+1,i+2,i,i+2,i+3);a+=l}
    const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(P,3));G.setAttribute('uv',new T.Float32BufferAttribute(U,2));G.setIndex(I);
    const m=new T.Mesh(G,new T.MeshBasicMaterial({map:tex(this.id,n),transparent:true,alphaTest:.04,depthWrite:false,fog:false,side:T.DoubleSide,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor}));m.material.onBeforeCompile=tajam;this.tm.push(m.material);m.position.set(x,y,z);m.rotation.y=ry;m.renderOrder={kebun:-6,rumah:-5,depan:-4}[n];g.add(m);return m}
  // Kampung di tiga sisi lapangan. Diam, jadi hanya sembilan papan gambar
  kampung(M,hx,hz){if(this.o.surface.inpres&&TK.LATAR)return this.latar(M,this.susunSekolah(hx,hz));
    const cage=this.o.size.cage,z=-hz-(cage?1.9:2.9),u=hx*1.7,X=hx+(cage?2.4:5),D=hz*2+34,cz=-hz+D/2-12;
    this.lapis(M,'kebun',hx*2+130,0,z-17,0,u);this.lapis(M,'rumah',hx*2+80,0,z-4.5,0,u-9);this.lapis(M,'depan',hx*2+(cage?4:9),0,z,0,u+20);
    for(const e of[-1,1]){this.lapis(M,'kebun',D,e*(X+17),cz,-e*Math.PI/2,e<0?10:55);this.lapis(M,'rumah',D-4,e*(X+4.5),cz+4,-e*Math.PI/2,e<0?37:70);this.lapis(M,'depan',hz*2+(cage?1:4),e*X,0,-e*Math.PI/2,e<0?28:62)}}
  // ---------- latar dari gambar desain/lapangan (js/latar.js) ----------
  // Tiap benda: [nama, x, z, meter per piksel gambar asli, {ry: arah papan (tanpa ry papannya selalu menghadap kamera), balik, loncat, gelap, y}]
  susunSekolah(hx,hz){
    const L=[],P=.00168,S=.00184,D=.00162,Z=-hz,p=(n,x,z,s,o={})=>L.push([n,x,z,s,o]),
      duduk=['d-kakek','d-anak','d-ibu','d-berdua'],diri=['b-bapak','b-ibu','b-pemuda','b-kakek','b-remaja'],sorak=['s-bapak','s-anak','s-ibu','s-pemuda','s-gendong'];let i=0,j=0,k=0,b=0;
    const orang=(x,z,q)=>{b++;const o={balik:b%3===0,loncat:q?1+b*1.7:0};q===1?p(diri[j++%5],x,z,P*sr(.95,1.04),o):q===2?p(sorak[k++%5],x,z,S*sr(.95,1.04),o):p(duduk[i++%4],x,z,D,{balik:b%2===0})};
    // barisan pohon paling belakang menutup kaki langit
    for(let x=-hx-62;x<hx+62;x+=8.5)p('beringin',x+sr(-1.5,1.5),Z-31-sr(4),.0105*sr(.85,1.15),{ry:0,balik:sr()<.5,gelap:.8});for(let x=-hx-50;x<hx+50;x+=13)p('kelapa',x+sr(-4,4),Z-26-sr(3),.0078*sr(.9,1.15),{ry:0,balik:sr()<.5,gelap:.88});
    for(const e of[-1,1])for(let z=Z-24;z<hz+26;z+=8.5){p('beringin',e*(hx+33+sr(4)),z,.0105*sr(.85,1.15),{balik:sr()<.5,gelap:.8});if(sr()<.5)p('kelapa',e*(hx+28),z+4,.0078,{balik:sr()<.5,gelap:.88})}
    // sekolah di tengah, rumah warga di kiri kanannya, tembok bata mengisi selanya
    p('sekolah',0,Z-12,.0173,{ry:0});for(const[x,z,q]of[[-29,-12.5,0],[31,-13,1],[-60,-12,1],[62,-12.5,0]])p('rumah',x,Z+z,.0063,{ry:0,balik:!!q});
    for(const x of[-45,-37.6,42,49.4,-72,73.5])p('tembok',x,Z-9.5,.0043,{ry:0,balik:x>0});
    for(const[x,z,q]of[[-20.3,-9.5,.0078],[20.6,-10,.0082],[-44,-13,.0088],[47,-13.5,.0085]])p('beringin',x,Z+z,q,{ry:0,balik:x>0});
    for(const[x,z]of[[-36.5,-11.5],[23.8,-15],[39,-12],[-52,-13.5],[54.5,-14],[-23.5,-15]])p('kelapa',x,Z+z,.0062*sr(.9,1.1),{ry:0,balik:sr()<.5});for(const[x,z]of[[-34.8,-10.6],[-22.7,-10.5],[24.6,-10.8],[37.4,-10.7],[-53.3,-10.6],[55.4,-10.8]])p('pisang',x,Z+z,.0027*sr(.9,1.1),{ry:0,balik:sr()<.5});
    // penonton sisi jauh: duduk di depan, berdiri di belakangnya, dengan sela supaya tidak seperti pagar
    for(let x=-hx-1;x<hx+1;){const n=3+Math.floor(sr(4));for(let q=0;q<n;q++){const t=duduk[i%4]==='d-berdua'?.75:0;orang(x+t+sr(-.1,.1),Z-1.9-sr(.25),0);x+=1.12+t*2}x+=sr(1.4,4)}
    for(let x=-hx;x<hx+1;x+=sr()<.2?sr(3,5):sr(.95,1.6))orang(x,Z-3-sr(.8),sr()<.36?2:1);
    // gerobak dan motor
    for(const[n,x,q]of[['gorengan',-13.5,0],['mi',13,0],['mi',-41,1],['gorengan',37,1],['gorengan',-57,0],['mi',58,0]]){p(n,x,Z-4.9,.00215,{ry:0,balik:!!q});p(q?'b-ibu':'b-bapak',x+(q?-1.75:1.75),Z-4.7,P)}
    for(const x of[-25,-23.1,5.5,7.3,27.5,-48.5,47.2,49])p('motor',x,Z-4.6-sr(.4),.00108,{ry:0,balik:sr()<.4});
    // belakang gawang: tembok bata, penonton di depannya, pohon dan rumah di belakangnya
    for(const e of[-1,1]){const X=hx+6.6;for(let z=Z+1;z<hz+4;z+=8.05)p('tembok',e*X,z,.0043,{ry:-e*H2,balik:z>0});
      for(let z=Z+1;z<hz-3;z+=sr()<.25?sr(2.5,4.5):sr(1,1.7)){const q=sr();orang(e*(hx+4.7+sr(.9)),z,q<.4?0:q<.72?1:2)}
      for(const[z,q]of[[-30,.0086],[-13,.0074],[5,.0088],[24,.0078]])p('beringin',e*(hx+13+sr(3)),z,q,{balik:e>0});for(const z of[-22,-4,15,33])p('kelapa',e*(hx+10.5),z,.0062,{balik:sr()<.5});for(const z of[-26,-9,10,20])p('pisang',e*(hx+8.8),z,.0027,{balik:sr()<.5});
      p('rumah',e*(hx+20),-21,.0063,{ry:-e*.85});p('rumah',e*(hx+20),13,.0063,{ry:-e*.85,balik:true});p('motor',e*(hx+5.6),Z+sr(16,22),.00108,{balik:e>0})}
    return L}
  // Latar baku hantam: halaman sekolah di belakang gawang
  susunArena(){const gw=this.o.size.gw,L=[],p=(n,x,z,s,o={})=>L.push([n,x,z,s,{ry:0,...o}]);for(let x=-66;x<67;x+=8.5)p('beringin',x,-29-sr(3),.0105*sr(.85,1.15),{balik:sr()<.5,gelap:.8});p('sekolah',-3,-15,.0173);p('beringin',18.5,-13.5,.0084,{balik:true});p('beringin',-23.5,-14,.008);p('kelapa',-20,-16,.0064);p('rumah',30,-16,.0063);p('rumah',-34,-16,.0063);p('pisang',22.5,-13,.0027);
    p('gorengan',-9.5,-8.6,.00215);p('mi',10,-8.8,.00215,{balik:true});p('motor',5.6,-8.4,.00108);p('motor',-14,-8.4,.00108,{balik:true});
    const A=['b-bapak','s-ibu','b-pemuda','s-bapak','b-ibu','s-gendong','b-kakek','s-pemuda','b-remaja','s-anak'];let i=0;for(let x=-17;x<17.5;x+=1.25)if(Math.abs(x)>1){const n=A[i++%10];p(n,x+sr(-.2,.2),-7.2-sr(.7),(n[0]==='s'?.00184:.00168)*sr(.95,1.04),{balik:i%3===0,loncat:1+i*1.7})}
    for(const e of[-1,1])for(let j=0;j<6;j++){const n=A[i++%10];p(n,e*(gw+5.5+j*.85),-5.2+j*.95,(n[0]==='s'?.00184:.00168)*sr(.95,1.04),{ry:undefined,balik:e>0,loncat:1+i*1.7})}return L}
  latar(g,L){
    const B=TK.LATAR,H={warga:{},bangunan:{}},rona={sore:'#ffd8b0',malam:'#6c79ab'}[this.o.time];this.su=this.su||{value:new T.Vector2()};this.diam=matchMedia('(prefers-reduced-motion:reduce)').matches;
    // jauh dulu, dekat belakangan, supaya tepi gambar menyatu dengan yang di belakangnya
    const urut=[...L].sort((a,b)=>a[2]-b[2]),by=[];
    for(const k in H)Object.assign(H[k],{p:[],u:[],c:[],g:[],l:[],i:[]});
    for(const[n,x,z,s,o]of urut){const k=B.warga.u[n]?'warga':'bangunan',[a,b,w,h,pw,ph]=B[k].u[n],q=H[k],W=pw*s/2,T0=ph*s,f=o.ry!==undefined,v=q.p.length/3,e=.0004,ab=o.gelap||1;
      for(const[X,Y]of[[-1,0],[1,0],[1,1],[-1,1]]){f?q.p.push(x+Math.cos(o.ry)*X*W,Y*T0-.03,z-Math.sin(o.ry)*X*W):q.p.push(x,-.03,z);q.g.push(f?0:X*W,f?0:Y*T0);const r=(o.balik?-X:X)>0?1:0;q.u.push(r?a+w-e:a+e,1-(Y?b+e:b+h-e));q.c.push(ab,ab,ab);q.l.push(o.loncat||0)}q.i.push(v,v+1,v+2,v,v+2,v+3);
      // bayangan tipis di tanah
      if(!o.gelap){const rx=k==='warga'?W*(pw>1000?.95:.8):n==='sekolah'||n==='rumah'||n==='tembok'?W:W*.42,rz=k==='warga'?Math.min(.34,rx*.6):n==='tembok'?.35:rx*.22,c=f?Math.cos(o.ry):1,d=f?-Math.sin(o.ry):0;let m=null;for(let t=0;t<=14;t++){const y=t/14*6.2832,U=Math.cos(y)*rx+rx*.12,V=Math.sin(y)*rz,N=[x+U*c-V*d,.012,z+U*d+V*c];if(m)by.push(x,.012,z,...N,...m);m=N}}}
    {const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(by,3));const m=new T.Mesh(G,new T.MeshBasicMaterial({color:'#2a1a18',transparent:true,opacity:.24,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-6}));m.renderOrder=-5;g.add(m)}
    for(const k of['bangunan','warga']){const q=H[k];if(!q.p.length)continue;const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(q.p,3));G.setAttribute('uv',new T.Float32BufferAttribute(q.u,2));G.setAttribute('color',new T.Float32BufferAttribute(q.c,3));G.setAttribute('geser',new T.Float32BufferAttribute(q.g,2));G.setAttribute('loncat',new T.Float32BufferAttribute(q.l,1));G.setIndex(q.i);
      const m=new T.MeshBasicMaterial({map:lembar(k),transparent:true,alphaTest:.4,vertexColors:true,side:T.DoubleSide});if(rona)m.userData.rona=C(rona);
      m.onBeforeCompile=s=>{s.uniforms.sorak=this.su;s.vertexShader='attribute vec2 geser;attribute float loncat;uniform vec2 sorak;\n'+s.vertexShader.replace('#include <begin_vertex>','vec3 kn=normalize(vec3(viewMatrix[0][0],0.,viewMatrix[2][0]));vec3 transformed=position+kn*geser.x+vec3(0.,geser.y+step(.5,loncat)*abs(sin(sorak.x*7.+loncat))*.2*sorak.y,0.);');tajam(s)};
      this.tm.push(m);const M=new T.Mesh(G,m);M.frustumCulled=false;M.renderOrder=k==='warga'?-3:-4;g.add(M)}}
  // Kanvas rumput dasar dengan bercak alami yang menyambung di tepinya
  turf(w,h,s){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d'),Z=this.o.surface.tanah||['95,127,59','62,88,34','118,140,66','128,104,66'];x.fillStyle=`rgb(${Z[0]})`;x.fillRect(0,0,w,h);for(let i=0;i<70;i++){const X=sr(w),Y=sr(h),r=sr(.4,2.2)*s,k=sr();for(const a of[-w,0,w])for(const b of[-h,0,h]){const q=x.createRadialGradient(X+a,Y+b,0,X+a,Y+b,r);q.addColorStop(0,k<.4?`rgba(${Z[1]},.5)`:k<.75?`rgba(${Z[2]},.45)`:`rgba(${Z[3]},.4)`);q.addColorStop(1,`rgba(${Z[0]},0)`);x.fillStyle=q;x.fillRect(X+a-r,Y+b-r,r*2,r*2)}}return c}
  // Jalin serat rumput asli ke tekstur, 3 meter per ubin
  weave(t,img,s){const c=t.image,x=c.getContext('2d'),n=Math.max(8,Math.round(s*3)),q=document.createElement('canvas');q.width=q.height=n;const y=q.getContext('2d');y.drawImage(img,0,0,n,n);{const d=y.getImageData(0,0,n,n),a=d.data;let m=0;for(let i=0;i<a.length;i+=4)m+=a[i+1];m/=n*n;for(let i=0;i<a.length;i+=4){const v=118+(a[i+1]-m)*1.5;a[i]=v+(a[i]-a[i+1])*.35;a[i+1]=v;a[i+2]=v+(a[i+2]-a[i+1])*.2}y.putImageData(d,0,0)}x.save();x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='overlay';x.globalAlpha=.85;x.fillStyle=x.createPattern(q,'repeat');x.fillRect(0,0,c.width,c.height);x.restore();t.needsUpdate=true}
  // Arena berantem: depan gawang yang dikelilingi penonton
  ring(g,o){
    const {gw,gh}=o.size,A=this.ag=new T.Group();A.visible=false;g.add(A);const c=this.turf(1760,960,40),x=c.getContext('2d'),sp=(px,py,rx,ry,col)=>{x.save();x.translate(px*40,py*40);x.scale(rx*40,ry*40);const q=x.createRadialGradient(0,0,.1,0,0,1);q.addColorStop(0,col);q.addColorStop(1,'rgba(150,110,66,0)');x.fillStyle=q;x.fillRect(-1,-1,2,2);x.restore()};
    sp(22,6.2,gw*.75,3.4,'rgba(150,108,64,.95)');for(let i=0;i<16;i++)sp(sr(9,35),sr(9,16),sr(1,3),sr(.5,1.3),'rgba(152,112,68,.7)');x.strokeStyle=o.surface.garis||'rgba(250,249,240,.8)';x.lineWidth=5;const w2=gw/2+3.4;x.beginPath();x.moveTo(0,240);x.lineTo(1760,240);x.moveTo((22-w2)*40,240);x.lineTo((22-w2)*40,440);x.lineTo((22+w2)*40,440);x.lineTo((22+w2)*40,240);x.stroke();
    const t=this.at=new T.CanvasTexture(c);t.anisotropy=8;const m=new T.Mesh(new T.PlaneGeometry(44,24),new T.MeshToonMaterial({map:t,gradientMap:gm3}));m.rotation.x=-Math.PI/2;m.material.polygonOffset=true;m.material.polygonOffsetFactor=-1;m.material.polygonOffsetUnits=-4;m.position.set(0,-.01,0);m.receiveShadow=true;A.add(m);
    const q=new T.Group(),k=[this.net,this.nb,this.np];q.rotation.y=-Math.PI/2;this.goals(q,{size:{gw,gh,L:12}},[-1]);[this.net,this.nb,this.np]=k;A.add(q);
    if(this.id==='pantai'){this.laut(A,90,20);A.children[A.children.length-1].position.y=.07}
    if(o.surface.inpres&&TK.LATAR)return this.latar(A,this.susunArena());
    this.lapis(A,'kebun',130,0,-24,0,20,-2.2);this.lapis(A,'rumah',100,0,-18,0,41,-1.1);this.lapis(A,'depan',46,0,-10,0,53,-.25);this.lapis(A,'depan',46,0,-8.7,0,3);for(const e of[-1,1])this.lapis(A,'depan',16,e*20,-3,-e*.95,e<0?30:62)}
  arena(on){if(this.ag){this.ag.visible=on;this.mg.visible=!on}}
  lamps(g,hx,hz,night){
    /* di sawah, pantai, hutan, dan sekolah siang hari tidak ada tiang lampu */if(!this.o.surface.tempat||night){const lp=new Kit().cyl(.09,.13,8,8,'#8b8f94',[0,4,0]).box(1.9,.5,.2,'#5c6168',[0,8,0],[.35,0,0]).geo(),ls=[[-hx*.62,-hz-5.2,0],[hx*.62,-hz-5.2,0],[-hx-5.8,hz*.2,1.571],[hx+5.8,hz*.2,-1.571]];for(const l of ls){const m=new T.Mesh(lp,vmat());m.position.set(l[0],0,l[1]);m.rotation.y=l[2];g.add(m)}
    if(night){const gl=document.createElement('canvas');gl.width=gl.height=64;const q=gl.getContext('2d'),gr=q.createRadialGradient(32,32,2,32,32,32);gr.addColorStop(0,'rgba(255,250,225,1)');gr.addColorStop(.25,'rgba(255,240,190,.5)');gr.addColorStop(1,'rgba(255,240,190,0)');q.fillStyle=gr;q.fillRect(0,0,64,64);const tx=new T.CanvasTexture(gl);for(const l of ls){const s=new T.Sprite(new T.SpriteMaterial({map:tx,blending:T.AdditiveBlending,depthWrite:false,fog:false}));s.position.set(l[0],8,l[1]+.3);s.scale.setScalar(5.5);g.add(s)}}
    }if(this.o.size.cage)return;const pl=new Kit();for(const a of[-1,1])for(const e of[-1,1])pl.cyl(.025,.03,1.4,5,'#e8d9a8',[a*hx,.7,e*hz]);g.add(new T.Mesh(pl.geo(),vmat()))}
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
    if(sf.mulus)for(let i=0,n=Math.round((L+8)/6.6);i<n;i++){x.fillStyle=i%2?sf.c1:sf.c2;x.fillRect(i*(L+8)/n,0,(L+8)/n+.02,W+8)}else for(let i=0;i<L*W/14;i++)blob(sr(L+8),sr(W+8),sr(.4,2.6),sr()<.5?sf.c2:sf.c3,sr(.25,.6));
    // rimbun lebih gelap, gundul bertanah dengan tepi rumput compang-camping
    for(const p of o.turf)if(p.tall){blob(p.x+L/2+4,p.z+W/2+4,p.r*1.05,sf.c3,.75,15);blob(p.x+L/2+4,p.z+W/2+4,p.r*.7,'#3d6228',.5)}
    if(sf.polos)for(const p of o.turf)for(let i=0;i<4;i++)blob(p.x+L/2+4+sr(-.4,.4)*p.r,p.z+W/2+4+sr(-.3,.3)*p.r,p.r*sr(.7,1.1),i%2?sf.patch2:sf.patch,.3,26);else for(const p of o.turf)if(!p.tall){const X=p.x+L/2+4,Y=p.z+W/2+4;blob(X,Y,p.r*1.08,'#7d8042',.8,38);blob(X,Y,p.r*.95,sf.patch,1,38);blob(X-p.r*.1,Y-p.r*.1,p.r*.62,sf.patch2,.7,30);for(let i=0;i<p.r*5;i++){const a=sr(6.283),q=p.r*sr(.1,.95);blob(X+Math.cos(a)*q,Y+Math.sin(a)*q,sr(.07,.2),sr()<.55?sf.c1:'#7d5d3c',1,6)}}
    this.khas(x,blob,L+8,W+8,sf);
    // garis kapur, sengaja tidak lurus sempurna
    const line=pts=>{for(let q=0;q<2;q++){x.strokeStyle=sf.garis||'#fbfaf2';x.globalAlpha=sf.garis?.8:q?.55:.72;x.lineWidth=q?.07:.13;x.beginPath();pts.forEach((p,i)=>x[i?'lineTo':'moveTo'](p[0]+4+sr(-.035,.035),p[1]+4+sr(-.035,.035)));x.stroke()}x.globalAlpha=1};
    const seg=(a,b,c2,d)=>{const n=Math.ceil(Math.hypot(c2-a,d-b)/1.4);line([...Array(n+1)].map((_,i)=>[a+(c2-a)*i/n,b+(d-b)*i/n]))};
    const arc=(cx,cy,r,a,b)=>line([...Array(33)].map((_,i)=>[cx+Math.cos(a+(b-a)*i/32)*r,cy+Math.sin(a+(b-a)*i/32)*r]));
    seg(0,0,L,0);seg(0,W,L,W);seg(0,0,0,W);seg(L,0,L,W);seg(L/2,0,L/2,W);const m=W/2,bd=o.boxD,bw=o.boxW,r=Math.min(9,W*.145);arc(L/2,m,r,0,6.283);arc(L/2,m,.15,0,6.283);
    for(const e of[0,1]){const f=v=>e?L-v:v;seg(f(0),m-bw,f(bd),m-bw);seg(f(bd),m-bw,f(bd),m+bw);seg(f(bd),m+bw,f(0),m+bw);const b2=bd*.36,w2=gw/2+(bw-gw/2)*.35;seg(f(0),m-w2,f(b2),m-w2);seg(f(b2),m-w2,f(b2),m+w2);seg(f(b2),m+w2,f(0),m+w2);arc(f(Math.min(11,Math.max(5,bd*.67))),m,.13,0,6.283);
      for(const z of[0,W])arc(f(0),z,.8,e?(z?Math.PI:Math.PI/2):(z?-Math.PI/2:0),e?(z?Math.PI*1.5:Math.PI):(z?0:Math.PI/2))}
    const t=new T.CanvasTexture(c);t.anisotropy=8;return t;
  }
  // Ciri khas tiap lapangan Challenge, dilukis langsung di tekstur lapangan jadi tidak menambah beban
  khas(x,blob,L,W,sf){
    const id=sf.tempat;if(!id)return;const garis=(n,c,al,lw,f)=>{x.strokeStyle=c;x.lineCap='round';for(let i=0;i<n;i++){x.globalAlpha=al;x.lineWidth=lw*sr(.6,1.4);x.beginPath();f();x.stroke()}x.globalAlpha=1};
    const acak=(l,b,k)=>()=>{let a=sr(L),c=sr(W),h=sr(6.283);x.moveTo(a,c);for(let i=0;i<l;i++){h+=sr(-b,b);a+=Math.cos(h)*k;c+=Math.sin(h)*k;x.lineTo(a,c)}};
    if(id==='pantai'){/* riak pasir, jejak kaki, dan kerang */garis(170,'#8f7547',.32,.08,acak(9,.35,.55));garis(90,'#cdb98e',.5,.08,acak(8,.3,.5));for(let i=0;i<1500;i++)blob(sr(L),sr(W),sr(.07,.15),'#8d7347',.4,7);for(let i=0;i<110;i++)blob(sr(L),sr(W),sr(.05,.1),sr()<.5?'#ffffff':'#f0a58a',.9,6)}
    if(id==='hutan'){/* bayangan tajuk pohon, akar, dan daun kering */for(let i=0;i<70;i++){const X=sr(L),Y=sr(W);for(let j=0;j<5;j++)blob(X+sr(-2.4,2.4),Y+sr(-2,2),sr(.8,2),'#1f3018',.13,12)}garis(34,'#4c3520',.75,.13,acak(12,.5,.5));for(let i=0;i<1500;i++)blob(sr(L),sr(W),sr(.06,.14),['#b9762c','#8f4f22','#c79a3a','#6b5a2a'][i%4],.8,5)}
    if(sf.inpres){/* tanah merah: debu, retakan, kerikil, dan rumput liar yang mulai tumbuh di pinggir */for(let i=0;i<130;i++)blob(sr(L),sr(W),sr(1,3.6),i%2?'#c39a80':'#8f6148',.17,18);for(let i=0;i<90;i++){const s=i%4,X=s<2?sr(L):s===2?sr(3.2):L-sr(3.2),Y=s===0?sr(3):s===1?W-sr(3):sr(W);blob(X,Y,sr(.5,1.7),'#7f8c4a',.3,14);blob(X,Y,sr(.3,.9),'#6d8440',.4,12)}garis(60,'#7a4f39',.34,.05,acak(10,.4,.4));for(let i=0;i<1300;i++)blob(sr(L),sr(W),sr(.04,.1),i%3?'#7d523c':'#cfa98f',.75,5);return}
    if(id==='sekolah'){/* debu, kerikil, dan garis lapangan lama yang pudar */for(let i=0;i<120;i++)blob(sr(L),sr(W),sr(1,3.4),i%2?'#a98c6a':'#7d5c3d',.22,16);garis(70,'#6d4f33',.3,.05,acak(10,.4,.4));for(let i=0;i<1100;i++)blob(sr(L),sr(W),sr(.04,.1),i%3?'#6b4d32':'#bda27e',.8,5);x.globalAlpha=.16;x.strokeStyle='#ffffff';x.lineWidth=.12;x.strokeRect(L/2-14,W/2-7.5,28,15);x.beginPath();x.arc(L/2,W/2,1.8,0,7);x.stroke();x.globalAlpha=1}
    if(id==='kubur'){for(let i=0;i<60;i++)blob(sr(L),sr(W),sr(.8,2.6),i%2?'#2c4226':'#6b6048',.3,14);for(let i=0;i<260;i++){const X=sr(L),Y=sr(W);blob(X,Y,.11,'#f4f1e2',.8,5);blob(X,Y,.05,'#e8c65a',.9,5)}}}
  // Laut di tiga sisi lapangan pantai: warna, buih di tepi pasir, dan kilau ombak yang diam
  laut(g,X,Z){
    const P=[],K=[],A=C('#58b9bb'),B=C('#2f83a6'),F=C('#cda184'),w=C('#ffffff'),R=600,warna=(x,z)=>{const d=Math.max(0,Math.max(Math.abs(x)-X,-z-Z)),q=A.clone().lerp(B,Math.min(1,d/45));return q.lerp(F,Math.min(1,Math.max(0,(d-50)/330))*.85)};
    const kotak=(a,b,c,d,n,m)=>{for(let i=0;i<n;i++)for(let j=0;j<m;j++){const f=(u,v)=>[a+(b-a)*Math.pow(u/n,2),c+(d-c)*Math.pow(v/m,2)],q=[f(i,j),f(i+1,j),f(i+1,j+1),f(i,j),f(i+1,j+1),f(i,j+1)];for(const[x,z]of q){const k=warna(x,z);P.push(x,-.1,z);K.push(k.r,k.g,k.b)}}};
    kotak(0,R,-Z,-R,14,14);kotak(0,-R,-Z,-R,14,14);kotak(X,R,-Z,130,14,1);kotak(-X,-R,-Z,130,14,1);
    const buih=(x,z,l,t,al,tegak)=>{const n=Math.ceil(l/1.6);for(let i=0;i<n;i++){const s=u=>Math.sin(u*1.9+x)*.35+Math.sin(u*.7+z)*.5,a=i*l/n,b=(i+1)*l/n+.02,q=[[a,s(a)],[b,s(b)],[b,s(b)+t],[a,s(a)],[b,s(b)+t],[a,s(a)+t]];for(const[u,v]of q){tegak?P.push(x+v*Math.sign(x),-.03,z+u):P.push(x+u,-.03,z-v);const k=warna(tegak?x+Math.sign(x)*4:x,tegak?0:z-4).lerp(w,al);K.push(k.r,k.g,k.b)}}};
    for(const[d,t,al]of[[-.6,1,.95],[1.8,.35,.6],[4.4,.28,.4],[8,.25,.25]]){buih(-X-d,-Z-d,(X+d)*2,t,al);for(const e of[-1,1])buih(e*(X+d),-Z-d,130+Z,t,al,1)}
    for(let i=0;i<420;i++){const e=sr(),x=e<.5?sr(-X-120,X+120):(e<.75?-1:1)*(X+sr(10,120)),z=e<.5?-Z-sr(10,170):sr(-Z,40),l=sr(1.2,4.5),t=sr(.12,.3),k=warna(x,z).lerp(w,.45);for(const[u,v]of[[0,0],[l,0],[l*.8,t],[0,0],[l*.8,t],[l*.2,t]]){P.push(x+u,-.05,z+v);K.push(k.r,k.g,k.b)}}
    const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(P,3));q.setAttribute('color',new T.Float32BufferAttribute(K,3));const m=new T.Mesh(q,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,fog:false}));m.renderOrder=-8;this.tm.push(m.material);g.add(m)}
  // Kabut tipis yang menggantung di pinggir kuburan: beberapa papan tembus pandang, diam
  kabut(g,hx,hz){
    const c=document.createElement('canvas');c.width=1024;c.height=128;const x=c.getContext('2d');for(let i=0;i<60;i++){const X=sr(1024),Y=sr(50,112),r=sr(50,130);for(const d of[-1024,0,1024]){x.save();x.translate(X+d,Y);x.scale(1,.3);const q=x.createRadialGradient(0,0,0,0,0,r);q.addColorStop(0,'rgba(200,214,240,.2)');q.addColorStop(1,'rgba(200,214,240,0)');x.fillStyle=q;x.fillRect(-r,-r,r*2,r*2);x.restore()}}
    const t=new T.CanvasTexture(c);t.wrapS=T.RepeatWrapping;const m=new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,fog:false,side:T.DoubleSide}),p=(w,h,X,z,ry,o,u)=>{const G=new T.PlaneGeometry(w,h),v=G.attributes.uv;for(let i=0;i<v.count;i++)v.setX(i,v.getX(i)*w/46+u);const q=new T.Mesh(G,m);q.position.set(X,h/2-.5,z);q.rotation.y=ry;q.renderOrder=o;g.add(q)};
    p(hx*2+100,7,0,-hz-18,0,-5.5,.1);p(hx*2+70,5,0,-hz-6.5,0,-4.5,.4);p(hx*2+20,3.2,0,-hz-2.7,0,-3.5,.7);for(const e of[-1,1]){p(hz*2+30,6,e*(hx+20),0,-e*H2,-5.5,.2);p(hz*2+16,4.2,e*(hx+8.6),0,-e*H2,-4.5,.5)}}
  // Rumput 3D dengan tinggi tidak rata; tanah gundul dibiarkan kosong
  grass(g,o){
    if(o.surface.polos&&!o.surface.inpres)return;
    const {L,W}=o.size,v=[],c=[],A=C('#41642a'),B=C('#94b04f');for(let i=0;i<4;i++){const a=i*1.7,x=Math.cos(a)*.07,z=Math.sin(a)*.07,w=.035,l=(i%2?1:-1)*.06,h=[1,.72,.88,.6][i];v.push(x-w,0,z,x+w,0,z,x+l,h,z+.03);for(let q=0;q<3;q++){const k=q===2?B:A;c.push(k.r,k.g,k.b)}}
    const list=[],put=(x,z,h)=>{for(const p of o.turf)if(!p.tall&&Math.hypot(x-p.x,z-p.z)<p.r*.95)return;list.push([x,z,h])};
    // di tanah merah rumput hanya tumbuh bergerombol di luar garis, dan sedikit di dalam
    if(o.surface.inpres){for(let i=0;i<150;i++){const s=sr(),X=s<.62?sr(-L/2-3,L/2+3):(s<.81?-1:1)*(L/2+sr(.9,3.4)),Z=s<.62?(s<.4?-1:1)*(W/2+sr(.8,3)):sr(-W/2,W/2);for(let j=0;j<9;j++)put(X+sr(-.5,.5),Z+sr(-.4,.4),sr(.12,.42))}for(let i=0;i<34;i++){const X=sr(-L/2,L/2),Z=sr(-W/2,W/2);for(let j=0;j<6;j++)put(X+sr(-.3,.3),Z+sr(-.3,.3),sr(.06,.16))}}
    else{for(const p of o.turf)if(p.tall)for(let i=0;i<p.r*p.r*11;i++){const a=sr(6.283),q=p.r*Math.sqrt(sr());put(p.x+Math.cos(a)*q,p.z+Math.sin(a)*q,sr(.16,.4)*(1.25-q/p.r*.6))}
    for(const p of o.turf)if(!p.tall)for(let i=0;i<p.r*13;i++){const a=sr(6.283),q=p.r*sr(.96,1.25);put(p.x+Math.cos(a)*q,p.z+Math.sin(a)*q,sr(.08,.26))}
    if(!o.surface.mulus)for(let i=0;i<L*W*.5;i++)put(sr(-L/2-3.5,L/2+3.5),sr(-W/2-3.5,W/2+3.5),sr(.05,.17));for(let i=0;i<L*7;i++)put(sr(-L/2-6,L/2+6),(sr()<.6?-1:1)*(W/2+sr(1.2,5)),sr(.2,.5))}
    // Digabung per petak 22 meter: petak di luar layar dilewati, dan cahayanya dihitung sekali di wet(), bukan per helai
    const petak={};for(const p of list){const k=Math.round(p[0]/22)+','+Math.round(p[1]/22);(petak[k]=petak[k]||[]).push(p)}
    this.rm=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});for(const k in petak){const l=petak[k],N=v.length/3,P=new Float32Array(l.length*N*3),K=new Uint8Array(l.length*N*3);l.forEach((p,i)=>{const a=sr(6.28),ca=Math.cos(a),sa=Math.sin(a),w=1+p[2]*1.6;for(let e=0;e<N;e++){const o=(i*N+e)*3,x=v[e*3]*w,z=v[e*3+2]*w;P[o]=p[0]+x*ca+z*sa;P[o+1]=v[e*3+1]*p[2];P[o+2]=p[1]-x*sa+z*ca;K[o]=c[e*3]*255;K[o+1]=c[e*3+1]*255;K[o+2]=c[e*3+2]*255}});const G=new T.BufferGeometry();G.setAttribute('position',new T.BufferAttribute(P,3));G.setAttribute('color',new T.BufferAttribute(K,3,true));g.add(new T.Mesh(G,this.rm))}}
  // Benda 3D kecil di lapangan SD Inpres: bola yang nyangkut di genteng dan bendera pojok. Sisanya gambar, lihat latar().
  sekolah(g,hx,hz){
    // bola yang nyangkut di genteng sekolah
    {const b=new Kit();b.add(new T.IcosahedronGeometry(.42,1),'#f6f4ec',[9.5,6,-hz-11.55]);for(const[x,y]of[[0,.1],[.24,-.12],[-.24,-.1],[.1,.32]])b.add(new T.CircleGeometry(.1,5),'#26232b',[9.5+x,6+y,-hz-11.11]);g.add(new T.Mesh(b.geo(),vmat()))}
    // bendera merah di empat pojok
    const f=new Kit();for(const a of[-1,1])for(const e of[-1,1]){const w=new T.BufferGeometry();w.setAttribute('position',new T.Float32BufferAttribute([0,0,0,.55,-.17,0,0,-.36,0,0,0,0,0,-.36,0,.55,-.17,0],3));f.add(w,'#e0302c',[a*hx,1.4,e*hz])}g.add(new T.Mesh(f.geo(),vmat()))}
  // Konfeti saat gol
  pesta(g){
    const N=260,p=new Float32Array(N*3),cc=new Float32Array(N*3),cs=['#e3202c','#ffd21f','#1f63e0','#ffffff'].map(C);for(let i=0;i<N;i++){p[i*3]=sr(-22,22);p[i*3+1]=sr(0,16);p[i*3+2]=sr(-14,14);const q=cs[i%4];cc.set([q.r,q.g,q.b],i*3)}const cg=new T.BufferGeometry();cg.setAttribute('position',new T.BufferAttribute(p,3));cg.setAttribute('color',new T.BufferAttribute(cc,3));this.cf=new T.Points(cg,new T.PointsMaterial({size:.24,vertexColors:true}));this.cf.frustumCulled=false;this.cf.visible=false;this.cfT=0;g.add(this.cf)}
  goals(g,o,sides=[-1,1]){
    const {gw,gh,L}=o.size,k=new Kit(),n=[],b=this.o.surface.tiang||'#ffffff',b2=this.o.surface.tiang||'#d9dde6',D=1.6;
    for(const s of sides){const X=s*L/2;
      for(const e of[-1,1]){k.cyl(.095,.1,gh+.1,10,b,[X,gh/2,e*gw/2]);for(const y of[.5,1.1,1.7])k.cyl(.09,.09,.05,7,b2,[X,y,e*gw/2]);k.cyl(.04,.04,gh*.75,5,b2,[X+s*D,gh*.375,e*gw/2]);
        const dx=D,dy=gh*.25;k.cyl(.035,.035,Math.hypot(dx,dy),5,b2,[X+s*D/2,gh*.875,e*gw/2],[0,0,s*(Math.PI/2-Math.atan2(-dy,dx))*1])}
      if(this.o.surface.bambu){const r='#8c6a2c',t='#c23b2e';for(let q=-3;q<=3;q++)k.cyl(.108,.108,.035,8,r,[X,gh,q*gw/7.4],[Math.PI/2,0,0]);for(const e of[-1,1]){for(const y of[.3,.8,1.35,1.9])k.cyl(.112,.112,.035,8,r,[X,y,e*gw/2]);k.cyl(.125,.125,.13,8,t,[X,gh-.1,e*gw/2]).cyl(.125,.125,.12,8,t,[X,gh,e*(gw/2-.13)],[Math.PI/2,0,0]).cyl(.05,.05,Math.hypot(D,gh),6,b2,[X+s*D/2,gh*.5,e*(gw/2+.02)],[0,0,-s*(-Math.atan2(D,gh))])}}
      k.cyl(.095,.095,gw+(this.o.surface.bambu?.62:.18),10,b,[X,gh,0],[Math.PI/2,0,0]);k.cyl(.035,.035,gw,5,b2,[X+s*D,gh*.75,0],[Math.PI/2,0,0]);
      const q=(x1,y1,z1,x2,y2,z2)=>n.push(X+s*x1,y1,z1,X+s*x2,y2,z2),h=gw/2,st=.32;
      for(let z=-h;z<=h+.01;z+=st){q(0,gh,z,D,gh*.75,z);q(D,gh*.75,z,D,0,z)}for(let i=0;i<=5;i++){const y=gh*.75*i/5;q(D,y,-h,D,y,h);const u=D*i/5,yy=gh-(gh*.25)*i/5;q(u,yy,-h,u,yy,h);for(const e of[-h,h]){q(u,0,e,u,yy,e);q(0,gh*i/5,e,D,gh*.75*i/5,e)}}}
    const m=new T.Mesh(k.geo(),vmat());m.castShadow=true;g.add(m);const l=new T.BufferGeometry();l.setAttribute('position',new T.Float32BufferAttribute(n,3));this.net=new T.LineSegments(l,new T.LineBasicMaterial({color:this.o.surface.bambu?'#f0e6cf':'#f7f7f2',transparent:true,opacity:.8}));this.nb=Float32Array.from(n);this.np=null;g.add(this.net);
  }
  // Jaring terdorong bola saat gol
  hitNet(x,y,z,v){this.np={x,y,z,k:Math.min(1.1,v/26),t:0}}
  netStep(dt){const q=this.np;if(!q)return;q.t+=dt;const a=this.net.geometry.attributes.position,e=q.t>1.4?0:q.k*Math.exp(-q.t*2.6)*Math.cos(q.t*9),s=Math.sign(q.x);for(let i=0;i<a.count;i++){const x=this.nb[i*3],y=this.nb[i*3+1],z=this.nb[i*3+2];if(x*s<0)continue;const d=Math.hypot(y-q.y,z-q.z),u=Math.min(1,Math.max(0,(x*s-this.o.size.L/2)/1.6));a.setX(i,x+s*e*u*Math.exp(-d*d*.7))}a.needsUpdate=true;if(!e)this.np=null}
  update(t,dt,fx,fz,m){
    if(this.cfT>0){this.cfT-=dt;const p=this.cf.geometry.attributes.position;for(let i=0;i<p.count;i++){let y=p.getY(i)-dt*(1.6+i%5*.4);if(y<0)y+=16;p.setY(i,y);p.setX(i,p.getX(i)+Math.sin(t*3+i)*dt)}p.needsUpdate=true;this.cf.position.set(fx,0,fz)}this.cf.visible=this.cfT>0;
    this.netStep(dt);if(this.su){this.su.value.set(t%600,this.diam?0:Math.min(1,this.cheer*1.3))}
    this.cheer=Math.max(0,this.cheer-dt*.22);
    if(this.fl>0){this.fl-=dt;this.hemi.intensity=this.hb+Math.max(0,this.fl)*1.6}
    if(this.rain.visible){this.rain.position.set(fx,-((t*26)%8)+4,fz)}
    this.sun.target.position.set(fx,0,fz*.5);this.sun.position.copy(this.sun.target.position).add(this.dir);
  }
};
TK.Kit=Kit;TK.vmat=vmat;
}
