// Simpanan versi kampung. Setelan, letak tombol, pilihan skill, dan formasi disimpan di browser dengan nama sendiri,
// jadi simpanan game lama (termasuk progres Challenge) tidak tertimpa. Kunci lain hanya hidup di memori.
{const AWAL={mode:0,np:3,min:1,lv:1,cam:1,t0:0,t1:1,mute:0,getar:0,v:2},TETAP={mode:0,np:3,t0:0,t1:1},SIMPAN=['tarkam','tarkam-tombol','tarkam-skill','tarkam-formasi'],D='kampung:',d={};
let L=null;try{L=window.localStorage}catch{}
for(const k of SIMPAN)try{const v=L.getItem(D+k);if(v!==null)d[k]=v}catch{}
// mode, tim, dan lapangan selalu bawaan; sisanya ikut pilihan terakhir pemain
let S={};try{S=JSON.parse(d.tarkam||'{}')||{}}catch{}d.tarkam=JSON.stringify({...AWAL,...S,...TETAP});
Object.defineProperty(window,'localStorage',{configurable:true,value:{getItem:k=>k in d?d[k]:null,setItem:(k,v)=>{d[k]=String(v);if(SIMPAN.includes(k))try{L.setItem(D+k,d[k])}catch{}},removeItem:k=>{delete d[k];if(SIMPAN.includes(k))try{L.removeItem(D+k)}catch{}}}})}
