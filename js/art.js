// Potret pemain bergaya anime, digambar dari kode rupa di config.js: rambut, warna rambut, kulit, mata, mulut, aksesori.
{
const INK='#17131c',HC=['#241d2b','#5a301d','#27336b','#d5602a','#f0bc3c','#7d2236','#b9bdc6'],SK=['#eab284','#c98a5c','#f4c79c','#a56b45'];
TK.look=q=>({h:q.look[0],hc:HC[+q.look[1]],sk:SK[+q.look[2]],eye:+q.look[3],mo:+q.look[4],ac:q.look[5]});
const mix=(a,b,t)=>{const n=x=>[1,3,5].map(i=>parseInt(x.slice(i,i+2),16)),p=n(a),q=n(b);return'#'+p.map((v,i)=>Math.round(v+(q[i]-v)*t).toString(16).padStart(2,'0')).join('')};TK.mix=mix;
// Rangkaian jambul runcing di sepanjang busur (derajat, 270 = atas)
const ring=(cx,cy,rx,ry,a0,a1,n,len,lean=0)=>{const P=(a,k)=>{const r=a*Math.PI/180;return[cx+Math.cos(r)*(rx+k),cy+Math.sin(r)*(ry+k)].map(v=>v.toFixed(1)).join()};let d='M'+P(a0,0);const s=(a1-a0)/n;for(let i=0;i<n;i++){const a=a0+s*i,l=len*(i%2?.72:1)*(1-.35*Math.abs(i/(n-1)-.5));d+=`Q${P(a+s*.2,l*.55)} ${P(a+s*(.5+lean),l)}Q${P(a+s*.75,l*.3)} ${P(a+s,0)}`}return d+'Z'};
const CAP='M92,150C86,88 118,70 150,70C182,70 214,88 208,150L199,124C184,108 116,108 101,124Z';
const HAIR={
  j:c=>[ring(150,142,60,62,158,382,11,50,.12),`M88,160C82,96 112,74 150,74C188,74 218,96 212,160L200,126L190,156L176,120L164,150L148,116L134,152L122,120L110,154L101,126Z`],
  p:c=>[ring(150,140,60,62,170,370,9,20,.3),`M86,168C76,92 122,62 166,70C208,78 220,120 211,162L200,126C192,138 178,146 158,148L168,130C146,148 124,152 106,152L114,134C102,144 94,154 86,168Z`],
  c:c=>['',CAP],
  k:c=>{let s='';for(let i=0;i<13;i++){const a=(150+i*20)*Math.PI/180;s+=`M${(150+Math.cos(a)*66+27).toFixed(1)},${(116+Math.sin(a)*52).toFixed(1)}a27,27 0 1,0 -54,0a27,27 0 1,0 54,0Z`}return[s+'M84,116a66,54 0 1,0 132,0a66,54 0 1,0 -132,0Z','M92,140C84,90 116,72 150,72C184,72 216,90 208,140Q200,116 188,128Q178,112 164,126Q150,110 136,126Q122,112 112,128Q100,116 92,140Z']},
  g:c=>['M82,140C70,56 230,56 218,140C222,190 232,230 236,276L212,246L206,284L188,240L112,240L94,284L88,246L64,276C68,230 78,190 82,140Z','M86,182C74,96 114,66 152,80C190,66 226,96 214,182L200,130C184,122 166,108 154,90C138,112 116,122 100,130Z'],
  m:c=>[ring(150,112,24,42,196,344,5,66,.05),'M124,112C124,84 136,72 150,72C164,72 176,84 176,112L166,98L158,122L148,98L138,120L132,100Z'],
  b:c=>[ring(150,140,62,62,168,372,7,12),'M84,176C74,96 112,68 151,82C190,68 226,96 216,176L201,132C186,124 166,110 153,92C136,114 114,124 99,132Z'],
  o:c=>['',''],
  t:c=>['','M90,136C84,72 120,56 150,56C180,56 216,72 210,136C190,120 110,120 90,136Z'],
  w:c=>[ring(150,140,60,60,172,368,7,10),'M88,152C74,74 118,18 192,30C244,40 240,92 204,106C208,122 210,138 209,152L199,122C170,112 128,112 101,124Z']
};
const EYE=[
  'M106,158L141,166C141,178 135,184 126,184C115,184 108,174 106,158Z',
  'M106,161L141,169C140,178 134,182 126,182C116,182 109,174 106,161Z',
  'M107,154L141,163C142,179 136,187 126,187C114,187 108,174 107,154Z'];
const LID=['M101,155L143,165','M101,158L143,169','M102,151L143,162'],BROW=['M100,142L142,155L141,145L104,131Z','M99,146L143,158L142,146L102,134Z','M101,138L141,150L141,142L104,130Z'];
const MOUTH=['M136,214Q152,220 168,211','M132,209Q150,230 172,206Q152,214 132,209Z','M136,215Q156,218 172,205','M130,208L170,208L164,226L138,226Z'];
let uid=0;
// q: pemain dari squad, t: tim, o.crop: 'muka' untuk kotak kecil, o.gk otomatis untuk kiper
TK.face=(q,t,o={})=>{
  const L=TK.look(q),id='f'+(++uid),big=q.sk.includes('kuat'),a=q.id?t.a:t.gk,b=q.id?t.b:'#1b1a26',sty=q.id?t.style:'polos',sh=mix(L.sk,'#7a2f3a',.32),dk=mix(a,'#10102a',.3),hd=mix(L.hc,'#000010',.4),hb2=mix(L.hc,'#000010',.24),hl=mix(L.hc,'#ffffff',.38),[hb,hf]=HAIR[L.h](),cap=L.h==='t',hc=cap?a:L.hc,S=`stroke="${INK}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"`;
  const eye=`<path d="${EYE[L.eye]}" fill="#fff"/><g clip-path="url(#${id}e)"><ellipse cx="128" cy="171" rx="9.500" ry="13" fill="${mix(L.hc,'#6a3a18',.5)}"/><ellipse cx="128" cy="172" rx="5" ry="8" fill="${INK}"/><path d="M104,152L144,164L143,171L104,161Z" fill="#17131c" opacity=".3"/><circle cx="124" cy="166" r="3.600" fill="#fff"/><circle cx="132" cy="178" r="1.800" fill="#fff"/></g><path d="${LID[L.eye]}" fill="none" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><path d="M114,184L134,185" stroke="${INK}" stroke-width="2.500" stroke-linecap="round"/><path d="${BROW[L.eye]}" fill="${L.h==='o'?INK:hd}" stroke="${INK}" stroke-width="2"/>`;
  const body=big?'M-8,370C-6,300 40,270 112,258L150,290L188,258C260,270 306,300 308,370Z':'M22,370C24,304 58,278 116,262L150,290L184,262C242,278 276,304 278,370Z';
  const pat=sty==='garis'?[60,104,186,230].map(x=>`<path d="M${x},250h20v130h-20z" fill="${b}"/>`).join(''):sty==='selempang'?`<path d="M56,250L96,250L262,380L206,380Z" fill="${b}"/>`:`<path d="M-10,300L60,268L50,380L-10,380ZM310,300L240,268L250,380L310,380Z" fill="${b}"/>`;
  const ac={i:`<path d="M95,128C116,112 184,112 205,128L206,144C184,128 116,128 94,144Z" fill="#f4f4f0" ${S} stroke-width="4"/><circle cx="150" cy="124" r="6" fill="${a}"/>`,h:`<g transform="rotate(-4 150 188)"><rect x="133" y="181" width="34" height="11" rx="4" fill="#fbf3e4" stroke="${INK}" stroke-width="3"/></g>`,s:`<path d="M178,190L196,204M182,202L191,190" stroke="#8c2a34" stroke-width="4" stroke-linecap="round"/>`,r:`<rect x="101" y="136" width="15" height="15" fill="#fbfbf6" stroke="${INK}" stroke-width="3" transform="rotate(-10 108 143)"/><rect x="184" y="136" width="15" height="15" fill="#fbfbf6" stroke="${INK}" stroke-width="3" transform="rotate(10 192 143)"/>`,k:`<path d="M126,206Q150,192 174,206Q150,203 126,206Z" fill="${hd}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`}[L.ac]||'';
  const m=MOUTH[L.mo],mo=L.mo===1?`<path d="${m}" fill="#fff" ${S} stroke-width="4"/>`:L.mo===3?`<path d="${m}" fill="#8c1f2c" ${S} stroke-width="4"/><path d="M132,209h36l-2,6h-32z" fill="#fff"/>`:`<path d="${m}" fill="none" ${S} stroke-width="4.500"/>`;
  return`<svg class="face" viewBox="${o.crop?'64 36 172 222':'-6 0 312 366'}" preserveAspectRatio="${o.crop?'xMidYMid slice':'xMidYMax meet'}" aria-hidden="true"><defs><clipPath id="${id}e"><path d="${EYE[L.eye]}"/></clipPath><clipPath id="${id}b"><path d="${body}"/></clipPath><clipPath id="${id}h"><path d="${hf||'M0,0Z'}"/></clipPath><clipPath id="${id}f"><path d="M97,130C94,88 122,74 150,74C178,74 206,88 203,130C205,176 196,208 172,230L150,246L128,230C104,208 95,176 97,130Z"/></clipPath></defs>
${hb?`<path d="${hb}" fill="${L.h==='m'?L.hc:hb2}" ${S}/>${L.h==='k'?`<path d="${hb}" fill="${hb2}"/>`:''}`:''}<path d="M122,214L120,268L150,296L180,268L178,214Z" fill="${sh}" ${S}/>
<path d="${body}" fill="${a}"/><g clip-path="url(#${id}b)">${pat}<path d="M190,250L320,250L320,380L214,380Z" fill="#10102a" opacity=".22"/></g><path d="${body}" fill="none" ${S} stroke-width="6"/><path d="M112,260L150,300L188,260L198,268L150,318L102,268Z" fill="${sty==='selempang'?b:'#fff'}" ${S}/><text x="150" y="358" text-anchor="middle" font-family="'Dela Gothic One',Impact,sans-serif" font-size="38" fill="#fff" stroke="${INK}" stroke-width="7" paint-order="stroke">${q.num}</text>
<path d="M99,160C84,150 82,188 104,194ZM201,160C216,150 218,188 196,194Z" fill="${L.sk}" ${S}/><path d="M97,130C94,88 122,74 150,74C178,74 206,88 203,130C205,176 196,208 172,230L150,246L128,230C104,208 95,176 97,130Z" fill="${L.sk}"/>
<g clip-path="url(#${id}f)"><path d="M186,100C188,170 180,210 146,250L220,250L220,90Z" fill="${sh}" opacity=".75"/><path d="M80,70H220V${L.h==='o'?84:138}L186,150L166,134L140,148L118,134L80,152Z" fill="${sh}" opacity="${L.h==='o'?0:.8}"/>${L.h==='o'?`<path d="M112,104Q122,86 142,84" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".8"/>`:''}${L.h==='m'?`<path d="M90,132C90,70 210,70 210,132L196,120C176,112 124,112 104,120Z" fill="${hd}" opacity=".35"/>`:''}</g>
<path d="M97,130C94,88 122,74 150,74C178,74 206,88 203,130C205,176 196,208 172,230L150,246L128,230C104,208 95,176 97,130Z" fill="none" ${S}/>${eye}<g transform="translate(300) scale(-1 1)">${eye}</g><path d="M150,182L145,198L152,200" fill="none" ${S} stroke-width="3.500"/>${mo}<path d="M143,234L157,234" stroke="${sh}" stroke-width="3"/>
${hf?`<path d="${hf}" fill="${hc}" ${S}/><g clip-path="url(#${id}h)"><path d="M104,104Q150,74 196,104" fill="none" stroke="${cap?mix(a,'#ffffff',.4):hl}" stroke-width="10" stroke-dasharray="26 6 12 6"/>${cap?`<path d="M84,142C110,116 190,116 216,142L216,128C190,104 110,104 84,128Z" fill="${dk}"/>`:''}</g>`:''}${ac}</svg>`};
TK.stats=q=>TK.STATS.map(([k,n])=>[n,q.st[k]]);
}

