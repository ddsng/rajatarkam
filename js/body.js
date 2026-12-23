// Tubuh pemain: satu kulit utuh yang ditarik 22 tulang, lengkap dengan jersey, celana, kaus kaki, sepatu, tangan berjari, wajah, dan rambut.
// Menghadap +x, atas +y, kanan pemain +z. Indeks 0 = kiri, 1 = kanan.
{
const T=THREE,{Kit}=TK,PI=Math.PI,low=matchMedia('(pointer:coarse)').matches,mix=(a,b,t)=>TK.mix(hex(a),hex(b),t),hex=c=>'#'+new T.Color(c).getHexString();
const seg=n=>low?Math.max(5,n>11?Math.round(n*.175)*4:Math.round(n*.8)):n,TX=low?512:1024;
// ---------- tulang ----------
const B={pelvis:0,spine:1,chest:2,neck:3,head:4,ua:[5,6],fa:[7,8],ha:[9,10],fi:[11,12],th:[13,14],sh:[15,16],ft:[17,18],to:[19,20],hem:21};
const DIM={hipY:.915,hipZ:.095,thigh:.42,shin:.41,ankle:.085,shY:1.445,shZ:.192,ua:.275,fa:.245,ball:.11};
const REST=[[0,.95,0],[0,1.06,0],[0,1.25,0],[0,1.5,0],[.005,1.585,0],...[-1,1].map(e=>[0,DIM.shY,e*DIM.shZ]),...[-1,1].map(e=>[0,1.17,e*DIM.shZ]),...[-1,1].map(e=>[0,.925,e*DIM.shZ]),...[-1,1].map(e=>[0,.842,e*DIM.shZ]),
  ...[-1,1].map(e=>[0,DIM.hipY,e*DIM.hipZ]),...[-1,1].map(e=>[0,.495,e*DIM.hipZ]),...[-1,1].map(e=>[0,DIM.ankle,e*DIM.hipZ]),...[-1,1].map(e=>[.105,.03,e*DIM.hipZ]),[0,1.0,0]];
const PAR=[-1,0,1,2,3,2,2,5,6,7,8,9,10,0,0,13,14,15,16,17,18,0];
const skeleton=()=>{const b=REST.map((r,i)=>{const o=new T.Bone(),p=PAR[i]<0?[0,0,0]:REST[PAR[i]];o.position.set(r[0]-p[0],r[1]-p[1],r[2]-p[2]);return o});PAR.forEach((p,i)=>p>=0&&b[p].add(b[i]));return b};
// ---------- atlas warna (satuan 1024) ----------
const A={jer:[0,0,1024,480],face:[0,480,448,448],sho:[448,480,320,200],sock:[768,480,256,200],slv:[448,680,256,160],arm:[704,680,160,160],leg:[864,680,160,160],shoe:[448,840,384,120]},SW={};
['sole','glove','skin','skin2','dark','hem','trim','short','lace','ear'].forEach((k,i)=>SW[k]=[8+i*48+20,960+32]);
const uv=(r,u,v)=>{const a=A[r];return[(a[0]+3+(a[2]-6)*u)/1024,1-(a[1]+3+(a[3]-6)*v)/1024]},sw=k=>[SW[k][0]/1024,1-SW[k][1]/1024];
// ---------- penyusun kulit ----------
class Skin{
  constructor(){this.p=[];this.u=[];this.si=[];this.sw=[];this.ix=[];this.nm=[]}
  v(p,u,w){this.p.push(...p);this.u.push(...u);const a=w.length>1?w:[...w,[0,0]];this.si.push(a[0][0],a[1][0],0,0);this.sw.push(a[0][1],a[1][1],0,0);return this.p.length/3-1}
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
  geo(){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));g.setAttribute('uv',new T.Float32BufferAttribute(this.u,2));g.setAttribute('skinIndex',new T.Uint16BufferAttribute(this.si,4));g.setAttribute('skinWeight',new T.Float32BufferAttribute(this.sw,4));g.setIndex(this.ix);g.computeVertexNormals();
    // satukan normal di sambungan supaya mulus
    const N=g.attributes.normal,P=g.attributes.position;for(const[a,b]of this.nm){const m={};for(let i=a;i<b;i++){const k=[P.getX(i),P.getY(i),P.getZ(i)].map(v=>Math.round(v*4e3)).join();(m[k]=m[k]||[]).push(i)}for(const k in m)if(m[k].length>1){let x=0,y=0,z=0;for(const i of m[k]){x+=N.getX(i);y+=N.getY(i);z+=N.getZ(i)}const l=Math.hypot(x,y,z)||1;for(const i of m[k])N.setXYZ(i,x/l,y/l,z/l)}}
    g.boundingSphere=new T.Sphere(new T.Vector3(0,.95,0),2.4);return g}
}
const R=(y,rx,rz,w,cx=0,cz=0,o={})=>({c:[cx,y,cz],a:[rx,0,0],b:[0,0,rz],w,...o});
// Bentuk kepala: dahi membulat, rahang menyempit, dagu, hidung, pelipis. la -90..90 derajat, ph 0 = depan
const HC=[.014,1.708,0];
const headAt=(la,ph,k=1)=>{const y=Math.sin(la),c=Math.cos(la),f=Math.cos(ph),s=Math.sin(ph),t=Math.max(0,-y),g=(a,b,q)=>Math.exp(-((a/q)**2+(b/q)**2));
  let X=f*c*(f>0?.121:.128),Z=s*c*.112,Y=y*(y>0?.138:.15);Z*=1-.4*Math.pow(t,1.5);if(f>0)X*=1-.1*Math.pow(t,3);else X*=1-.5*Math.pow(t,1.2);if(f>0)X*=1-.1*f*f*(1-t);
  if(f<0)Y*=1-.22*t*Math.min(1,-f*2);
  if(f>0){const z=Z;X+=.026*g(z*1.5,Y+.034,.019)+.012*g(z*1.9,Y+.005,.02);X+=.007*g(z,Y+.077,.022)+.011*g(z*.8,Y+.126,.026);X-=.006*(g(z-.045,Y-.002,.021)+g(z+.045,Y-.002,.021));X+=.004*g(z*.4,Y-.034,.02)}
  return[X*k,Y*k,Z*k]};
