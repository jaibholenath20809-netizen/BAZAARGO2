// App aur admin dono ka saanjha data layer. Firebase ho to cloud, warna demo (sirf is browser mein).
const $=i=>document.getElementById(i);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const rs=n=>'₹'+Number(n||0).toLocaleString('en-IN');
const PRE=window.STORE_PREFIX||'bg:';
const load=(k,d)=>{try{return JSON.parse(localStorage.getItem(PRE+k))??d}catch(e){return d}};
const keep=(k,v)=>{try{localStorage.setItem(PRE+k,JSON.stringify(v))}catch(e){}};
const P={
 home:'<path d="M3 11l9-8 9 8M5 9.5V21h5v-6h4v6h5V9.5"/>',grid:'<path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z"/>',
 user:'<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4.5 4-6 8-6s7 1.500 8 6"/>',cart:'<path d="M3 4h2l2.5 11h10L20 7H6"/><circle cx="9" cy="20" r="1.3"/><circle cx="17" cy="20" r="1.3"/>',
 bell:'<path d="M6 16V10a6 6 0 0112 0v6l2 2H4zM10 21h4"/>',search:'<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
 back:'<path d="M19 12H5M11 6l-6 6 6 6"/>',next:'<path d="M9 6l6 6-6 6"/>',heart:'<path d="M12 20S3.500 15 3.500 9A4.500 4.500 0 0112 6.500 4.500 4.500 0 0120.500 9c0 6-8.500 11-8.500 11z"/>',
 box:'<path d="M12 3l9 4.500v9L12 21l-9-4.500v-9zM3 7.500l9 4.500 9-4.500M12 12v9"/>',pin:'<path d="M12 21s7-6 7-11.500a7 7 0 00-14 0C5 15 12 21 12 21z"/><circle cx="12" cy="9.500" r="2.5"/>',
 help:'<circle cx="12" cy="12" r="9"/><path d="M9.500 9.500a2.500 2.500 0 115 0c0 1.800-2.500 2-2.500 4M12 17v.1"/>',
 sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.500 1.500M17.500 17.500L19 19M19 5l-1.500 1.500M6.500 17.500L5 19"/>',
 moon:'<path d="M20 14.500A8.500 8.500 0 019.500 4 8.500 8.500 0 1020 14.500z"/>',mail:'<path d="M3 5h18v14H3zM3 7l9 6 9-6"/>',
 check:'<path d="M5 13l4 4L19 7"/>',out:'<path d="M9 4H4v16h5M15 8l4 4-4 4M19 12H9"/>',
 tag:'<path d="M3 3h8l10 10-8 8L3 11z"/><circle cx="7.500" cy="7.500" r="1.3"/>',users:'<circle cx="9" cy="8" r="3.5"/><path d="M2 20c.5-4 3-6 7-6s6.500 2 7 6M16 5a3.500 3.500 0 010 6.500M18 14c2.500.5 4 2.500 4 6"/>'};
const icon=n=>`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${P[n]}</svg>`;
const LOGO=window.FB_APP?'../img/icon-192.png':'img/icon-192.png';
// App ke apne popup: har ek par logo
function toast(t,ms){$('toast')?.remove();const d=document.createElement('div'),time=ms||Math.min(9000,2400+t.length*30);d.id='toast';d.role='status';
 d.innerHTML=`<img src="${LOGO}" alt=""><div><b>BazaarGo</b><span>${esc(t)}</span></div><em style="animation-duration:${time}ms"></em>`;document.body.append(d);
 setTimeout(()=>{d.classList.add('out');setTimeout(()=>d.remove(),250)},time)}
let closeModal=null;
function confirmBox(title,msg,ok='Haan',no='Nahi'){closeModal?.(false);return new Promise(done=>{const d=document.createElement('div'),last=document.activeElement;d.className='modal';
 d.innerHTML=`<div class="dialog" role="dialog" aria-modal="true" aria-label="${esc(title)}"><img src="${LOGO}" alt=""><h2>${esc(title)}</h2><p class="mute">${esc(msg)}</p><div><button class="btn ghost" data-no>${esc(no)}</button><button class="btn" data-yes>${esc(ok)}</button></div></div>`;
 closeModal=v=>{closeModal=null;d.classList.add('out');setTimeout(()=>d.remove(),220);last?.focus?.();done(v)};
 d.onclick=e=>{e.stopPropagation();if(e.target.closest('[data-yes]'))closeModal?.(true);else if(e.target===d||e.target.closest('[data-no]'))closeModal?.(false)};
 d.onkeydown=e=>{if(e.key==='Escape')closeModal?.(false)};document.body.append(d);d.querySelector('[data-yes]').focus()})}
// Button dabane par ripple
addEventListener('pointerdown',e=>{const b=e.target.closest('button,.btn,a.tile,a.menu,a.item,a.stat,.tabs a,nav a,.hbtn,.opt,summary');if(!b||b.disabled)return;
 const r=b.getBoundingClientRect(),w=document.createElement('span'),dot=document.createElement('i'),z=Math.max(r.width,r.height)*2.2;w.className='ripple';
 w.style.cssText=`left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;border-radius:${getComputedStyle(b).borderRadius}`;
 dot.style.cssText=`width:${z}px;height:${z}px;left:${e.clientX-r.left-z/2}px;top:${e.clientY-r.top-z/2}px`;w.append(dot);document.body.append(w);setTimeout(()=>w.remove(),550)});
