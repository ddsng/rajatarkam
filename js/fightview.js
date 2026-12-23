// Tampilan babak berantem: lingkaran warga, sandal terbang, dan HUD. Pose jurus ada di anim.js.
{
const T=THREE,$=i=>document.getElementById(i);
TK.FightView=class{
  constructor(scene){this.g=new T.Group();this.s=[0,1,2,3].map(i=>{const m=new T.Mesh(new T.BoxGeometry(.42,.07,.17),new T.MeshLambertMaterial({color:'#2fb2d6',emissive:'#15566b'}));m.castShadow=true;m.visible=false;this.g.add(m);return m});scene.add(this.g)}
  hide(){for(const m of this.s)m.visible=false}
  // Susun potret adegan untuk digambar oleh Actors
  snap(F,m,time){
    const act=F.f.map(f=>f.p.id),p=[],cheer=F.phase==='ko'||F.phase==='done',side=[0,0];
    for(const f of F.f)p.push({id:f.p.id,x:f.x,z:0,h:f.dir>0?0:Math.PI,st:'fight',t:0,dur:1,ph:0,sp:0,fight:f,od:Math.abs(F.f[0].x-F.f[1].x),oy:F.f[1-f.t].y});
    for(const q of m.p){if(act.includes(q.id))continue;const s=q.team?1:-1,i=side[q.team]++,out=F.sides[q.team].list.findIndex(l=>l.id===q.id),ko=out>=0&&out<F.sides[q.team].i,x=s*(m.gw+1.1+i%4*1.15),z=-5.2+Math.floor(i/4)*1.25-(i%4)*.25;
      p.push({id:q.id,x,z,h:Math.PI/2+(x>0?.6:-.6),st:ko?'sad':cheer&&F.winSide===q.team?'joy':'run',t:1,dur:9,ph:0,sp:0,dz:0,hold:0,vx:0,vz:0,idle:(q.id*3)%4})}
    const f=[...Array(18)].map((_,i)=>{const s=i%2?1:-1,j=i>>1,l=j<4,x=l?s*(j+.5)*m.gw/4:s*(m.gw+5.4+(j-4)*.75),z=l?-8.6:-5+(j-4)*1.05;return{id:i,x,z,h:l?Math.PI/2:Math.PI/2+s*.9,st:Math.sin(time*.9+i*2.4)>(cheer?-.7:.35)?'joy':'run',t:1,dur:9,ph:0,sp:0,dz:0,hold:0,vx:0,vz:0,idle:i%3}});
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
