// Tampilan babak berantem: lingkaran warga, sandal terbang, dan HUD. Pose jurus ada di anim.js.
{
const T=THREE,$=i=>document.getElementById(i);
TK.FightView=class{
  constructor(scene){this.diam=matchMedia('(prefers-reduced-motion:reduce)').matches;this.g=new T.Group();this.s=[0,1,2,3].map(i=>{const m=new T.Mesh(new T.BoxGeometry(.42,.07,.17),new T.MeshLambertMaterial({color:'#2fb2d6',emissive:'#15566b'}));m.castShadow=true;m.visible=false;this.g.add(m);return m});
    // dua pita, masing-masing satu petarung
    this.jj=[[],[]];const n=this.JN=2*96,g=new T.BufferGeometry(),ix=[];for(let i=0;i<n-1;i++)if(i!==95)ix.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2);g.setIndex(ix);
    g.setAttribute('position',new T.BufferAttribute(new Float32Array(n*6),3));g.setAttribute('color',new T.BufferAttribute(new Float32Array(n*8),4));
    this.pt=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide,fog:false}));this.pt.frustumCulled=false;this.pt.visible=false;this.pt.renderOrder=5;this.g.add(this.pt);scene.add(this.g)}
  // Jejak lengkung: titik ujung tangan atau kaki dicatat selama ayunan, dihaluskan, lalu memudar
  sapuan(F,men,dt){
    const J={jab:['ha',0,.12,.10],hook:['ha',1,.16,.15],upper:['ha',1,.17,.17],sandal:['ha',1,.14,.12],kick:['ft',1,.14,.14],round:['ft',1,.2,.2],sweep:['ft',1,.2,.18],air:['ft',1,.15,.15],flash:['ft',1,.22,.22],ulti:['ft',1,.3,.28]},a=new T.Vector3(),b=new T.Vector3(),pos=this.pt.geometry.attributes.position,col=this.pt.geometry.attributes.color;let ada=false;
    F.f.forEach((f,t)=>{const H=this.jj[t],M=men[f.p.id],j=f.st==='atk'&&J[f.mv],m=j&&TK.MOVES[f.mv];for(const h of H)h.t-=dt;while(H.length&&H[H.length-1].t<=0)H.pop();
      if(this.jk===undefined)this.jk=['',''];const key=f.st+f.mv+f.n;if(j&&this.jk[t]!==key){H.length=0}this.jk[t]=key;
      if(j&&M&&f.tm>m.s*.45&&f.tm<m.s+m.a+m.r*.2&&(f.mv!=='air'||f.tm<.2)){const i=j[0]==='ha'&&f.mv==='jab'&&(M.rig.sil)?1:j[1],B=M.rig.b[TK.BONE[j[0]][i]],P=M.rig.b[TK.BONE[j[0]==='ha'?'fa':'sh'][i]];B.updateWorldMatrix(true,false);a.setFromMatrixPosition(B.matrixWorld);b.setFromMatrixPosition(P.matrixWorld);b.sub(a).normalize();a.addScaledVector(b,-.09);
        const l=H[0];if(!l||Math.hypot(l.x-a.x,l.y-a.y,l.z-a.z)>.03)H.unshift({x:a.x,y:a.y,z:a.z,u:b.x,v:b.y,w:b.z,t:j[2],d:j[2],s:j[3],c:m.cost?[.35,.85,1]:m.dmg>10?[1,.86,.4]:[1,1,1]})}
      // sisipkan titik di antara catatan supaya lengkungnya mulus
      const o=t*96;let n=0;const put=(x,y,z,u,v,w,k,s,c)=>{if(n>=96)return;const i=(o+n++)*2;pos.setXYZ(i,x-u*s*.25*k,y-v*s*.25*k,z-w*s*.25*k);pos.setXYZ(i+1,x+u*s*k,y+v*s*k,z+w*s*k);col.setXYZW(i,c[0],c[1],c[2],.85*k);col.setXYZW(i+1,c[0],c[1],c[2],.12*k)};
      if(H.length>1){ada=true;const cr=(p,q,r,s,e)=>q+.5*e*(r-p+e*(2*p-5*q+4*r-s+e*(3*(q-r)+s-p)));for(let i=0;i<H.length-1;i++){const p=H[Math.max(0,i-1)],q=H[i],r=H[i+1],s=H[Math.min(H.length-1,i+2)];for(let k=0;k<5;k++){const e=k/5,z=n_=>cr(p[n_],q[n_],r[n_],s[n_],e),g=(1-(i+e)/(H.length-1))*Math.min(1,(q.t/q.d)*1.6);put(z('x'),z('y'),z('z'),z('u'),z('v'),z('w'),Math.max(0,g),q.s,q.c)}}}
      for(let i=n;i<96;i++){const z=(o+i)*2,l=n?(o+n-1)*2:0;for(const e of[0,1]){pos.setXYZ(z+e,n?pos.getX(l):0,n?pos.getY(l):-9,n?pos.getZ(l):0);col.setXYZW(z+e,1,1,1,0)}}});
    this.pt.visible=ada;if(ada){pos.needsUpdate=true;col.needsUpdate=true}}
  hide(){for(const m of this.s)m.visible=false;this.pt.visible=false;this.jj=[[],[]]}
  // Susun potret adegan untuk digambar oleh Actors
  snap(F,m,time){
    const act=F.f.map(f=>f.p.id),p=[],gt=F.stop>0&&!this.diam?Math.min(.05,.012+F.stop*.22):0,cheer=F.phase==='ko'||F.phase==='done',side=[0,0];
    for(const f of F.f)p.push({id:f.p.id,x:f.x,z:0,h:f.dir>0?0:Math.PI,st:'fight',t:0,dur:1,ph:0,sp:0,fight:f,od:Math.abs(F.f[0].x-F.f[1].x),oy:F.f[1-f.t].y,gt});
    for(const q of m.p){if(act.includes(q.id))continue;const s=q.team?1:-1,i=side[q.team]++,out=F.sides[q.team].list.findIndex(l=>l.id===q.id),ko=out>=0&&out<F.sides[q.team].i,x=s*(m.gw+1.1+i%4*1.15),z=-5.2+Math.floor(i/4)*1.25-(i%4)*.25;
      p.push({id:q.id,x,z,h:Math.PI/2+(x>0?.6:-.6),st:ko?'sad':cheer&&F.winSide===q.team?'joy':'run',t:1,dur:9,ph:0,sp:0,dz:0,hold:0,vx:0,vz:0,idle:(q.id*3)%4})}
    /* di SD Inpres penontonnya gambar, lihat World.susunArena */const f=TK.LATAR&&m.o.surface&&m.o.surface.inpres?[]:[...Array(18)].map((_,i)=>{const s=i%2?1:-1,j=i>>1,l=j<4,x=l?s*(j+.5)*m.gw/4:s*(m.gw+5.4+(j-4)*.75),z=l?-8.6:-5+(j-4)*1.05;return{id:i,x,z,h:l?Math.PI/2:Math.PI/2+s*.9,st:Math.sin(time*.9+i*2.4)>(cheer?-.7:.35)?'joy':'run',t:1,dur:9,ph:0,sp:0,dz:0,hold:0,vx:0,vz:0,idle:i%3}});
    this.s.forEach((k,i)=>{const s=F.shots[i];k.visible=!!s;if(s){k.position.set(s.x,s.y,0);k.rotation.z=-s.a*Math.sign(s.v)}});
    return{big:1,b:[m.gw*.55,.11,-7.1],bv:0,ref:{x:0,z:-3.6,h:Math.PI/2,ph:0,sp:0,vx:0,vz:0,idle:2},f,p}}
  hud(F){
    F.f.forEach((f,t)=>{const e=$('f'+t),s=F.sides[t];e.querySelector('b').textContent=f.p.name;e.querySelector('.hp u').style.transform=`scaleX(${f.hp/100})`;e.querySelector('.hp s').style.transform=`scaleX(${f.red/100})`;e.querySelector('.hp i').style.width=100-f.max+'%';
      e.querySelector('.en u').style.transform=`scaleX(${f.en/100})`;e.querySelector('.en').className='en'+(f.en>=100?' max':f.en>=40?' ok':'');
      const n=s.list.map((l,i)=>i<s.i?'x':i===s.i?'o':'w').join('');if(e.dataset.n!==n){e.dataset.n=n;e.querySelector('.left').innerHTML=[...n].map(c=>`<i class="${c}"></i>`).join('')}
      const c=$('c'+t);if(f.combo>1){c.textContent=f.combo+' pukulan beruntun';c.classList.add('on');this['ct'+t]=1}else if(this['ct'+t]){this['ct'+t]=0;setTimeout(()=>{if(F.f[t].combo<2)c.classList.remove('on')},600)}});
    $('ft').textContent=Math.max(0,Math.ceil(F.clock))}
};
}
