// Demo satu pertandingan 11 lawan 11 untuk melihat pemain baru. Menu lain disembunyikan.
{const $=i=>document.getElementById(i),k=$('h-kick');
$('h-challenge').hidden=true;delete k.dataset.act;
// Tiga pilihan demo langsung di menu depan. Tim dan lapangannya selalu sama.
k.textContent='Vs Computer';k.dataset.mo=0;let a=k;for(const[id,t,i]of[['h-dua','2 Player',1],['h-online','Vs Online',''],['h-tonton','Watch',2]]){const b=document.createElement('button');b.id=id;b.textContent=t;b.dataset.nav='';if(i==='')b.dataset.act='online';else b.dataset.mo=i;a.after(b);a=b}
TK.DEMO={t0:0,t1:1,np:3};
const st=document.createElement('style');st.textContent='#home nav button[hidden]{display:none}';st.textContent+='@media(max-height:500px){#home{gap:8px;padding-block:8px}#home nav{gap:6px}#home nav button{min-height:44px;font-size:18px}}';document.head.append(st);
// di menu jeda dan akhir laga hanya ada pilihan untuk laga ini
const rapikan=()=>document.querySelectorAll('#p-nav [data-act="setup"],#p-nav [data-act="teams"],#p-nav [data-act="pback"]').forEach(e=>e.remove());
new MutationObserver(rapikan).observe($('p-nav'),{childList:true});rapikan();/* laga pertama selalu pagi cerah, sesudah itu cuacanya acak */TK.dev.W={time:0,rain:false};TK.dev.show('home');
// Link undangan ?room=KODE langsung membuka layar room dengan kode terisi
const r=new URLSearchParams(location.search).get('room');if(r)TK.dev.ON.buka(r)}
