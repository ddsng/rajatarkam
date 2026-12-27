// Protes pemain: satu kalimat pendek yang mempertanyakan keputusan wasit yang salah, tampil sebagai balon manga di atas kepalanya.
// TK.protes(k,d) mengembalikan satu kalimat. d.n: angka menit. Pembicaranya selalu pemain dari tim yang dirugikan. Tidak menyentuh layar.
{
const A={
  // pelanggaran, handsball, offside
  palsu:d=>[`Lho, kok foul?!`,`Kan kena bola duluan?!`,`Tekel bersih kok ditiup?!`],
  diving:d=>[`Diving?! Kakiku disikat!`,`Kok aku yang salah?!`,`Aku jatuh beneran, Sit!`],
  tangan:d=>[`Handsball? Ini kena dada!`,`Tangan yang mana, Sit?!`,`Lho, kok handsball?!`],
  offside:d=>[`Offside dari mana?!`,`Lho, kok offside?!`,`Masih ada bek di depanku!`],
  lolosoff:d=>[`Itu offside! Kok lanjut?!`,`Lho, tidak offside?!`],
  lolostangan:d=>[`Itu kena tangan, Sit!`,`Handsball kok lanjut?!`],
  buta:d=>[`Aduh! Kok tidak foul?!`,`Kakiku disikat, Sit!`,`Peluitnya mana?!`,`Masa begitu bukan foul?!`,`Sit, lihat tidak sih?!`,`Aku ditabrak, kok lanjut?!`,`Woi, itu foul!`],
  // bola keluar
  salah_corner:d=>[`Corner dari mana?!`,`Harusnya goal kick, Sit!`],
  salah_goalkick:d=>[`Harusnya corner, Sit!`,`Itu kena mereka! Kok goal kick?`],
  salah_lemparan:d=>[`Itu bola kami, Sit!`,`Lho, kok jadi bola mereka?`],
  // waktu
  lama:d=>[`${d.n} menit? Kok lama sekali?!`],
  singkat:d=>[`Cuma ${d.n} menit?!`],
  // gol
  golkotor_offside:d=>[`Itu kan offside!`,`Offside kok golnya sah?!`],
  golkotor_tangan:d=>[`Golnya pakai tangan, Sit!`,`Handsball kok sah?!`],
  golkotor_langgar:d=>[`Tadi kan foul duluan!`,`Kami disikat, kok golnya sah?!`],
  anulir_offside:d=>[`Offside?! Golku bersih!`,`Lho, golku kok dianulir?!`],
  anulir_tangan:d=>[`Handsball?! Ini pakai kaki!`,`Lho, golku kok dianulir?!`],
  anulir_langgar:d=>[`Foul apa?! Golku bersih!`,`Lho, golku kok dianulir?!`],
  // kartu
  kuning_iseng:d=>[`Kartu? Salahku apa?!`,`Lho, kok kuning?!`],
  merah_iseng:d=>[`Merah?! Yang benar saja!`],
  kuning_ringan:d=>[`Cuma kuning?! Itu merah!`,`Kok tidak diusir?!`,`Sekasar itu cuma kuning?!`],
  kuning_lupa:d=>[`Itu kan kuning kedua!`,`Kok dia tidak keluar?!`],
  // sapi
  sapi:d=>[`Sapi kok boleh main?!`,`Sit, ini sapi siapa?!`],
  // teman yang ikut protes
  teman:d=>[`Wasiiit!!`,`Hah?!`,`Yang benar saja!`,`Kok begitu, Sit?!`,`Lihat yang benar!`,`Masa begitu?!`,`Matanya di mana?!`]};
// Pemain yang bersuara setelah wasitnya dibawa keluar
const C={ya:['Tanpa wasit malah adil!','Dari tadi harusnya begini!','Peluitnya simpan saja!'],
  tidak:['Kalau kasar, siapa yang tiup?']};
const last={},pick=(k,L)=>{let i=Math.floor(Math.random()*L.length);if(L.length>1&&i===last[k])i=(i+1)%L.length;last[k]=i;return L[i]};
TK.protes=(k,d={})=>A[k]?pick(k,A[k](d)):'';
TK.protes.semua=A;
TK.celetuk=ya=>pick(ya?'ya':'tidak',C[ya?'ya':'tidak']);
}