{
// Gambar skill: naga, pisang, sepatu bersayap, Mbah, dan sepatu bola yang menerjang
const mk=n=>{const c=document.createElement('canvas');c.width=c.height=n;return[c,c.getContext('2d')]},I='#17131c';
const ART={
  naga(x,el,tri){
    // surai api, tanduk, muka merah, mahkota emas, moncong, dan taring
    for(const s of[-1,1]){for(const[a,b,c,e]of[[70,96,116,60],[84,134,122,128],[72,170,108,194]]){tri([[128+s*a,b-26],[128+s*(c+6),e],[128+s*a,b+26]],I);tri([[128+s*(a-4),b-15],[128+s*(c-8),e],[128+s*(a-4),b+15]],'#ffb21e')}tri([[128+s*30,74],[128+s*84,4],[128+s*66,88]],I);tri([[128+s*40,72],[128+s*76,20],[128+s*60,82]],'#fff0c8')}
    el(128,120,82,76,I);el(128,120,74,68,'#e0322a');el(128,180,56,52,I);el(128,178,48,45,'#e0322a');el(128,168,34,20,'#f4604a');
    tri([[86,76],[92,30],[112,56],[128,16],[144,56],[164,30],[170,76]],I);tri([[96,70],[98,44],[114,64],[128,32],[142,64],[158,44],[160,70]],'#ffd21f');el(128,62,7,7,'#35b6ff');
    for(const s of[-1,1]){tri([[128+s*16,118],[128+s*70,86],[128+s*62,130],[128+s*28,136]],I);tri([[128+s*26,120],[128+s*60,100],[128+s*55,124],[128+s*32,129]],'#ffe14a');el(128+s*45,115,5,9,I);el(128+s*15,164,7,6,I);x.beginPath();x.moveTo(128+s*36,172);x.bezierCurveTo(128+s*80,160,128+s*78,214,128+s*108,212);x.lineWidth=9;x.strokeStyle=I;x.stroke();x.lineWidth=4;x.strokeStyle='#ffd21f';x.stroke()}
    el(128,202,38,17,I);el(128,207,24,9,'#ffb21e');for(const s of[-1,1])tri([[128+s*34,190],[128+s*18,190],[128+s*25,216]],'#ffffff')},
  pisang(x){x.lineJoin='round';const p=()=>{x.beginPath();x.moveTo(54,48);x.bezierCurveTo(44,150,110,222,214,204);x.bezierCurveTo(226,200,226,184,214,180);x.bezierCurveTo(150,176,104,130,86,44);x.closePath()};p();x.lineWidth=20;x.strokeStyle=I;x.stroke();x.fillStyle='#ffd21f';x.fill();x.beginPath();x.moveTo(70,62);x.bezierCurveTo(76,146,132,198,206,192);x.lineWidth=7;x.strokeStyle='#c98a00';x.stroke();x.fillStyle='#6b4a1c';x.fillRect(50,28,38,24);x.lineWidth=8;x.strokeStyle=I;x.strokeRect(50,28,38,24)},
  lompat(x,el,tri){const sh=(o,f)=>{x.beginPath();x.moveTo(92-o,92-o);x.lineTo(146+o,92-o);x.bezierCurveTo(150,140,184,146,222+o,160-o);x.lineTo(224+o,196+o);x.lineTo(88-o,196+o);x.closePath();x.fillStyle=f;x.fill()};sh(9,I);sh(0,'#35b6ff');x.fillStyle='#fff';x.fillRect(88,176,136,20);x.fillRect(92,92,54,14);for(const[y,l]of[[100,70],[126,58],[152,44]]){tri([[100,y-14],[100,y+14],[100-l-12,y-34]],I);tri([[100,y-7],[100,y+8],[100-l,y-26]],'#ffffff')}tri([[184,38],[222,86],[146,86]],I);tri([[184,52],[208,80],[160,80]],'#ffd21f')},
  mbah(x,el,tri){el(128,132,86,92,I);el(128,130,78,84,'#c98d5c');for(const s of[-1,1]){el(128+s*82,134,18,24,I);el(128+s*81,134,12,17,'#c98d5c')}
    // blangkon
    x.beginPath();x.moveTo(40,104);x.bezierCurveTo(46,10,210,10,216,104);x.bezierCurveTo(160,78,96,78,40,104);x.fillStyle='#6b3a1e';x.fill();x.lineWidth=9;x.strokeStyle=I;x.stroke();for(const[a,b]of[[84,60],[128,44],[172,60],[106,76],[150,76]]){el(a,b,8,8,'#e9b85a');el(a,b,3,3,'#6b3a1e')}
    // janggut, kumis, alis putih, mata terpejam
    x.beginPath();x.moveTo(58,150);x.bezierCurveTo(66,250,190,250,198,150);x.bezierCurveTo(176,186,150,166,128,172);x.bezierCurveTo(106,166,80,186,58,150);x.fillStyle='#ffffff';x.fill();x.lineWidth=8;x.stroke();for(const s of[-1,1]){el(128+s*28,170,32,13,I,s*.3);el(128+s*28,169,27,9,'#ffffff',s*.3);el(128+s*40,110,25,9,I,s*-.2);el(128+s*40,109,20,6,'#ffffff',s*-.2);x.beginPath();x.arc(128+s*38,128,15,Math.PI*.1,Math.PI*.9);x.lineWidth=7;x.stroke()}el(128,148,14,11,'#a86d42');x.beginPath();x.arc(128,186,16,.15*Math.PI,.85*Math.PI);x.lineWidth=6;x.stroke()},
  tekel(x,el,tri){x.save();x.translate(128,132);x.rotate(.16);x.translate(-128,-128);const sh=(o,f)=>{x.beginPath();x.moveTo(30-o,66-o);x.lineTo(104+o,56-o);x.lineTo(136,104-o);x.bezierCurveTo(170,112,214,112,226+o,150);x.lineTo(222+o,166+o);x.lineTo(74-o,170+o);x.closePath();x.fillStyle=f;x.fill()};sh(10,I);sh(0,'#ff4a5a');x.fillStyle='#fff';x.beginPath();x.moveTo(34,72);x.lineTo(100,62);x.lineTo(108,82);x.lineTo(44,92);x.fill();for(const a of[92,126,160,194]){x.fillStyle=I;x.fillRect(a-3,164,20,24)}x.restore();for(const[a,b,l]of[[20,132,44],[8,166,64],[30,198,70]]){x.fillStyle=I;x.fillRect(a-4,b-4,l+8,18);x.fillStyle='#ffd21f';x.fillRect(a,b,l,10)}},
  petir(x,el,tri){for(const[o,f]of[[9,I],[0,'#eef2ff']]){for(const[a,b,q]of[[78,82,40],[128,64,50],[178,84,40]])el(a,b,q+o,q*.86+o,f);x.fillStyle=f;x.fillRect(62-o,84,132+o*2,34+o)}
    const z=k=>{x.beginPath();[[146,92],[84,170],[122,170],[100,240],[176,146],[134,146],[166,92]].forEach((v,i)=>x[i?'lineTo':'moveTo'](...v));x.closePath();x.lineJoin='round';if(k){x.lineWidth=20;x.strokeStyle=I;x.stroke()}else{x.fillStyle='#ffd21f';x.fill()}};z(1);z(0)}
};
TK.skillArt=k=>{const[c,x]=mk(256),el=(a,b,r,q,f,t=0)=>{x.fillStyle=f;x.beginPath();x.ellipse(a,b,r,q,t,0,7);x.fill()},tri=(p,f)=>{x.fillStyle=f;x.beginPath();p.forEach((v,i)=>x[i?'lineTo':'moveTo'](...v));x.fill()};x.strokeStyle=I;ART[k](x,el,tri);return c};
TK.skillBadge=k=>{const[c,x]=mk(256);for(const[r,f]of[[126,I],[116,'#ffffff'],[104,TK.POWERS[k].c]]){x.fillStyle=f;x.beginPath();x.arc(128,128,r,0,7);x.fill()}x.globalAlpha=.35;x.fillStyle='#fff';x.beginPath();x.arc(128,128,82,0,7);x.fill();x.globalAlpha=1;x.drawImage(TK.skillArt(k),50,48,156,156);return c};
}
