// Kabar tim: memperhatikan keadaan laga lalu memberi tahu pemain apa yang terjadi pada timnya, satu kartu setiap kali.
// Kartu dengan act bisa langsung dijawab: 'ganti' memasukkan cadangan, 'formasi' langsung memasang formasi yang ditawarkan (form). Tidak menyentuh layar.
{
const pick=a=>a[Math.floor(Math.random()*a.length)],K='nol satu dua tiga empat lima enam tujuh delapan sembilan sepuluh'.split(' ');
TK.Kabar=class{
  constructor(m){this.m=m;this.q=[];this.cur=null;this.gap=1;this.done=new Set();this.n=[0,1].map(t=>m.mates(t).length);this.left=[0,1].map(t=>m.left(t));this.late=[{},{}];this.gol={};this.reT=0}
  // pr: makin besar makin penting. key: hanya sekali per laga
  add(o){const t=o.t;if(!this.m.human[t]||o.key&&this.done.has(t+o.key))return;if(o.key)this.done.add(t+o.key);o.at=0;o.life=o.act?8:4.6;if(o.p)o.rid=o.p.rid;
    if(o.p)this.q=this.q.filter(x=>x.p!==o.p||x.pr>o.pr);this.q.push(o);this.q.sort((a,b)=>b.pr-a.pr);this.q.length=Math.min(this.q.length,5)}
  // Formasi yang ditawarkan: unggul = parkir bus, kalah = total attack, pemain sedikit = serang balik
  form(k,n){return k==='bus'?[n,0,0]:k==='total'?[0,0,n]:k==='balik'?TK.tac.counter(n):TK.tac.forms(n)[0].c}
  has(t,k){const L=this.m.lines[t];return this.form(k,TK.tac.flat(L).length).join('-')===TK.tac.name(L)}
  tawar(o,k){const n={bus:'Parkir bus',total:'Total attack',balik:'Serang balik',normal:'Kembali normal'}[k];if(this.has(o.t,k))return this.add(o);this.add({...o,act:'formasi',form:k,tx:n})}
  can(p){return this.m.p.includes(p)&&!p.ko&&!p.gk&&!this.m.nunggu(p)&&this.m.left(p.team)>0&&!!this.m.best(p.team)}
  // Kartu tentang pemain gugur kalau orangnya sudah diganti atau keluar
  ok(o){return o.act==='formasi'?!this.has(o.t,o.form):!o.p||this.m.p.includes(o.p)&&o.p.rid===o.rid&&!o.p.ko&&(o.act!=='ganti'||this.can(o.p))}
  swap(p,h,pr,s){const c=this.can(p),b=c&&this.m.best(p.team);this.add({t:p.team,p,pr,bad:1,h,s:c?`${s} ${b.name} siap masuk.`:`${s} Tidak ada pengganti.`,act:c?'ganti':'',tx:c?`Ganti dengan ${b.name}`:''})}
  on(e,d){
    if(e==='injury'&&!d.out&&!d.nanti&&d.p.S){this.late[d.p.team][d.p.rid]=this.m.clock;this.swap(d.p,this.can(d.p)?`${d.name} cedera, perlu diganti`:`${d.name} cedera`,9,`Health tinggal ${Math.round(d.p.hp)}%.`)}
    if(e==='limp'&&d.q.S){if(d.q.gk)this.add({t:d.q.team,p:d.q,pr:6,bad:1,h:`Kiper ${d.q.name} mulai goyah`,s:`Health ${Math.round(d.q.hp)}%. Jauhkan lawan dari kotak penalti.`});else this.swap(d.q,`${d.q.name} mulai pincang`,7,`Health ${Math.round(d.q.hp)}%, larinya melambat.`)}
    if(e==='kartu'&&d.takut&&d.p.S)this.add({t:d.p.team,p:d.p,pr:5,bad:1,key:'kuning'+d.p.rid,h:`${d.p.name} sudah ${K[d.n]||d.n} kartu kuning`,s:'Menurut aturan ia harus keluar. Wasitnya lupa, tapi kartu berikutnya bisa merah.'});
    // Wasit dan lawan yang mulai cari ribut
    if(e==='siasat'&&d.k==='ribut')this.add({t:1-d.t,pr:5,key:'ribut',h:`${this.m.o.teams[d.t].name} cari ribut`,s:'Jaga health pemain. Mereka mau laga ini berakhir dengan pertarungan.'});
    if(e==='wasit'&&d.cedera)for(const t of[0,1])this.add({t,pr:8,key:'cedera',h:'Wasit cedera, tidak ada gantinya',s:'Sebagian warga malah senang. Bola mati ikut aturan yang benar, tapi pelanggaran tidak ada yang meniup.'});
    if(e==='pingsan'){const t=d.q.team,n=this.m.grudge[t];if(n>=16)this.add({t,pr:5,bad:1,key:'panas',h:'Tim sedang panas',s:'Sudah dua teman pingsan. Semua gampang terpancing emosi.'})}
    if(e==='goal'){const t=d.team,k=t+d.p.name;if(!d.og){const g=this.gol[k]=(this.gol[k]||0)+1;if(g===2)this.add({t,p:d.p,pr:4,h:`${d.p.name} sedang tajam`,s:'Sudah dua gol. Terus beri dia bola!'});if(g===3)this.add({t,p:d.p,pr:6,h:`Hattrick ${d.p.name}!`,s:pick(['Traktir satu kampung setelah laga.','Bolanya boleh dibawa pulang.','Pak RT siapkan tumpeng.'])})}
      const l=1-t,s=this.m.score;if(s[t]-s[l]===3)this.tawar({t:l,pr:6,bad:1,key:'bocor',h:'Pertahanan bocor',s:'Tertinggal tiga gol. Sekalian habis-habisan!'},'total');
      // Skor berubah, jadi formasi ekstrem sudah tidak cocok lagi
      for(const x of[0,1]){const k=TK.tac.mode(this.m.lines[x]),e=s[x]-s[1-x];if(k==='bus'&&e<=0)this.tawar({t:x,pr:8,bad:1,h:e?'Keunggulan hilang':'Skor disamakan',s:'Parkir bus tidak cukup lagi.'},e?'total':'normal');if(k==='total'&&e>=0)this.tawar({t:x,pr:8,h:e?'Berbalik unggul!':'Skor imbang lagi',s:e?'Sekarang jaga gawang sampai selesai.':'Belakang masih kosong, rapikan barisan.'},e?'bus':'normal')}}}
  // Hal yang dipantau terus: jumlah pemain, cadangan, skor, dan kondisi fisik
  watch(){const m=this.m,c=m.clock,s=m.score;
    for(const t of[0,1]){const M=m.mates(t),n=M.length,l=m.left(t),o=1-t;
      if(n<this.n[t]){this.n[t]=n;this.tawar({t,pr:10,bad:1,h:`Pemain sisa ${n} orang`,s:pick(['Rapat di belakang, curi gol lewat serangan cepat.','Tunggu lawan lengah, lalu lari ke depan.'])},'balik');
        this.add({t:o,pr:5,h:`Lawan sisa ${n} orang`,s:m.mates(o).length>n?'Kita unggul jumlah. Serang terus!':'Sekarang jumlahnya seimbang.'})}
      if(l<this.left[t]){this.left[t]=l;if(l===1)this.add({t,pr:6,key:'c1',h:'Tinggal satu pergantian',s:'Simpan untuk yang benar-benar cedera.'});
        if(l===0)this.add({t,pr:8,bad:1,key:'c0',h:'Cadangan habis',s:'Kalau ada yang tumbang lagi, tim kurang orang.'});}
      if(!m.human[t])continue;
      // Pemain cedera yang dibiarkan main diingatkan lagi tiap 15 menit laga
      for(const p of M)if(p.inj&&!p.ko&&!p.gk&&!m.nunggu(p)){const a=this.late[t];if(a[p.rid]===undefined)a[p.rid]=c;else if(c-a[p.rid]>15){a[p.rid]=c;if(this.can(p))this.swap(p,`${p.name} makin lemas`,7,`Health ${Math.round(p.hp)}%, masih memaksa main.`)}}
      const hp=M.reduce((a,p)=>a+p.hp,0)/(n||1);if(hp<58)this.add({t,pr:4,bad:1,key:'memar',h:'Tim mulai babak belur',s:`Rata-rata health ${Math.round(hp)}%. Kurangi adu badan.`});
      if(c>30&&!m.st[t].shots)this.add({t,pr:3,key:'sepi',h:'Belum ada tembakan',s:'Coba tarik lawan keluar, lalu umpan ke ruang kosong.'});
      const d=s[t]-s[o];if(c>65&&c<86&&d<0&&d>-3)this.tawar({t,pr:7,bad:1,key:'kejar',h:`Tertinggal ${K[-d]} gol, sisa ${Math.round(90-c)} menit`,s:'Saatnya semua maju menyerang.'},'total');
      if(c>72&&c<88&&d>0)this.tawar({t,pr:6,key:'jaga',h:`Unggul ${K[d]||d} gol, sisa ${Math.round(90-c)} menit`,s:'Tutup gawang rapat-rapat sampai selesai.'},'bus');
      if(c>80&&d===0)this.add({t,pr:5,key:'imbang',h:'Masih imbang',s:pick(['Satu gol cukup untuk jadi pahlawan kampung.','Warga sudah berdiri semua. Habis-habisan!'])})}}
  step(dt){if((this.reT-=dt)<=0){this.reT=.25;this.watch()}for(const o of this.q)o.at+=dt;this.q=this.q.filter(o=>o.at<14&&this.ok(o));
    const c=this.cur;if(c){c.life-=dt;const x=this.q[0];if(c.life<=0||!this.ok(c)||x&&x.pr>c.pr+1&&c.show>2){this.cur=null;this.gap=.35}else c.show+=dt}
    else if((this.gap-=dt)<=0&&this.q.length){this.cur=this.q.shift();this.cur.show=0}return this.cur}
  // Jawaban pemain atas kartu yang sedang tampil
  answer(){const c=this.cur;if(!c||!c.act||!this.ok(c))return null;this.cur=null;this.gap=.35;if(c.act==='ganti'){const o=c.p.name,b=this.m.pull(c.p);return b?{act:'ganti',t:c.t,out:o,masuk:b.name,p:c.p}:null}
    const m=this.m,ids=TK.tac.flat(m.lines[c.t]);return m.setLineup(c.t,TK.tac.fill(m.o.teams[c.t],ids,this.form(c.form,ids.length)))?c:null}
};
}
