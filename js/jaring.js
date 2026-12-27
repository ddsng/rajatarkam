// Penghubung dua device untuk main online. Kedua device saling menemukan lewat layanan gratis PeerJS memakai kode room,
// sesudah itu data laga dikirim langsung antar-device (WebRTC). Tidak menyentuh layar dan tidak tahu isi laganya.
{
// Tanpa I, L, O, Q, 0, dan 1, karena bentuknya mudah tertukar saat dibacakan
const HURUF='ABCDEFGHJKMNPRSTUVWXYZ23456789',AWAL='rajatarkam-',PJ=4,acak=n=>[...crypto.getRandomValues(new Uint8Array(n))].map(v=>HURUF[v%HURUF.length]).join('');
const LAYANAN='wss://0.peerjs.com/peerjs?key=peerjs';
// Hanya jalur langsung. Perantara (TURN) bawaan PeerJS sudah tidak ada, jadi jaringan yang memblokir jalur langsung belum bisa dipakai.
// Kalau nanti punya perantara sendiri, tambahkan di sini: {urls:'turn:alamat:3478',username:'...',credential:'...'}
const ES={iceServers:[{urls:['stun:stun.l.google.com:19302','stun:stun1.l.google.com:19302']}]};
const rapi=s=>String(s||'').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,PJ);
/* h: siap(kode) saat room terdaftar, sambung() saat terhubung, putus() saat terputus, gagal(alasan), pesan(o) pesan penting, cepat(buf) data yang boleh hilang */
TK.Jaring=class{
  constructor(h){this.h=h;this.tuan=false;this.kode='';this.kunci='';this.mati=false;this.hidup=false;this.rtt=0;this.ulang=0;
    this.det=setInterval(()=>this.detak(),1000)}
  buat(){this.tuan=true;this.kode=acak(PJ);this.nama=AWAL+this.kode;this.daftar()}
  gabung(kode,kunci){this.kode=rapi(kode);this.kunci=kunci;this.nama=AWAL+'t-'+acak(12);this.daftar()}
  // ---------- layanan penghubung ----------
  daftar(){if(this.mati)return;clearTimeout(this.wt);this.tok=this.tok||acak(10);const w=this.ws=new WebSocket(`${LAYANAN}&id=${this.nama}&token=${this.tok}`);let buka=false;
    this.wt=setTimeout(()=>{if(!buka){w.onclose=null;w.close();this.sulit()}},9000);
    w.onmessage=e=>{let d;try{d=JSON.parse(e.data)}catch{return}
      if(d.type==='OPEN'){buka=true;clearTimeout(this.wt);this.ulang=0;if(this.tuan){if(!this.terdaftar){this.terdaftar=true;this.h.siap(this.kode)}}else if(!this.hidup)this.tawarkan()}
      else if(d.type==='ID-TAKEN'){w.onclose=null;w.close();if(this.tuan&&!this.terdaftar){this.buat();return}this.wt=setTimeout(()=>this.daftar(),2500)}
      else if(d.type==='EXPIRE'){if(!this.tuan&&!this.hidup)this.h.gagal('kosong')}
      else if(d.payload&&typeof d.payload==='object')this.sinyal(d).catch(()=>{})};
    w.onclose=()=>{clearTimeout(this.wt);if(!this.mati)this.sulit()}}
  // Layanan putus: dicoba lagi. Laga yang sudah terhubung tidak terganggu karena datanya tidak lewat layanan ini.
  sulit(){if(this.mati)return;if(++this.ulang>3&&!this.hidup&&!this.pernah){this.h.gagal('layanan');return}clearTimeout(this.wt);this.wt=setTimeout(()=>this.daftar(),Math.min(8000,1000*this.ulang))}
  // Layanan hanya meneruskan pesan yang bentuknya mengikuti aturan PeerJS, jadi data sendiri dititipkan di metadata
  kirimSinyal(type,dst,q){if(!this.ws||this.ws.readyState!==1)return;const id='dc_'+q.sid,P={type:'data',connectionId:id};
    if(type==='CANDIDATE')P.candidate=q.c;else Object.assign(P,{sdp:{type:type.toLowerCase(),sdp:q.sdp||'v=0\r\n'},metadata:{kunci:q.kunci||'',penuh:q.penuh||0},label:id,reliable:true,serialization:'json'});
    this.ws.send(JSON.stringify({type,payload:P,dst}))}
  // ---------- sambungan langsung ----------
  baru(lawan,sid){this.lepas();const p=this.pc=new RTCPeerConnection(ES);this.lawan=lawan;this.sid=sid;this.tahan=[];
    p.onicecandidate=e=>{if(e.candidate&&this.pc===p)this.kirimSinyal('CANDIDATE',lawan,{sid,c:e.candidate.toJSON()})};
    p.onconnectionstatechange=()=>{if(this.pc!==p)return;const s=p.connectionState;if(s==='failed'||s==='closed')this.jatuh();};return p}
  lepas(){const p=this.pc;this.pc=null;this.aman=this.cep=null;if(p){p.onconnectionstatechange=null;try{p.close()}catch{}}}
  saluran(c){c.binaryType='arraybuffer';if(c.label==='aman')this.aman=c;else this.cep=c;
    c.onopen=()=>{if(this.aman&&this.cep&&this.aman.readyState==='open'&&this.cep.readyState==='open'&&!this.hidup){this.hidup=this.pernah=true;this.dengar=performance.now();this.h.sambung()}};
    c.onclose=()=>{if(c===this.aman||c===this.cep)this.jatuh()};
    c.onmessage=e=>this.terima(e.data)}
  terima(d){this.dengar=performance.now();if(typeof d!=='string')return this.h.cepat(d);let o;try{o=JSON.parse(d)}catch{return}if(!o||typeof o!=='object')return;
    if(o.k==='ping'){this.kirim({k:'pong',t:o.t},true);return}if(o.k==='pong'){const r=performance.now()-o.t;if(r>=0&&r<1e4)this.rtt=this.rtt?this.rtt*.7+r*.3:r;return}this.h.pesan(o)}
  async tawarkan(){const sid=acak(8),p=this.baru(AWAL+this.kode,sid);this.saluran(p.createDataChannel('aman',{ordered:true}));this.saluran(p.createDataChannel('cepat',{ordered:false,maxRetransmits:0}));
    await p.setLocalDescription(await p.createOffer());if(this.pc===p)this.kirimSinyal('OFFER',this.lawan,{sid,kunci:this.kunci,sdp:p.localDescription.sdp});
    clearTimeout(this.tt);this.tt=setTimeout(()=>{if(this.pc===p&&!this.hidup)this.h.gagal('jalur')},16000)}
  async sinyal(d){const P=d.payload,M=P.metadata||{},q={sid:String(P.connectionId||'').replace(/^dc_/,''),sdp:P.sdp&&P.sdp.sdp,c:P.candidate,kunci:M.kunci,penuh:M.penuh};
    if(d.type==='OFFER'&&this.tuan){/* satu room hanya untuk dua orang; yang sudah pernah masuk dikenali dari kuncinya */if(typeof q.sdp!=='string'||!q.sid)return;if(this.kunci&&q.kunci!==this.kunci){this.kirimSinyal('ANSWER',d.src,{sid:q.sid,penuh:1});return}
      this.kunci=String(q.kunci||'').slice(0,40)||acak(8);if(this.hidup)this.jatuh();const p=this.baru(d.src,q.sid);p.ondatachannel=e=>this.saluran(e.channel);
      await p.setRemoteDescription({type:'offer',sdp:q.sdp});await this.susul(p);await p.setLocalDescription(await p.createAnswer());if(this.pc===p)this.kirimSinyal('ANSWER',d.src,{sid:q.sid,sdp:p.localDescription.sdp});
      /* sambungan pertama gagal: room dibuka lagi untuk siapa saja */clearTimeout(this.tt);this.tt=setTimeout(()=>{if(this.pc===p&&!this.hidup){this.lepas();if(!this.pernah)this.kunci=''}},20000);return}
    if(!this.pc||q.sid!==this.sid)return;const p=this.pc;
    if(d.type==='ANSWER'&&!this.tuan){if(q.penuh){this.h.gagal('penuh');return}if(p.signalingState==='have-local-offer'){await p.setRemoteDescription({type:'answer',sdp:q.sdp});await this.susul(p)}}
    if(d.type==='CANDIDATE'&&q.c){if(p.remoteDescription)await p.addIceCandidate(q.c);else this.tahan.push(q.c)}}
  async susul(p){for(const c of this.tahan.splice(0))try{await p.addIceCandidate(c)}catch{}}
  jatuh(){const h=this.hidup;this.hidup=false;this.rtt=0;this.lepas();if(h&&!this.mati)this.h.putus()}
  // Device Pemain 2 mencoba masuk lagi ke room yang sama
  cobaLagi(){if(this.mati||this.hidup||this.tuan)return;if(this.ws&&this.ws.readyState===1)this.tawarkan().catch(()=>{});else{this.ulang=0;this.daftar()}}
  detak(){if(this.mati)return;const n=this.nd=(this.nd||0)+1;if(n%5===0)this.kirimSinyal2();if(!this.hidup)return;this.kirim({k:'ping',t:performance.now()},true);
    if(performance.now()-this.dengar>6500)this.jatuh()}
  kirimSinyal2(){if(this.ws&&this.ws.readyState===1)this.ws.send('{"type":"HEARTBEAT"}')}
  // cepat = boleh hilang. Kalau antreannya menumpuk, data cepat dilewati supaya tidak makin telat
  kirim(o,cepat=false){const c=cepat?this.cep:this.aman;if(!c||c.readyState!=='open')return false;if(cepat&&c.bufferedAmount>24000)return false;try{c.send(o instanceof Uint8Array?o:JSON.stringify(o));return true}catch{return false}}
  tutup(){this.mati=true;this.hidup=false;clearInterval(this.det);clearTimeout(this.wt);clearTimeout(this.tt);/* beri waktu pesan terakhir terkirim */const p=this.pc,w=this.ws;this.pc=null;if(p)p.onconnectionstatechange=null;setTimeout(()=>{try{p&&p.close()}catch{}try{w&&w.close()}catch{}},250)}
};
TK.Jaring.rapi=rapi;TK.Jaring.PJ=PJ;TK.Jaring.acak=acak;
}
