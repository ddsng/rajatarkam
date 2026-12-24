// Controller (tata letak standar), keyboard, dan layar sentuh, semuanya menjadi satu bentuk masukan.
{
const KEY={pass:['KeyJ'],shoot:['KeyK'],lob:['KeyU'],through:['KeyI','Digit1'],skill2:['KeyO','Digit2'],skill3:['KeyL','Digit3'],jump:['KeyG','KeyE','KeyF','KeyQ'],sprint:['ShiftLeft','ShiftRight','Space']};
const PAD={pass:0,shoot:1,lob:2,through:3,skill2:4,skill3:5,jump:6,sprint:7},EDGE=['pass','shoot','lob','through','skill2','skill3','jump'];
const down=new Set(),hit=new Set();
// Ketukan yang lebih singkat dari satu gambar layar tetap dihitung sekali: waktu ditekannya dicatat, lalu dihapus begitu terbaca
const baru=new Map(),segar=c=>{const t=baru.get(c);if(t===undefined)return false;baru.delete(c);return performance.now()-t<250};
addEventListener('keydown',e=>{/* sedang mengetik nama tim */if(e.target.tagName==='INPUT'){if(/^(Enter|NumpadEnter|Escape)$/.test(e.code))e.target.blur();return}if(/^(Arrow|Space|Enter)/.test(e.code)&&!/INPUT|TEXTAREA/.test(e.target.tagName))e.preventDefault();if(!e.repeat){down.add(e.code);hit.add(e.code);baru.set(e.code,performance.now())}else if(/^Arrow/.test(e.code))hit.add(e.code)});
addEventListener('keyup',e=>down.delete(e.code));addEventListener('blur',()=>down.clear());
const touch={x:0,z:0,b:{},ketuk(k){this.b[k]=1;baru.set(k,performance.now())}};
const raw=()=>{try{return[...navigator.getGamepads()].filter(p=>p&&p.connected&&p.buttons.length>=8)}catch{return[]}};
const held=(p,i)=>p.buttons[i]&&(p.buttons[i].pressed||p.buttons[i].value>.35);
const mk=()=>({x:0,z:0,sprint:false,...Object.fromEntries(EDGE.map(k=>[k,{held:false,pressed:false,released:false}]))});
const st=[mk(),mk()],prev={};
TK.input={
  touch,pads:raw,seen:'keyboard',
  // src: {kb:boolean, pads:[..]}
  read(i,src){
    const o=st[i];let x=0,z=0;const b={};
    if(src.kb){const d=(...c)=>c.some(k=>down.has(k))?1:0;x=d('KeyD','ArrowRight')-d('KeyA','ArrowLeft');z=d('KeyS','ArrowDown')-d('KeyW','ArrowUp');const l=Math.hypot(x,z)||1;x/=l;z/=l;for(const k in KEY)for(const c of KEY[k])if(segar(c)||down.has(c))b[k]=1;
      if(touch.x||touch.z){x=touch.x;z=touch.z}for(const k in touch.b)if(segar(k)||touch.b[k])b[k]=1}
    for(const p of src.pads){let ax=p.axes[0]||0,az=p.axes[1]||0,m=Math.hypot(ax,az);if(m<.18)ax=az=0;else{const k=Math.min(1,(m-.18)/.74)/m;ax*=k;az*=k}
      if(held(p,14))ax=-1;if(held(p,15))ax=1;if(held(p,12))az=-1;if(held(p,13))az=1;if(ax||az){const l=Math.max(1,Math.hypot(ax,az));x=ax/l;z=az/l}for(const k in PAD)if(held(p,PAD[k]))b[k]=1;}
    o.x=x;o.z=z;o.sprint=!!b.sprint;for(const k of EDGE){const e=o[k],h=!!b[k];e.pressed=h&&!e.held;e.released=!h&&e.held;e.held=h}return o},
  clearEdges(o){for(const k of EDGE)o[k].pressed=o[k].released=false},
  // Navigasi menu: daftar perintah yang baru ditekan. by = asal tiap perintah: -1 keyboard, 0 dan seterusnya urutan controller
  menu(time){
    const r=[],by=this.by=[];const K={ArrowUp:'up',KeyW:'up',ArrowDown:'down',KeyS:'down',ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',Enter:'ok',Space:'ok',Escape:'back',KeyP:'start',KeyQ:'prev',KeyE:'next',KeyT:'news'};
    for(const c of hit)if(K[c]){r.push(K[c]);by.push(-1);this.seen='keyboard'}hit.clear();
    for(const[g,p]of raw().entries()){const a=p.axes,n={up:held(p,12)||a[1]<-.6,down:held(p,13)||a[1]>.6,left:held(p,14)||a[0]<-.6,right:held(p,15)||a[0]>.6,prev:held(p,4),next:held(p,5),ok:held(p,0),back:held(p,1),start:held(p,9),news:held(p,8)};
      for(const k in n){const id=p.index+k,q=prev[id];if(n[k]){if(!q){prev[id]=time+.42;r.push(k);by.push(g);this.seen='pad'}else if(time>q&&/up|down|left|right/.test(k)){prev[id]=time+.12;r.push(k);by.push(g)}}else prev[id]=0}}
    return r},
  rumble(src,a,ms){for(const p of src.pads)try{const v=p.vibrationActuator;v&&v.playEffect&&v.playEffect('dual-rumble',{duration:ms,strongMagnitude:a,weakMagnitude:a*.7}).catch(()=>{})}catch{}}
};
}