const faceUV=ph=>{let q=((ph+PI)%(2*PI)+2*PI)%(2*PI)-PI;return .5-Math.max(-1,Math.min(1,q/1.32))*.5};
const bodies={};
TK.bodyGeo=(bd,gk)=>{
  const key=bd+(gk?'g':'');if(bodies[key])return bodies[key];
  const K=new Skin(),fat=[.95,1,1.13][bd],lim=[.93,1,1.14][bd],bel=[0,.004,.034][bd],{pelvis,spine,chest,neck,head,hem}=B;
  // jersey: sambungan tekstur di sisi kanan badan, jadi cincinnya dimulai dari sana
  const J=[[.888,.142,.187,[[hem,1]]],[.93,.140,.183,[[hem,.75],[pelvis,.25]]],[.985,.134,.175,[[pelvis,.7],[spine,.3]]],[1.05,.124,.162,[[pelvis,.35],[spine,.65]]],[1.12,.121,.160,[[spine,1]]],[1.19,.125,.170,[[spine,.7],[chest,.3]]],[1.26,.133,.184,[[spine,.25],[chest,.75]]],[1.33,.138,.196,[[chest,1]]],[1.39,.134,.202,[[chest,1]]],[1.44,.121,.194,[[chest,1]]],[1.475,.102,.160,[[chest,1]]],[1.5,.083,.118,[[chest,1]]],[1.522,.069,.078,[[chest,.85],[neck,.15]]],[1.534,.062,.066,[[chest,.7],[neck,.3]]]];
  const jr=J.map(([y,x,z,w],j)=>{const k=y<1.3?fat:1+(fat-1)*.7,b=bel*Math.exp(-(((y-1.06)/.13)**2)),ch=.012*Math.exp(-(((y-1.35)/.07)**2)),bk=.012*Math.exp(-(((y-1.3)/.12)**2));
    return{c:[(b-0)*.6+(ch-bk)*.5-(y<1.0?.006:0),y,0],a:[0,0,z*k+b*.5],b:[x*k+b*.7+(ch+bk)*.4,0,0],w,e:y<1.45?.88:1,t:1-(y-.888)/.646}});
  K.loft(jr,seg(30),(i,t)=>uv('jer',i,t),0);
  K.loft([{...jr[0]},{...jr[0],c:[jr[0].c[0],.9,0],a:jr[0].a.map(v=>v*.9),b:jr[0].b.map(v=>v*.9)},{...jr[0],c:[0,.96,0],a:jr[0].a.map(v=>v*.6),b:jr[0].b.map(v=>v*.6)}],seg(30),()=>sw('hem'),2);
  K.loft([1.528,1.548,1.552,1.53].map((y,j)=>R(y,[.064,.0625,.054,.05][j],[.068,.066,.056,.052][j],[[chest,.6],[neck,.4]],.002)),seg(18),()=>sw('trim'),0); // kerah
  K.loft([[1.47,.058,.062],[1.52,.053,.055],[1.56,.0515,.053],[1.61,.0505,.052],[1.66,.048,.05]].map(([y,x,z],j)=>R(y,x*lim,z*lim,j<2?[[chest,.4],[neck,.6]]:j<3?[[neck,1]]:[[head,.7],[neck,.3]],-.006+(j>2?.004:0))),seg(14),(i,t)=>sw(t>.55?'skin2':'skin'),0);
  // celana
  K.loft([[.775,.03,.04],[.81,.085,.11],[.86,.118,.158],[.9,.122,.166],[.95,.114,.155],[1.0,.1,.14]].map(([y,x,z],j)=>R(y,x*fat+bel*.3*(j>2),z*fat,[[pelvis,1]],-.006)),seg(22),()=>sw('short'),1);
  for(const i of[0,1]){const e=i?1:-1,hz=e*DIM.hipZ,sz=e*DIM.shZ*(bd===2?1.06:1),th=B.th[i],sh=B.sh[i],ft=B.ft[i],to=B.to[i],ua=B.ua[i],fa=B.fa[i],ha=B.ha[i],fi=B.fi[i];
    const su=(r)=>(q,t)=>uv(r,q<=.5?q*2*.98+.01:(1-q)*2*.98+.01,t); // cermin depan-belakang tanpa sambungan
    const sho=[[.965,.045,.036],[.945,.078,.066],[.9,.104,.092],[.85,.114,.102],[.79,.118,.105],[.72,.121,.109],[.66,.126,.114],[.612,.131,.119]].map(([y,x,z],j)=>R(y,x*lim,z*lim,j<2?[[th,.65],[pelvis,.35]]:[[th,1]],-.006+j*.0015,hz+e*.004,{t:Math.min(1,Math.max(0,(.97-y)/.358))}));
    K.loft(sho,seg(20),(q,t)=>{return uv('sho',.01+.98*Math.abs(1-2*(e>0?(q+.25)%1:(q+.75)%1)),t)},1);
    const l=sho[7];K.loft([l,{...l,c:[l.c[0],.622,l.c[2]],a:[.112*lim,0,0],b:[0,0,.1*lim]},{...l,c:[l.c[0],.7,l.c[2]],a:[.08,0,0],b:[0,0,.075]}],seg(20),()=>sw('hem'),0);
    // tungkai
    K.loft([[.7,.083,.083,0],[.62,.078,.078,0],[.57,.069,.069,.002],[.53,.061,.06,.005],[.505,.059,.057,.009],[.48,.057,.055,.007],[.45,.053,.052,.0],[.41,.055,.055,-.008],[.36,.058,.057,-.012]].map(([y,x,z,c],j)=>R(y,x*lim,z*lim,j<3?[[th,1]]:j===3?[[th,.78],[sh,.22]]:j===4?[[th,.5],[sh,.5]]:j===5?[[th,.2],[sh,.8]]:[[sh,1]],c,hz)),seg(18),su('leg'),0);
    K.loft([[.404,.05,.05,-.004],[.408,.062,.061,-.006],[.398,.066,.065,-.007],[.372,.066,.064,-.01],[.366,.061,.06,-.011],[.32,.064,.061,-.014],[.27,.059,.056,-.014],[.21,.048,.046,-.01],[.15,.039,.037,-.004],[.105,.039,.037,.0],[.07,.045,.038,.004]].map(([y,x,z,c],j)=>R(y,x*(j<8?lim:1),z*(j<8?lim:1),j<8?[[sh,1]]:j===8?[[sh,.85],[ft,.15]]:j===9?[[sh,.4],[ft,.6]]:[[ft,1]],c,hz,{t:(.41-y)/.34})),seg(18),su('sock'),0);
    // sepatu: selimut sepanjang x
    const S=[[-.075,.046,.012,.012],[-.068,.05,.036,.03],[-.04,.058,.05,.037],[0,.062,.056,.039],[.035,.055,.049,.041],[.07,.046,.039,.044],[.105,.038,.031,.0455],[.14,.031,.025,.041],[.17,.026,.019,.03],[.184,.022,.008,.012]];
    K.loft(S.map(([x,yc,ry,rz],j)=>({c:[x,yc,hz+e*x*.05],a:[0,ry,0],b:[0,0,rz],w:x<.09?[[ft,1]]:x<.12?[[ft,.5],[to,.5]]:[[to,1]],f:p=>{if(p[1]<.012)p[1]=.012},t:(x+.075)/.26})),seg(16),(q,t)=>uv('shoe',t,q<=.5?q*2:(1-q)*2),3);
    K.loft(S.map(([x,yc,ry,rz],j)=>({c:[x*1.02,.008,hz+e*x*.05],a:[0,.0095,0],b:[0,0,rz+.0035],w:x<.09?[[ft,1]]:x<.12?[[ft,.5],[to,.5]]:[[to,1]],e:.6})),seg(12),()=>sw('sole'),3);
    // lengan baju, lengan, tangan
    const ax=(q,t)=>uv('slv',Math.abs(1-2*(e>0?(q+.25)%1:(q+.75)%1)),t),sk=1+(lim-1)*.8;
    const sl=[[1.499,.02,.018,.036],[1.49,.045,.04,.03],[1.466,.065,.058,.02],[1.43,.075,.067,.007],[1.38,.078,.069,0],[1.32,.08,.071,0],[1.265,.084,.075,0]].map(([y,x,z,o],j)=>R(y,x*sk,z*sk,[[ua,1]],0,sz-e*o,{t:(1.499-y)/.234}));
    K.loft(sl,seg(16),ax,1);const m=sl[6];K.loft([m,{...m,c:[0,1.272,sz],a:[.066*sk,0,0],b:[0,0,.058*sk]},{...m,c:[0,1.33,sz],a:[.04,0,0],b:[0,0,.04]}],seg(16),()=>sw('hem'),0);
    K.loft([[1.34,.053,.049,0],[1.28,.053,.048,.002],[1.23,.047,.043,0],[1.195,.042,.04,-.002],[1.17,.041,.039,-.003],[1.145,.043,.041,0],[1.1,.047,.043,.003],[1.04,.042,.037,.002],[.98,.033,.028,0],[.945,.029,.024,0],[.915,.03,.022,0]].map(([y,x,z,c],j)=>R(y,x*lim,z*lim,j<3?[[ua,1]]:j===3?[[ua,.8],[fa,.2]]:j===4?[[ua,.5],[fa,.5]]:j===5?[[ua,.2],[fa,.8]]:j<9?[[fa,1]]:j===9?[[fa,.6],[ha,.4]]:[[ha,1]],c,sz)),seg(14),(q,t)=>uv('arm',Math.abs(1-2*q),t),0);
    const G=gk?1.34:1,hs=gk?'glove':'skin',H=(y,x,z,c=0)=>R(y,x*G,z*G,[[ha,1]],c,sz-e*.002);
    if(gk)K.loft([[.97,.036,.031],[.965,.041,.036],[.915,.041,.034],[.91,.034,.028]].map(([y,x,z])=>R(y,x,z,[[ha,.5],[fa,.5]],0,sz)),seg(14),()=>sw('dark'),0);
    K.loft([H(.93,.027,.02),H(.905,.034,.021,.002),H(.875,.041,.021,.002),H(.85,.042,.018,.001),H(.834,.038,.013,.001)],seg(12),()=>sw(hs),2);
    [[.031,.066,.0098],[.0105,.076,.0104],[-.0105,.071,.01],[-.0305,.056,.0088]].forEach(([x,len,r])=>{const w=[[fi,1]],z=k=>sz-e*(.002+k*k*.018);K.loft([0,.3,.55,.8,.94,1].map((k,j)=>({c:[x*G,.845-len*k*(gk?1.12:1),z(k)],a:[r*G*[1,1.03,.98,.88,.68,.3][j],0,0],b:[0,0,r*G*[1,1.02,.98,.86,.66,.3][j]],w})),seg(7),()=>sw(hs),2)});
    const tb=[[.022,.902],[.046,.882],[.057,.862],[.061,.843],[.061,.834]];K.loft(tb.map(([x,y],j)=>({c:[x*G,y,sz-e*(.008+j*.004)],a:[[.011,.0125,.0115,.0095,.004][j]*G,.004*G,0],b:[0,0,[.012,.0125,.011,.009,.004][j]*G],w:[[ha,1]]})),seg(8),()=>sw(hs),2);
    // telinga
    const E=[[0,.0],[.35,.022],[.7,.028],[1,.02]],eb=[HC[0]-.012,HC[1]-.012,e*.106];
    K.loft([[0,.8],[.006,1],[.014,1.05],[.019,.92],[.0175,.6],[.010,.35]].map(([d,s])=>({c:[eb[0]-d*.7,eb[1]+d*.1,eb[2]+e*d],a:[.0195*s,.006*s,0],b:[0,.034*s,0],w:[[head,1]]})),seg(12),(q,t)=>sw(t>.75?'ear':'skin'),2)}
  // kepala
  const nl=low?18:26,np=low?22:32,hr=[...Array(nl+1)].map((_,j)=>-PI/2+PI*j/nl),s0=K.p.length/3;
  hr.forEach((la,j)=>{for(let i=0;i<=np;i++){const ph=PI-i/np*PI*2,p=headAt(la,ph),v=.5-p[1]/.31;K.v([p[0]+HC[0],p[1]+HC[1],p[2]+HC[2]],uv('face',faceUV(ph),Math.max(0,Math.min(1,v))),[[head,1]])}});
  for(let j=0;j<nl;j++)for(let i=0;i<np;i++){const q=s0+j*(np+1)+i,m=np+1;K.ix.push(q,q+m,q+1,q+1,q+m,q+m+1)}K.nm.push([s0,K.p.length/3]);
  // pastikan segitiga kepala menghadap keluar
  {const P=K.p,a=K.ix.length-nl*np*6,k=a+(nl>>1)*np*6,[x,y,z]=[K.ix[k],K.ix[k+1],K.ix[k+2]].map(i=>[P[i*3]-HC[0],P[i*3+1]-HC[1],P[i*3+2]]),u=y.map((v,i)=>v-x[i]),w=z.map((v,i)=>v-x[i]),n=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]];if(n[0]*x[0]+n[1]*x[1]+n[2]*x[2]<0)for(let i=a;i<K.ix.length;i+=3)[K.ix[i+1],K.ix[i+2]]=[K.ix[i+2],K.ix[i+1]]}
  return bodies[key]=K.geo()};
