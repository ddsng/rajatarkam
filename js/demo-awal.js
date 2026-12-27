// Demo berdiri sendiri: simpanan hanya di memori, jadi setelan dan progres Challenge di game asli tidak tersentuh.
{const d={tarkam:JSON.stringify({mode:0,np:3,min:1,lv:1,cam:1,t0:0,t1:1,mute:0,getar:0,v:2})};
Object.defineProperty(window,'localStorage',{configurable:true,value:{getItem:k=>k in d?d[k]:null,setItem:(k,v)=>{d[k]=String(v)},removeItem:k=>{delete d[k]}}})}
