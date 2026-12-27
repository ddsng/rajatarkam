// Pemain, wasit, bola, debu. Menggambar dari "potret" keadaan laga, sehingga tayangan ulang memakai jalur yang sama.
{
TK.lambangIm={};if(TK.GAMBAR)Promise.all(Object.entries(TK.GAMBAR.lambang).map(([k,s])=>{const i=new Image();i.src=s;return i.decode().then(()=>TK.lambangIm[k]=i)})).then(()=>TK.lambangOK=1,()=>0);
const T=THREE,{clamp}=TK,SK=['#8d5a3b','#a56a45','#b97a50','#c98e63','#9a6242'],HR=['#1c1513','#2a1c17','#171717','#3a251b'];
// Garis tinta: salinan model yang digembungkan dan digambar dari sisi dalam, tebalnya tetap di layar
const ink=new T.ShaderMaterial({side:T.BackSide,uniforms:{w:{value:.0042},as:{value:1}},vertexShader:'uniform float w;uniform float as;void main(){vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.);vec2 n=normalize((projectionMatrix*vec4(normalize(normalMatrix*normal),0.)).xy+1e-5);p.xy+=n*vec2(1./as,1.)*min(w*p.w,.03);gl_Position=p;}',fragmentShader:'void main(){gl_FragColor=vec4(.09,.07,.11,1.);}'});
TK.ink=ink;
// Versi garis tinta untuk kulit yang ditarik tulang
const inkS=new T.ShaderMaterial({side:T.BackSide,skinning:true,uniforms:{w:{value:.0034},as:{value:1}},vertexShader:'#include <common>\n#include <skinning_pars_vertex>\nattribute float ik;uniform float w;uniform float as;void main(){vec3 objectNormal=normal;vec3 transformed=position;\n#include <skinbase_vertex>\n#include <skinnormal_vertex>\n#include <skinning_vertex>\nvec4 p=projectionMatrix*modelViewMatrix*vec4(transformed,1.);vec2 n=normalize((projectionMatrix*vec4(normalize(normalMatrix*objectNormal),0.)).xy+1e-5);p.xy+=n*vec2(1./as,1.)*min(w*p.w,.012)*ik;p.z+=(1.-ik)*.004*p.w;gl_Position=p;}',fragmentShader:'void main(){gl_FragColor=vec4(.09,.07,.11,1.);}'});inkS.uniforms.as=ink.uniforms.as;
const inkH=ink.clone();inkH.uniforms.w.value=.0034;inkH.uniforms.as=ink.uniforms.as;
const LK='jpckgmbowt',BOOT=['#f4f4f0','#e3202c','#ffd21f','#23202c','#25c8d8','#ff7a1a'],FANL='pcbjwctgkp';let hairMat;
const KM=[.100,.066,.037],KU=[.109,.022];// letak kacamata dan kumis terhadap tulang kepala
class Man{
  constructor(kit,num,idx,gk,q,id=0){
    const L=q?TK.look(q):{h:kit.role==='warga'?FANL[idx%10]:LK[idx%10],hc:HR[idx*3%4],sk:SK[idx*7%5],eye:idx%3,mo:idx%4,ac:kit.role==='warga'&&idx%4===3?'k':'-',...kit.rupa},big=q?q.sk.includes('kuat'):idx%5===4,bd=L.bd??(big?(q&&(q.id+q.num)%3===0?3:2):q?(q.fis<.72?0:1):[0,1,3,1,0,2][idx%6]);
    this.root=new T.Group();this.sc=1;this.gk=gk;const rig=this.rig=new TK.Rig(id*7+idx*13+(num|0)+3),geo=this.geo=TK.bodyGeo();this.lod=0;
    hairMat=hairMat||TK.manMat({vertexColors:true});const map=TK.atlas({kit,num,name:q?q.name:'',L,gk,bare:kit.role==='warga'||!q&&!kit.role,shoe:kit.role==='warga'?['#2fb2d6','#f05a28','#3d9c57','#23202c'][idx%4]:kit.role==='wasit'?'#23202c':BOOT[((num|0)+(q?q.id:0))%6],role:kit.role,spon:kit.spon,seed:idx+1});this.map=map;map.pakai++;
    const m=this.mesh=new T.SkinnedMesh(geo[0].g,TK.manMat({map,skinning:true,alphaTest:.45}));m.castShadow=true;m.receiveShadow=true;m.add(rig.b[0]);m.updateMatrixWorld(true);this.sk=new T.Skeleton(rig.b,TK.bodyInv(bd,gk));m.bind(this.sk,new T.Matrix4());
    const o=this.ot=new T.SkinnedMesh(geo[0].t,inkS);o.bind(this.sk,m.bindMatrix);this.root.add(m,o);
    const head=rig.b[TK.BONE.head];
    const R=TK.vrHair(L,kit),pas=(g,mt,t)=>{const h=new T.Mesh(g,mt),k=new T.Mesh(t||g,inkH);h.castShadow=true;h.add(k);head.add(h);return[h,k]};
    if(R.vr){this.rb=R.vr;const h=new T.SkinnedMesh(R.vr[0].g,TK.vrHairMat(L.hc)),k=new T.SkinnedMesh(R.vr[0].t,inkS);h.bind(this.sk,m.bindMatrix);k.bind(this.sk,m.bindMatrix);h.castShadow=true;this.root.add(h,k);this.rm=[h,k];rig.hair=rig.b[22]}rig.pos=bd;this.perlengkapan(L,rig);if(R.lama)pas(R.lama,hairMat);if(R.ac)pas(R.ac,hairMat);
    // Model rinci hanya dipakai saat pemain tampak besar di layar
    m.onBeforeRender=(r,sc,cam)=>{const e=m.matrixWorld.elements,c=cam.matrixWorld.elements,h=cam.isPerspectiveCamera?cam.projectionMatrix.elements[5]/Math.hypot(rig.b[0].matrixWorld.elements[12]-c[12],rig.b[0].matrixWorld.elements[13]-c[13],rig.b[0].matrixWorld.elements[14]-c[14]):1;this.uk=h*r.domElement.height/1000};
    const f=q?q.fis:.7,hs=((idx*37+(num|0)*11)%10)/10;this.sx=(big?1.03:1);this.sy=.965+hs*.05+(f-.75)*.07}
  // Barang bawaan yang menempel di tulang: handuk di leher, headphone di leher, dan ban kapten di lengan kiri
  perlengkapan(L,rig){const B=TK.BONE,put=(k,t,tinta=true)=>{const g=k.geo(),q=new T.Mesh(g,hairMat);q.castShadow=true;if(tinta)q.add(new T.Mesh(g,inkH));rig.b[t].add(q)};
    if(L.handuk){const k=new TK.Kit(),c=L.handuk;k.add(new T.TorusGeometry(.088,.027,6,16),c,[-.012,.212,0],[Math.PI/2,.16,0],[1,1,1]);for(const e of[-1,1])k.box(.022,.17,.058,c,[.108,.12,e*.066],[e*.1,0,.16]).box(.02,.2,.056,c,[.124,-.05,e*.078],[e*.03,0,.02]).box(.024,.014,.058,TK.mix(c,'#c0392b',.55),[.125,-.105,e*.079],[e*.03,0,.02]).box(.024,.014,.058,TK.mix(c,'#c0392b',.55),[.125,-.13,e*.08],[e*.03,0,.02]);put(k,B.chest)}
    // Pak Bambang: kacamata bulat, kumis tebal, dan peluit bertali kuning
    if(L.kacamata){const k=new TK.Kit(),c=L.kacamata;for(const e of[-1,1])k.add(new T.TorusGeometry(.030,.0046,6,22),c,[KM[0],KM[1],e*KM[2]],[0,Math.PI/2+e*-.16,0]).box(.1,.006,.006,c,[KM[0]-.056,KM[1]+.004,e*(KM[2]+.034)],[0,e*.09,0]);k.box(.006,.006,.018,c,[KM[0]+.004,KM[1]+.003,0]);put(k,B.head,false);
      const q=new TK.Kit();for(const e of[-1,1])q.add(new T.SphereGeometry(.013,8,6),L.hc,[KU[0],KU[1],e*.011],[e*.35,0,0],[.6,.62,1.35]).add(new T.SphereGeometry(.009,8,6),L.hc,[KU[0]-.006,KU[1]-.006,e*.027],[e*.7,0,0],[.6,.6,1.3]);put(q,B.head)}
    if(L.peluit){const k=new TK.Kit(),c=L.peluit;k.add(new T.TorusGeometry(.07,.0055,5,18),c,[.0,.215,0],[Math.PI/2,.3,0]);for(const e of[-1,1])k.box(.007,.15,.007,c,[.122,.125,e*.022],[e*-.24,0,.12]);k.box(.018,.018,.034,'#b9bcc4',[.133,.045,.004]).cyl(.013,.013,.02,10,'#9a9da6',[.133,.038,-.016],[0,0,Math.PI/2]);put(k,B.chest,false)}
    if(L.headphone){const k=new TK.Kit(),c=L.headphone;k.add(new T.TorusGeometry(.09,.014,6,18,Math.PI*1.2),c,[-.012,.205,0],[Math.PI/2,.2,Math.PI*.4]);for(const e of[-1,1])k.cyl(.036,.036,.03,12,c,[.085,.165,e*.06],[Math.PI/2,0,e*.35]).cyl(.026,.026,.034,12,'#3f7fd8',[.088,.165,e*.06],[Math.PI/2,0,e*.35]);put(k,B.chest)}
    if(L.ban){const k=new TK.Kit();k.cyl(.064,.062,.062,14,L.ban,[0,-.12,0]);put(k,B.ua[0])}}
  hand(m,p,r){m.position.set(...p);m.rotation.set(...r);this.rig.b[TK.BONE.ha[1]].add(m)}
  pose(v,time,dt=0){
    const u=this.uk||0,l=TK.vrLod??(u>(this.lod?.24:.20)?0:1);if(l!==this.lod){this.lod=l;this.mesh.geometry=this.geo[l].g;this.ot.geometry=this.geo[l].t;if(this.rm){this.rm[0].geometry=this.rb[l].g;this.rm[1].geometry=this.rb[l].t}}
    const Z=v.big?1.255:.95,y=Z*this.sy;this.root.scale.set(y*this.sx,y,y*this.sx);v.gk=this.gk;
    if(v.fight)this.rig.fight(this.root,v,time,dt,y);else this.rig.update(this.root,v,time,dt,y)}
  dispose(){if(this.map){this.map.pakai--;this.map=null}this.sk.dispose();this.mesh.material.dispose()}
}
// Bola kulit 32 panel: dua belas segi lima gelap, dua puluh segi enam putih, dengan jahitan
const ballTex=()=>{const W=512,H=256,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d'),d=x.createImageData(W,H),g=(1+Math.sqrt(5))/2,F=[];
  for(const a of[-1,1])for(const b of[-g,g])for(const v of[[0,a,b],[a,b,0],[b,0,a]])F.push([...v.map(q=>q/Math.hypot(1,g)),2.327]);const k=1/g;for(const a of[-1,1])for(const b of[-1,1]){for(const e of[-1,1])F.push([a,b,e].map(q=>q/Math.sqrt(3)).concat(2.267));for(const v of[[0,a*k,b*g],[a*k,b*g,0],[b*g,0,a*k]])F.push([...v.map(q=>q/Math.sqrt(3)),2.267])}
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){const p=i/W*Math.PI*2,t=j/H*Math.PI,s=Math.sin(t),X=-Math.cos(p)*s,Y=Math.cos(t),Z=Math.sin(p)*s;let m=-9,n=-9,w=0;for(let q=0;q<32;q++){const f=F[q],v=(X*f[0]+Y*f[1]+Z*f[2])/f[3];if(v>m){n=m;m=v;w=q}else if(v>n)n=v}
    const e=Math.min(1,(m-n)*150),dk=w<12,n2=((i*73^j*151)%17)/17*8,z=(j*W+i)*4,b=dk?[38,36,46]:[250,249,242],l=dk?[14,12,18]:[150,146,150];for(let q=0;q<3;q++)d.data[z+q]=l[q]+(b[q]-l[q])*e-n2;d.data[z+3]=255}
  x.putImageData(d,0,0);x.globalAlpha=.16;x.fillStyle='#8a5a30';for(let i=0;i<26;i++){x.beginPath();x.ellipse((i*197)%W,40+(i*89)%180,4+i%9,3+i%5,i,0,7);x.fill()}return new T.CanvasTexture(c)};