// ---------- rambut: tempurung mengikuti kepala ditambah helai lancip yang melengkung ----------
class Strand extends Kit{
  // al: arah keliling (0 depan), el: ketinggian di kepala, dir: arah tumbuh, len, r tebal, drop: tarikan ke bawah
  lock(p,dir,len,r,c,o={}){const n=6,m=o.n||6,d=new T.Vector3(...dir).normalize(),q=new T.Vector3(...p),rows=[],bend=new T.Vector3(...(o.bend||[0,0,0])),out=new T.Vector3(q.x-HC[0]+.02,q.y-HC[1],q.z).normalize();
    for(let j=0;j<=m;j++){const t=j/m,w=r*(j?1:.12)*(o.shape?o.shape(t):Math.pow(1-t,.8)*(1+.5*t)),s=new T.Vector3().crossVectors(d,out).normalize(),h=new T.Vector3().crossVectors(s,d).normalize();rows.push([...Array(n)].map((_,i)=>{const a=i/n*PI*2;return q.clone().addScaledVector(s,Math.cos(a)*w).addScaledVector(h,Math.sin(a)*w*(o.flat||.55))}));q.addScaledVector(d,len/m);d.addScaledVector(bend,1/m).normalize()}
    const lo=new T.Color(mix(c,'#0a0612',.3)),mi=new T.Color(c),hi=new T.Color(mix(c,'#ffffff',.2)),C=t=>t<.35?lo.clone().lerp(mi,t/.35):t<.6?mi.clone().lerp(hi,(t-.35)/.25):hi.clone().lerp(mi,(t-.6)/.4),ax=rows.map(r=>r.reduce((a,b)=>a.add(b),new T.Vector3()).multiplyScalar(1/n));
    const put=(j,i)=>{const v=rows[j][i%n],k=v.clone().sub(ax[j]).normalize(),cc=C(j/m);this.p.push(v.x,v.y,v.z);this.n.push(k.x,k.y,k.z);this.c.push(cc.r,cc.g,cc.b)};
    const e1=rows[1][1].clone().sub(rows[1][0]),e2=rows[2][0].clone().sub(rows[1][0]),f=e1.cross(e2).dot(rows[1][0].clone().add(rows[1][1]).multiplyScalar(.5).sub(ax[1]))>0;
    for(let j=0;j<m;j++)for(let i=0;i<n;i++){const t=f?[[j,i],[j,i+1],[j+1,i],[j,i+1],[j+1,i+1],[j+1,i]]:[[j,i],[j+1,i],[j,i+1],[j,i+1],[j+1,i],[j+1,i+1]];t.forEach(x=>put(...x))}return this}
  at(al,el,k=1){const p=headAt(el,al,k);return[p[0]+HC[0],p[1]+HC[1],p[2]]}
  // Tempurung: hanya di atas garis rambut; bulk = tebal
  cap(c,bulk,o={}){const nl=14,np=26,g=new T.BufferGeometry(),P=[],Nn=[],I=[],col=[],lo=new T.Color(mix(c,'#0a0612',.22)),hi=new T.Color(mix(c,'#ffffff',.16)),mi=new T.Color(c),line=ph=>{const a=Math.abs(ph);const f=o.front??.082;return a<.75?f-a*.012:a<1.25?f-.009-(a-.75)*.2:a<1.75?(o.side??-.03):a<2.1?.02-(a-1.75)*.22:(o.back??-.062)};
    for(let j=0;j<=nl;j++)for(let i=0;i<=np;i++){const la=-.62+(PI/2+.62)*j/nl,ph=PI-i/np*PI*2,b=headAt(la,ph),d=b[1]-line(ph),k=Math.max(-.05,Math.min(1,d/.03)),l=Math.hypot(...b),s=1+(k<0?k*1.2:(bulk*(o.w?o.w(la,ph):1)*Math.sqrt(k)+.002)/l);P.push(b[0]*s+HC[0],b[1]*s+HC[1],b[2]*s);const q=o.tint?o.tint(la,ph):0,cc=q>0?mi.clone().lerp(hi,q):q<0?mi.clone().lerp(lo,-q):mi;col.push(cc.r,cc.g,cc.b)}
    for(let j=0;j<nl;j++)for(let i=0;i<np;i++){const q=j*(np+1)+i,m=np+1;I.push(q,q+1,q+m,q+1,q+m+1,q+m)}
    g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();const N=g.attributes.normal;let s=0;for(let i=0;i<N.count;i++)s+=N.getX(i)*(P[i*3]-HC[0])+N.getY(i)*(P[i*3+1]-HC[1])+N.getZ(i)*P[i*3+2];const f=s<0?-1:1;
    for(let k=0;k<I.length;k+=3)for(const i of f>0?[I[k],I[k+1],I[k+2]]:[I[k],I[k+2],I[k+1]]){this.p.push(P[i*3],P[i*3+1],P[i*3+2]);this.n.push(N.getX(i)*f,N.getY(i)*f,N.getZ(i)*f);this.c.push(col[i*3],col[i*3+1],col[i*3+2])}return this}
}
const hairs={};
// Mengembalikan [rambut tetap, rambut yang ikut berayun] relatif ke tulang kepala
TK.hairGeo=(L,kit)=>{
  const c=L.hc,key=[L.h,c,L.ac==='i',L.h==='t'?kit.a+kit.b:''].join();if(hairs[key])return hairs[key];
  const h=new Strand(),s=new Strand(),out=(al,el,u=0)=>{const x=Math.cos(al)*Math.cos(el),z=Math.sin(al)*Math.cos(el);return[x,Math.sin(el)+u,z]},shine=(la,ph)=>{const a=Math.sin(ph*9)*.05;return la>.72+a&&la<.95+a?.9:la<.1?-.7:0};
  const J=(i,k=1)=>((i*37%11)/11-.5)*k;
  switch(L.h){
    case'j':h.cap(c,.022,{tint:shine});for(let i=0;i<13;i++){const a=i/13*PI*2+.2,e=.42+(i%3)*.16;h.lock(h.at(a,e,.98),out(a,e+.25,.35),.15+J(i,.05),.042,c,{bend:[-.25,.35,0]})}for(let i=0;i<8;i++){const a=i/8*PI*2;h.lock(h.at(a,1.0,.98),out(a,1.15,.5),.17+J(i,.05),.046,c,{bend:[-.5,.1,0]})}h.lock(h.at(0,1.5),[.1,1,0],.17,.05,c,{bend:[-.6,0,0]});
      for(const z of[-.6,-.25,.12,.5])h.lock(h.at(z,.62,1.02),[.75,-.05,Math.sin(z)*.6],.1+J(z*10|0,.03),.026,c,{bend:[-.5,-1.3,z*.3]});for(const e of[-1,1])h.lock(h.at(e*1.35,.2,1.03),[.1,-1,e*.25],.075,.022,c);break;
    case'p':h.cap(c,.02,{tint:shine});for(let i=0;i<11;i++){const a=.9+i/10*4.5;h.lock(h.at(a,.35+(i%2)*.3,1.02),out(a,.1,-.25),.12,.036,c,{bend:[0,-.9,0]})}for(let i=0;i<6;i++){const z=-.75+i*.27;h.lock(h.at(z,.72,1.03),[.55,.05,-.35+i*.1],.125-Math.abs(i-2)*.008,.031,c,{bend:[-.35,-1.6,-.5]})}for(let i=0;i<6;i++)h.lock(h.at(i*1.05,1.1,1.02),out(i*1.05+.5,.5,.1),.11,.038,c,{bend:[0,-.6,0]});break;
    case'c':h.cap(c,.013,{front:.078,tint:(la,ph)=>la<.35?-.9:shine(la,ph)});for(let i=0;i<16;i++){const a=i*2.4,e=.75+(i%4)*.2;h.lock(h.at(a,e,1.04),out(a*.3,.9,.5),.045,.022,c)}for(let i=0;i<6;i++)h.lock(h.at(-.55+i*.22,.68,1.05),[.55,.75,0],.045,.02,c);break;
    case'k':{h.cap(c,.05,{front:.07,back:-.05,side:-.005,tint:la=>la<.3?-.6:0});for(let i=0;i<70;i++){const y=1-1.42*(i+.5)/70,a=i*2.39996,r=Math.sqrt(1-Math.min(1,y*y)),x=Math.cos(a)*r;if(x>.45&&y<.38)continue;const k=.178,p=[x*k*.95+HC[0]-.018,y*k*.94+HC[1]+.045,Math.sin(a)*r*k];h.add(new T.IcosahedronGeometry(.036+(i%4)*.004,1),mix(c,i%3?'#ffffff':'#0a0612',i%3?.05*(i%4):.14),p)}break}
    case'g':h.cap(c,.02,{back:-.09,tint:shine});for(let i=0;i<9;i++){const a=1.55+i/8*3.18;s.lock(h.at(a,.16+(i%2)*.16,1.03),[Math.cos(a)*.35,-1,Math.sin(a)*.42],.27+J(i,.05),.044,c,{bend:[-.12,-.2,0],shape:t=>t<.7?1:1-(t-.7)*3,flat:.5})}for(let i=0;i<7;i++){const a=1.7+i/6*2.9;h.lock(h.at(a,.6,1.02),[Math.cos(a)*.6,-.8,Math.sin(a)*.7],.17,.042,c,{bend:[0,-.7,0]})}for(const e of[-1,1])for(let i=0;i<3;i++)h.lock(h.at(e*(.2+i*.34),.84-i*.06,1.03),[.42-i*.12,-.25,e*(.55+i*.2)],.15+i*.03,.03,c,{bend:[-.25,-1.5,-e*.12]});break;
    case'm':h.cap(mix(c,L.sk,.55),.003,{front:.08});for(let i=0;i<9;i++){const u=i/8,e=.72+u*2.0,al=e>PI/2?PI:0,el=e>PI/2?PI-e:e,p=h.at(al,el,1),d=[Math.cos(e)*.8-.2,Math.sin(e)+.25,0];for(const z of[-.02,.02])h.lock([p[0],p[1]-.008,z],[d[0],d[1],z*6],.14+.05*Math.sin(u*PI),.034,c,{bend:[-.4,.1,0],flat:.7})}break;
    case'b':h.cap(c,.022,{tint:shine});for(const e of[-1,1]){for(let i=0;i<4;i++)h.lock(h.at(e*(.12+i*.27),.95-i*.07,1.03),[.5-i*.13,.02-i*.12,e*(.5+i*.14)],.16+i*.01,.034,c,{bend:[-.2,-1.6,-e*.05]});for(let i=0;i<4;i++)h.lock(h.at(e*(1.5+i*.42),.4,1.03),out(e*(1.5+i*.42),-.5),.11,.038,c,{bend:[0,-.9,0]})}for(let i=0;i<3;i++)h.lock(h.at(PI,.9-i*.35,1.02),[-.7,-.5,J(i+3)],.12,.045,c,{bend:[0,-.8,0]});break;
    case'w':h.cap(c,.014,{front:.082,tint:(la,ph)=>la<.4?-.9:shine(la,ph)});for(let i=0;i<7;i++){const z=(i-3)/3;h.lock(h.at(z*.72,.74,1.02),[.62,.95,z*.18],.155-Math.abs(z)*.03,.036,c,{bend:[-1.9,.35,0],shape:t=>t<.75?1+.35*Math.sin(t*4):2.1-1.9*t})}for(let i=0;i<8;i++){const z=((i%4)-1.5)/2;h.lock(h.at(i<4?z:PI-z,1.15,1.03),[-.85,.5,z*.3],.13,.036,c,{bend:[-.3,-.5,0]})}break;
    case't':{h.cap(c,.012,{front:.05,back:-.07});const g=kit.a,b=kit.b;h.cap(g,.03,{front:.045,back:.028,side:.03,tint:(la)=>la<.42?-.35:la>1&&la<1.2?.7:0});
      for(const e of[-1,1])for(let i=0;i<4;i++)h.lock(h.at(e*(1.55+i*.42),.02,1.03),out(e*(1.55+i*.42),-.7),.07,.026,c);
      const br=new T.CylinderGeometry(.098,.098,.011,18,1,false,-.35,PI+.7);h.add(br,g,[HC[0]+.093,HC[1]+.052,0],[0,0,-.2],[1.12,1,1.02]).add(new T.CylinderGeometry(.099,.099,.006,18,1,false,-.35,PI+.7),mix(g,'#0a0612',.45),[HC[0]+.0915,HC[1]+.045,0],[0,0,-.2],[1.1,1,1]).ico(.012,b,[HC[0]-.004,HC[1]+.172,0],[0,0,0],[1,.6,1],1);
      h.add(new T.CircleGeometry(.026,14),b,[HC[0]+.137,HC[1]+.098,0],[0,PI/2,0]);break}
    case'o':break}
  if(L.ac==='i'){const w=(y,r)=>{const p=[...Array(33)].map((_,i)=>{const a=i/32*PI*2,q=headAt(Math.asin(y/.138),a,1);const l=Math.hypot(q[0],q[2]);return[q[0]*(1+r/l)+HC[0],y+HC[1],q[2]*(1+r/l)]});return p},a=w(.052,.012),b=w(.088,.013),col=new T.Color('#f7f6f0');for(let i=0;i<32;i++)for(const v of[a[i],b[i],a[i+1],a[i+1],b[i],b[i+1]]){h.p.push(...v);const l=Math.hypot(v[0]-HC[0],v[2]);h.n.push((v[0]-HC[0])/l,0,v[2]/l);h.c.push(col.r,col.g,col.b)}
    for(const e of[-1,1])h.lock([HC[0]-.128,HC[1]+.07,e*.008],[-.7,-.7,e*.5],.13,.016,'#e9e6da',{flat:.3,bend:[0,-.8,0]})}
  const fin=k=>{if(!k.p.length)return null;const g=k.geo();g.translate(-REST[4][0],-REST[4][1],0);return g};
  return hairs[key]=[fin(h),fin(s)]};
