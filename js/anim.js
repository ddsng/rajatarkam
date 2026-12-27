// Gerak pemain: langkah kaki menapak di tanah (IK), pose kunci yang disambung kurva halus, dan inersia di setiap pergantian gerakan.
{
const T=THREE,{BONE:B,DIM:D,REST,angd}=TK,PI=Math.PI,Q=T.Quaternion,V=T.Vector3,cl=(v,a,b)=>v<a?a:v>b?b:v,sm=x=>x<=0?0:x>=1?1:x*x*(3-2*x),mx=(a,b,t)=>a+(b-a)*t,ez5=x=>x<=0?0:x>=1?1:x*x*x*(x*(6*x-15)+10);
// Satu pose. Panggul x,y,z roll yaw pit; tulang punggung sp sy sr; kepala hp hy hr.
// Kaki i: lw 1 = telapak dituju lewat IK (lx ly lz, lp ujung kaki naik, lo menghadap luar), 0 = sudut sendi (lf ayun depan, la ke samping, lt putar luar, lk lutut, ln pergelangan).
// Lengan i: aw 1 = telapak tangan dituju (ax ay az, ap arah siku), 0 = sudut sendi (af aa at ae aj). g genggam, gd injak tanah.
const BASE={x:0,y:.935,z:0,roll:0,yaw:0,pit:0,sp:0,sy:0,sr:0,hp:0,hy:0,hr:0,gd:0,
  lw0:1,lf0:0,la0:.03,lt0:.1,lk0:.1,ln0:0,lx0:.09,ly0:0,lz0:-.12,lp0:0,lo0:.16,lw1:1,lf1:0,la1:.03,lt1:.1,lk1:.1,ln1:0,lx1:.09,ly1:0,lz1:.12,lp1:0,lo1:.16,
  aw0:0,af0:.02,aa0:.13,at0:.25,ae0:.3,aj0:0,ax0:.2,ay0:1.2,az0:-.2,ap0:0,aw1:0,af1:.02,aa1:.13,at1:.25,ae1:.3,aj1:0,ax1:.2,ay1:1.2,az1:.2,ap1:0,g0:.35,g1:.35};
const KEYS=Object.keys(BASE),KEYS0=KEYS,P=(o,b=BASE)=>({...b,...o}),NEG=/^(z|roll|yaw|sy|sr|hy|hr|lz.|az.)$/;
const mirror=p=>{const r={};for(const k of KEYS){const m=/[01]$/.test(k)?k.slice(0,-1)+(k.endsWith('0')?1:0):k;r[k]=NEG.test(k)?-p[m]:p[m]}return r};
// Kunci pose [waktu, pose] disambung kurva Catmull-Rom sehingga tidak berhenti di tiap kunci
const play=(S,K,t,KEYS=KEYS0)=>{const n=K.length;if(t<=K[0][0]){for(const k of KEYS)S[k]=K[0][1][k];return}if(t>=K[n-1][0]){for(const k of KEYS)S[k]=K[n-1][1][k];return}
  let i=0;while(K[i+1][0]<t)i++;const a=K[i],b=K[i+1],z=K[i-1]||a,y=K[i+2]||b,h=b[0]-a[0],u=(t-a[0])/h,u2=u*u,u3=u2*u,h0=2*u3-3*u2+1,h1=u3-2*u2+u,h2=3*u2-2*u3,h3=u3-u2,da=h/((b[0]-z[0])||h),db=h/((y[0]-a[0])||h);
  for(const k of KEYS){const A=a[1][k],C=b[1][k];S[k]=A===C&&z[1][k]===A&&y[1][k]===A?A:h0*A+h1*(C-z[1][k])*da+h2*C+h3*(y[1][k]-A)*db}};
const both=K=>[K.map(([t,p])=>[t,mirror(p)]),K]; // [kaki kiri, kaki kanan]
const blend=(S,p,w)=>{for(const k of KEYS)S[k]+=(p[k]-S[k])*w};
// ---------- kumpulan pose ----------
const WIND=both([[0,P({})],[1,P({x:-.03,y:.885,yaw:-.5,pit:.04,roll:-.14,sy:.55,sp:-.1,lx0:.2,lz0:-.11,lo0:.1,lw1:0,lf1:-.72,la1:.24,lk1:1.6,ln1:-.55,af0:.75,aa0:1.05,ae0:.45,af1:-.75,aa1:.5,ae1:.55,hp:-.25})]]);
const KICK=both([[0,P({y:.89,yaw:-.12,pit:.03,roll:-.16,sy:.2,sp:-.12,lx0:.1,lz0:-.11,lw1:0,lf1:.26,la1:.16,lk1:.55,ln1:-.6,af0:.35,aa0:1.05,ae0:.4,af1:-.35,aa1:.6,ae1:.5,hp:-.3})],
  [.045,P({y:.9,yaw:.15,pit:.06,roll:-.17,sy:-.1,sp:-.15,lx0:.06,lz0:-.11,lp0:-.06,lw1:0,lf1:.55,la1:.13,lk1:.22,ln1:-.6,af0:.0,aa0:1.05,ae0:.4,af1:.1,aa1:.75,ae1:.5,hp:-.25})],
  [.13,P({y:.925,yaw:.42,pit:.12,roll:-.12,sy:-.5,sp:-.22,lx0:.0,lz0:-.1,lp0:-.35,lw1:0,lf1:1.38,la1:.02,lk1:.1,ln1:-.5,af0:-.55,aa0:.85,ae0:.5,af1:.75,aa1:.7,ae1:.55,hp:-.1})],
  [.23,P({y:.92,yaw:.35,pit:.05,roll:-.06,sy:-.4,sp:-.16,lx0:-.06,lz0:-.1,lp0:-.3,lw1:0,lf1:1.1,la1:.03,lk1:.55,ln1:-.35,af0:-.5,aa0:.6,ae0:.7,af1:.7,aa1:.45,ae1:.8})],
  [.36,P({y:.9,yaw:.1,pit:-.06,sy:-.1,sp:-.06,lx0:-.12,lz0:-.09,lp0:-.35,lw1:0,lf1:.55,lk1:.75,ln1:0,af0:-.3,aa0:.3,ae0:.9,af1:.4,aa1:.25,ae1:1})]]);
// Umpan pendek dengan kaki dalam: ayunan lebih kecil, kaki berputar keluar
const PASS=both([[0,P({y:.895,yaw:-.1,roll:-.1,sy:.15,sp:-.12,lx0:.1,lz0:-.11,lw1:0,lf1:.18,la1:.14,lt1:.9,lk1:.42,ln1:.1,af0:.3,aa0:.6,ae0:.5,af1:-.3,aa1:.45,ae1:.5,hp:-.3})],
  [.05,P({y:.9,yaw:.08,roll:-.1,sy:-.05,sp:-.14,lx0:.05,lz0:-.11,lw1:0,lf1:.42,la1:.12,lt1:1.0,lk1:.28,ln1:.15,af0:.05,aa0:.6,ae0:.5,af1:.05,aa1:.5,ae1:.5,hp:-.25})],
  [.14,P({y:.91,yaw:.2,roll:-.07,sy:-.2,sp:-.12,lx0:-.02,lz0:-.1,lp0:-.15,lw1:0,lf1:.8,la1:.05,lt1:.8,lk1:.18,ln1:.1,af0:-.25,aa0:.45,ae0:.6,af1:.35,aa1:.4,ae1:.6,hp:-.1})],
  [.32,P({y:.905,yaw:.05,sp:-.08,lx0:-.1,lz0:-.1,lp0:-.3,lw1:0,lf1:.45,lt1:.2,lk1:.6,af0:-.2,aa0:.25,ae0:.8,af1:.25,aa1:.22,ae1:.8})]]);
const TACK=both([[0,P({y:.86,pit:-.1})],[.12,P({x:.14,y:.77,pit:-.02,yaw:.3,sp:-.22,sy:-.2,lx1:.74,ly1:.06,lz1:.03,lp1:.3,lo1:.35,lx0:-.3,lp0:-.75,lz0:-.12,af0:.6,aa0:.95,ae0:.5,af1:-.5,aa1:.9,ae1:.5,hp:-.2})],
  [.24,P({x:.18,y:.74,pit:-.05,yaw:.35,sp:-.25,sy:-.25,lx1:.8,ly1:.02,lz1:.02,lp1:.1,lo1:.45,lx0:-.36,lp0:-.95,lz0:-.12,af0:.75,aa0:.9,ae0:.5,af1:-.6,aa1:.8,ae1:.5,hp:-.2})],[.42,P({x:.1,y:.86,pit:-.15,sp:-.1,lx1:.4,lz1:.1,lx0:-.22,lp0:-.6,af0:.2,aa0:.4,ae0:.8,af1:-.1,aa1:.4,ae1:.8})]]);
const lay={lw0:0,lw1:0};
const SLIDE=both([[0,P({y:.86,pit:-.08,lw1:0,lf1:.6,lk1:.6,lw0:0,lf0:-.3,lk0:.8})],[.1,P({...lay,y:.5,pit:.5,sp:-.2,roll:-.12,lf1:.85,lk1:.25,ln1:-.1,lf0:.45,la0:.2,lt0:.9,lk0:1.7,af0:-.6,aa0:.7,ae0:.4,af1:.7,aa1:.9,ae1:.5})],
  [.2,P({...lay,y:.185,pit:.92,sp:-.42,roll:-.22,hp:-.35,lf1:.6,la1:.04,lk1:.06,ln1:-.15,lf0:.62,la0:.12,lt0:1.5,lk0:2.0,ln0:-.6,aw0:1,ax0:-.5,ay0:.06,az0:-.34,af1:.55,aa1:1.05,ae1:.45})],
  [.55,P({...lay,y:.17,pit:1.0,sp:-.5,roll:-.24,hp:-.4,lf1:.53,la1:.04,lk1:.1,ln1:-.3,lf0:.6,la0:.12,lt0:1.5,lk0:2.05,ln0:-.6,aw0:1,ax0:-.52,ay0:.06,az0:-.36,af1:.3,aa1:1.15,ae1:.6})],
  [.85,P({...lay,y:.3,pit:.6,sp:-.55,roll:-.15,hp:-.2,lf1:.85,lk1:.6,ln1:-.1,lf0:1.1,la0:.2,lt0:.9,lk0:2.0,aw0:1,ax0:-.36,ay0:.06,az0:-.3,af1:.8,aa1:.5,ae1:.6})]]);
const KNEEL=P({y:.5,pit:-.3,sp:-.25,hp:.25,lx0:.3,lz0:-.13,lw1:0,lf1:-.1,lk1:1.75,ln1:-.7,af0:.7,aa0:.3,ae0:.8,af1:.3,aa1:.35,ae1:.5}),CROUCH=P({y:.7,pit:-.48,sp:-.25,hp:.4,lx0:.16,lz0:-.14,lx1:-.14,lz1:.13,lp1:-.5,af0:.45,aa0:.35,ae0:.7,af1:.2,aa1:.4,ae1:.7});
const RISE=[[0,P(SLIDE[1][4][1])],[.45,KNEEL],[1,CROUCH]];
const FB0=[[0,P({y:.93,pit:.12,sp:.15,hp:.25,aa0:.6,aa1:.7,af0:.5,af1:.4})],[.13,P({...lay,y:.86,pit:.72,sp:-.25,hp:-.1,lf0:.55,lk0:.6,lf1:.15,lk1:.9,af0:1.1,aa0:1.1,ae0:.5,af1:.9,aa1:1.2,ae1:.6})],
  [.3,P({...lay,y:.17,pit:1.42,sp:-.2,hp:-.3,lf0:.75,lk0:.55,la0:.15,lf1:.45,lk1:1.0,la1:.2,af0:.4,aa0:1.35,ae0:.35,af1:.2,aa1:1.4,ae1:.5})],[.4,P({...lay,y:.2,pit:1.5,sp:.05,hp:.05,lf0:.4,lk0:.35,la0:.18,lf1:.3,lk1:.8,la1:.25,af0:.3,aa0:1.4,ae0:.5,af1:.1,aa1:1.35,ae1:.7})]],
  FBL=P({...lay,y:.155,pit:1.54,sp:.02,hp:.08,lf0:.12,lk0:.2,la0:.2,lf1:.5,lk1:1.15,la1:.25,af0:.25,aa0:1.3,ae0:.6,af1:.7,aa1:.35,ae1:1.7}),FBS=P({...lay,y:.18,pit:.62,sp:-.65,hp:-.1,lf0:1.45,lk0:1.3,la0:.12,lf1:1.95,lk1:1.95,la1:.15,aw0:1,ax0:-.4,ay0:.06,az0:-.3,af1:.8,aa1:.4,ae1:.6});
const FF0=[[0,P({y:.9,pit:-.2,lw0:0,lf0:-.4,lk0:.9})],[.12,P({...lay,y:.74,pit:-.85,hp:.4,lf0:-.3,lk0:.8,lf1:.1,lk1:1.1,af0:1.7,aa0:.4,ae0:.5,af1:1.9,aa1:.4,ae1:.4})],[.28,P({...lay,y:.17,pit:-1.42,sp:.25,hp:.55,lf0:-.25,lk0:.75,lf1:-.1,lk1:1.2,af0:2.2,aa0:.5,ae0:.8,af1:2.4,aa1:.45,ae1:.6})],[.4,P({...lay,y:.15,pit:-1.52,sp:.1,hp:.35,la0:.15,lk0:.35,la1:.2,lk1:.6,af0:2.3,aa0:.6,ae0:1,af1:2.5,aa1:.6,ae1:.7})]],
  FFL=P({...lay,y:.145,pit:-1.55,sp:.03,hp:.3,la0:.15,lk0:.15,la1:.25,lk1:.5,af0:2.2,aa0:.7,ae0:1.4,af1:2.4,aa1:.6,ae1:1}),FFS=P({...lay,y:.42,pit:-1.05,sp:-.1,hp:.6,lf0:1.35,lk0:1.75,lf1:.55,lk1:1.55,aw0:1,ax0:.5,ay0:.06,az0:-.2,aw1:1,ax1:.5,ay1:.06,az1:.2});
const getup=(a,l,s)=>T=>{const k=[...a];if(T>1.05)k.push([T-.52,l]);k.push([Math.max(.55,T-.27),s],[Math.max(.7,T),CROUCH]);return k},FB=getup(FB0,FBL,FBS),FF=getup(FF0,FFL,FFS),FT=new Map(),fallK=(f,T)=>{const k=(f?'f':'b')+T.toFixed(2);if(!FT.has(k))FT.set(k,both((f?FF:FB)(T)));return FT.get(k)};
const DIVE=both([[0,P({y:.8,roll:.12,pit:-.2,af0:.5,af1:.6,ae0:1,ae1:1})],[.09,P({y:.78,z:.1,roll:.55,sr:.2,lx1:.05,lz1:.18,lw0:0,lf0:.5,lk0:1.0,la0:.3,af0:1.8,aa0:.2,ae0:.6,af1:1.9,aa1:.3,ae1:.5,g0:0,g1:0})],[.22,P({...lay,y:1.0,z:.22,roll:1.22,sr:.18,hr:-.3,lf0:1.05,lk0:1.35,la0:.25,lf1:-.12,lk1:.25,af0:2.75,aa0:.05,ae0:.12,af1:2.85,aa1:.1,ae1:.08,g0:0,g1:0})],
  [.36,P({...lay,y:.72,z:.28,roll:1.5,sr:.08,hr:-.35,lf0:.95,lk0:1.5,la0:.2,lf1:-.2,lk1:.4,af0:2.75,aa0:.05,ae0:.15,af1:2.9,aa1:.1,ae1:.1,g0:.1,g1:.1})],[.52,P({...lay,y:.2,z:.3,roll:1.56,hr:-.3,lf0:.9,lk0:1.3,lf1:.1,lk1:.6,af0:2.5,ae0:.4,af1:2.7,ae1:.3})],[.72,P({...lay,y:.18,z:.28,roll:1.5,sp:-.3,hr:-.3,lf0:1.1,lk0:1.6,lf1:.5,lk1:1.1,af0:1.6,ae0:1,af1:1.9,ae1:.8})],[.95,P({...lay,y:.42,z:.12,roll:.75,sp:-.4,pit:-.2,lf0:1.3,lk0:1.5,lf1:.6,lk1:1.8,af0:.9,ae0:1,aw1:1,ax1:.15,ay1:.06,az1:.5})]]);
const HEAD=[[0,P({...lay,y:1.27,pit:.2,sp:.32,hp:.3,lf0:-.35,lk0:1.1,lf1:-.15,lk1:.8,af0:1.0,aa0:.9,ae0:.9,af1:1.0,aa1:.9,ae1:.9,g0:.8,g1:.8})],[.07,P({...lay,y:1.26,pit:-.22,sp:-.5,hp:-.42,lf0:.35,lk0:.7,lf1:.3,lk1:.5,af0:-.4,aa0:.75,ae0:1.2,af1:-.4,aa1:.75,ae1:1.2,g0:.9,g1:.9})],[.2,P({...lay,y:1.1,pit:-.25,sp:-.35,hp:-.05,lf0:.25,lk0:.45,lf1:.1,lk1:.35,ln0:-.4,ln1:-.4,af0:-.2,aa0:.8,ae0:.8,af1:-.1,aa1:.8,ae1:.8})],[.32,P({y:.82,pit:-.3,sp:-.25,hp:.2,lx0:.14,lx1:-.02,af0:.3,aa0:.6,ae0:.6,af1:.2,aa1:.6,ae1:.6})],[.55,P({y:.9,pit:-.1,sp:-.1,lx0:.12,lx1:-.04,ae0:.6,ae1:.6})]];
const THROW=[[0,P({y:.92,pit:.1,sp:.3,hp:-.1,lx0:.2,lx1:-.2,lp1:-.5,aw0:1,ax0:.05,ay0:1.95,az0:-.12,aw1:1,ax1:.05,ay1:1.95,az1:.12,g0:.2,g1:.2})],[.09,P({y:.92,x:.05,pit:-.08,sp:-.1,lx0:.2,lx1:-.22,lp1:-.7,aw0:1,ax0:.42,ay0:1.78,az0:-.13,aw1:1,ax1:.42,ay1:1.78,az1:.13,g0:0,g1:0})],[.22,P({y:.89,x:.08,pit:-.26,sp:-.38,hp:.3,lx0:.22,lx1:-.2,lp1:-.8,af0:1.1,ae0:.25,aa0:.15,af1:1.1,ae1:.25,aa1:.15,g0:.1,g1:.1})],[.4,P({y:.91,pit:-.1,sp:-.1,lx0:.2,lx1:-.1,lp1:-.4,af0:.3,ae0:.5,af1:.3,ae1:.5})]];
const FIST={g0:1,g1:1},GUARD=P({...FIST,y:.85,yaw:-.45,pit:-.06,sp:-.16,sy:.05,hy:.42,lx0:.3,lz0:-.1,lo0:.1,lx1:-.26,lz1:.13,lp1:-.42,lo1:.5,aw0:1,ax0:.44,ay0:1.42,az0:-.12,ap0:.35,aw1:1,ax1:.27,ay1:1.4,az1:.13,ap1:.35});
const PUNCH=[[0,P({yaw:-.5,sy:-.2,ax1:.12,ay1:1.34,az1:.26,y:.84},GUARD)],[.1,P({x:.08,yaw:-.75,sy:-.4,ax1:.02,ay1:1.32,az1:.3,ax0:.5,y:.83},GUARD)],[.17,P({x:.26,y:.85,yaw:.45,sy:.45,hy:-.5,pit:-.2,ax1:1.0,ay1:1.52,az1:-.02,ax0:.24,ay0:1.36,az0:-.2,lx0:.46,lp1:-.95,lx1:-.2},GUARD)],[.26,P({x:.25,y:.85,yaw:.4,sy:.4,hy:-.4,pit:-.2,ax1:.92,ay1:1.44,az1:-.08,ax0:.24,ay0:1.36,az0:-.2,lx0:.46,lp1:-.9,lx1:-.2},GUARD)],[.42,P({x:.1,yaw:-.2,lx0:.36},GUARD)]];
const LEAP=both([[0,P({y:.8,pit:-.3})],[.12,P({...lay,y:1.02,pit:-.12,yaw:.12,sp:-.1,hp:.1,lf1:1.25,lk1:.35,ln1:.2,lf0:-.75,lk0:.75,af0:1.5,aa0:.8,ae0:.5,af1:-.9,aa1:.9,ae1:.5})],[.7,P({...lay,y:1.02,pit:-.2,yaw:.05,sp:-.15,hp:.15,lf1:1.35,lk1:.2,ln1:.2,lf0:-.6,lk0:1.1,af0:1.2,aa0:1.0,ae0:.4,af1:-.6,aa1:1.0,ae1:.4})],[.95,P({y:.78,pit:-.35})]]);
const JUMPK=both([[0,P({y:.86,pit:-.15})],[.1,P({...lay,...FIST,y:1.06,pit:.12,yaw:-.1,sp:-.2,lf0:1.2,lk0:1.7,lf1:.9,lk1:1.9,af0:.9,aa0:.7,ae0:.8,af1:-.5,aa1:.8,ae1:.9})],[.2,P({...lay,...FIST,y:1.36,pit:.55,yaw:.35,sp:-.42,sy:-.3,hp:-.3,lf1:1.12,la1:.02,lk1:.03,ln1:.25,lf0:.75,lk0:2.1,la0:.2,af0:.6,aa0:1.0,ae0:.7,af1:-.6,aa1:.9,ae1:.5})],[.36,P({...lay,...FIST,y:1.36,pit:.5,yaw:.4,sp:-.42,sy:-.35,hp:-.3,lf1:1.1,lk1:.06,ln1:.2,lf0:.6,lk0:2.1,la0:.2,af0:.5,aa0:1.05,ae0:.7,af1:-.6,aa1:.95,ae1:.5})],[.5,P({...lay,y:.98,pit:0,sp:-.3,lf1:.75,lk1:.5,lf0:.15,lk0:1.1,af0:.3,aa0:1,ae0:.5,af1:.1,aa1:1,ae1:.5})],[.62,P({y:.74,pit:-.35,sp:-.2,hp:.3,lx1:.26,lx0:-.16,lp0:-.6,af0:.2,aa0:.9,ae0:.5,af1:.2,aa1:.9,ae1:.5})]]);

// ---------- tabel gerak rekaman ----------
// Setiap tabel satu putaran langkah, dimulai saat kaki kanan di depan. L: panjang langkah aslinya, c: titik tengah pijakan
const G=window.GRK,GN=64,gi=(k,q,u)=>{const T=G[k][q],x=u*GN,i=x|0,f=x-i,a=T[(i+GN-1)%GN],b=T[i%GN],c=T[(i+1)%GN],d=T[(i+2)%GN];return b+.5*f*(c-a+f*(2*a-5*b+4*c-d+f*(3*(b-c)+d-a)))},rata=(k,q)=>G[k][q].reduce((a,b)=>a+b,0)/GN,GM={};
for(const k in G){GM[k]={};for(const q in G[k])GM[k][q]=rata(k,q)}
for(const k of['walk','jog','run'])for(const i of[0,1]){let n=0,sl=0,c=0;const X=G[k]['lx'+i],Yy=G[k]['ly'+i];for(let j=0;j<GN;j++){const d=X[(j+1)%GN]-X[j];if(Yy[j]<.035&&Yy[(j+1)%GN]<.035&&d<0){sl-=d;c+=X[j]+d/2;n++}}GM[k]['L'+i]=sl/n*GN;GM[k]['c'+i]=c/n}
TK.gerakInfo=GM;

// ---------- rekaman berantem ----------
const R=window.GRT,ri=(id,k,t)=>{const T=R[id][k],x=cl(t*30,0,T.length-1),i=Math.min(T.length-2,x|0);return T[i]+(T[i+1]-T[i])*(x-i)};
// Tambahkan perubahan rekaman (terhadap bingkai acuan) ke pose sekarang
const tambah=(S,id,t,t0,ks,a)=>{for(const k of ks)S[k]+=(ri(id,k,t)-ri(id,k,t0))*a};
const PG=['x','y','z','roll','yaw','pit'],BH=['sp','sy','sr'],TG=KEYS.filter(k=>!PG.includes(k)&&!BH.includes(k)),RK=['yaw','pit','roll','sp','sy','sr','hp','hy','hr'];
// Rangkaian pose: pinggul lebih dulu, lalu bahu, baru tangan atau kaki
const rantai=(S,K,t,l)=>{play(S,K,t+l,PG);play(S,K,t+l*.5,BH);play(S,K,t,TG)};
// ---------- rangka hidup ----------
const X=new V(1,0,0),Y=new V(0,1,0),Z=new V(0,0,1),q1=new Q(),q2=new Q(),q3=new Q(),qC=new Q(),qR=new Q(),v1=new V(),v2=new V(),v3=new V(),vS=new V(),e1=new T.Euler(),I0=new Q();
const zxy=(q,z,x,y)=>q.setFromEuler(e1.set(x,y,z,'ZXY')),yzx=(q,x,y,z)=>q.setFromEuler(e1.set(x,y,z,'YZX'));
const rel=(a,b)=>new V(REST[a][0]-REST[b][0],REST[a][1]-REST[b][1],REST[a][2]-REST[b][2]),RP={sp:rel(1,0),ch:rel(2,1),sh:[rel(5,2),rel(6,2)],hip:[rel(13,0),rel(14,0)]};
// Selisih x0 dengan kecepatan v0 menuju nol dalam waktu T tanpa hentakan (polinom pangkat lima)
const luruh=(x0,v0,T)=>{if(v0<0)T=Math.min(T,-5*x0/v0);if(!(T>.001))return()=>0;const a0=Math.max(0,(-8*v0*T-20*x0)/(T*T)),T2=T*T,A=-(a0*T2+6*v0*T+12*x0)/(2*T2*T2*T),B=(3*a0*T2+16*v0*T+30*x0)/(2*T2*T2),C=-(3*a0*T2+12*v0*T+20*x0)/(2*T2*T);return t=>t>=T?0:((((A*t+B)*t+C)*t+a0/2)*t+v0)*t+x0};
class Rig{
  constructor(id){this.b=TK.skeleton();this.id=id;this.S={...BASE};this.t=this.b.map(()=>new Q());this.off=this.b.map(()=>({a:new V(0,1,0),c:null}));this.pb=this.b.map(()=>new Q());this.oc=null;this.pq=new V(0,.95,0);this.pd=.016;this.pp=new V(0,.95,0);this.op=new V();this.bt=9;this.bd=.1;this.key='';this.f=0;this.reset();
    this.hem=[0,0,0,0];this.hs=[0,0,0,0];this.hair=null;this.lift=0;this.h1=((id*2654435761)>>>0)/4294967296;this.h2=this.h1*7.31%1;this.h3=this.h1*13.7%1;this.pos=1;this.kf=1}
  reset(){this.yaw=null;this.yv=0;this.rem=0;this.dor=0;this.dl=0;this.vf=this.vs=this.af=this.as=0;this.hy=this.hpz=0;this.rd=0;this.hip=0;this.tp=0;this.tr=0;this.cr=0;this.bk=0}
  // Putaran sendi dua ruas menuju titik di ruang induk
  two(q,qk,d,l1,l2,tw,knee){const L=cl(d.length(),.12,l1+l2-.002),a=Math.acos(cl((l1*l1+L*L-l2*l2)/(2*l1*L),-1,1)),g=PI-Math.acos(cl((l1*l1+l2*l2-L*L)/(2*l1*l2),-1,1));d.normalize();const ab=Math.asin(cl(-d.z,-1,1)),f=Math.atan2(d.x,-d.y);
    zxy(q,f,ab,tw).multiply(q1.setFromAxisAngle(Z,knee?a:-a));qk.setFromAxisAngle(Z,knee?-g:g)}
  solve(){
    const S=this.S,t=this.t,b2=this.b,pos=v3.set(S.x,S.y,S.z);if(this.pq0)t[0].copy(this.pq0);else yzx(t[0],S.roll,S.yaw,S.pit);yzx(t[1],S.sr*.5,S.sy*.45,S.sp*.55);yzx(t[2],S.sr*.5,S.sy*.55,S.sp*.45);yzx(t[3],S.hr*.4,S.hy*.4,S.hp*.4);yzx(t[4],S.hr*.6,S.hy*.6,S.hp*.6);
    let low=9;
    for(let i=0;i<2;i++){const e=i?1:-1,w=S['lw'+i],h=t[13+i],k=t[15+i],f=t[17+i];
      if(w<1){zxy(h,S['lf'+i],-e*S['la'+i],-e*S['lt'+i]);k.setFromAxisAngle(Z,-S['lk'+i]);f.setFromAxisAngle(Z,S['ln'+i]);
        if(w<.5){v1.set(0,-D.shin,0).applyQuaternion(k);v1.y-=D.thigh;v1.applyQuaternion(h).add(RP.hip[i]).applyQuaternion(t[0]);low=Math.min(low,v1.y+pos.y-.075)}}
      if(w>0){const lo=-e*S['lo'+i],lp=S['lp'+i];q3.setFromAxisAngle(Y,lo).multiply(q2.setFromAxisAngle(Z,lp));
        v1.set(D.ball,-D.ankle,0).applyQuaternion(q3);v2.set(S['lx'+i]-v1.x,S['ly'+i]-v1.y,S['lz'+i]-v1.z);
        v2.sub(pos).applyQuaternion(q2.copy(t[0]).invert()).sub(RP.hip[i]);
        const a=w<1?new Q():h,b=w<1?new Q():k;this.two(a,b,v2,D.thigh,D.shin,lo*.75,true);const c=q2.copy(t[0]).multiply(a).multiply(b).invert().multiply(q3);
        if(w<1){h.slerp(a,w);k.slerp(b,w);f.slerp(c,w)}else f.copy(c)}
      t[19+i].setFromAxisAngle(Z,w>.5&&S['ly'+i]<.05?cl(-S['lp'+i],0,.95)*(1-S['ly'+i]/.05):0)}
    if(S.lw0<.5&&S.lw1<.5){if(low<0)pos.y-=low;else if(S.gd>0)pos.y-=low*S.gd}
    this.pp.copy(pos);
    qC.copy(t[0]).multiply(t[1]);v1.copy(RP.sp).applyQuaternion(t[0]).add(pos);vS.copy(RP.ch).applyQuaternion(qC).add(v1);qC.multiply(t[2]);
    for(let i=0;i<2;i++){const e=i?1:-1,w=S['aw'+i],u=t[5+i],f=t[7+i];zxy(u,S['af'+i],-e*S['aa'+i],e*S['at'+i]);f.setFromAxisAngle(Z,S['ae'+i]);
      if(w>0){v2.set(S['ax'+i],S['ay'+i],S['az'+i]).sub(vS).applyQuaternion(q2.copy(qC).invert()).sub(RP.sh[i]);const a=w<1?new Q():u,b=w<1?new Q():f;this.two(a,b,v2,D.ua,D.fa+.075,-e*S['ap'+i],false);if(w<1){u.slerp(a,w);f.slerp(b,w)}}
      t[9+i].setFromAxisAngle(Z,S['aj'+i]);t[11+i].setFromAxisAngle(X,e*S['g'+i]*1.45);const jp=sm((S['g'+i]-.45)/.5);b2[23+i].quaternion.setFromAxisAngle(X,e*(.12+S['g'+i]*1.75+jp*.3));b2[25+i].quaternion.setFromUnitVectors(v2.set(.707,-.707,0),v1.set(-.24,-.82,-e*.52).normalize()).slerp(I0,1-jp)}
  }
  // Saat gerakan berganti, selisih pose lama disimpan lalu meluruh halus
  apply(key,bd,dt,snap){
    const t=this.t,b=this.b;if(key!==this.key){if(this.key&&!snap){const h=Math.max(.004,this.pd);
        for(let i=0;i<21;i++){const o=this.off[i];q1.copy(b[i].quaternion).multiply(q2.copy(t[i]).invert());if(q1.w<0)q1.set(-q1.x,-q1.y,-q1.z,-q1.w);const l=Math.hypot(q1.x,q1.y,q1.z),x0=2*Math.atan2(l,q1.w);if(l<1e-4){o.c=null;continue}o.a.set(q1.x/l,q1.y/l,q1.z/l);
          q1.copy(this.pb[i]).multiply(q2);let x1=2*Math.atan2(q1.x*o.a.x+q1.y*o.a.y+q1.z*o.a.z,q1.w);if(x1>PI)x1-=2*PI;else if(x1<-PI)x1+=2*PI;o.c=luruh(x0,cl((x0-x1)/h,-14,5),bd)}
        this.op.copy(b[0].position).sub(this.pp);this.oc=luruh(1,0,bd);this.bt=0}this.key=key}else if(snap){this.oc=null;for(const o of this.off)o.c=null}
    this.bt+=dt;for(let i=0;i<21;i++){const o=this.off[i],x=o.c?o.c(this.bt):0;if(dt>0)this.pb[i].copy(b[i].quaternion);if(x)b[i].quaternion.copy(q1.setFromAxisAngle(o.a,x)).multiply(t[i]);else{o.c=null;b[i].quaternion.copy(t[i])}}
    if(dt>0)this.pd=dt;const k=this.oc?this.oc(this.bt):0;b[0].position.copy(this.pp);if(k)b[0].position.addScaledVector(this.op,k);
    for(let i=0;i<2;i++){const r=RP.sh[i],u=cl((1-Math.cos(this.S['af'+i])*Math.cos(this.S['aa'+i]))*.5,0,1)*(1-this.S['aw'+i]);b[5+i].position.set(r.x,r.y+u*.045,r.z*(1-u*.12))}
    // ujung baju dan rambut panjang menyusul gerak badan
    const h=this.hem,n=Math.min(3,Math.ceil(dt/.012)),d=Math.min(dt,.036)/(n||1);for(let j=0;j<n;j++){const tx=cl(-this.vf*.03,-.24,.1)-cl(this.af*.007,-.15,.15)-this.S.pit*.5+Math.sin(this.ph*2)*.05*Math.min(1,this.sp/5),tz=cl(this.as*.007+this.vs*.02,-.2,.2)-this.S.roll*.5;h[2]+=((tx-h[0])*170-h[2]*11)*d;h[3]+=((tz-h[1])*170-h[3]*11)*d;h[0]+=h[2]*d;h[1]+=h[3]*d;
      const s=this.hs,hx=cl(-this.vf*.07,-.75,.2)-(this.S.pit+this.S.sp+this.S.hp)*.75+Math.cos(this.ph*2)*.09*Math.min(1,this.sp/5),hz=cl(this.as*.02,-.3,.3)-(this.S.roll)*.6;s[2]+=((hx-s[0])*95-s[2]*7)*d;s[3]+=((hz-s[1])*95-s[3]*7)*d;s[0]+=s[2]*d;s[1]+=s[3]*d}
    b[21].quaternion.setFromEuler(e1.set(cl(h[1],-.25,.25),0,cl(h[0],-.35,.2),'XYZ'));if(this.hair)this.hair.rotation.set(cl(this.hs[1]*.8,-.32,.32),0,cl(this.hs[0]*.55,-.5,.14))}
  // ---------- berdiri, jalan, lari ----------
  gait(v,time,dt,Zs){
    const S=this.S;Object.assign(S,BASE);
    const vf=this.vf,vs=this.vs,sp=Math.hypot(vf,vs),w=sm(sp/.9),r=sm((sp-1.7)/2.7),s=sm((sp-5.8)/2.6),W=[['walk',(1-r)],['jog',r*(1-s)],['run',r*s]],ph=v.ph,u0=((ph/(2*PI))%1+1)%1,L=TK.langkah(sp)/Zs,dx=sp>.05?vf/sp:1,dz=sp>.05?vs/sp:0,id=this.h1*6.28,limp=((v.hp<40||v.inj)&&sp>.6)?1:0,own=v.own?1:0,back=dx<-.3?1:0,rd=this.rd;
    // nilai campuran dari tabel jalan, jog, dan sprint; dev = hanya ayunannya terhadap rata-rata
    const g=q=>{let x=0;for(const[k,a]of W)if(a>0)x+=a*gi(k,q,u0);return x},dev=q=>{let x=0;for(const[k,a]of W)if(a>0)x+=a*(gi(k,q,u0)-GM[k][q]);return x};
    // langkah di tempat saat memutar badan
    this.tr+=((Math.min(1,Math.abs(this.yr||0)/3.5))*(1-w)-this.tr)*Math.min(1,dt*9);this.tp+=dt*13*(this.tr>.04?1:0);
    // percepatan searah lari: dorongan awal (dor) dan pengereman (rem)
    const al=sp>.4?(this.af*vf+this.as*vs)/sp:0,kq=1-Math.exp(-dt*13);this.rem+=(cl(-al/20,0,1)*sm(sp/2.2)-this.rem)*kq;this.dor+=(cl(al/20,0,1)*w-this.dor)*kq;const rem=this.rem,dor=this.dor;
    const br=Math.sin(time*1.7+id),wt=Math.sin(time*.55+id*3),hop=rd*(1-w)*Math.max(0,Math.sin(time*7.5+id)),lutut=.92+.2*this.h2+.18*dor;
    for(let i=0;i<2;i++){const e=i?1:-1;let x=0,y=0,p=g('lp'+i);for(const[k,a]of W)if(a>0){const m=GM[k];x+=a*(m['c'+i]+(gi(k,'lx'+i,u0)-m['c'+i])*L/m['L'+i]);y+=a*Math.max(0,gi(k,'ly'+i,u0)-.012)}
      y*=mx(.8,lutut*mx(.86,1,s),r);if(limp&&i){y*=.45;x*=.7}if(back)p*=-.35;x+=rem*.13*(back?-1:1);p+=rem*.16*(y<.05?1:0);
      const zw=e*mx(.1,.068,r),st=e*(.115+.075*rd),bx=.09+(i?-.05:.05)*(1-rd*.6)+Math.sin(id+i)*.02,tl=this.tr*Math.max(0,Math.sin(this.tp+i*PI))*.09;
      S['lx'+i]=mx(bx,.09+(x-.09)*(Math.abs(dz)<.02?dx:dx),w);S['lz'+i]=mx(st,zw+(x-.09)*dz,w)+e*(.05*Math.abs(dz)+.045*rem)*w;S['ly'+i]=y*w+tl;S['lp'+i]=p*w-tl*2.5-(1-w)*rd*.12;S['lo'+i]=mx(.18,.07,r)}
    const cs=Math.cos(ph);
    S.y=mx(.925-.085*rd+.006*br+hop*.022,mx(.912,mx(.872,.862,s),r)+dev('y')*mx(.8,mx(.4,.6,s),r)-limp*(.02+.025*Math.max(0,cs))-own*.012-rem*.075-dor*.03,w);
    S.z=mx(wt*.022*(1-rd),dev('z')*.8,w);
    S.yaw=w*cs*mx(.08,.17,r)*(back?-1:1);S.roll=w*dev('roll')*.75+(1-w)*wt*.03;S.sr=w*dev('sr')*.4-(1-w)*wt*.04;
    const ln=(.85+.35*this.h3);S.pit=mx(-.02-.2*rd,-(.04+.09*r+.12*s)*ln*(back?-.4:1)+dev('pit')*.5,w)-limp*.1-dor*.12*w;S.sp=mx(-.02-.12*rd+br*.014,-(.05+.09*r+.03*s)*ln+dev('sp')*.55,w)-limp*.08;
    // bahu berlawanan dengan panggul
    S.sy=-S.yaw+w*dev('sy')*mx(.9,.46,r)*(back?-1:1)*(.85+.3*this.h2);S.hy=-(S.yaw+S.sy)*.85;S.hr=w*dev('hr')*.3;S.hp=-(S.pit+S.sp)*.72;
    const am=(.84+.34*this.h3)*(this.pos===3?.9:1),ui=((time/2.5+this.h1)%1+1)%1,wd=(this.pos>1?.07:0);
    for(let i=0;i<2;i++){const j=back?1-i:i,q=k=>g(k+j),d=(k,n)=>GM.idle[k+n]+(gi('idle',k+n,ui)-GM.idle[k+n])*1.6;
      S['af'+i]=mx(mx(d('af',i)+.05,.13+br*.01,rd),(q('af')-.02)*am*mx(1,1.55,r)+.02+dor*.12,w);S['aa'+i]=mx(mx(d('aa',i)*.62,.44,rd),q('aa')*mx(.55,.44,r)+wd+(own?.13:0)+rem*.34,w);
      S['at'+i]=mx(mx(.25,.3,rd),mx(.2,.34+q('at')*.5,r),w);S['ae'+i]=mx(mx(d('ae',i)*.72,1.03,rd)+br*.02,q('ae')*mx(.7,.97,r)-rem*.4,w);S['g'+i]=mx(.38,.62,r)}
    // tangan di pinggang saat bola jauh
    const hk=this.hip*(1-w);if(hk>.01)for(let i=0;i<2;i++){const e=i?1:-1;S['aw'+i]=hk;S['ax'+i]=.055;S['ay'+i]=S.y+.075;S['az'+i]=e*.185;S['ap'+i]=-1.15;S['g'+i]=mx(S['g'+i],.7,hk)}
    if(limp){S.af1=mx(S.af1,.35,.7);S.ae1=.5;S.hp-=.12}
    // kepala dan dada mendahului badan saat berbelok
    const lead=cl(-this.dl,-1.1,1.1)*w;S.sy+=lead*.3;S.hy+=lead*.28;
    // badan condong ke arah percepatan, telapak tetap di tanah
    const lx=cl(this.af*.0125,-.22,.17),lz=cl(this.as*.017,-.29,.29);S.x+=lx*.55;S.z+=lz*.75;S.pit-=lx*.9;S.roll+=lz*.95;S.hr-=lz*.7;S.y-=(Math.abs(lz)+Math.abs(lx))*.09}
  look(v,dt,on=1){const S=this.S,b=TK.eye;if(!b||!on)return;const a=angd(Math.atan2(b[2]-v.z,b[0]-v.x),this.yaw),d=Math.hypot(b[0]-v.x,b[2]-v.z),w=Math.abs(a)>2.3?0:1,ty=-cl(a,-1.25,1.25)*w,tp=cl(Math.atan2(b[1]-1.45,Math.max(.6,d)),-.75,.6)*w,k=1-Math.exp(-dt*8);this.hy+=(ty-this.hy)*k;this.hpz+=(tp-this.hpz)*k;S.hy+=this.hy*.72*on;S.sy+=this.hy*.2*on;S.hp+=this.hpz*.8*on}
  // Kaki yang sedang tertinggal di belakang yang menendang
  pickFoot(v){const s=Math.hypot(this.vf,this.vs);return s>1.2?(Math.sin(v.ph)>0?1:0):this.h1<.22?0:1}
  update(root,v,time,dt,Zs){
    const S=this.S,st=v.st,t=v.t,dur=v.dur||1,far=this.lx!==undefined&&Math.hypot(v.x-this.lx,v.z-this.lz)>2.2;let snap=this.yaw===null||far;
    if(snap){this.reset();this.yaw=v.h}
    let vx=v.vx,vz=v.vz;if(vx===undefined){vx=dt>0&&!snap?(v.x-this.lx)/dt:0;vz=dt>0&&!snap?(v.z-this.lz)/dt:0}this.lx=v.x;this.lz=v.z;
    // arah badan menyusul arah sasaran
    const dh=angd(v.h,this.yaw),rt=st==='kick'||st==='wind'||st==='punch'||st==='jumpkick'?26:v.fight?22:14,st0=this.yaw;if(dt>0){const o=rt*1.75,n=Math.ceil(dt/.009),hh=dt/n;for(let i=0;i<n;i++){this.yv+=(angd(v.h,this.yaw)*o*o-2*o*this.yv)*hh;this.yaw+=this.yv*hh}}this.dl+=(dh-this.dl)*(1-Math.exp(-20*dt));this.yr=dt>0?angd(this.yaw,st0)/dt:0;
    const c=Math.cos(this.yaw),s=Math.sin(this.yaw),vf=vx*c+vz*s,vs=vz*c-vx*s;
    if(dt>.002){const k=1-Math.exp(-dt*18),of=this.vf,os=this.vs;this.vf+=(vf-of)*k;this.vs+=(vs-os)*k;const wx=(vx-(this.wx||0))/dt,wz=(vz-(this.wz||0))/dt,q=1-Math.exp(-dt*9);if(!snap){this.af+=(cl(wx*c+wz*s,-30,30)-this.af)*q;this.as+=(cl(wz*c-wx*s,-30,30)-this.as)*q}this.wx=vx;this.wz=vz}
    this.sp=Math.hypot(this.vf,this.vs);this.ph=v.ph;
    root.position.set(v.x,v.y||0,v.z);root.rotation.set(0,-this.yaw,0);
    const db=TK.eye?Math.hypot(TK.eye[0]-v.x,TK.eye[2]-v.z):99,k=1-Math.exp(-dt*4);
    this.rd+=(((v.play&&!v.hold&&(v.gk?db<34:db<11))?1:0)-this.rd)*k;this.hip+=((!v.gk&&v.play&&db>20&&this.h1>.35||v.idle===2)?1-this.hip:-this.hip)*k*.6;
    let key=st,bd=.2,lk=1;
    if(st!==this.pst){this.from=this.pst;this.pst=st;if(st==='wind'||st==='kick'&&this.from!=='wind')this.kf=this.pickFoot(v);if(st==='tackle'||st==='slide'||st==='leap'||st==='jumpkick')this.kf=Math.sin(v.ph)>0?1:0;if(st==='fall')this.ff=vx*c+vz*s>.5?1:0;if(st==='stumble')this.fs=this.from==='slide'}
    const K=this.kf,trav=n=>{S['lx'+n]=Math.max(-.42,S['lx'+n]-Math.max(0,this.vf)*t*.55)};
    switch(st){
      case'wind':{const u=cl(t/dur,0,1);if(v.hold===2){play(S,THROW,0);S.sp+=.18*u;S.ax0=S.ax1=.05-.2*u;S.ay0=S.ay1=1.96-.05*u;bd=.12;break}this.gait(v,time,dt,Zs);const g={...S};play(S,WIND[K],1);const p=v.pw||.6;S['lf'+K]*=.45+.65*p;S['lk'+K]*=.6+.45*p;S.yaw*=.4+.7*p;S.sy*=.4+.7*p;for(const q of KEYS)g[q]+=(S[q]-g[q])*sm(.25+u*1.5);blend(g,(p<.42?PASS:KICK)[K][0][1],Math.pow(cl((u-.5)/.5,0,1),1.6));Object.assign(S,g);S['lw'+K]=0;bd=.08;break}
      case'kick':{const p=v.pw??.6,F=p<.42?PASS:KICK;play(S,F[K],t);if(p>=.42){S['lf'+K]*=.72+.36*p}trav(1-K);bd=this.from==='wind'?.04:.08;break}
      case'tackle':play(S,TACK[K],t);bd=.09;break;
      case'slide':play(S,SLIDE[K],t);bd=.1;break;
      case'fall':{const f=this.ff;play(S,fallK(f,dur)[this.h1>.5?1:0],t);bd=.1;lk=0;break}
      case'stumble':if(this.fs){play(S,RISE,cl(t/dur,0,1));if(!K)Object.assign(S,mirror(S));bd=.12;break}this.gait(v,time,dt,Zs);{const a=Math.sin(cl(t/dur,0,1)*PI);S.pit-=.42*a;S.sp-=.2*a;S.x+=.08*a;S.y-=.07*a;S.roll+=Math.sin(t*13+this.h1*6)*.16*a;S.hp+=.35*a;for(let i=0;i<2;i++){S['af'+i]=mx(S['af'+i],Math.sin(t*15+i*2.6)*1.1+.5,a);S['aa'+i]=mx(S['aa'+i],1.0,a);S['ae'+i]=mx(S['ae'+i],.5,a)}}bd=.1;break;
      case'dive':{const sd=(v.dz*Math.cos(this.yaw)>=0?1:-1),i=sd>0?1:0;play(S,DIVE[i],t);if(t>.1&&t<.75)this.reach(v,Zs,sm((t-.1)/.1)*(1-sm((t-.6)/.15)),1.25);bd=.07;break}
      case'header':play(S,HEAD,t);bd=.07;lk=0;break;
      case'throw':play(S,THROW,t);bd=.08;break;
      case'punch':play(S,PUNCH,t);bd=.07;lk=.3;break;
      case'leap':play(S,LEAP[K],t);bd=.1;lk=.4;break;
      case'jumpkick':play(S,JUMPK[K],t);bd=.09;lk=.3;break;
      case'joy':key+=this.joy(v,time);bd=.25;lk=0;break;
      case'sad':key+=this.sad(v,time);bd=.45;lk=0;break;
      default:key='run';this.gait(v,time,dt,Zs);if(v.tp>0){/* wasit meniup peluit: tangan kiri di mulut, tangan kanan menunjuk ke atas depan */const w=sm(Math.min((1.5-v.tp)*7,v.tp*5));lk=0;S.aw0=w;S.ax0=.19;S.ay0=1.465;S.az0=.0;S.ap0=.5;S.g0=.8;S.af1=mx(S.af1,2.25,w);S.aa1=mx(S.aa1,.75,w);S.ae1=mx(S.ae1,.12,w);S.g1=.55;S.sp+=.08*w}if(v.gl){const w=.85,o=Math.sin(time*3+this.h1*9)*.14;for(let i=0;i<2;i++){const e=i?1:-1;S['af'+i]=mx(S['af'+i],.12,w);S['aa'+i]=mx(S['aa'+i],1.5+e*o,w);S['ae'+i]=mx(S['ae'+i],.12,w);S['g'+i]=0}S.roll+=o*.5;S.hp+=.15}
        if(v.jp>0){const j=sm(v.jp);S.lw0=S.lw1=1-sm(v.jp*2.2);S.y+=j*.36-Math.sin(PI*cl(v.jp*2.4,0,1))*.12;S.lf0=-.3;S.lk0=1.1;S.lf1=-.1;S.lk1=.8;S.sp+=j*.32;S.pit+=j*.2;for(let i=0;i<2;i++){S['af'+i]=mx(S['af'+i],1.3,j);S['aa'+i]=mx(S['aa'+i],.9,j)}}
        bd=/fall|dive/.test(this.from)?.42:this.from==='slide'?.38:/joy|sad/.test(this.from)?.45:/kick|punch|leap/.test(this.from)?.36:.3}
    if(v.hold&&st!=='throw'&&st!=='wind')this.reach(v,Zs,1,9);
    if(lk)this.look(v,dt,lk*(v.fight?0:1));
    this.solve();this.apply(key,bd,dt,snap)}
  // Kedua tangan meraih bola
  reach(v,Zs,w,max){const b=TK.eye;if(!b)return;const c=Math.cos(this.yaw),s=Math.sin(this.yaw),dx=(b[0]-v.x)/Zs,dz=(b[2]-v.z)/Zs,x=dx*c+dz*s,z=dz*c-dx*s,y=b[1]/Zs,S=this.S;if(Math.hypot(x-S.x,y-S.y,z-S.z)>max)return;for(let i=0;i<2;i++){const e=i?1:-1;S['aw'+i]=w;S['ax'+i]=x-.03;S['ay'+i]=y-(v.hold===2?.0:.03);S['az'+i]=z+e*.135;S['ap'+i]=.25;S['g'+i]=.18}}
  joy(v,time){const S=this.S,k=Math.floor(this.h1*4.99),a=time*6+this.h1*9;Object.assign(S,BASE);
    if(k===0){ // lompat sambil meninju langit
      const u=(a/(2*PI)%1+1)%1,j=u<.62?Math.sin(u/.62*PI):0,d=u<.62?0:Math.sin((u-.62)/.38*PI);S.y=.92+j*.4-d*.17;if(j>.02){S.lw0=S.lw1=1-sm(j*5);S.lf0=.35;S.lk0=1.3;S.lf1=-.25;S.lk1=.9}S.pit=.06*j-.2*d;S.sp=.14*j-.12*d;S.hp=.3;S.af1=2.6+.35*j-.9*d;S.aa1=.2;S.ae1=.35+.9*d;S.af0=.5+.7*j;S.aa0=.4;S.ae0=1.5;S.g0=S.g1=1}
    else if(k===1){ // joget
      const s=Math.sin(a),c=Math.cos(a*2);S.y=.855+c*.028;S.z=s*.085;S.roll=-s*.14;S.yaw=s*.32;S.sy=-s*.55;S.sr=s*.2;S.hr=-s*.14;S.hy=s*.2;S.pit=-.1;S.lz0=-.2;S.lz1=.2;S.lx0=S.lx1=.1;S.lp0=-Math.max(0,s)*.65;S.lp1=-Math.max(0,-s)*.65;S.af0=1.35+s*.45;S.af1=1.35-s*.45;S.aa0=S.aa1=.5;S.ae0=1.15-s*.35;S.ae1=1.15+s*.35;S.at0=S.at1=.55;S.g0=S.g1=.75}
    else if(k===2){ // berlutut, tangan terbuka ke langit
      const s=Math.sin(a*.7);S.lw0=S.lw1=0;S.y=.5;S.gd=0;S.pit=.16+s*.03;S.sp=.26;S.hp=.4;S.lf0=-.1;S.lf1=-.1;S.la0=S.la1=.2;S.lk0=S.lk1=1.62;S.ln0=S.ln1=-1.1;S.af0=S.af1=2.35+s*.12;S.aa0=S.aa1=.75;S.ae0=S.ae1=.25;S.g0=S.g1=0}
    else if(k===3){ // tepuk tangan di atas kepala
      const s=Math.abs(Math.sin(a*.75)),c=Math.sin(a*1.5);S.y=.905+Math.abs(c)*.02;S.z=Math.sin(a*.75)*.03;S.sp=.1;S.hp=.22;S.aw0=S.aw1=1;S.ax0=S.ax1=.16;S.ay0=S.ay1=1.93;S.az0=-.05-s*.24;S.az1=.05+s*.24;S.ap0=S.ap1=-.35;S.g0=S.g1=.05;S.lx0=.16;S.lx1=.02}
    else{ // ayun kepalan di pinggang lalu ke depan
      const s=Math.sin(a*1.1),p=Math.max(0,s);S.y=.86+p*.03;S.pit=-.12;S.sp=-.12+p*.16;S.lx0=.26;S.lx1=-.14;S.lp1=-.35;S.lz0=-.16;S.lz1=.16;S.af0=S.af1=.35+p*.85;S.aa0=S.aa1=.35;S.ae0=S.ae1=1.75-p*.3;S.g0=S.g1=1;S.hp=.1+p*.2}
    return k}
  sad(v,time){const S=this.S,k=Math.floor(this.h1*3.99),b=Math.sin(time*1.6+this.h1*9);Object.assign(S,BASE);
    if(k===0){S.pit=-.05;S.sp=-.16+b*.02;S.hp=-.42;for(let i=0;i<2;i++){const e=i?1:-1;S['aw'+i]=1;S['ax'+i]=.0;S['ay'+i]=1.79;S['az'+i]=e*.12;S['ap'+i]=-.9;S['g'+i]=.35}S.hy=b*.12}
    else if(k===1){S.y=.82;S.x=-.1;S.pit=-.72;S.sp=-.4+b*.03;S.hp=-.05;S.lx0=.12;S.lx1=.06;S.lz0=-.17;S.lz1=.17;for(let i=0;i<2;i++){const e=i?1:-1;S['aw'+i]=1;S['ax'+i]=.2;S['ay'+i]=.6;S['az'+i]=e*.17;S['ap'+i]=-.35;S['g'+i]=.55}}
    else if(k===2){S.hp=-.32;S.sp=-.12+b*.02;S.z=b*.012;for(let i=0;i<2;i++){const e=i?1:-1;S['aw'+i]=1;S['ax'+i]=.05;S['ay'+i]=1.0;S['az'+i]=e*.19;S['ap'+i]=-1.15;S['g'+i]=.7}S.hy=b*.25}
    else{S.lw0=S.lw1=0;S.y=.5;S.pit=-.12;S.sp=-.5+b*.03;S.hp=-.4;S.lf0=.0;S.lf1=.0;S.la0=S.la1=.14;S.lk0=S.lk1=1.72;S.ln0=S.ln1=-1.1;S.af0=S.af1=.75;S.aa0=S.aa1=.1;S.ae0=S.ae1=.35}
    return k}
  // ---------- berantem ----------
  fight(root,v,time,dt,Zs){
    const f=v.fight,S=this.S,m=f.mv&&TK.MOVES[f.mv],t=f.tm,first=this.yaw===null||Math.abs(f.x-this.lx)>2.2;if(first){this.reset();this.yaw=v.h;this.fk='';this.fy=0;this.ld=0;this.wk=0;this.dx=0}
    this.pq0=null;const dir=f.dir||1,baru=this.fk!==f.st+(f.mv||'')+(f.n||0);if(baru){this.fk=f.st+(f.mv||'')+(f.n||0);this.x0=first?f.x:this.lx;this.sil=f.mv==='jab'&&(f.jb||0)%2===1}
    this.lx=f.x;this.lz=v.z;
    // berbalik badan tanpa patah: mulai dan berhenti halus
    const dh=angd(v.h,this.yaw);if(dt>0){const n=Math.ceil(dt/.009),h=dt/n,o=26;for(let i=0;i<n;i++){this.yv+=(angd(v.h,this.yaw)*o*o-2*o*this.yv)*h;this.yaw+=this.yv*h}}
    this.vf=f.vx*dir;this.vs=0;this.af=this.as=0;this.sp=Math.abs(f.vx);this.ph=f.ph*1.7;
    root.position.set(f.x,f.y,v.z);root.rotation.set(0,-this.yaw,0);
    const E=Math.max(.55,Math.min(1.15,(v.od||1.1)/Zs)),oy=(v.oy||0)/Zs-f.y/Zs,k0=1-Math.exp(-dt*16),bk=f.st==='bk'||f.block&&f.st==='idle';this.cr+=((f.crouch&&(f.st==='idle'||f.st==='bk')?1:0)-this.cr)*k0;this.bk+=((bk?1:0)-this.bk)*k0;
    // badan meredam saat kaki mendarat
    if(this.fy>.05&&f.y<=0&&f.st!=='down')this.ld=1;this.fy=f.y;this.ld*=Math.exp(-dt*9);
    const h9=this.h1*6.28,by=Math.sin(time*6.3+f.t*2+h9),bg=Math.sin(time*2.1+h9)*.6+Math.sin(time*3.3+h9*2)*.4;
    Object.assign(S,GUARD);S.y+=by*.011-this.ld*.13;S.x+=bg*.028;S.z+=Math.sin(time*1.7+h9)*.012;S.pit-=this.ld*.16;S.sp+=by*.012-this.ld*.12;S.hp+=this.ld*.2;S.ax0+=by*.012;S.ay0+=Math.sin(time*6.3+h9+.9)*.014-this.ld*.1;S.ay1+=Math.sin(time*6.3+h9+1.4)*.014-this.ld*.1;S.yaw+=bg*.05;S.hy-=bg*.05;
    // langkah geser: telapak diam di tanah selama menapak, kaki tidak pernah menyilang
    const wt=f.st==='idle'&&f.y<=0?sm(Math.abs(f.vx)/1.6):0;this.wk+=(wt-this.wk)*(1-Math.exp(-dt*18));
    if(this.wk>.01){const w=this.wk,sg=this.vf<0?-1:1,A=.235;S.lx0-=.13*w;S.lx1+=.12*w;S.y-=.03*w;S.pit-=this.vf*.014*w;S.sp-=.05*w;
      for(let i=0;i<2;i++){const u=((f.ph/2.4/1.02+(i?(sg>0?.5:0):(sg>0?0:.5)))%1+1)%1,b=.46;let x,y=0;if(u<b)x=A*(1-2*u/b);else{const q=(u-b)/(1-b);x=-A+2*A*sm(q);y=Math.sin(q*PI)*.075}
        S['lx'+i]+=x*sg*w;S['ly'+i]=y*w;S['lp'+i]=S['lp'+i]*(1-w)+w*(i?-.3:0)-y*2*w*(sg>0?1:.3)}}
    if(this.cr>.01){const c=this.cr;S.y-=.31*c;S.pit-=.26*c;S.sp-=.16*c;S.hp+=.3*c;S.lx0+=.05*c;S.lx1-=.07*c;S.lp1-=.35*c;S.ay0-=.36*c;S.ay1-=.36*c}
    if(this.bk>.01){const c=this.bk;S.sp-=.2*c;S.x-=.05*c;S.ax0=mx(S.ax0,.3,c);S.ay0+=.09*c;S.az0=mx(S.az0,-.06,c);S.ax1=mx(S.ax1,.27,c);S.ay1+=.11*c;S.az1=mx(S.az1,.08,c);S.ap0=S.ap1=mx(.35,.6,c);S.hp-=.2*c;
      if(f.st==='bk'){const d=f.dur||.3,r=1-sm(t/d),j=cl((d-.2)/.1,.4,1.6);S.x-=.1*r*j;S.pit+=.14*r*j;S.sp+=.1*r*j;S.y-=.03*r*j;S.ax0-=.07*r*j;S.ax1-=.06*r*j;S.lp0+=.2*r*j}}
    let key=f.st,bd=.13;const D=cl((f.x-this.x0)*dir/Zs,-.5,.5);
    if(f.y>.02&&f.st==='idle'){key='air';bd=.12;const u=cl(-f.vy/7,-1,1),a=sm((u+1)/2);Object.assign(S,P({...FIST,lw0:0,lw1:0,y:.95,yaw:-.3,pit:-.12-.1*a,sp:-.2-.1*a,hp:.1*a,lf0:mx(1.2,.85,a),lk0:mx(1.6,.95,a),lf1:mx(.1,.45,a),lk1:mx(1.1,1.15,a),ln0:-.4+.3*a,ln1:-.5+.2*a,af0:mx(1.1,.7,a),aa0:mx(.45,.75,a),ae0:1.5,af1:mx(.6,.4,a),aa1:mx(.5,.8,a),ae1:1.5}))}
    if(f.st==='atk'&&m){key+=f.mv+(f.n||0);bd=.075;
      const T1=m.s,T2=m.s+m.a,T3=T2+m.r,w=sm(t/(T1*.75)),x=t<T1*.45?0:t<T2?sm((t-T1*.45)/(T1*.55+m.a*.25)):1-sm((t-T2)/m.r),I=(o,a)=>{for(const q in o)S[q]=mx(S[q],o[q],a)};
      const G0={...S},K=(...o)=>Object.assign({},G0,...o),kaki={lw1:0,lt1:0,ln1:0},/* lengan belakang terayun ke belakang sebagai penyeimbang */blk={aw1:0,af1:-.5,aa1:.6,at1:.2,ae1:.75};let putar=0,tatap=true;
      // W ancang-ancang, M tengah ayunan, H kena, F lanjutan ayunan, B menarik kembali
      const go=(l,W,M,H,F,B)=>{const Z=[[0,G0],[T1*.5,K(W)]];if(M)Z.push([T1*.8,K(M)]);Z.push([T1,K(H)],[T1+m.a*.6,K(H,F&&{x:mx(H.x??G0.x,F.x??G0.x,.35),yaw:mx(H.yaw??G0.yaw,F.yaw??G0.yaw,.35)})]);if(F)Z.push([T2+m.r*.18,K(H,F)]);Z.push([T2+m.r*.5,K(B)],[T3,G0]);rantai(S,Z,t,l)};
      switch(f.mv){
        case'jab':{
          // tubuh dari rekaman, dipadatkan ke waktu pukul di permainan; kepalan diarahkan ke lawan
          const id=this.sil?'cross':'jab',a=this.sil?.13:.1,b=this.sil?.29:.2,e=this.sil?.95:.72,q=t<T1?a+(b-a)*(t/T1):t<T2?b+(t-T1)*.6:b+m.a*.6+(e-b-m.a*.6)*(t-T2)/m.r,p=t<T1?Math.pow(t/T1,1.6):t<T2?1:1-sm((t-T2)/(m.r*.95));
          tambah(S,id,q,0,RK,this.sil?1.05:1.2);S.x+=(this.sil?.17:.14)*p;S.y-=.02*p;S.lx0+=.13*p;S.ly0=Math.sin(Math.min(1,t/T1)*PI)*.035;
          if(this.sil){I({ax1:E-.02,ay1:1.5+oy,az1:-.02,ap1:-.1,lp1:-.95,lo1:.15,ax0:.2,ay0:1.45,az0:-.12,g1:1},p);S.lz1-=.02*p}else I({ax0:E-.02,ay0:1.5+oy,az0:0,ap0:.1,ax1:.24,ay1:1.46,az1:.1},p);break}
        case'hook':go(.03,{x:-.05,y:.8,yaw:-.98,sy:-.5,sp:-.2,ax1:-.1,ay1:1.33,az1:.42,ap1:-.5,ax0:.36,ay0:1.46,lp1:-.2},{x:.08,yaw:-.1,sy:-.1,ax1:.42,ay1:1.5,az1:.44,ap1:-1.1,ax0:.24,lp1:-.8},{x:.2,y:.84,yaw:.55,sy:.5,pit:-.14,ax1:E-.04,ay1:1.5+oy,az1:.02,ap1:-1.15,ax0:.18,ay0:1.42,az0:-.14,lx0:.46,lp1:-1.0,lo1:.1},{x:.23,yaw:.85,sy:.72,sr:.12,pit:-.2,ax1:E*.66,ay1:1.42+oy*.5,az1:-.42,ap1:-1.0},{x:.12,yaw:.25,sy:.25,ax1:.3,ay1:1.36,az1:-.12,ap1:-.2,lx0:.4,lp1:-.8});break;
        case'kick':go(.035,{...kaki,x:.02,y:.88,yaw:-.15,pit:.04,sp:-.25,lf1:1.0,lk1:1.95,ln1:-.2,lx0:.14,lo0:.35},{...kaki,y:.91,yaw:.1,pit:.16,lf1:1.45,lk1:1.2,ln1:.1,lx0:.1,lo0:.6},{...kaki,x:.1,lf1:1.5,lk1:.06,ln1:.25,pit:.3,yaw:.38,sp:-.35,sy:-.3,y:.92,lx0:.1,lo0:.75,lp0:-.12,ax0:.3,ay0:1.4,az0:-.2,...blk},{...kaki,x:.13,yaw:.45,pit:.33,lf1:1.52,lk1:.02,ln1:.3,lx0:.1,...blk},{...kaki,x:.08,y:.88,yaw:.05,pit:.02,sp:-.2,lf1:1.0,lk1:1.55,lx0:.14,lo0:.4});break;
        case'round':putar=ez5(t/(T1+m.a*.5));go(.04,{...kaki,y:.82,pit:-.12,sp:-.22,lf1:.55,lk1:1.75,la1:.3,lx0:.06,lz0:-.02,ax0:.2,ay0:1.34,az0:-.16,ax1:.16,ay1:1.3,az1:.14},{...kaki,y:.9,roll:-.25,lf1:1.05,la1:.7,lk1:1.35,lx0:.05,lz0:0,lp0:-.35},{...kaki,lf1:1.3,la1:.75,lk1:.06,ln1:-.4,pit:.22,roll:-.42,x:.08,y:.93,lx0:.05,lz0:0,lp0:-.4,ax0:.25,ay0:1.42,az0:-.1,...blk},{...kaki,yaw:.3,sy:-.25,lf1:1.2,la1:.35,lk1:.3,roll:-.36,...blk,af1:-.7,aa1:.75},{...kaki,y:.86,yaw:.2,roll:-.1,lf1:.85,la1:.2,lk1:1.35,lx0:.1,lz0:-.05});break;
        case'upper':go(.03,{y:.62,x:.05,pit:-.34,yaw:-.85,sy:-.3,sp:-.25,aw1:0,af1:-.45,aa1:.3,at1:.1,ae1:1.55,ax1:.38,ay1:1.05,az1:.1,ap1:0,lp1:-.5},{y:.76,x:.12,pit:-.2,yaw:-.1,aw1:.35,af1:.35,aa1:.15,at1:.1,ae1:1.5,ax1:.42,ay1:1.12,az1:.08,ap1:0,lp1:-.9},{y:.97,x:.2,pit:.05,sp:.12,yaw:.42,sy:.35,ax1:E*.74,ay1:1.8+oy*.6,az1:0,ap1:.1,ax0:.12,ay0:1.25,az0:-.2,lp0:-.5,lp1:-1.05,lx1:-.12},{y:1.0,x:.2,pit:.14,sp:.24,yaw:.6,sy:.45,ax1:E*.55,ay1:2.05+oy*.6,az1:-.08,lp0:-.6,lp1:-1.1,lx1:-.1},{y:.86,x:.1,yaw:.1,sy:.1,sp:-.05,ax1:.34,ay1:1.55,az1:.02,lp1:-.8,lx1:-.18});break;
        case'sweep':go(.035,{...kaki,y:.5,pit:-.35,sp:-.3,yaw:-.4,lx0:.12,lf1:.1,lk1:1.9,la1:.55,ax0:.36,ay0:.62,az0:-.3,...blk,aw1:.4,af1:.1,ax1:.25,ay1:1.0,az1:.2},{...kaki,y:.44,pit:0,yaw:.1,lx0:.05,lp0:-.6,lf1:.95,la1:.6,lk1:.7,ax0:.16,ay0:.2,az0:-.42,...blk,af1:-.2,ax1:.2,ay1:.95,az1:.22},{...kaki,y:.42,pit:.15,yaw:.55,sy:-.4,lx0:.02,lp0:-.6,lf1:1.22,la1:.14,lk1:.05,ln1:-.1,ax0:0,ay0:.07,az0:-.42,...blk,aa1:.95,ax1:.2,ay1:.95,az1:.22},{...kaki,yaw:.85,la1:-.12,lk1:.12},{y:.55,pit:-.3,yaw:0,sp:-.25,lx0:.18,lx1:.12,lz1:.16,lp1:-.4,lw1:.75,lf1:.9,lk1:1.5,ax0:.25,ay0:.5,az0:-.3,ax1:.1,ay1:1,az1:.25});break;
        case'air':{key+='a';tatap=false;const a=sm(t/.09),z=f.y<=0?1:f.vy<0&&f.y<.75?sm((.75-f.y)/.7):0;Object.assign(S,P({...FIST,lw0:0,lw1:0,y:.98,yaw:.3*a,pit:mx(.05,.42,a),sp:-.4,sy:-.25*a,hp:-.35*a,lf1:mx(1.15,1.0,a),lk1:mx(1.9,.04,a),ln1:.2,lf0:.95,lk0:2.05,af0:.7,aa0:.9,ae0:.9,af1:mx(.3,-.55,a),aa1:.9,ae1:.6}));if(t>.12)I({pit:-.16,yaw:.05,hp:.05,lf1:.6,lk1:.7,ln1:0,lf0:.35,lk0:.9,af1:.1},z);break}
        case'flash':I({lw1:0,lf1:.9,lk1:1.9,y:.8,pit:-.25,af0:-.4,af1:-.6},w);tatap=false;I({lw0:0,lw1:0,y:1.04,yaw:.35,pit:.45,sp:-.4,sy:-.25,hp:-.35,lf1:1.4,lk1:.04,ln1:.2,lf0:.95,lk0:2.05,aw0:0,aw1:0,af0:.6,aa0:.9,ae0:.6,af1:-.7,aa1:.9,ae1:.4},x);break;
        case'ulti':putar=ez5(t/T1);tatap=false;I({y:.62,pit:-.35,sp:-.2,yaw:-.6,aw0:0,aw1:0,af0:.2,aa0:1.3,ae0:.3,af1:.2,aa1:1.3,ae1:.3},w*(1-x));I({lw0:0,lw1:0,y:1.14,yaw:.3,pit:.5,sp:-.4,sy:-.25,hp:-.35,lf1:1.5,lk1:.03,ln1:.2,lf0:1.0,lk0:2.1,aw0:0,aw1:0,af0:2.6,aa0:.5,ae0:.2,af1:-.8,aa1:.9,ae1:.3},x);break;
        case'grab':{const th=t>T2?sm((t-T2)/(m.r*.55))*(1-sm((t-T3+.1)/.1)):0;I({x:.2,yaw:-.05,pit:-.22,ax0:E*.86,ay0:1.4,az0:-.16,ax1:E*.86,ay1:1.36,az1:.16,ap0:.1,ap1:.1,g0:.6,g1:.6,lx0:.5,lp1:-.8},Math.max(x,th));I({yaw:.9,sy:.55,pit:-.4,y:.76,ax0:.25,ay0:.95,az0:-.45,ax1:.4,ay1:.9,az1:-.35},th);break}
        case'sandal':go(.035,{x:-.08,y:.84,yaw:-1.05,sy:-.5,pit:.12,ax1:-.34,ay1:1.7,az1:.34,ap1:-.3,ax0:.52,ay0:1.5,az0:-.1,lx0:.42,ly0:.1,lp0:.25},{x:.06,yaw:-.2,sy:-.2,ax1:.1,ay1:1.86,az1:.24,lx0:.5},{x:.18,yaw:.5,sy:.5,pit:-.28,ax1:.74,ay1:1.45,az1:-.04,ap1:0,ax0:.08,ay0:1.18,az0:-.3,lx0:.52,lp1:-1.0,g1:.1},{x:.22,yaw:.8,sy:.7,pit:-.42,sp:-.35,ax1:.6,ay1:1.0,az1:-.18,lx0:.52,lp1:-1.05,g1:.2},{x:.12,yaw:.2,sy:.2,ax1:.35,ay1:1.2,az1:0,lx0:.44,lp1:-.8});break;
        case'rush':{const g=time*21,q=Math.max(w,t<T2?1:x);I({y:.74,pit:-.95,sp:-.3,hp:.55,yaw:0,sy:0,hy:0,aw0:0,aw1:0,af0:-.5,af1:-.5,aa0:.5,aa1:.5,ae0:1.5,ae1:1.5},q);tatap=false;if(t>T1*.5&&t<T2)for(let i=0;i<2;i++){const a=g+i*PI,s=Math.sin(a);S['lx'+i]=.02+Math.cos(a)*.42;S['ly'+i]=Math.max(0,s)*.3;S['lp'+i]=-Math.max(0,-Math.cos(a))*.9;S['lz'+i]=(i?1:-1)*.09}break}}
      // kepala tetap menatap lawan walau badan berputar
      if(putar){root.rotation.y=-this.yaw-2*PI*putar;if(putar<.98){S.hy=putar>.45?.75*Math.sin((putar-.45)/.55*PI):0}}
      else if(tatap)S.hy=mx(S.hy,cl(.02-S.yaw-S.sy,-1.15,1.15),Math.min(1,t/.05));
      // kaki belakang tertinggal di tempatnya saat badan maju, lalu menyusul
      if(!m.dash&&f.mv!=='air'&&S.lw1>.9&&D>0){const c=t<T2?1:1-sm((t-T2)/m.r);S.lx1-=Math.min(.26,D)*c;S.lp1-=Math.min(.26,D)*c;if(t>T2)S.ly1+=Math.sin(sm((t-T2)/m.r)*PI)*.035*Math.min(1,D*6)}}
    if(f.st==='hit'){key+=f.n||0;bd=.045;const d=f.dur||.3,k=1-sm(t/d),lo=f.lo,h=f.kena,j=Math.sin(Math.min(1,(t+.03)/.07)*PI/2)*(1-sm((t-.07)/(d-.07)));
      if(lo){Object.assign(S,P({...FIST,y:.84-.06*k,x:-.1*k,pit:-.25-.45*k,sp:-.2-.35*k,hp:.1,lx0:.24,lx1:-.2,lp1:-.3,af0:.5,ae0:1.4,aa0:.2,af1:.5,ae1:1.5,aa1:.2}))}
      else{const c=h==='kick'||h==='air'||h==='flash',id=c?'hitC':'hitH',L=R[id].hp.length-1,q=Math.min(L/30,t*(L/30)/d);tambah(S,id,q,L/30,RK,h==='jab'?1:1.35);
        S.ax0=mx(S.ax0,.28,j);S.ay0-=.24*j;S.az0-=.18*j;S.ax1=mx(S.ax1,.02,j);S.ay1-=.28*j;S.az1+=.18*j;
        if(h==='hook'||h==='sandal'){S.x-=.12*j;S.z+=.07*j;S.yaw-=.4*j;S.sy-=.5*j;S.hy-=.75*j;S.hr+=.3*j;S.roll+=.12*j;S.y-=.05*j;S.ax0+=.08*j;S.az0+=.24*j}
        else if(c){S.x-=.2*j;S.y-=.07*j;S.pit-=.3*j;S.sp-=.6*j;S.hp+=.1*j;S.ax0=mx(S.ax0,.22,j);S.ay0-=.12*j;S.az0+=.2*j;S.ax1=mx(S.ax1,.2,j);S.ay1-=.06*j;S.az1-=.24*j;S.lp0+=.2*j}
        else{const e=h==='jab'?.75:1.1;S.x-=.13*j*e;S.pit+=.2*j*e;S.sp+=.16*j*e;S.hp+=.3*j*e;S.yaw+=.28*j*e;S.sy+=.2*j*e;S.lp0+=.25*j*e}
        // terdorong mundur: kaki belakang melangkah dulu, kaki depan menyusul
        const B=Math.max(0,-D);if(B>.02){const a=sm(t/(d*.42)),b=sm((t-d*.4)/(d*.55));S.lx1+=B*(1-a);S.ly1+=Math.sin(a*PI)*.07;S.lx0+=B*(1-b);S.ly0+=Math.sin(b*PI)*.05;S.lp0+=.12*Math.sin(b*PI)}}}
    if(f.st==='stag'){key='stag';bd=.2;const a=time*5;Object.assign(S,P({y:.86,x:Math.cos(a)*.05,z:Math.sin(a*.8)*.09,pit:-.1+Math.cos(a)*.12,roll:Math.sin(a*.8)*.14,sp:-.25,sr:Math.sin(a*.8+1)*.16,hp:-.25+Math.sin(a*1.3)*.2,hr:Math.cos(a)*.25,lx0:.2,lx1:-.12,lz0:-.18,lz1:.18,af0:.15+Math.sin(a)*.2,af1:.1-Math.sin(a)*.2,aa0:.3,aa1:.35,ae0:.35,ae1:.3,g0:.2,g1:.2}))}
    if(f.st==='down'){const h=f.kena,hv=h&&TK.MOVES[h].kd;
      // tumbang oleh pukulan ringan: lutut melemas lalu rebah, dari rekaman
      if(f.hp<=0&&!hv&&(baru?this.fy<.05:this.lem)){this.lem=true;key='lemas';bd=.12;root.position.y=0;for(const k in R.death)if(k in S)S[k]=ri('death',k,t);S.lw0=S.lw1=S.aw0=S.aw1=0;S.gd=0;S.g0=S.g1=.4;S.hp*=.8;this.pq0=(this.pqx=this.pqx||new Q()).set(ri('death','q0',t),ri('death','q1',t),ri('death','q2',t),ri('death','q3',t)).normalize()}
      else{this.lem=false;key='down';bd=.075;const up=f.hp>0&&f.y<=0;
        if(f.y>0){this.fl=t;if(baru)this.vy0=Math.max(2,f.vy);const u=cl(t*24/(2*this.vy0),0,1),A=h==='upper'||h==='ulti',B=h==='sweep';
          // melayang: kepala dan pinggul terlempar dulu, tangan dan kaki tertinggal
          play(S,A?UDARA[0]:B?UDARA[1]:UDARA[2],u)}
        else{const s=t-(this.fl||0),T=Math.max(.5,f.dur-(this.fl||0)),am=cl((this.vy0||3)/7.5,.4,1),pn=s<.34?Math.sin(Math.min(1,s/.34)*PI)*.075*am:0;if(up&&s>T-.42){key='bangun';bd=.14;play(S,[[0,FBL],[.18,FBS],[.42,P(CROUCH)]],s-T+.42);const q=s-T+.42;S.lw0=S.lw1=sm((q-.15)/.17);S.lx0=mx(.5,.16,sm((q-.15)/.27));S.lx1=mx(.38,-.14,sm((q-.15)/.27))}else{play(S,[[0,FB0[2][1]],[.12,FB0[3][1]],[.3,FBL]],s);S.y+=pn;S.lf0+=pn*3;S.lf1+=pn*2.4;S.hp-=pn*3}}}}
    else{this.fl=0;this.lem=false}
    if(f.st==='win'){key='win';bd=.3;this.joy(v,time)}
    // getar sekejap selama gambar berhenti saat pukulan masuk
    if(v.gt>0&&(f.st==='hit'||f.st==='down'||f.st==='bk')&&f.tm<.02)root.position.x+=Math.sin(time*95)*v.gt;
    this.solve();this.apply(key,bd,dt,first)}
}
// Terlempar: uppercut dan ultimate, sapuan, lalu jurus keras lainnya
const LY={...lay},UDARA=[
  [[0,P({...LY,y:.98,pit:.25,sp:.3,hp:.6,lf0:.1,lk0:.35,lf1:-.15,lk1:.5,ln0:-.6,ln1:-.6,af0:.5,aa0:.7,ae0:.6,af1:.4,aa1:.8,ae1:.6})],[.4,P({...LY,y:.95,pit:.85,sp:.32,hp:.45,lf0:.35,lk0:.5,lf1:.05,lk1:.7,ln0:-.5,ln1:-.5,af0:1.5,aa0:.8,ae0:.35,af1:1.3,aa1:.95,ae1:.4})],[.78,P({...LY,y:.6,pit:1.4,sp:0,hp:.05,lf0:.8,lk0:.6,la0:.12,lf1:.5,lk1:.95,la1:.15,af0:1.3,aa0:1.2,ae0:.35,af1:1.1,aa1:1.3,ae1:.4})],[1,P({...FB0[2][1]})]],
  [[0,P({...LY,y:.84,pit:.1,sp:-.3,hp:.2,lf0:.7,lk0:.25,lf1:.55,lk1:.3,af0:.8,aa0:.8,ae0:.6,af1:.7,aa1:.9,ae1:.6})],[.45,P({...LY,y:.6,pit:.85,sp:-.4,hp:.1,lf0:1.05,lk0:.2,lf1:.9,lk1:.35,la0:.1,la1:.12,af0:-.3,aa0:1.0,ae0:.4,af1:-.4,aa1:1.05,ae1:.4})],[1,P({...FB0[2][1]})]],
  [[0,P({...LY,y:.92,pit:.3,sp:.18,hp:.4,lf0:.4,lk0:.5,lf1:.1,lk1:.8,af0:.7,aa0:.8,ae0:.5,af1:.6,aa1:.9,ae1:.6})],[.45,P({...LY,y:.75,pit:.95,sp:-.15,hp:0,lf0:.75,lk0:.5,lf1:.4,lk1:.9,la0:.1,la1:.15,af0:1.2,aa0:1.15,ae0:.4,af1:1.0,aa1:1.2,ae1:.5})],[1,P({...FB0[2][1]})]]];

TK.Rig=Rig;
}