const lum=c=>{const q=new T.Color(c);return q.r*.3+q.g*.59+q.b*.11};
// Sapi lepas: badan halus dari beberapa bola, kepala, ekor, dan empat kaki yang bisa digerakkan. Menghadap ke sumbu x.
const gab=B=>{const P=[],N=[],K=[];for(const[g0,c,p,r=[0,0,0],s=[1,1,1]]of B){const g=g0.index?g0.toNonIndexed():g0,m=new T.Matrix4().compose(new T.Vector3(...p),new T.Quaternion().setFromEuler(new T.Euler(...r)),new T.Vector3(...s)),q=new T.Color(c);g.applyMatrix4(m);const a=g.attributes;P.push(...a.position.array);N.push(...a.normal.array);for(let i=0;i<a.position.count;i++)K.push(q.r,q.g,q.b)}
  const o=new T.BufferGeometry();for(const[k,v]of[['position',P],['normal',N],['color',K]])o.setAttribute(k,new T.Float32BufferAttribute(v,3));return o};
class Sapi{
  constructor(){const C='#a4602f',G='#7d4522',W='#f6ead6',H='#2b2026',mt=new T.MeshToonMaterial({vertexColors:true,gradientMap:TK.grad}),bl=(r=1)=>new T.SphereGeometry(r,18,13),cy=(a,b,h)=>new T.CylinderGeometry(a,b,h,12),kn=(r,h)=>new T.ConeGeometry(r,h,10);
    const buat=(B,p,ke)=>{const o=new T.Group(),g=gab(B),x=new T.Mesh(g,mt);x.castShadow=true;o.add(x,new T.Mesh(g,ink));o.position.set(...p);ke.add(o);return o};
    this.root=new T.Group();const b=this.bd=new T.Group();this.root.add(b);
    buat([[bl(),C,[0,1.02,0],[0,0,0],[.92,.46,.43]],[bl(),C,[.52,1.08,0],[0,0,0],[.46,.5,.42]],[bl(),W,[-.66,1.02,0],[0,0,0],[.42,.45,.41]],[bl(),C,[-.5,1.09,0],[0,0,0],[.44,.45,.425]],[bl(),G,[.5,1.52,0],[0,0,.15],[.3,.17,.17]],[bl(),W,[-.02,.72,0],[0,0,0],[.55,.2,.3]],[cy(.2,.32,.62),C,[.92,1.28,0],[0,0,-.85]]],[0,0,0],b);
    const k=[];for(const s of[-1,1])k.push([bl(),W,[.2,.09,s*.165],[0,s*.35,0],[.07,.085,.05]],[bl(),H,[.235,.085,s*.19],[0,0,0],[.042,.058,.03]],[bl(),G,[.17,.185,s*.165],[0,0,-.45],[.12,.03,.06]],[bl(),C,[-.06,.1,s*.29],[s*.35,0,0],[.08,.06,.17]],[kn(.055,.32),W,[-.03,.34,s*.2],[s*.5,0,-.35]],[bl(),H,[.56,-.1,s*.07],[0,0,0],[.02,.03,.022]]);
    this.kp=buat([[bl(),C,[.13,.04,0],[0,0,-.2],[.27,.23,.2]],[bl(),C,[.32,-.05,0],[0,0,-.3],[.24,.16,.15]],[bl(),W,[.47,-.12,0],[0,0,0],[.12,.125,.14]],...k],[1.16,1.5,0],b);
    this.lc=buat([[cy(.06,.1,.17),'#ffd21f',[0,0,0]]],[.98,.98,0],b);
    this.ek=buat([[cy(.03,.022,.6),C,[0,-.3,0]],[bl(),H,[0,-.64,0],[0,0,0],[.06,.13,.06]]],[-1.05,1.2,0],b);
    this.kk=[[.58,.22],[.58,-.22],[-.62,.22],[-.62,-.22]].map(([x,z])=>buat([[cy(.13,.085,.46),C,[0,-.18,0]],[cy(.08,.075,.3),W,[0,-.5,0]],[cy(.085,.1,.13),H,[0,-.7,0]]],[x,.765,z],b));this.root.visible=false;this.nd=0}
  pose(v,dt){const g=Math.min(1,v.sp/7),s=Math.sin,p=v.ph;this.root.position.set(v.x,0,v.z);this.root.rotation.y=-v.h;this.bd.position.y=Math.abs(s(p))*.13*g;this.bd.rotation.z=s(p+.5)*.075*g;
    this.kk.forEach((k,i)=>k.rotation.z=s(p+(i<2?0:2.6)+(i%2)*.55)*.85*g);const t=v.st==='seruduk'?-.62:v.st==='rumput'&&v.sp<1?-1.15:-.05;this.nd+=(t-this.nd)*Math.min(1,dt*7);this.kp.rotation.z=this.nd+s(p)*.1*g;this.lc.rotation.z=s(p*1.3)*.5*g;this.ek.rotation.z=-.25-g*.75;this.ek.rotation.x=s(p*.8+v.t*3)*.35}
}
TK.lum=lum;TK.Man=Man;TK.Sapi=Sapi;
TK.kits=(A,B)=>{const d=(p,q)=>{p=new T.Color(p);q=new T.Color(q);return Math.hypot(p.r-q.r,p.g-q.g,p.b-q.b)};const k=t=>({a:t.a,b:t.b,shorts:t.shorts,style:t.style,c:t.c,sock:t.sock,gk:t.gk,spon:t.spon||TK.SPON[t.id]}),x=k(A),y=k(B);if(d(x.a,y.a)<.5){[y.a,y.b]=[y.b,y.a];y.shorts=y.a;if(d(x.a,y.a)<.4)y.a='#f4f4f0'}return[x,y]};