// ---------- lukisan atlas ----------
const SPON={banteng:'BENGKEL UDIN',kilat:'SOTO BU TINI',kali:'SOUND PAK RW'};
const atlases=new Map();
TK.atlas=(o)=>{ // o: {kit, num, name, L, gk, bare, shoe, role, spon, seed}
  const key=JSON.stringify([o.kit.a,o.kit.b,o.kit.shorts,o.kit.style,o.num,o.name,o.L,o.gk,o.bare,o.shoe,o.role,TK.fontOK]);if(atlases.has(key))return atlases.get(key);
  const c=document.createElement('canvas');c.width=c.height=TX;const x=c.getContext('2d');x.scale(TX/1024,TX/1024);const {kit,L}=o,a=hex(kit.a),b=hex(kit.b),sh=hex(kit.shorts),sk=L.sk,skD=mix(sk,'#7a2432',.3),skL=mix(sk,'#fff0dc',.28),INK='#17131c',lumi=q=>TK.lum(q)>.55;let sd=o.seed*7919+13;const r=(p=1,q)=>{sd=(sd*16807)%2147483647;const v=sd/2147483647;return q===undefined?v*p:p+v*(q-p)};
  const box=(k,f)=>{const[X,Y,W,H]=A[k];x.save();x.beginPath();x.rect(X,Y,W,H);x.clip();x.translate(X,Y);f(W,H);x.restore()};
  // lipatan kain: guratan meruncing, gelap di satu sisi dan terang di sisi lain
  const fold=(x0,y0,x1,y1,w,al=.17,cx=0)=>{const mx=(x0+x1)/2+cx,my=(y0+y1)/2;for(const[k,col]of[[1,`rgba(18,8,40,${al})`],[-1,`rgba(255,255,255,${al*.85})`]]){x.fillStyle=col;x.beginPath();x.moveTo(x0,y0);x.quadraticCurveTo(mx+w*k,my+w*.4,x1,y1);x.quadraticCurveTo(mx+w*.12*k,my,x0,y0);x.fill()}};
  const mud=(W,y0,y1,n)=>{for(let i=0;i<n;i++){x.fillStyle=`rgba(122,78,40,${r(.12,.5)})`;x.beginPath();x.ellipse(r(W),r(y0,y1),r(1.5,7),r(1.5,5),r(3),0,7);x.fill()}};
  const txt=(s,X,Y,px,sx,fill,line,lw,max=999)=>{x.save();x.translate(X,Y);x.scale(sx,1);const F=p=>x.font=`${p}px "Dela Gothic One",Impact,sans-serif`;F(px);const mw=x.measureText(s).width*sx;if(mw>max)F(px*max/mw);x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';if(line){x.lineWidth=lw;x.strokeStyle=line;x.strokeText(s,0,0)}x.fillStyle=fill;x.fillText(s,0,0);x.restore()};
  box('jer',(W,H)=>{ // depan di u=.25 (x 256), belakang di x 768
    x.fillStyle=a;x.fillRect(0,0,W,H);const dk=mix(a,'#12082c',.2);
    if(kit.style==='garis'){x.fillStyle=b;for(let i=0;i<14;i++){const X=i*W/14+W/56;x.fillRect(X,0,W/28*1.02,H)}}
    else if(kit.style==='selempang'){x.fillStyle=b;for(const[m,e]of[[256,1],[768,-1]]){x.beginPath();x.moveTo(m-e*205,20);x.lineTo(m-e*110,20);x.lineTo(m+e*225,H-30);x.lineTo(m+e*130,H-30);x.fill()}x.fillRect(0,H-26,W,26)}
    else if(o.role!=='wasit'){x.fillStyle=b;for(const X of[0,512,1024]){x.beginPath();x.moveTo(X-34,H);x.quadraticCurveTo(X-6,H*.5,X-26,H*.2);x.lineTo(X+26,H*.2);x.quadraticCurveTo(X+6,H*.5,X+34,H);x.fill()}x.fillStyle=dk;for(let i=0;i<5;i++)for(const m of[256,768]){x.globalAlpha=.4;x.beginPath();x.moveTo(m-190,120+i*62);x.lineTo(m,178+i*62);x.lineTo(m+190,120+i*62);x.lineTo(m+190,138+i*62);x.lineTo(m,196+i*62);x.lineTo(m-190,138+i*62);x.fill()}x.globalAlpha=1}
    // jahitan bahu dan sisi
    x.strokeStyle='rgba(18,8,40,.35)';x.lineWidth=3;for(const X of[0,512,1024]){x.beginPath();x.moveTo(X,60);x.lineTo(X,H);x.stroke()}x.setLineDash([9,7]);x.beginPath();x.moveTo(0,H-14);x.lineTo(W,H-14);x.stroke();x.setLineDash([]);
    if(o.role==='wasit'){x.fillStyle=b;x.fillRect(0,0,W,34);x.fillStyle=mix(a,'#ffffff',.16);x.fillRect(300,150,92,84);x.strokeStyle=INK;x.lineWidth=3;x.strokeRect(300,150,92,84);x.fillStyle='#ffd21f';x.fillRect(318,134,22,34);x.fillStyle='#e3202c';x.fillRect(346,138,22,30);txt('WASIT',768,170,50,1.35,b)}
    else if(o.role==='warga'){if(o.seed%3===0){txt(['KOPI','DANGDUT','MUDIK','RT 05'][o.seed%4],256,190,44,1.3,lumi(a)?INK:'#fff')}}
    else{const cN=kit.style==='garis'||kit.style==='selempang'||!lumi(a)?'#ffffff':INK,ln=cN===INK?'#ffffff':INK;
      if(o.spon){const px=36;x.fillStyle=mix(a,'#12082c',.1);if(kit.style!=='polos'){x.fillStyle=kit.style==='garis'?a:mix(a,'#ffffff',.1);x.beginPath();x.roundRect?x.roundRect(122,221,268,50,12):x.rect(122,221,268,50);x.fill()}txt(o.spon,256,247,px,1.12,lumi(a)&&kit.style!=='garis'?INK:'#ffffff',null,0,236)}
      // lambang desa di dada kiri
      x.save();x.translate(352,150);x.scale(1.25,1);x.fillStyle=b;x.strokeStyle=INK;x.lineWidth=4;x.beginPath();x.moveTo(-20,-24);x.lineTo(20,-24);x.lineTo(20,6);x.quadraticCurveTo(18,22,0,32);x.quadraticCurveTo(-18,22,-20,6);x.closePath();x.fill();x.stroke();x.fillStyle=a;x.beginPath();x.arc(0,0,10,0,7);x.fill();x.restore();txt(o.num,160,152,54,1.25,cN,ln,8);
      txt(String(o.name).toUpperCase(),768,118,40,1.3,cN,ln,8,250);txt(o.num,768,262,212,1.3,cN,ln,18,290)}
    // lipatan: pinggang, ketiak, dan tarikan bahu
    for(const m of[0,512,1024])for(let i=0;i<7;i++){const y=265+i*30,d=i%2?1:-1;fold(m-8,y,m-120-r(50),y+r(-34,20),9,.2);fold(m+8,y,m+120+r(50),y+r(-34,20),9,.2)}
    for(const m of[256,768]){for(const e of[-1,1]){fold(m+e*218,96,m+e*92,206,12,.2,e*14);fold(m+e*230,130,m+e*130,270,11,.16,e*12);fold(m+e*70,H-10,m+e*(52+r(30)),H-120,10,.2);fold(m+e*165,H-8,m+e*140,H-96,9,.18)}fold(m-60,H-36,m+75,H-60,8,.13)}
    const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'rgba(18,8,40,0)');g.addColorStop(.7,'rgba(18,8,40,0)');g.addColorStop(1,'rgba(18,8,40,.16)');x.fillStyle=g;x.fillRect(0,0,W,H);
    if(o.role!=='wasit')mud(W,H*.72,H,26)});
  box('slv',(W,H)=>{x.fillStyle=kit.style==='polos'&&o.role!=='warga'&&o.role!=='wasit'?a:a;x.fillRect(0,0,W,H);if(kit.style==='garis'){x.fillStyle=b;for(let i=0;i<4;i++)x.fillRect(i*W/4+W/16,0,W/8,H)}if(kit.style==='polos'&&!o.role){x.fillStyle=b;x.fillRect(0,0,28,H)}x.fillStyle=o.role==='warga'?mix(a,'#12082c',.18):b;x.fillRect(0,H-26,W,26);x.fillStyle='rgba(18,8,40,.35)';x.fillRect(0,H-30,W,4);for(let i=0;i<7;i++)fold(r(W),r(20,50),r(W),r(80,130),9,.19);fold(20,96,W-20,112,9,.16)});
  box('sho',(W,H)=>{x.fillStyle=sh;x.fillRect(0,0,W,H);const s2=o.role==='warga'?mix(sh,'#ffffff',.18):lumi(sh)?a:b;x.fillStyle=s2===sh?a:s2;x.fillRect(0,0,34,H);x.fillRect(0,H-15,W,15);x.fillStyle='rgba(18,8,40,.3)';x.fillRect(0,H-19,W,3);x.fillRect(34,0,4,H);for(let i=0;i<11;i++){const X=i/11*W+r(20);fold(X,r(8,40),X+r(-26,26),r(110,190),11,.2)}for(let i=0;i<4;i++)fold(i*80+10,24,i*80+76,46+r(20),9,.18);mud(W,H*.45,H,22)});
  box('sock',(W,H)=>{const s=o.bare?sk:o.gk?a:hex(kit.sock||b),t=lumi(s)?a:b;x.fillStyle=s;x.fillRect(0,0,W,H);if(!o.bare){x.fillStyle=t===s?INK:t;x.fillRect(0,2,W,22);x.fillRect(0,34,W,7);x.strokeStyle='rgba(18,8,40,.13)';x.lineWidth=2;for(let i=0;i<W;i+=9){x.beginPath();x.moveTo(i,0);x.lineTo(i,H);x.stroke()}x.fillStyle='rgba(255,255,255,.18)';x.fillRect(0,56,50,82);for(let i=0;i<5;i++)fold(r(W),H-60+r(30),r(W),H-24+r(20),6,.25);mud(W,H*.35,H,34)}else{x.fillStyle=skD;x.globalAlpha=.3;x.fillRect(W-70,20,70,90);x.globalAlpha=1;mud(W,H*.5,H,16)}});
  box('leg',(W,H)=>{x.fillStyle=sk;x.fillRect(0,0,W,H);x.fillStyle=skD;x.globalAlpha=.35;x.beginPath();x.ellipse(W,H*.56,30,16,0,0,7);x.fill();x.globalAlpha=.5;x.beginPath();x.ellipse(0,H*.7,30,8,0,0,7);x.fill();x.fillStyle=skL;x.globalAlpha=.8;x.beginPath();x.ellipse(0,H*.53,18,14,0,0,7);x.fill();x.globalAlpha=.3;x.fillStyle=skD;x.fillRect(W*.42,0,12,H*.42);x.globalAlpha=1;if(o.seed%4===1){x.fillStyle='#fbf3e4';x.fillRect(4,H*.5,34,13)}mud(W,H*.4,H,8)});
  box('arm',(W,H)=>{x.fillStyle=sk;x.fillRect(0,0,W,H);x.fillStyle=skD;x.globalAlpha=.34;x.beginPath();x.ellipse(W,H*.4,34,13,0,0,7);x.fill();x.fillRect(W*.45,H*.45,9,H*.3);x.fillRect(W*.55,0,10,H*.3);x.globalAlpha=1;if(!o.gk&&o.seed%3===0&&o.role!=='warga'){x.fillStyle=b;x.fillRect(0,H*.8,W,17);x.fillStyle='rgba(18,8,40,.3)';x.fillRect(0,H*.8+15,W,3)}if(o.role==='wasit'||o.seed%5===2){x.fillStyle=INK;x.fillRect(0,H*.84,W,12)}});
  box('shoe',(W,H)=>{const f=o.role==='warga'?sk:hex(o.shoe),k=lumi(f)?mix(f,'#12082c',.72):'#ffffff';x.fillStyle=f;x.fillRect(0,0,W,H);if(o.role==='warga'){x.strokeStyle=o.shoe;x.lineWidth=14;x.beginPath();x.moveTo(150,0);x.quadraticCurveTo(210,20,180,H);x.moveTo(250,0);x.lineTo(180,60);x.stroke();return}
    x.fillStyle=mix(f,'#12082c',.22);x.fillRect(0,H*.72,W,H*.3);x.fillRect(0,0,58,H);x.fillStyle=k;for(let i=0;i<3;i++){x.beginPath();x.moveTo(126+i*34,H*.78);x.lineTo(150+i*34,H*.3);x.lineTo(163+i*34,H*.3);x.lineTo(140+i*34,H*.78);x.fill()}x.fillStyle=mix(f,'#12082c',.4);x.fillRect(96,0,150,20);x.strokeStyle='#ffffff';x.lineWidth=5;for(let i=0;i<5;i++){x.beginPath();x.moveTo(118+i*28,0);x.lineTo(126+i*28,24);x.stroke()}x.strokeStyle='rgba(18,8,40,.4)';x.lineWidth=3;x.beginPath();x.moveTo(296,0);x.quadraticCurveTo(272,50,296,H);x.stroke();mud(W,H*.45,H,22)});
  // wajah: u memutar -76..76 derajat, jadi satuan x = 170 px per radian
  box('face',(W,H)=>{const M=W/2,Y=v=>H*(.5-v/.31),cap=L.h==='t';x.fillStyle=sk;x.fillRect(0,0,W,H);
    const g=x.createRadialGradient(M-10,Y(.03),40,M,Y(-.01),215);g.addColorStop(0,skL);g.addColorStop(.62,sk);g.addColorStop(1,sk);x.fillStyle=g;x.fillRect(0,0,W,H);
    x.fillStyle=skD;x.globalAlpha=.42;x.fillRect(0,Y(-.135),W,H);x.globalAlpha=.3;x.beginPath();x.moveTo(M-150,Y(-.03));x.quadraticCurveTo(M-96,Y(-.09),M-62,Y(-.13));x.lineTo(M-150,Y(-.14));x.fill();x.beginPath();x.moveTo(M+150,Y(-.03));x.quadraticCurveTo(M+96,Y(-.09),M+62,Y(-.13));x.lineTo(M+150,Y(-.14));x.fill();
    if(L.h!=='o'){x.globalAlpha=.34;x.fillRect(0,0,W,Y(cap?.036:.068))}x.globalAlpha=1; // bayangan rambut di dahi
    x.fillStyle='#e0685a';x.globalAlpha=.17;for(const e of[-1,1]){x.beginPath();x.ellipse(M+e*98,Y(-.042),32,17,0,0,7);x.fill()}x.globalAlpha=1;
    const iris=mix(L.hc,'#6a3a18',.5),ey=Y(.0),tall=[17,14,20][L.eye]??17;
    for(const e of[-1,1]){x.save();x.translate(M+e*70,ey);x.scale(e*1.14,1.2);x.lineCap='round';x.lineJoin='round';
      x.fillStyle=skD;x.globalAlpha=.4;x.beginPath();x.ellipse(0,-3,42,tall+11,.05,0,7);x.fill();x.globalAlpha=1;
      const lid=()=>{x.beginPath();x.moveTo(-33,7);x.quadraticCurveTo(-24,-tall+2,2,-tall);x.quadraticCurveTo(27,-tall-1,36,-7);x.quadraticCurveTo(27,tall-3,2,tall-1);x.quadraticCurveTo(-20,tall-2,-33,7);x.closePath()};
      lid();x.fillStyle='#fdfcf8';x.fill();x.save();lid();x.clip();x.fillStyle=mix(iris,'#0a0612',.45);x.beginPath();x.ellipse(-1,0,15.5,19,0,0,7);x.fill();x.fillStyle=mix(iris,'#ffffff',.12);x.beginPath();x.ellipse(-1,4,11.5,13,0,0,7);x.fill();x.fillStyle=INK;x.beginPath();x.ellipse(-1,0,7,9,0,0,7);x.fill();x.fillStyle='rgba(23,19,28,.35)';x.fillRect(-40,-tall-3,80,9);x.restore();
      x.fillStyle='#fff';x.beginPath();x.arc(-1-e*6,-6,5,0,7);x.fill();x.beginPath();x.arc(-1+e*6,8,2.4,0,7);x.fill();
      x.strokeStyle=INK;x.lineWidth=7.5;x.beginPath();x.moveTo(-34,7);x.quadraticCurveTo(-24,-tall+1,2,-tall-1);x.quadraticCurveTo(27,-tall-2,40,-10);x.stroke();x.lineWidth=2.6;x.beginPath();x.moveTo(-18,tall-1);x.quadraticCurveTo(8,tall+4,30,4);x.stroke();x.globalAlpha=.5;x.lineWidth=2.5;x.beginPath();x.moveTo(-24,-tall-5);x.quadraticCurveTo(4,-tall-12,32,-tall-5);x.stroke();x.globalAlpha=1;
      // alis
      x.fillStyle=L.h==='o'?INK:mix(L.hc,'#0a0612',.5);x.beginPath();x.moveTo(-40,-tall-11);x.quadraticCurveTo(4,-tall-32,48,-tall-20);x.quadraticCurveTo(10,-tall-21,-38,-tall+1);x.closePath();x.fill();x.restore()}
    // hidung
    x.strokeStyle=mix(skD,'#3a0f18',.35);x.lineWidth=4;x.lineCap='round';x.beginPath();x.moveTo(M+9,Y(-.012));x.quadraticCurveTo(M+15,Y(-.034),M+13,Y(-.045));x.stroke();x.fillStyle=mix(skD,'#3a0f18',.5);for(const e of[-1,1]){x.beginPath();x.ellipse(M+e*10,Y(-.05),5,2.6,e*.3,0,7);x.fill()}x.fillStyle=skL;x.beginPath();x.ellipse(M-3,Y(-.028),5,12,0,0,7);x.fill();
    // mulut
    const my=Y(-.081);x.strokeStyle='#4a141c';x.lineWidth=6;if(L.mo===1||L.mo===3){x.fillStyle='#7a1c28';x.beginPath();x.moveTo(M-34,my-5);x.quadraticCurveTo(M,my-1,M+34,my-7);x.quadraticCurveTo(M+20,my+(L.mo===3?28:20),M-4,my+(L.mo===3?27:19));x.quadraticCurveTo(M-26,my+16,M-34,my-5);x.fill();x.save();x.clip();x.fillStyle='#fff';x.fillRect(M-40,my-9,80,L.mo===1?18:12);x.restore();x.lineWidth=4;x.stroke()}else{x.beginPath();x.moveTo(M-28,my+2);x.quadraticCurveTo(M+2,my+(L.mo===2?2:8),M+28,my-3);x.stroke();x.globalAlpha=.4;x.lineWidth=4;x.strokeStyle=skD;x.beginPath();x.moveTo(M-13,my+15);x.quadraticCurveTo(M,my+19,M+13,my+14);x.stroke();x.globalAlpha=1}
    // kumis, plester, luka, keringat
    if(L.ac==='k'){x.fillStyle=mix(L.hc,'#0a0612',.55);x.beginPath();x.moveTo(M-44,my-5);x.quadraticCurveTo(M-22,my-27,M,my-20);x.quadraticCurveTo(M+22,my-27,M+44,my-5);x.quadraticCurveTo(M+18,my-11,M,my-9);x.quadraticCurveTo(M-18,my-11,M-44,my-5);x.fill()}
    if(L.ac==='h'){x.save();x.translate(M,Y(-.022));x.rotate(-.07);x.fillStyle='#fbf0dc';x.strokeStyle=INK;x.lineWidth=3;x.fillRect(-34,-9,68,18);x.strokeRect(-34,-9,68,18);x.fillStyle='#d9c5a4';x.fillRect(-10,-9,20,18);x.restore()}
    if(L.ac==='s'){x.strokeStyle='#8c2a34';x.lineWidth=5;x.beginPath();x.moveTo(M+82,Y(-.04));x.lineTo(M+122,Y(-.075));x.moveTo(M+92,Y(-.068));x.lineTo(M+112,Y(-.048));x.stroke()}
    if(L.ac==='r')for(const e of[-1,1]){x.save();x.translate(M+e*112,Y(.012));x.rotate(e*.2);x.fillStyle='#fbfbf6';x.strokeStyle=INK;x.lineWidth=3;x.fillRect(-11,-13,22,26);x.strokeRect(-11,-13,22,26);x.restore()}
    if(o.seed%4===2&&L.ac!=='k'){x.fillStyle=mix(L.hc,'#0a0612',.5);x.globalAlpha=.16;x.beginPath();x.moveTo(M-120,Y(-.04));x.quadraticCurveTo(M-60,Y(-.075),M,Y(-.063));x.quadraticCurveTo(M+60,Y(-.075),M+120,Y(-.04));x.lineTo(M+110,H);x.lineTo(M-110,H);x.fill();x.globalAlpha=1}
    if(L.h==='o'){x.strokeStyle='rgba(255,255,255,.7)';x.lineWidth=12;x.lineCap='round';x.beginPath();x.moveTo(M-60,Y(.105));x.quadraticCurveTo(M-30,Y(.125),M+4,Y(.128));x.stroke()}
    x.fillStyle=sk;x.fillRect(0,0,7,H);x.fillRect(W-7,0,7,H)});
  const col={sole:lumi(hex(o.shoe))?'#2a2632':'#f2f0ea',glove:mix(kit.b,'#ffffff',.86),skin:sk,skin2:mix(sk,skD,.55),dark:'#23202c',hem:mix(a,'#12082c',.5),trim:o.role==='warga'?mix(a,'#12082c',.2):b,short:sh,lace:'#fff',ear:skD};if(o.role==='warga')col.sole=hex(o.shoe);
  Object.keys(SW).forEach(k=>{x.fillStyle=col[k];x.fillRect(SW[k][0]-22,SW[k][1]-28,44,56)});
  const t=new T.CanvasTexture(c);t.anisotropy=4;t.userData={keep:1};if(atlases.size>90){for(const[k,v]of atlases){v.dispose();atlases.delete(k);if(atlases.size<50)break}}atlases.set(key,t);return t};
// Cel shading khusus pemain: empat tingkat terang, bayangan sedikit ungu, dan cahaya tepi tipis
const ramp=new T.DataTexture(new Uint8Array([138,138,138,176,176,176,236,236,236,255,255,255].concat([255,255,255,255,255,255,255,255,255,255,255,255])),8,1,T.RGBFormat);ramp.minFilter=ramp.magFilter=T.NearestFilter;ramp.needsUpdate=true;
TK.manMat=(o)=>{const m=new T.MeshToonMaterial({gradientMap:ramp,...o});m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <tonemapping_fragment>','{float q=1.-clamp(dot(normalize(vViewPosition),normal),0.,1.);float up=smoothstep(-.25,.6,normal.y);gl_FragColor.rgb+=diffuseColor.rgb*smoothstep(.62,.74,q)*up*.26;}\n#include <tonemapping_fragment>')};return m};
Object.assign(TK,{BONE:B,DIM,skeleton,REST,SPON,HEADC:HC});
}