addEventListener('scroll',()=>document.querySelectorAll('.ripple').forEach(x=>x.remove()),{passive:true,capture:true});
let theme=load('theme','light');
function setTheme(t){theme=t;keep('theme',t);document.documentElement.dataset.theme=t;document.querySelector('meta[name=theme-color]')?.setAttribute('content',t==='dark'?'#101b35':'#0b63e5')}
setTheme(theme);
const themeSwitch=()=>`<div class="seg" role="group" aria-label="Theme">${[['light','sun','Light'],['dark','moon','Dark']].map(x=>`<button data-a="theme" data-v="${x[0]}" class="${theme===x[0]?'on':''}" aria-pressed="${theme===x[0]}">${icon(x[1])}${x[2]}</button>`).join('')}</div>`;

const FLOW=['Order placed','Packed','Shipped','Out for delivery','Delivered'];
const IDKEY={products:'id',banners:'id',notes:'nid',staff:'mail',orders:'oid',help:'hid'};
const SEED=[['📱','Smartphone 5G',12999,'Mobiles'],['🎧','Wireless Headphones',1499,'Electronics'],['👟','Running Shoes',999,'Fashion','7,8,9,10'],['⌚','Smart Watch',2199,'Electronics'],['💻','Laptop 15 inch',42990,'Electronics'],['🎒','College Backpack',699,'Fashion'],['👕','Cotton T-Shirt',349,'Fashion','S,M,L,XL'],['🍳','Non-stick Pan',549,'Home']]
 .map((a,i)=>({id:i+1,e:a[0],name:a[1],price:a[2],mrp:Math.round(a[2]*1.6),cat:a[3],sizes:a[4]||'',details:'Sample product. Admin panel se apne product daalein.',warranty:'1 saal',days:7,cash:5}));
const LIVE=!!window.firebase;
const S={products:LIVE?[]:load('products',SEED),banners:LIVE?[]:load('banners',[{id:1,t:'Year end sale: aaj ki deals dekhein'}]),
 notes:LIVE?[]:load('notes',[{nid:1,t:'Sale shuru!',m:'Headphones ka offer dekhein',id:2}]),orders:LIVE?[]:load('orders',[]),staff:load('staff',[]),help:load('help',[]),users:load('users',[])};
let FB=null,DB=null;
if(LIVE){const app=window.FB_APP?firebase.initializeApp(firebaseConfig,FB_APP):firebase.initializeApp(firebaseConfig);FB=app.auth?app.auth():firebase.auth();DB=app.firestore?app.firestore():firebase.firestore()}
const fail=e=>toast('Cloud error: '+(e.code||e.message));
const clean=x=>JSON.parse(JSON.stringify(x));
function sortCol(c){if(c==='orders')S.orders.sort((a,b)=>b.oid-a.oid);if(c==='notes')S.notes.sort((a,b)=>b.nid-a.nid)}
function put(c,obj){const k=IDKEY[c],i=S[c].findIndex(x=>x[k]===obj[k]);i<0?S[c].unshift(obj):S[c][i]=obj;sortCol(c);
 if(!LIVE){keep(c,S[c]);return Promise.resolve()}return DB.collection(c).doc(String(obj[k])).set(clean(obj)).catch(fail)}
function del(c,id){const k=IDKEY[c];S[c]=S[c].filter(x=>String(x[k])!==String(id));
 if(!LIVE){keep(c,S[c]);return}DB.collection(c).doc(String(id)).delete().catch(fail)}
const watch=(q,c,done)=>q.onSnapshot(s=>{S[c]=s.docs.map(d=>d.data());sortCol(c);done()},fail);
// Type karte waqt screen dobara nahi banti
const typing=()=>['INPUT','TEXTAREA','SELECT'].includes(document.activeElement?.tagName)&&!['radio','checkbox'].includes(document.activeElement.type);
const prod=id=>S.products.find(p=>String(p.id)===String(id));
const mrp=p=>Number(p.mrp||p.price);
const off=p=>mrp(p)>p.price?Math.round(100-p.price/mrp(p)*100):0;
const pic=(p,c='')=>`<div class="pic ${c}">${p?.img?`<img src="${esc(p.img)}" alt="">`:esc(p?.e||'📦')}</div>`;
function shrink(f,max=500){return new Promise((ok,no)=>{const i=new Image();i.onload=()=>{const c=document.createElement('canvas'),s=Math.min(1,max/Math.max(i.width,i.height));c.width=i.width*s;c.height=i.height*s;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(i,0,0,c.width,c.height);URL.revokeObjectURL(i.src);ok(c.toDataURL('image/jpeg',.75))};i.onerror=no;i.src=URL.createObjectURL(f)})}