TK.Actors=class{
  constructor(scene){this.s=scene;this.g=null;
    this.ball=new T.Mesh(new T.SphereGeometry(.135,24,16),new T.MeshToonMaterial({map:ballTex(),gradientMap:TK.grad,emissive:'#2a2a28'}));this.ball.castShadow=true;this.bg=new T.Group();this.bg.add(this.ball);const bo=new T.Mesh(this.ball.geometry,ink);bo.userData.ink=1;this.bg.add(bo);scene.add(this.bg);
    const ring=(col)=>{const g=new T.Group(),m=new T.MeshBasicMaterial({color:col,transparent:true,opacity:.95,depthWrite:false}),r=new T.Mesh(new T.RingGeometry(.52,.64,28),m);r.rotation.x=-Math.PI/2;r.position.y=.035;const c=new T.Mesh(new T.ConeGeometry(.15,.26,4),new T.MeshBasicMaterial({color:col}));c.rotation.x=Math.PI;g.add(r,c);g.userData.c=c;const ar=new T.Mesh(new T.ConeGeometry(.16,.34,3),m);ar.rotation.z=-Math.PI/2;ar.position.set(.9,.04,0);ar.scale.z=.1;g.add(ar);scene.add(g);return g};
    this.mark=[ring('#ff2f46'),ring('#23b7ff')];
    this.sasar=[0,1].map(()=>{const g=new T.BufferGeometry(),P=[],r=(a,q)=>P.push(Math.cos(a)*q,Math.sin(a)*q,0);for(let i=0;i<4;i++)for(let j=0;j<8;j++){const a=i*Math.PI/2+j*.14,b=a+.14;r(a,.74);r(a,.94);r(b,.94);r(a,.74);r(b,.94);r(b,.74)}g.setAttribute('position',new T.Float32BufferAttribute(P,3));const q=new T.Mesh(g,new T.MeshBasicMaterial({transparent:true,opacity:.95,depthWrite:false,side:T.DoubleSide}));q.rotation.x=-Math.PI/2;q.visible=false;scene.add(q);return q});
    this.sapi=new Sapi();scene.add(this.sapi.root);
    // Penanda titik jatuh goal kick: titik di tengah dan lingkaran yang mengecil sampai bola tiba
    this.jt=new T.Group();{const m=new T.MeshBasicMaterial({color:'#ffd21f',transparent:true,opacity:.95,depthWrite:false});for(const g of[new T.RingGeometry(.84,1,36),new T.CircleGeometry(.55,24)]){const q=new T.Mesh(g,m);q.rotation.x=-Math.PI/2;q.position.y=.05;this.jt.add(q)}}this.jt.visible=false;scene.add(this.jt);
    this.N=150;const g=new T.BufferGeometry();this.dp=new Float32Array(this.N*3).fill(-50);g.setAttribute('position',new T.BufferAttribute(this.dp,3));this.dust=new T.Points(g,new T.PointsMaterial({size:.26,transparent:true,opacity:.75}));this.dust.frustumCulled=false;scene.add(this.dust);this.dv=[...Array(this.N)].map(()=>[0,0,0,0]);this.di=0;this.fxInit()}
  build(m,kits,dust){
    if(this.g){this.s.remove(this.g);for(const q of[...this.men,...this.fans,this.ref,...this.medic])q&&q.dispose()}
    this.g=new T.Group();this.dust.material.color.set(dust);this.warm=3;
    this.men=[];m.p.forEach(p=>{const k=kits[p.team],q=new Man(p.gk?{...k,a:k.gk,b:'#26262c',shorts:'#26262c',style:'polos'}:k,p.num,p.num,p.gk,p.q,p.id);this.g.add(q.root);this.men[p.id]=q;});
    // Penonton yang bisa turun ke lapangan: baju bebas, sebagian membawa sandal
    const top=['#d8433b','#f1f0ea','#3f9363','#efbf3f','#7a4a93','#e78a3c','#69b6bb','#5b6270','#e59ab0'],low=['#3b4660','#6b4a34','#2d2d33','#7d7a68','#8a2f3c'];
    this.fans=[...Array(18)].map((_,i)=>{const q=new Man({a:top[i%9],b:top[(i*4+3)%9],shorts:low[i%5],style:i%4===1?'garis':'polos',role:'warga'},'',i*5+2,false,null,i+40);if(i%2){const s=new T.Mesh(new T.BoxGeometry(.1,.27,.03),new T.MeshToonMaterial({color:['#2fb2d6','#f05a28','#3d9c57'][i%3],gradientMap:TK.grad}));s.castShadow=true;q.hand(s,[.03,-.15,0],[0,0,1.2])}q.root.visible=false;this.g.add(q.root);return q});
    this.ref=new Man({a:'#24242a',b:'#f5cb1e',shorts:'#1f1f25',sock:'#1f1f25',style:'polos',role:'wasit',rupa:{h:'y',hc:'#a9a7a2',sk:'#dc9f6c',ac:'k',eye:1,mo:2,bd:1,tua:1,kacamata:'#17151b',peluit:'#f2c21a'}},'',2,false,null,77);this.g.add(this.ref.root);
    // Dua petugas dan tandunya
    this.medic=[0,1].map(i=>{const q=new Man({a:'#ffffff',b:'#e3202c',shorts:'#e3202c',style:'selempang',role:'warga'},'',i*3+4,false,null,90+i);q.root.visible=false;this.g.add(q.root);return q});
    const st=this.tandu=new T.Group(),wood=new T.MeshToonMaterial({color:'#8a5a34',gradientMap:TK.grad}),kain=new T.MeshToonMaterial({color:'#f1a21f',gradientMap:TK.grad});for(const s of[-1,1]){const p=new T.Mesh(new T.BoxGeometry(2.7,.07,.07),wood);p.position.z=s*.33;p.castShadow=true;st.add(p)}const kn=new T.Mesh(new T.BoxGeometry(1.95,.04,.62),kain);kn.castShadow=true;st.add(kn);st.visible=false;this.g.add(st);this.s.add(this.g)}
  // Pergantian: hanya satu pemain yang dibuat baru. Badan lama dipakai untuk yang berjalan keluar (g).
  tukar(p,kits,g){if(!this.g)return;const buang=q=>{if(q){this.g.remove(q.root);q.dispose()}},old=this.men[p.id];if(g){buang(this.men[g.id]);this.men[g.id]=old}else buang(old);const q=this.men[p.id]=new Man(kits[p.team],p.num,p.num,false,p.q,p.id);q.root.visible=false;this.g.add(q.root)}
  // Diusir: badannya dipakai untuk berjalan keluar
  usir(p,g){const o=this.men[g.id];if(o){this.g.remove(o.root);o.dispose()}this.men[g.id]=this.men[p.id];this.men[p.id]=null}
  static snap(m){const b=m.b,play=m.phase==='play'||m.phase==='set'||m.phase==='dead',J=b.cross&&!b.owner&&b.recv?b.landAt-m.time:9;return{mb:m.mbah.map((g,t)=>g?-m.dir[t]*m.hx:0),gh:m.gh,ri:m.phase==='riot'?1:0,md:m.med?{x:m.med.x,z:m.med.z,h:m.med.h,ph:m.med.ph,sp:m.med.sp,k:m.med.k,t:m.med.t,st:'run'}:null,tg:b.tiger?1:0,mg:b.magic?1:0,b:[b.x,b.y,b.z],bv:b.owner?0:Math.hypot(b.vx,b.vy,b.vz),ref:{...m.ref,y:m.ref.lift||0},sapi:m.sapi?{...m.sapi}:null,f:m.fans.map(f=>({id:f.id,x:f.x,z:f.z,h:f.h,st:f.st,t:f.t,dur:f.dur||1,ph:f.ph,vx:f.vx,vz:f.vz,sp:Math.hypot(f.vx,f.vz),dz:0,hold:0})),
    p:[...m.p,...m.pergi].map(p=>({id:p.id,team:p.team,vx:p.vx,vz:p.vz,x:p.x,y:p.lift||p.y||0,z:p.z,ko:p.ko?1:0,h:p.h,st:p.st,t:p.t,dur:p.dur||1,ph:p.ph,da:p.dash>m.time||p.st==='tackle'&&p.t<.22?1:p.st==='slide'&&p.sup?2:p.st==='leap'?3:0,hp:p.hp,inj:p.inj,yl:p.yel?1:0,sp:Math.hypot(p.vx,p.vz),dz:p.dz,pw:p.kp,play,own:b.owner===p,jp:b.recv===p&&J<.34&&J>-.1?1-Math.max(0,J)/.34:0,gl:m.phase==='goal'&&m.gInfo&&m.gInfo.team===p.team&&!p.gk,hold:b.owner===p?(m.phase==='set'&&m.setp.type==='throw'?2:p.gk&&p.caught&&(p.st==='run'||p.st==='dive')?1:0):0}))}}
  // Potret di antara dua potret, supaya gerak lambat tetap mulus
  static between(a,b,k){if(!b||k<=0)return a;const L=(x,y)=>x+(y-x)*k,H=(x,y)=>x+TK.angd(y,x)*k,E=(x,y)=>{if(!y||Math.hypot(x.x-y.x,x.z-y.z)>2)return x;const s=x.st===y.st&&y.t>=x.t;return{...x,x:L(x.x,y.x),y:L(x.y||0,y.y||0),z:L(x.z,y.z),h:H(x.h,y.h),ph:L(x.ph,y.ph),t:s?L(x.t,y.t):x.t}},M=(p,q)=>p.map(x=>E(x,q.find(y=>y.id===x.id)));
    return{...a,md:a.md&&b.md?E(a.md,b.md):a.md,b:a.b.map((v,i)=>L(v,b.b[i])),p:M(a.p,b.p),f:M(a.f,b.f),ref:E(a.ref,b.ref),sapi:a.sapi&&b.sapi?E(a.sapi,b.sapi):a.sapi}}
  puff(x,z,n=5,pw=1){for(let i=0;i<n;i++){const j=this.di=(this.di+1)%this.N;this.dp.set([x+(Math.random()-.5)*.4,.08,z+(Math.random()-.5)*.4],j*3);this.dv[j]=[(Math.random()-.5)*2*pw,Math.random()*2.2*pw,(Math.random()-.5)*2*pw,.55]}}
  // Efek: garis angin saat sprint, gelombang benturan pukulan, bintang pusing
  fxInit(){const mat=(c,o)=>new T.MeshBasicMaterial({color:c,transparent:true,opacity:o,depthWrite:false}),im=(g,m,n)=>{const q=new T.InstancedMesh(g,m,n);q.frustumCulled=false;this.s.add(q);return q};
    this.sl=im(new T.BoxGeometry(1,.028,.028),mat('#ffffff',.5),70);this.sp=[...Array(70)].map(()=>({t:0}));this.si=0;
    this.st=im(new T.OctahedronGeometry(.1),new T.MeshBasicMaterial({color:'#ffd84a'}),30);this.sn=0;
    this.rg=[0,1,2,3].map(()=>{const m=new T.Mesh(new T.RingGeometry(.9,1,30),new T.MeshBasicMaterial({color:'#ffffff',transparent:true,side:T.DoubleSide,depthWrite:false}));m.visible=false;m.userData.t=1;this.s.add(m);return m});this.ri=0;this.o=new T.Object3D();this.hitInit();this.powInit();this.petirInit()}
  // ---------- efek kekerasan gaya komik ----------
  // Ledakan tulisan di titik pukulan, angka health yang hilang, dan gumpalan debu tempat orang bergumul
  hitInit(){
    this.still=matchMedia('(prefers-reduced-motion:reduce)').matches;this.tx={};const sp=o=>{const s=new T.Sprite(new T.SpriteMaterial({transparent:true,depthWrite:false,depthTest:false,fog:false}));s.visible=false;s.renderOrder=o;s.userData={t:9};this.s.add(s);return s};
    this.bm=[...Array(6)].map(()=>sp(12));this.nm=[...Array(6)].map(()=>sp(13));this.bi=0;
    this.cl=[0,1].map(()=>({t:0,x:0,z:0,o:0,q:[...Array(11)].map((_,i)=>sp(i<8?10:11))}))}
  hitTex(k,w,h,f){if(this.tx[k])return this.tx[k];const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'));return this.tx[k]=new T.CanvasTexture(c)}
  text(x,s,cx,cy,px,col,max){x.font=`${px}px "Dela Gothic One",Impact,sans-serif`;const w=x.measureText(s).width;if(w>max)x.font=`${px*max/w}px "Dela Gothic One",Impact,sans-serif`;x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';x.lineWidth=px*.24;x.strokeStyle='#17131c';x.strokeText(s,cx,cy);x.fillStyle=col;x.fillText(s,cx,cy)}
  bam(x,y,z,word,dmg=0,size=1){
    const i=this.bi=(this.bi+1)%6,b=this.bm[i],n=this.nm[i];
    b.material.map=this.hitTex(word,256,256,c=>{for(const[r,q,col]of[[122,80,'#17131c'],[112,72,'#e3202c'],[92,58,'#ffd21f']]){c.beginPath();for(let k=0;k<24;k++){const a=k/24*Math.PI*2,l=k%2?q:r*(k%4?.86:1);c.lineTo(128+Math.cos(a)*l,128+Math.sin(a)*l)}c.closePath();c.fillStyle=col;c.fill()}this.text(c,word,128,132,56,'#ffffff',190)});b.material.needsUpdate=true;
    b.userData={t:0,size:2.3*size,r:(Math.random()-.5)*.5};b.position.set(x,y,z);b.visible=true;
    const v=Math.round(dmg);n.visible=v>0;if(v>0){n.material.map=this.hitTex('-'+v,128,64,c=>this.text(c,'-'+v,64,34,44,'#ff5a4a',116));n.material.needsUpdate=true;n.userData={t:0,size:1.5};n.position.set(x+.6,y+1.25,z)}
    if(!this.still)for(let k=0;k<10;k++){const a=k/10*6.28,l=.35+Math.random()*.5;this.trail(x+Math.cos(a)*l,y+Math.sin(a)*l,z,a,.22,.09,k%2?'#ffffff':'#ffd21f',.35,Math.sin(a)*4)}}
  hits(v,time,dt,m){
    for(const b of this.bm){const u=b.userData;if(!b.visible)continue;u.t+=dt;if(u.t>.62){b.visible=false;continue}const k=this.still?1:u.t<.09?.35+u.t/.09*.85:1.2-Math.min(1,(u.t-.09)/.08)*.2;b.scale.setScalar(u.size*k);b.material.rotation=u.r;b.material.opacity=Math.min(1,(.62-u.t)/.2)}
    for(const n of this.nm){const u=n.userData;if(!n.visible)continue;u.t+=dt;if(u.t>1){n.visible=false;continue}if(!this.still)n.position.y+=dt*1.1;n.scale.set(u.size,u.size*.5,1);n.material.opacity=Math.min(1,(1-u.t)/.3)}
    // Gumpalan debu: muncul saat tiga orang atau lebih bergumul berdekatan. Pemain yang dikendalikan tidak pernah tertutup.
    const me=m&&m.ctrl?m.ctrl.filter((c,t)=>c&&m.human[t]):[],P=v.ri?[...v.p.filter(p=>!me.some(c=>c.id===p.id)),...v.f].filter(p=>p.st!=='dive'):[];
    this.cl.forEach((c,ci)=>{c.t-=dt;const O=this.cl[1-ci];
      if(c.t<=-.4&&P.length>2&&dt)for(const p of P){const g=P.filter(q=>Math.hypot(q.x-p.x,q.z-p.z)<2);if(g.length<3||O.t>0&&Math.hypot(p.x-O.x,p.z-O.z)<4)continue;c.t=1.5;c.x=g.reduce((s,q)=>s+q.x,0)/g.length;c.z=g.reduce((s,q)=>s+q.z,0)/g.length;break}
      if(!v.ri)c.t=Math.min(c.t,0);const near=me.some(p=>Math.hypot(p.x-c.x,p.z-c.z)<2),to=c.t>0?near?.3:.95:0;c.o+=(to-c.o)*Math.min(1,dt*12);const on=c.o>.03;
      c.q.forEach((s,i)=>{s.visible=on;if(!on)return;const a=(this.still?0:time*(i<8?5:7))+i*(i<8?.785:2.09),limb=i>7,r=limb?1.35:.72;
        if(!s.material.map){s.material.map=limb?this.hitTex(i===10?'kaki':'tinju',96,96,x=>{x.lineWidth=7;x.strokeStyle='#17131c';x.lineJoin='round';x.fillStyle=i===10?'#e3202c':'#c98a5a';x.beginPath();if(i===10){x.moveTo(26,14);x.lineTo(52,14);x.lineTo(54,50);x.quadraticCurveTo(84,54,84,76);x.lineTo(24,76);x.closePath()}else{x.ellipse(48,50,30,27,0,0,7)}x.fill();x.stroke();if(i!==10){x.lineWidth=5;for(const q of[36,48,60]){x.beginPath();x.moveTo(q,28);x.lineTo(q,46);x.stroke()}}}):this.hitTex('debu',128,128,x=>{x.fillStyle='#f3e6cd';x.strokeStyle='#17131c';x.lineWidth=6;x.beginPath();x.arc(64,64,56,0,7);x.fill();x.stroke();x.lineWidth=5;x.strokeStyle='#c9b08a';x.beginPath();x.arc(64,64,34,.6,3.6);x.stroke()});s.material.needsUpdate=true}
        s.position.set(c.x+Math.cos(a)*r,.95+Math.sin(a*1.3+i)*(limb?.85:.5),c.z+Math.sin(a)*r*.4);s.scale.setScalar(limb?.62:1.25+Math.sin(time*9+i*2)*.18*(this.still?0:1));s.material.rotation=limb?a:0;s.material.opacity=c.o})})}
  // ---------- skill spesial ----------
  powInit(){
    const tex=c=>new T.CanvasTexture(c),sp=(t,o=8)=>{const s=new T.Sprite(new T.SpriteMaterial({map:t,transparent:true,depthWrite:false,fog:false}));s.visible=false;s.renderOrder=o;this.s.add(s);return s};
    this.old=sp(tex(TK.skillArt('mbah')),9);this.drInit();
    const lm=tex(TK.skillBadge('mbah'));
    // Mbah kecil berjaga di atas mistar selama berkahnya belum terpakai
    this.gd=[0,1].map(()=>sp(lm));this.op={t:9};
    // jejak cahaya
    this.tr=new T.InstancedMesh(new T.BoxGeometry(1,1,1),new T.MeshBasicMaterial({transparent:true,opacity:.6,blending:T.AdditiveBlending,depthWrite:false,fog:false}),700);this.tr.instanceColor=new T.InstancedBufferAttribute(new Float32Array(2100),3);this.tr.frustumCulled=false;this.tr.renderOrder=7;this.s.add(this.tr);this.tq=[];this.tc=new T.Color()}
  // ---------- petir dan kartu ----------
  petirInit(){const z=[[0,0],[.5,3.1],[-.1,3.4],[.75,6.4],[.1,6.7],[.9,13],[1.7,13],[.85,7.2],[1.35,6.9],[.6,3.9],[1.05,3.6]],shp=k=>{const s=new T.Shape();z.forEach(([x,y],i)=>s[i?'lineTo':'moveTo'](x*.62*k,y));return new T.ShapeGeometry(s)},A=shp(1),B=shp(1.7);
    this.pt=[...Array(8)].map(()=>{const n=new T.Group(),f=(g,c,o,zz)=>{const q=new T.Mesh(g,new T.MeshBasicMaterial({color:c,transparent:true,opacity:o,side:T.DoubleSide,depthWrite:false,fog:false}));q.position.z=zz;q.renderOrder=9;q.userData.o=o;n.add(q)};f(B,'#4a5bff',.45,-.03);f(A,'#fffbd0',1,0);n.visible=false;this.s.add(n);n.userData={t:9};return n});this.pi=0;
    // Lingkaran jangkauan di sekitar pemain yang siap memakai petir
    this.jr=[0,1].map(()=>{const m=new T.Mesh(new T.RingGeometry(TK.PETIR-.22,TK.PETIR,56),new T.MeshBasicMaterial({color:'#aab4ff',transparent:true,opacity:.6,depthWrite:false,fog:false}));m.rotation.x=-Math.PI/2;m.visible=false;this.s.add(m);return m});
    const s=this.kr=new T.Sprite(new T.SpriteMaterial({transparent:true,depthTest:false,depthWrite:false,fog:false,map:this.hitTex('kartu',96,128,x=>{x.rotate(.08);x.fillStyle='#17131c';x.fillRect(14,2,72,108);x.fillStyle='#ffd21f';x.fillRect(22,10,56,92)})}));s.scale.set(.75,1,1);s.visible=false;s.renderOrder=14;s.userData={t:9};this.s.add(s);
    // Tanda pemain yang sudah kena kuning: kartu kecil di samping kepalanya, semuanya sekali gambar
    this.kn=new T.Points(new T.BufferGeometry().setAttribute('position',new T.BufferAttribute(new Float32Array(66),3)),new T.PointsMaterial({map:this.hitTex('kuning',128,128,x=>{x.translate(64,64);x.rotate(.14);x.fillStyle='#17131c';x.fillRect(-42,-58,84,116);x.fillStyle='#ffd21f';x.fillRect(-29,-45,58,90)}),transparent:true,alphaTest:.3,depthTest:false,depthWrite:false,fog:false}));this.kn.frustumCulled=false;this.kn.renderOrder=13;this.kn.visible=false;this.s.add(this.kn)}
  petir(x,z){const n=this.pt[this.pi=(this.pi+1)%8];n.position.set(x,.05,z);n.scale.x=this.pi%2?1:-1;n.userData.t=0;n.visible=true;this.ring(x,.06,z,2.4,true,'#fff6a8')}
  kartu(x,z,merah){this.kr.material.color.set(merah?'#ff3a3a':'#ffffff');this.kr.position.set(x+.45,2.75,z);this.kr.userData.t=0;this.kr.visible=true}
  petirStep(dt,m,show){for(const n of this.pt){if(!n.visible)continue;const t=n.userData.t+=dt;if(t>.5){n.visible=false;continue}const k=t<.16?1:Math.max(0,1-(t-.16)/.34);for(const q of n.children)q.material.opacity=q.userData.o*k}
    const s=this.kr;if(s.visible){s.userData.t+=dt;const t=s.userData.t;s.visible=t<2;s.material.opacity=Math.min(1,(2-t)/.3)}
    this.jr.forEach((q,t)=>{const c=show&&m&&m.human[t]&&!m.adu&&(m.phase==='play'||m.bolaMati())&&m.penuh(t,'petir')&&m.ctrl[t];q.visible=!!c;if(c)q.position.set(c.x,.05,c.z)});
    // Lingkaran di kaki orang yang akan kena kalau Kick ditekan sekarang: merah untuk lawan, kuning untuk wasit
    this.sasar.forEach((q,t)=>{const c=show&&m&&m.human[t]&&m.ctrl[t],o=c&&m.bisaTendang(c)?m.bidik(c):null;q.visible=!!o;if(o){q.position.set(o.x,.045,o.z);q.material.color.set(o===m.ref?'#ffd21f':'#ff2f46');q.rotation.z+=dt*2.4}})}
  // ---------- naga ----------
  // Kepala dari beberapa bentuk sederhana, badan dari bola-bola bersisik yang mengikuti jejak bola
  drInit(){
    // Semua bagian digabung menjadi beberapa bentuk saja supaya ringan digambar
    const S=new T.SphereGeometry(.5,9,6),C=new T.ConeGeometry(.5,1,5),O=new T.Object3D(),col=new T.Color();
    const join=(L,grow=0)=>{const P=[],N=[],K=[];for(const[g,c,p,s=[1,1,1],r=[0,0,0]]of L){const q=g.toNonIndexed();O.position.set(...p);O.scale.set(...s.map(v=>v+grow));O.rotation.set(...r);O.updateMatrix();q.applyMatrix4(O.matrix);col.set(c);P.push(...q.attributes.position.array);N.push(...q.attributes.normal.array);for(let i=0;i<q.attributes.position.count;i++)K.push(col.r,col.g,col.b);q.dispose()}
      const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('color',new T.Float32BufferAttribute(K,3));return g};
    const red='#e0322a',gold='#ffc21e',pale='#fff0c8',dk='#1a0f16',A=[],W=[],E=[];
    A.push([S,red,[0,0,0],[1.35,1.15,1.15]],[S,red,[.75,.02,0],[1.25,.52,.8]],[S,gold,[1.28,.14,0],[.3,.22,.55]]);E.push([S,'#ff9a1e',[.62,-.2,0],[.95,.24,.5],[0,0,-.18]],[S,'#35b6ff',[.16,.66,0],[.16,.16,.16]]);const J=[[S,'#b8231f',[.62,-.36,0],[1.15,.3,.66],[0,0,-.4]]];
    for(const s of[-1,1]){E.push([S,'#fff27a',[.42,.3,s*.4],[.34,.26,.2]],[S,dk,[.54,.3,s*.48],[.1,.2,.08]]);A.push([C,red,[.36,.5,s*.4],[.18,.5,.18],[0,0,-1.9]],[C,pale,[-.42,.86,s*.42],[.24,1.15,.24],[s*.35,0,.95]]);for(let i=0;i<2;i++)E.push([C,pale,[1.12-i*.36,-.22,s*.3],[.11,.3,.11],[Math.PI,0,0]]);
      for(let i=0;i<4;i++)A.push([C,gold,[-.55-i*.05,.42-i*.32,s*(.5+(i%2)*.08)],[.34,1.05,.2],[s*.5,0,1.5+i*.16]]);for(let i=0;i<5;i++)W.push([S,gold,[1.15-i*.42,-i*.02,s*(.36+i*.17)],[.5,.07,.07],[0,s*.38,0]])}
    for(const[z,h]of[[-.26,.42],[0,.62],[.26,.42]])A.push([C,gold,[.02,.72,z],[.24,h,.24]]);
    const mat=new T.MeshToonMaterial({vertexColors:true,gradientMap:TK.grad}),ink=new T.MeshBasicMaterial({color:dk,side:T.BackSide}),H=new T.Group();H.add(new T.Mesh(join([...A,...J,...E]),mat),new T.Mesh(join([...A,...J],.1),ink));this.wh=new T.Mesh(join(W),mat);H.add(this.wh);H.children[0].castShadow=true;H.visible=false;this.s.add(H);
    // satu ruas badan: sisik merah, perut emas, dan sirip punggung
    const n=this.DN=30,im=(g,m)=>{const q=new T.InstancedMesh(g,m,n);q.frustumCulled=false;q.visible=false;this.s.add(q);return q};
    this.dr={H,on:0,hist:[],t:0,body:im(join([[S,red,[0,0,0]],[S,gold,[0,-.2,0],[.86,.8,.88]],[C,gold,[-.12,.62,0],[.36,.75,.14],[0,0,.55]]]),mat),out:im(join([[S,dk,[0,0,0]]]),ink)};this.dr.body.castShadow=true;this.warm=3}
  dragon(v,time,dt){
    const D=this.dr,b=v.b,h=D.hist;D.t+=dt;
    // Digambar sekali di bawah tanah saat laga dibuka, supaya kartu grafis tidak tersendat ketika naga pertama muncul
    if(this.warm>0&&!v.tg){this.warm--;const o=this.o;o.position.set(0,-6,0);o.scale.setScalar(.01);o.updateMatrix();for(const q of[D.body,D.out]){q.visible=true;q.count=1;q.setMatrixAt(0,o.matrix);q.instanceMatrix.needsUpdate=true}D.H.visible=true;D.H.position.set(0,-6,0);D.H.scale.setScalar(.01);this.old.visible=true;this.old.position.set(0,-6,0);this.old.scale.setScalar(.01);return}
    if(v.tg){if(!D.on||h.length&&Math.hypot(h[0][0]-b[0],h[0][2]-b[2])>7){h.length=0;D.t=0;D.sp=30;D.a=0}D.on=1;D.out0=0;const y=Math.max(1.15,b[1]+.5),p=h[0];if(!p||Math.hypot(p[0]-b[0],p[2]-b[2])>.04){if(p&&dt)D.sp=Math.min(60,Math.hypot(b[0]-p[0],b[2]-p[2])/dt);if(p){D.dx=b[0]-p[0];D.dz=b[2]-p[2];const l=Math.hypot(D.dx,D.dz);D.dx/=l;D.dz/=l}h.unshift([b[0],y,b[2]])}}
    // Setelah bola masuk atau diblok, naga terus melesat, naik ke langit, lalu menghilang
    else if(D.on===1){D.on=2;D.out0=0}
    if(D.on===2&&dt){D.out0+=dt;const p=h[0],s=22*dt;if(!p||D.out0>1.15||D.dx===undefined){D.on=0;h.length=0}else h.unshift([p[0]+D.dx*s*.75,p[1]+s*(.35+D.out0*.8),p[2]+D.dz*s*.75])}
    const show=D.on>0&&h.length>1;D.H.visible=show;for(const q of[D.body,D.out])q.visible=show;if(!show)return;if(h.length>200)h.length=200;
    const fade=D.on===2?Math.max(.01,1-Math.max(0,D.out0-.55)/.6):1,grow=Math.min(1,.45+D.t*3),o=this.o,wave=(s,k)=>{const a=Math.min(1,s*.28);return k?Math.sin(s*.95-time*11)*.55*a:Math.cos(s*.8-time*9)*.42*a};
    // titik pada jejak sejauh s dari kepala
    let k=0,acc=0;const at=s=>{while(k<h.length-1){const p=h[k],q=h[k+1],l=Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2]);if(acc+l>=s){const u=l?(s-acc)/l:0,w=wave(s,1),nx=-(p[2]-q[2])/(l||1),nz=(p[0]-q[0])/(l||1);return[p[0]+(q[0]-p[0])*u+nx*w,Math.max(.45,p[1]+(q[1]-p[1])*u+wave(s,0)),p[2]+(q[2]-p[2])*u+nz*w]}acc+=l;k++}return null};
    const n=this.DN,P=[];for(let i=0;i<=n;i++)P.push(at(i*.39*(.9+.1*grow)));
    let c=0;for(let i=0;i<n;i++){const p=P[i],q=P[i+1];if(!p||!q)break;const u=i/n,r=(.98*Math.pow(1-u,.62)+.1)*(i<3?.8+i*.07:1)*grow*fade,a=Math.atan2(p[2]-q[2],p[0]-q[0]),pi=Math.atan2(p[1]-q[1],Math.hypot(p[0]-q[0],p[2]-q[2]));const put=(m,x,y,z,sx,sy,sz,rz=0)=>{o.position.set(x,y,z);o.rotation.set(0,-a,pi+rz,'YXZ');o.scale.set(sx,sy,sz);o.updateMatrix();m.setMatrixAt(c,o.matrix)};
      put(D.body,p[0],p[1],p[2],Math.max(.62,r*.95)*fade,r,r);put(D.out,p[0],p[1],p[2],Math.max(.62,r*.95)*fade+.1,r+.11,r+.11);c++}
    for(const q of[D.body,D.out]){q.count=c;q.instanceMatrix.needsUpdate=true}o.rotation.order='XYZ';
    const p=P[0]||h[0],q=P[1]||h[1];D.H.position.set(p[0],p[1],p[2]);D.H.rotation.set(0,-Math.atan2(p[2]-q[2],p[0]-q[0]),Math.atan2(p[1]-q[1],Math.hypot(p[0]-q[0],p[2]-q[2]))*.8,'YXZ');D.H.scale.setScalar(1.15*grow*fade);this.wh.rotation.set(Math.sin(time*9)*.12,0,Math.sin(time*13)*.1);
    // api di sekitar badan
    if(dt)for(let i=0;i<2;i++){const e=P[Math.floor(Math.random()*Math.max(1,c))];if(e)this.trail(e[0]+(Math.random()-.5),e[1]+(Math.random()-.5)*.8,e[2]+(Math.random()-.5),Math.random()*6,.16,.2,i?'#ff7a14':'#ffd23a',.45,2.2)}}
  // Mbah muncul besar di mulut gawang saat memblok bola
  mbahPop(x,y,z){this.op={t:0,x,y:Math.max(1.5,y),z};this.ring(x,1.4,z,3.4,false,'#fff2a8');this.ring(x,.06,z,4,true,'#7fd66b')}
  trail(x,y,z,a,l,h,c,d=.4,vy=0){this.tq.push({x,y,z,a,l,h,c,t:d,d,vy});if(this.tq.length>700)this.tq.shift()}
  powers(v,time,dt){
    this.gd.forEach((g,t)=>{const x=(v.mb||[])[t];g.visible=!!x;if(x){g.position.set(x,v.gh+1.15+Math.sin(time*2)*.1,0);g.scale.setScalar(1.5)}});
    {const p=this.op,m=this.old;p.t+=dt;m.visible=p.t<1.5;if(m.visible){m.position.set(p.x,p.y+p.t*.5,p.z);m.scale.setScalar(4.4*Math.min(1,p.t/.14)*(1+Math.sin(time*20)*.015));m.material.opacity=Math.min(1,(1.5-p.t)/.5)}}
    // Jejak dash, terjangan merebut bola, super tackle, dan super jump
    if(dt)for(const p of v.p){if(!p.da||p.sp<2)continue;const an=Math.atan2(p.vz,p.vx),C=[['#ffffff','#bfe9ff'],['#a35bff','#ffd23a'],['#35b6ff','#ffffff']][p.da-1],lo=p.da===2,k=p.da===1?.75:1.2;for(const[y,h,c]of[[.35,.1,C[0]],[.85,.2,C[1]],[1.35,.09,C[0]]])this.trail(p.x-Math.cos(an)*.4,(p.y||0)+(lo?y*.4:y),p.z-Math.sin(an)*.4,an,p.sp*dt*1.6+.12,h*k,c,p.da===1?.26:.45)}
    this.dragon(v,time,dt);
    // Tendangan pisang: pita panjang yang menggambar seluruh belokan, dan cincin angin saat bola berputar
    if(v.mg){const b=v.b,q=this.pb||b,a=Math.atan2(b[2]-q[2],b[0]-q[0]),d=Math.hypot(b[0]-q[0],b[2]-q[2]);this.ball.rotateY(dt*40);
      if(dt&&d<4){for(const[y,h,c]of[[0,.3,'#ffe45a'],[0,.12,'#ffffff']])this.trail((b[0]+q[0])/2,Math.max(.14,(b[1]+q[1])/2+y),(b[2]+q[2])/2,a,d+.16,h,c,1.5);this.trail((b[0]+q[0])/2,.05,(b[2]+q[2])/2,a,d+.16,.05,'#ffe45a',1.5);this.mw=(this.mw||0)+dt;if(this.mw>.13){this.mw=0;const r=this.rg[this.ri=(this.ri+1)%4];r.visible=true;r.position.set(b[0],b[1],b[2]);r.rotation.set(0,-a+Math.PI/2,0);r.material.color.set('#ffffff');r.userData={t:0,size:1.1}}}}
    this.pb=v.b;const o=this.o;let i=0;this.tq=this.tq.filter(q=>(q.t-=dt)>0);for(const q of this.tq){const k=q.t/q.d;q.y+=q.vy*dt;o.position.set(q.x,q.y,q.z);o.rotation.set(0,-q.a,0);o.scale.set(q.l,q.h*k,.06*k+.01);o.updateMatrix();this.tr.setMatrixAt(i,o.matrix);this.tr.setColorAt(i++,this.tc.set(q.c).multiplyScalar(k))}
    this.tr.count=i;this.tr.visible=i>0;this.tr.instanceMatrix.needsUpdate=true;this.tr.instanceColor.needsUpdate=true}
  streak(p){const q=this.sp[this.si=(this.si+1)%70],a=Math.atan2(p.vz,p.vx),b=Math.random()-.5;q.t=q.d=.26;q.l=.9+(p.sp-7)*.45;q.a=a;q.x=p.x-Math.cos(a)*.7-Math.sin(a)*b*1.1;q.z=p.z-Math.sin(a)*.7+Math.cos(a)*b*1.1;q.y=.25+Math.random()*1.6}
  jatuh(j,u=0){this.jt.visible=!!j;if(j){this.jt.position.set(j.x,0,j.z);this.jt.children[0].scale.setScalar(1+2.4*(1-Math.min(1,u)))}}
  ring(x,y,z,size=1.6,flat=true,color='#ffffff'){const m=this.rg[this.ri=(this.ri+1)%4];m.visible=true;m.position.set(x,y,z);m.rotation.set(flat?-Math.PI/2:0,0,0);m.material.color.set(color);m.userData={t:0,size}}
  stars(p,time){for(let i=0;i<4&&this.sn<30;i++){const a=time*5+i*1.571,h=Math.min(1,p.t/.3),o=this.o;o.position.set(p.x+Math.cos(p.h)*-.9*h+Math.cos(a)*.45,.85+Math.sin(time*7+i)*.07,p.z+Math.sin(p.h)*-.9*h+Math.sin(a)*.45);o.rotation.set(a,a,0);o.scale.setScalar(1);o.updateMatrix();this.st.setMatrixAt(this.sn++,o.matrix)}}
  fx(v,dt){const o=this.o;let i=0;
    this.st.count=this.sn;this.st.instanceMatrix.needsUpdate=true;this.sn=0;
    for(const q of this.sp){if(q.t<=0)continue;q.t-=dt;const k=Math.max(0,q.t/q.d);o.position.set(q.x-Math.cos(q.a)*q.l*.5,q.y,q.z-Math.sin(q.a)*q.l*.5);o.rotation.set(0,-q.a,0);o.scale.set(q.l*k+.01,k,k);o.updateMatrix();this.sl.setMatrixAt(i++,o.matrix)}this.sl.count=i;this.sl.instanceMatrix.needsUpdate=true;
    for(const m of this.rg){const u=m.userData;if(!m.visible)continue;u.t+=dt*3.6;if(u.t>=1){m.visible=false;continue}m.scale.setScalar(.2+u.size*(1-(1-u.t)*(1-u.t)));m.material.opacity=.6*(1-u.t)}}
  kuning(v){const a=this.kn.geometry.attributes.position;let n=0;for(const p of v.p)if(p.yl&&n<22&&!p.fight)a.setXYZ(n++,p.x+.95,(p.y||0)+(p.st==='fall'?1:2),p.z);/* layar kecil: kartunya relatif lebih besar */this.kn.material.size=Math.min(2.1,950/innerHeight);this.kn.visible=n>0;this.kn.geometry.setDrawRange(0,n);if(n)a.needsUpdate=true}
  draw(v,time,dt,m,show){TK.eye=v.b;this.kuning(v);
    for(const q of this.men)if(q)q.root.visible=false;for(const q of this.fans)q.root.visible=false;for(const f of v.f){const q=this.fans[f.id];q.root.visible=true;f.big=v.big;q.pose(f,time,dt);if(f.st==='fall'&&f.t<1.4)this.stars(f,time)}for(const p of v.p){const f=p.fight;if(f&&(f.st==='stag'||f.st==='down'&&f.hp<=0&&f.y<=0))this.stars({x:f.x+(f.st==='stag'?f.dir*.9:0),z:0,h:p.h,t:1},time)}
    v.p.forEach(p=>{const M=this.men[p.id];if(!M)return;M.root.visible=true;p.big=v.big;M.pose(p,time,dt);if(p.st==='fall'&&(p.ko?p.y<.1:p.dur>1.45&&p.t<1.6))this.stars(p,time);if(p.st==='run'&&p.sp>8.2&&dt){const k=Math.floor(p.ph/Math.PI);if(k!==M.k){M.k=k;this.puff(p.x,p.z,3,.8)}if(Math.random()<dt*(p.sp-7.4)*17)this.streak(p)}if(p.st==='slide'&&p.t<.65&&dt){this.puff(p.x-Math.cos(p.h)*.5,p.z-Math.sin(p.h)*.5,p.t<.35?3:1,1.1);if(p.t<.4&&Math.random()<.6)this.streak(p)}});
    {const M=v.md;this.tandu.visible=!!M;this.medic.forEach((q,i)=>{q.root.visible=!!M;if(!M)return;const s=i?-1:1,c=Math.cos(M.h),n=Math.sin(M.h);q.pose({x:M.x+c*1.5*s,z:M.z+n*1.5*s,y:0,h:M.h,ph:M.ph+i*1.6,sp:M.sp,vx:c*M.sp,vz:n*M.sp,st:'run',t:M.t,dur:1,big:v.big,play:true,hold:0,dz:0},time,dt)});
      if(M){this.tandu.position.set(M.x,M.k===1?Math.max(.08,Math.min(.55,M.t*1.2)):M.k?.55:.5,M.z);this.tandu.rotation.y=-M.h}}
    const b=this.ball,G=this.bg,ox=G.position.x,oy=G.position.y,oz=G.position.z;G.position.set(v.b[0],v.b[1]+.03,v.b[2]);const dx=v.b[0]-ox,dz=v.b[2]-oz,d=Math.hypot(dx,dz);if(d>.0005&&d<3){b.quaternion.premultiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(dz/d,0,-dx/d),d/.135))}ink.uniforms.as.value=this.as||1.6;
    this.sapi.root.visible=!!v.sapi;if(v.sapi){this.sapi.pose(v.sapi,dt);if(v.sapi.sp>7&&dt&&Math.random()<dt*14)this.puff(v.sapi.x-Math.cos(v.sapi.h),v.sapi.z-Math.sin(v.sapi.h),2,1)}
    this.ref.root.visible=!v.ref.off;if(!v.ref.off)this.ref.pose({...v.ref,big:v.big,hold:0,dz:0},time,dt);if(v.ref.st==='fall'&&(v.ref.t<2.9||v.ref.cedera&&!v.ref.y))this.stars(v.ref,time);this.fx(v,dt);this.hits(v,time,dt,m);this.powers(v,time,dt);this.petirStep(dt,m,show);
    this.mark.forEach((k,t)=>{const c=m&&m.human[t]&&m.ctrl[t];k.visible=!!(show&&c);if(c){k.position.set(c.x,0,c.z);k.rotation.y=-c.h;k.userData.c.position.y=2.24+Math.sin(time*5)*.06}});
    for(let i=0;i<this.N;i++){const q=this.dv[i];if(q[3]<=0)continue;q[3]-=dt;q[1]-=5*dt;this.dp[i*3]+=q[0]*dt;this.dp[i*3+1]+=q[1]*dt;this.dp[i*3+2]+=q[2]*dt;if(q[3]<=0)this.dp[i*3+1]=-50}this.dust.geometry.attributes.position.needsUpdate=true}
};
}
