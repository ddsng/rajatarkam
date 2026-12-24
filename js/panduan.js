// Isi layar Control: tiga tab (Sentuh, Controller, Keyboard). Tiap baris = gambar tombol + penjelasan pendek.
(()=>{
const V=d=>`<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const PS={x:V('<path d="M6 6l12 12M18 6 6 18" stroke="#2f62d9"/>'),o:V('<circle cx="12" cy="12" r="7" stroke="#d4303c"/>'),k:V('<rect x="5.500" y="5.500" width="13" height="13" stroke="#b83a86"/>'),t:V('<path d="M12 5l8 13.500H4z" stroke="#0e8a66"/>')};
const XB={A:'#1e7d32',B:'#c62828',X:'#1558c0',Y:'#8a5a00'};
const xb=k=>`<i class="xb" style="background:${XB[k]}">${k}</i>`,ps=(k,n)=>`<i class="ps" role="img" aria-label="${n}">${PS[k]}</i>`,ky=(...a)=>a.map(k=>`<kbd>${k}</kbd>`).join('');
const PAD={A:xb('A')+ps('x','Silang'),B:xb('B')+ps('o','Lingkaran'),X:xb('X')+ps('k','Kotak'),Y:xb('Y')+ps('t','Segitiga'),L:'<i class="stk"></i>',RT:ky('RT','R2'),LB:ky('LB','L1')};
const KEY={A:ky('J'),B:ky('K'),X:ky('U'),Y:ky('I'),L:ky('WASD'),RT:ky('Shift'),LB:ky('F')};
const baris=(g,n,t)=>`<li><span class="gb">${g}</span><span><b>${n}</b>${t}</span></li>`;
const kolom=(j,isi)=>`<section><h3>${j}</h3><ul>${isi.join('')}</ul></section>`;
const tombol=(k,sentuh)=>`<div class="kl">${[
  kolom('Menyerang',[baris(k.L,'Move','Bergerak dan mengarahkan bola'),baris(k.A,'Pass','Oper pendek'),baris(k.B,'Shoot','Tahan, lepas di zona hijau'),baris(k.X,'Lob','Umpan lambung dan silang'),baris(k.RT,'Run',sentuh?'Ketuk untuk lari, ketuk lagi berhenti':'Tahan untuk lari kencang'),baris(k.Y,'Skill','Pakai skill yang sudah diambil')]),
  kolom('Bertahan',[baris(k.dA||k.A,'Tackle','Paling sering berhasil merebut bola'),baris(k.dX||k.X,'Slide','Sleding, lebih keras tapi bisa meleset'),baris(k.LB,'Flying kick','Terjang lawan dari jauh'),baris(k.RT,'Run','Kejar pembawa bola'),baris(k.Y,'Skill','Super tackle atau petir, kalau punya')]),
  kolom('Baku hantam',[baris(k.fA||k.A,'Punch','Tekan beruntun untuk rangkaian'),baris(k.fB||k.B,'Kick','Lebih jauh dari pukulan'),baris(k.fX||k.X,'Special','Jurus kampung, tenaga 40%'),baris(k.fY||k.Y,'Ultimate','Tenaga penuh, tidak bisa ditangkis'),baris(k.fG||k.RT,'Guard',sentuh?'Tahan untuk menangkis':'Tahan, atau bergerak mundur'),baris(k.L,'Jump, duck','Atas melompat, bawah jongkok')])].join('')}</div>`;
TK.panduan=(el,ico,badge)=>{
  const b=(t,c='')=>`<i class="tk ${c}">${t}</i>`,T={L:'<i class="stk"></i>',A:b('Pass'),B:b('Shoot','m'),X:b('Lob'),RT:b('Run','b'),Y:b('Skill'),LB:b(ico['Flying kick']),dA:b('Tackle','m'),dX:b('Slide'),fA:b(ico.Punch),fB:b(ico.Kick,'m'),fX:b('Special','l'),fY:b('Ultimate','l u'),fG:b('Guard')};
  const S=[['naga','Lurus ke gawang, menembus dua orang'],['pisang','Berbelok tajam, ampuh dari samping'],['lompat','Melompat 18 meter sambil membawa bola'],['tekel','Menyeruduk pembawa bola'],['petir','Menyambar lawan di sekitarmu, menyerang atau bertahan. Ikonnya jatuh saat hujan'],['mbah','Memblok satu bola yang seharusnya gol']].filter(([k])=>TK.POWERS[k]);
  el.innerHTML=`<div data-cp="0">${tombol(T,true)}</div>
<div data-cp="1" hidden>${tombol(PAD)}<p class="kt">${ky('View','Share')} jawab kabar tim <span></span> ${ky('Menu','Options')} pause</p></div>
<div data-cp="2" hidden>${tombol(KEY)}<p class="kt">Bisa juga ${ky('←','↑','↓','→')} untuk bergerak dan ${ky('Spasi')} untuk lari <span></span> ${ky('T')} jawab kabar tim <span></span> ${ky('Esc')} pause</p></div>
<h3 class="kh">Skill di lapangan</h3><ul class="kskill">${S.map(([k,t])=>`<li><img data-bdg="${k}" alt=""><span><b>${TK.POWERS[k].n}</b>${t}</span></li>`).join('')}</ul>
<h3 class="kh">Aturan singkat</h3><ul class="katur"><li>Lewati ikon skill untuk mengambilnya. Skill menyerang harus diambil sambil membawa bola.</li><li>Skill juga bisa dipakai saat tendangan bebas dan tendangan sudut.</li><li>Kalau skor seri, laga ditentukan adu penalti. Tahan kiri atau kanan untuk mengarahkan tendangan, atau untuk menebak arah saat jadi kiper.</li><li>Pemain diganti atau ditandu saat bola keluar. Jam ikut berhenti, lalu ada waktu tambahan sampai 5 menit, atau 10 menit kalau sempat rusuh.</li><li>Kalau memakai wasit, banyak pelanggaran lolos. Itu membuat penonton dan pemain makin marah. Pemain yang sudah kena kartu kuning punya tanda kartu di atas kepalanya. Kalau dapat kartu lagi, ada peluang 10% ia diusir dan timnya kurang satu orang.</li><li>Goal kick: tahan Shoot, makin lama makin jauh. Lob untuk jarak sedang, Pass untuk teman terdekat.</li><li>Tekan Shoot saat bola melayang untuk menyundul. Makin dekat gawang, makin besar peluang gol.</li><li>Pemain dengan health di bawah 10% pingsan dan ditandu keluar. Tiap tim punya tiga cadangan.</li><li>Main keras mengisi meter kerusuhan. Kalau penuh, warga masuk lapangan. Kalau penuh lagi, laga dihentikan dan lanjut baku hantam.</li></ul>
<p class="note">Suara komentator dibuat dengan mesin (Supertonic 3), bukan suara orang sungguhan.</p>`;
  return()=>el.querySelectorAll('img[data-bdg]').forEach(i=>{if(!i.src)i.src=badge(i.dataset.bdg)})};
})();
