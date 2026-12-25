// Customer app
let cart=load('cart',[]),wish=load('wish',[]),addresses=load('addresses',[]),reviews=load('reviews',{}),wallet=0;
let q='',cat='All',sort='new',coupon='',picked=0,pay='Cash on Delivery',sizes={},colors={},guest=load('guest',false),bill=false,ready=!LIVE;
const CATS=[['All','🛍️'],['Mobiles','📱'],['Fashion','👕'],['Electronics','🎧'],['Home','🏠']];
const OFFERS={SAVE10:t=>Math.round(t*.1),FLAT50:t=>t>=499?50:0};
function mine(k,v){keep(k,v);if(LIVE&&FB.currentUser)DB.collection('users').doc(FB.currentUser.uid).set({[k]:v},{merge:true}).catch(fail)}
const count=id=>cart.filter(x=>x===id).length;
const lines=()=>[...new Set(cart)].map(id=>({p:prod(id),n:count(id)})).filter(x=>x.p);
const total=()=>lines().reduce((s,x)=>s+x.p.price*x.n,0);
const discount=()=>coupon?OFFERS[coupon](total()):0;
const myOrders=()=>me?S.orders.filter(o=>o.by===me.email):[];

const card=p=>`<a class="tile" href="#p${p.id}">${pic(p)}<span class="name">${esc(p.name)}</span><span>${off(p)?`<span class="ok">${off(p)}% off</span> <s class="mute">${rs(mrp(p))}</s>`:''}</span><b>${rs(p.price)}</b></a>`;
const grid=l=>l.length?`<div class="grid">${l.map(card).join('')}</div>`:empty('search','Koi product nahi mila','Dusra naam ya category try karein','home','Sab products dekhein');
const empty=(i,h,p,to,btn)=>`<div class="empty">${icon(i)}<h2>${h}</h2><p class="mute">${p}</p><a class="btn" href="#${to}">${btn}</a></div>`;
const topBar=(title,extra='')=>`<header class="top"><div class="bar"><button data-a="back" aria-label="Wapas">${icon('back')}</button><h2 class="grow">${title}</h2>${extra}</div></header>`;
const cartBtn=()=>`<a href="#cart" class="hbtn" aria-label="Cart">${icon('cart')}${cart.length?`<i>${cart.length}</i>`:''}</a>`;
const nav=h=>`<nav class="tabs">${[['home','home','Home'],['cats','grid','Categories'],['account','user','Account'],['cart','cart','Cart']].map(x=>`<a href="#${x[0]}" class="${h===x[0]?'on':''}">${icon(x[1])}${x[0]==='cart'&&cart.length?`<i>${cart.length}</i>`:''}<span>${T(x[2])}</span></a>`).join('')}</nav>`;
const searchHead=()=>`<header class="top"><div class="bar"><a href="#home" class="logo"><img src="img/icon-192.png" alt=""><span>Bazaar<b>Go</b></span></a><span class="grow"></span><a href="#notes" class="hbtn" aria-label="${T('Notifications')}">${icon('bell')}${S.notes.length?`<i>${S.notes.length}</i>`:''}</a>${cartBtn()}</div><label class="search">${icon('search')}<input id="q" type="search" placeholder="${T('Search for products')}" value="${esc(q)}" aria-label="${T('Search for products')}"></label></header>`;
function results(){let l=S.products.filter(p=>(cat==='All'||p.cat===cat)&&p.name.toLowerCase().includes(q.toLowerCase()));
 if(sort==='low')l.sort((a,b)=>a.price-b.price);if(sort==='high')l.sort((a,b)=>b.price-a.price);return grid(l)}
const catStrip=()=>`<div class="cats card">${CATS.map(c=>`<button data-a="cat" data-v="${c[0]}" class="${cat===c[0]?'on':''}"><span>${c[1]}</span>${c[0]}</button>`).join('')}</div>`;
const sortBar=t=>`<div class="between sortbar"><h2>${t}</h2><select id="sort" aria-label="Sort">${[['new','Naye pehle'],['low','Sasta pehle'],['high','Mehenga pehle']].map(o=>`<option value="${o[0]}" ${sort===o[0]?'selected':''}>${o[1]}</option>`).join('')}</select></div>`;

const V={
 home:()=>searchHead()+catStrip()+`<div id="deals">${!q&&S.banners.length?`<div class="banners">${S.banners.map((b,i)=>`<div class="banner b${i%3}">${b.img?`<img src="${esc(b.img)}" alt="">`:''}<strong>${esc(b.t)}</strong></div>`).join('')}</div>`:''}</div><section class="card">${sortBar(q?'Search results':'Aapke liye')}<div id="results">${results()}</div></section>`,
 cats:()=>topBar(T('Categories'),cartBtn())+catStrip()+`<section class="card">${sortBar(cat)}<div id="results">${results()}</div></section>`,
 product(id){const p=prod(id);if(!p)return topBar('Product')+empty('box','Product nahi mila','Shayad hata diya gaya hai','home','Home par jayein');
  const imgs=[p.img,...p.imgs||[]].filter(Boolean),sz=String(p.sizes||'').split(',').filter(Boolean),cl=String(p.colors||'').split(',').filter(Boolean),gone=p.stock!==undefined&&p.stock!==''&&Number(p.stock)<=count(p.id),r=reviews[p.id]||[];
  return topBar('',cartBtn())+`<div class="card photo">${imgs.length>1?`<div class="gallery">${imgs.map(s=>`<img src="${esc(s)}" alt="">`).join('')}</div>`:pic(p,'big')}<button class="heart ${wish.includes(p.id)?'on':''}" data-a="heart" data-v="${p.id}" aria-label="Wishlist" aria-pressed="${wish.includes(p.id)}">${icon('heart')}</button></div>
  <div class="card"><h1>${esc(p.name)}</h1><p class="price">${off(p)?`<span class="ok">${off(p)}% off</span> <s class="mute">${rs(mrp(p))}</s> `:''}<b>${rs(p.price)}</b></p>${p.cash?`<p class="ok">${rs(Math.round(p.price*p.cash/100))} cashback</p>`:''}${gone?'<p class="bad">Out of stock</p>':''}</div>
  ${[['Size',sz,sizes],['Colour',cl,colors]].map(([t,l,m])=>l.length?`<div class="card"><h3>${t}</h3><div class="chips">${l.map(x=>`<button class="chip ${m[p.id]===x?'on':''}" data-a="pick" data-k="${t}" data-id="${p.id}" data-v="${esc(x)}">${esc(x)}</button>`).join('')}</div></div>`:'').join('')}
  <div class="card stack"><div class="row">${icon('box')}<span>Delivery <b>${new Date(Date.now()+4*864e5).toLocaleDateString('en-IN',{weekday:'short',day:'numeric',month:'short'})}</b> tak</span></div><div class="row">${icon('check')}<span>${esc(p.days||7)} din return, Cash on Delivery</span></div><div class="row">${icon('tag')}<span>Warranty: ${esc(p.warranty||'Nahi')}</span></div></div>
  <div class="card"><h2>Product details</h2><p>${esc(p.details||'')}</p></div>
  <div class="card"><h2>Ratings aur reviews ${r.length?`<span class="stars">★ ${(r.reduce((s,x)=>s+x.n,0)/r.length).toFixed(1)}</span>`:''}</h2>${r.map(x=>`<p><span class="stars">${'★'.repeat(x.n)}</span> <b>${esc(x.by)}</b><br>${esc(x.t)}</p>`).join('')}<form data-f="review" data-id="${p.id}" class="stack"><select name="n" aria-label="Stars">${[5,4,3,2,1].map(n=>`<option value="${n}">${n} star</option>`).join('')}</select><input name="t" placeholder="Apna review likhein" required><button class="btn ghost">Review dein</button></form></div>
  <section class="card"><h2>Milte-julte products</h2>${grid(S.products.filter(x=>x!==p).sort((a,b)=>(b.cat===p.cat)-(a.cat===p.cat)).slice(0,4))}</section>
  <div class="buy"><button class="btn ghost" data-a="add" data-v="${p.id}" ${gone?'disabled':''}>${T('Add to cart')}</button><button class="btn sun" data-a="buy" data-v="${p.id}" ${gone&&!count(p.id)?'disabled':''}>${T('Buy now')}</button></div>`},
 cart(){const l=lines(),full=l.reduce((s,x)=>s+Math.max(mrp(x.p),x.p.price)*x.n,0);
  if(!l.length)return topBar(T('Cart'))+empty('cart','Cart khali hai','Pasand ki cheezein yahan jodein','home','Shopping karein');
  return topBar(T('Cart'))+l.map(({p,n})=>`<div class="card"><div class="row">${pic(p,'thumb')}<div class="grow"><a class="title" href="#p${p.id}">${esc(p.name)}</a><div class="mute">${[sizes[p.id]&&'Size '+esc(sizes[p.id]),colors[p.id]&&esc(colors[p.id])].filter(Boolean).join(', ')}</div><b>${rs(p.price)}</b></div></div><div class="between"><div class="qty"><button data-a="qty" data-v="${p.id}" data-d="-1" aria-label="Kam karein">−</button><b>${n}</b><button data-a="qty" data-v="${p.id}" data-d="1" aria-label="Badhayein">+</button></div><button class="link" data-a="remove" data-v="${p.id}">Remove</button></div></div>`).join('')+priceBox(full)+`<div class="buy"><div><b class="big">${rs(total()-discount())}</b><small class="ok">${rs(full-total())} ki bachat</small></div><button class="btn sun" data-a="checkout">Order karein</button></div>`},
 address:()=>topBar('Delivery address')+steps(0)+addrList(true)+addrForm()+(addresses.length?'<div class="buy"><button class="btn sun wide" data-a="toPay">Yahan deliver karein</button></div>':''),
 payment(){if(!lines().length)return V.cart();if(!addresses.length)return V.address();
  return topBar('Payment')+steps(1)+`<div class="card stack"><h2>Payment ka tareeka</h2>${['Cash on Delivery','Online (UPI)'].map(m=>`<label class="opt"><input type="radio" name="pay" ${m===pay?'checked':''}>${m}</label>`).join('')}</div>
  <div class="card"><h3>Coupon</h3><p class="mute">SAVE10 ya FLAT50 (₹499+)</p><form data-f="coupon" class="row"><input name="c" value="${coupon}" placeholder="Code" aria-label="Coupon code"><button class="btn ghost">Lagayein</button></form></div>`+priceBox()+`<div class="buy"><div><b class="big">${rs(total()-discount())}</b></div><button class="btn sun" data-a="place">${T('Place order')}</button></div>`},
 success:()=>`<div class="empty done">${confetti()}<span class="tick">${icon('check')}</span><h1>Order place ho gaya!</h1><p class="mute">${!LIVE?'Preview order hai, koi payment nahi hua.':pay==='Online (UPI)'?'Payment ho gaya.':'Payment delivery par cash se karein.'}</p><a class="btn" href="#orders">Order track karein</a><p><a class="link" href="#home">Aur shopping karein</a></p></div>`,
 orders(){const l=myOrders();return topBar(T('My orders'))+(l.length?l.map(o=>`<a class="card row item" href="#o${o.oid}">${pic(o,'thumb')}<span class="grow"><b>${esc(o.name)}</b><br>${badge(o.status)}<br><small class="mute">${esc(o.date)}, ${rs(o.total)}</small></span>${icon('next')}</a>`).join(''):empty('box','Abhi koi order nahi','Pehla order yahan dikhega','home','Shopping karein'))},
 order(id){const o=myOrders().find(x=>String(x.oid)===id);if(!o)return V.orders();const at=FLOW.indexOf(o.status);
  const next=o.status==='Order placed'?['Cancelled','Order cancel karein']:o.status==='Delivered'?['Return requested','Return karein']:o.status==='Return requested'?['Delivered','Return cancel karein']:null;
  return topBar('Order details')+`<div class="card row">${pic(o,'thumb')}<span class="grow"><b>${esc(o.name)}</b><br><small class="mute">${o.size?'Size '+esc(o.size)+', ':''}Qty ${o.count}<br>Order #BG${o.oid}</small></span></div>
  <div class="card">${at>=0?`<ol class="track">${FLOW.map((s,i)=>`<li class="${i<=at?'on':''}">${s}</li>`).join('')}</ol>`:badge(o.status)}${next?`<button class="btn danger wide" data-a="status" data-v="${o.oid}" data-s="${next[0]}">${next[1]}</button>`:''}</div>
  <div class="card"><h3>Rate karein</h3>${[1,2,3,4,5].map(n=>`<button class="star" data-a="rate" data-v="${o.oid}" data-n="${n}" aria-label="${n} star">${n<=o.stars?'★':'☆'}</button>`).join('')}</div>
  <div class="card"><h3>Delivery details</h3><p>${esc(o.addr||'')}</p><p class="mute">Payment: ${esc(o.pay||'')} ${esc(o.payStatus||'')}</p></div>
  <div class="card"><h3>Price details</h3><p class="between"><span>MRP</span><span>${rs(o.mrp*o.count)}</span></p><p class="between"><b>Total</b><b>${rs(o.total)}</b></p><button class="link" data-a="bill">Invoice ${bill?'band karein':'dekhein'}</button>${bill?`<p class="mute">BazaarGo invoice<br>${esc(o.name)} × ${o.count} = ${rs(o.total)}<br>Date: ${esc(o.date)}</p>`:''}</div>`},
 wishlist:()=>topBar(T('Wishlist'),cartBtn())+(wish.some(prod)?`<section class="card">${grid(S.products.filter(p=>wish.includes(p.id)))}</section>`:empty('heart','Wishlist khali hai','Product par dil dabakar save karein','home','Products dekhein')),
 notes:()=>topBar(T('Notifications'))+(S.notes.length?S.notes.map(n=>{const p=prod(n.id),s=n.img||p?.img;return`<a class="card item row" href="#p${n.id}">${s?pic({img:s},'thumb'):pic(p,'thumb')}<span class="grow"><b>${esc(n.t)}</b><br><span class="mute">${esc(n.m)}</span></span></a>`}).join(''):empty('bell','Koi notification nahi','Offers yahan dikhenge','home','Home par jayein')),
 account(){const row=(to,i,t)=>`<a class="menu" href="#${to}">${icon(i)}<span class="grow">${t}</span>${icon('next')}</a>`;
  return `<header class="profile"><span class="avatar">${esc((me?.name||'G')[0].toUpperCase())}</span><div class="grow"><h1>${esc(me?.name||'Guest')}</h1><p>${esc(me?.email||'Login karke orders dekhein')}</p></div>${me?'':'<button class="btn sun small" data-a="login">Login</button>'}</header>
  ${me?`<div class="card between"><span>Wallet balance</span><b class="big">${rs(wallet)}</b></div>`:''}
  <div class="card menus">${row('orders','box',T('My orders'))}${row('wishlist','heart',T('Wishlist'))}${row('addresses','pin',T('Saved addresses'))}${row('notes','bell',T('Notifications'))}${row('help','help',T('Help and support'))}</div>
  <div class="card stack"><div class="between"><h3>${T('Theme')}</h3>${themeSwitch()}</div><div class="between"><h3>${T('Language')}</h3>${langSwitch()}</div></div>
  <div class="card menus"><button class="menu" data-a="checkPush">${icon('bell')}<span class="grow">Notification on / check karein</span>${icon('next')}</button>${installer?`<button class="menu" data-a="install">${icon('home')}<span class="grow">App install karein</span></button>`:''}${me?`<button class="menu bad" data-a="logout">${icon('out')}<span class="grow">${T('Logout')}</span></button>`:''}</div><p class="ver mute">BazaarGo 2.1.0</p>`},
 addresses:()=>topBar(T('Saved addresses'))+addrList()+addrForm(),
 help:()=>topBar(T('Help and support'))+`<details class="card"><summary>Order cancel kaise karein?</summary><p>My orders mein order kholein aur "Order cancel karein" dabayein. Pack hone ke baad cancel nahi hota.</p></details><details class="card"><summary>Return kaise karein?</summary><p>Deliver hue order mein "Return karein" dabayein.</p></details><form data-f="help" class="card stack"><h2>Apni dikkat likhein</h2><textarea name="t" rows="4" required aria-label="Aapki dikkat"></textarea><button class="btn">Bhejein</button></form>`
};
const badge=s=>`<span class="badge ${s==='Delivered'?'ok':s==='Cancelled'?'bad':''}">${esc(s)}</span>`;
const steps=n=>`<ol class="steps">${['Address','Payment','Done'].map((s,i)=>`<li class="${i<=n?'on':''}"><i>${i+1}</i>${s}</li>`).join('')}</ol>`;
const priceBox=()=>`<div class="card"><h2>Price details</h2><p class="between"><span>Price (${cart.length} item)</span><span>${rs(total())}</span></p>${discount()?`<p class="between"><span>Coupon ${coupon}</span><span class="ok">−${rs(discount())}</span></p>`:''}<p class="between"><span>Delivery</span><span class="ok">Free</span></p><p class="between sum"><b>Total</b><b>${rs(total()-discount())}</b></p></div>`;
const addrList=pick=>addresses.map((t,i)=>`<div class="card row">${pick?`<input type="radio" name="ad" value="${i}" ${i===picked?'checked':''} aria-label="Ye address chunein">`:icon('pin')}<span class="grow">${esc(t)}</span><button class="link" data-a="delAddr" data-v="${i}">Hatayein</button></div>`).join('');
const addrForm=()=>`<form data-f="address" class="card stack"><div class="between"><h2>Naya address</h2><button type="button" class="link" data-a="locate">Current location</button></div><input name="name" placeholder="Poora naam" autocomplete="name" required><input name="phone" inputmode="numeric" pattern="[0-9]{10}" placeholder="10 digit mobile" autocomplete="tel-national" required><input name="line" placeholder="Ghar, gali, area" required><input name="city" placeholder="Shehar, state" required><input name="pin" inputmode="numeric" pattern="[0-9]{6}" placeholder="Pincode" required><button class="btn ghost">Address save karein</button><small class="mute">Location data © OpenStreetMap</small></form>`;

function render(){const h=location.hash.slice(1)||'home',a=$('app');
 if(!ready){screen(a,'wait',skeleton(h));return}
 if(!me&&(!guest||h==='login')||A.step==='name'){screen(a,'login-'+A.step,loginView(),'');return}
 let m,view,tab='';
 if(m=h.match(/^p(\d+)$/))view=V.product(m[1]);
 else if(m=h.match(/^o(\d+)$/))view=V.order(m[1]);
 else{let k=V[h]&&!['product','order'].includes(h)?h:'home';if(k==='address'&&!cart.length)k='cart';view=V[k]();if(['home','cats','account'].includes(k))tab=k;if(k==='cart'&&!cart.length)tab=k}
 if(needsSkeleton(h)){document.querySelectorAll('.ripple').forEach(x=>x.remove());screen(a,'sk-'+h,skeleton(h)+(tab?nav(tab):''),tab?'has-tabs':'');return}
 screen(a,h,view+(tab?nav(tab):''),tab?'has-tabs':'')}
function signedIn(u){me=u;guest=false;if(!LIVE)keep('me',u);if(!u.name){A.step='name';render();return}A.step='email';A.email='';if(location.hash==='#login'||!location.hash)go('home');else render()}
let placing=false;
async function placeOrder(){if(placing)return;const l=lines();if(!l.length)return go('cart');if(!me){toast('Order ke liye login karein');return go('login')}
 if(pay==='Online (UPI)'){placing=true;await startPayment();placing=false;return}
 placing=true;await loader('Aapka order place ho raha hai',1300);
 if(LIVE){try{const r=await payApi({action:'cod',coupon,addr:addresses[picked],items:l.map(({p,n})=>({id:p.id,count:n,size:sizes[p.id]||'',color:colors[p.id]||''}))});cart=[];coupon='';keep('cart',cart);go('success',true);sendPush('order',r.oid)}
  catch(e){toast('Order nahi bana: '+e.message)}placing=false;return}
 placing=false;
 const t=total(),d=discount(),now=Date.now();
 const jobs=l.map(({p,n},i)=>put('orders',{oid:now+i,ids:[p.id],name:p.name,img:p.img||'',e:p.e||'',price:Number(p.price),mrp:mrp(p),count:n,size:sizes[p.id]||'',color:colors[p.id]||'',total:p.price*n-Math.round(d*p.price*n/t),date:new Date().toLocaleDateString('en-IN'),status:'Order placed',stars:0,addr:addresses[picked],pay,by:me.email}));
 cart=[];coupon='';mine('cart',cart);go('success',true);await Promise.all(jobs);sendPush('order',now)}
function locate(){if(!navigator.geolocation)return toast('Location support nahi hai');toast('Location dhoondh rahe hain…');
 navigator.geolocation.getCurrentPosition(async g=>{try{const r=await(await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&zoom=18&lat=${g.coords.latitude}&lon=${g.coords.longitude}`)).json(),a=r.address||{},f=document.querySelector('[data-f=address]').elements;
  f.line.value=[a.house_number,a.road,a.neighbourhood||a.suburb||a.village].filter(Boolean).join(', ');f.city.value=[a.city||a.town||a.county,a.state].filter(Boolean).join(', ');f.pin.value=a.postcode||'';toast('Address bhar diya, check kar lein')}catch(e){toast('Address nahi mila, haath se daalein')}},()=>toast('Location permission nahi mili'),{enableHighAccuracy:true,timeout:20000})}
const ACT={
 back,theme:v=>{setTheme(v);render()},lang:v=>{lang=v;keep('lang',v);render()},
 skip(){guest=true;keep('guest',true);go('home')},login(){Object.assign(A,{step:'email',err:''});go('login')},editEmail(){Object.assign(A,{step:'email',err:''});render()},
 resend:()=>requestOtp(),
 google(){if(!LIVE)return signedIn({name:'Demo User',email:'demo@gmail.com'});FB.signInWithPopup(new firebase.auth.GoogleAuthProvider()).catch(e=>{A.err='Google login nahi hua: '+(e.code||e.message);render()})},
 async logout(ask){if(ask!=='now'){if(!await confirmBox('Logout karein?','Dobara aane ke liye login karna hoga.','Logout'))return;await loader('Logout ho raha hai',700)}if(LIVE)FB.signOut();me=null;guest=false;keep('me',null);keep('guest',false);cart=[];wish=[];addresses=[];wallet=0;tokenFor='';['cart','wish','addresses'].forEach(k=>keep(k,[]));A.step='email';go('login')},
 cat:v=>{cat=v;render()},
 add:v=>{const p=prod(v),land=flyToCart();cart.push(p.id);mine('cart',cart);render();land();toast('Cart mein add ho gaya')},
 buy:v=>{const p=prod(v);if(!count(p.id)){cart.push(p.id);mine('cart',cart)}go('cart')},
 qty:(v,d)=>{const p=prod(v);if(d.d>0){if(p.stock!==undefined&&p.stock!==''&&count(p.id)>=Number(p.stock))return toast('Itna hi stock hai');cart.push(p.id)}else cart.splice(cart.indexOf(p.id),1);mine('cart',cart);render();pop(`[data-a=qty][data-v="${v}"]+b,[data-v="${v}"][data-d="-1"]+b`)},
 remove:async v=>{if(!await confirmBox('Item hatayein?',prod(v).name+' cart se hat jayega.','Hatayein'))return;cart=cart.filter(x=>String(x)!==v);mine('cart',cart);render()},
 heart:v=>{const id=prod(v).id;wish=wish.includes(id)?wish.filter(x=>x!==id):[...wish,id];mine('wish',wish);render();pop('.heart')},
 pick:(v,d)=>{(d.k==='Size'?sizes:colors)[d.id]=v;render()},
 checkout(){if(!me){toast('Order ke liye login karein');return ACT.login()}go('address')},
 toPay:()=>go('payment'),place:placeOrder,locate,
 delAddr:async v=>{if(!await confirmBox('Address hatayein?',addresses[+v],'Hatayein'))return;addresses.splice(+v,1);picked=0;mine('addresses',addresses);render()},
 status:async(v,d)=>{if(!await confirmBox('Pakka karein?',d.s==='Cancelled'?'Ye order cancel ho jayega.':d.s==='Return requested'?'Return request bheji jayegi.':'Return request wapas le li jayegi.','Haan, karein'))return;const o=S.orders.find(x=>String(x.oid)===v);const p=put('orders',{...o,status:d.s});render();await p;sendPush('order',o.oid)},
 rate:(v,d)=>{const o=S.orders.find(x=>String(x.oid)===v);put('orders',{...o,stars:+d.n});render();pop('.star')},
 bill(){bill=!bill;render()},checkPush,async install(){await installer.prompt();installer=null;render()}
};
const FORM={
 email(f){A.email=f.email.value.trim().toLowerCase();if(!f.email.validity.valid||!/.+@.+\..+/.test(A.email)){A.err='Sahi email daalein, jaise naam@gmail.com';return render()}requestOtp()},
 otp(f){if(f.code.value.length===6)verifyOtp(f.code.value)},
 name(f){const n=f.name.value.trim();if(!n)return;me.name=n;A.step='email';if(LIVE)DB.collection('users').doc(FB.currentUser.uid).set({name:n},{merge:true}).catch(fail);else{keep('me',me);keep('names',{...load('names',{}),[me.email]:n})}go('home');render()},
 address(f){const v=n=>f[n].value.trim();addresses.push(`${v('name')}, ${v('phone')}, ${v('line')}, ${v('city')} - ${v('pin')}`);picked=addresses.length-1;mine('addresses',addresses);render()},
 coupon(f){const c=f.c.value.trim().toUpperCase();if(OFFERS[c]&&OFFERS[c](total())){coupon=c;toast('Coupon lag gaya')}else{coupon='';toast('Ye code is order par nahi lagta')}render()},
 review(f,form){const id=form.dataset.id;(reviews[id]=reviews[id]||[]).unshift({by:me?.name||'Guest',n:+f.n.value,t:f.t.value});keep('reviews',reviews);render()},
 help(f){const t=f.t.value.trim();if(!t)return;put('help',{hid:Date.now(),by:me?.email||'guest',t});f.t.value='';toast('Message bhej diya')}
};
addEventListener('click',e=>{const l=e.target.closest('a[href^="#"]');if(l){e.preventDefault();return go(l.getAttribute('href').slice(1))}const b=e.target.closest('[data-a]');if(b&&!b.disabled)ACT[b.dataset.a](b.dataset.v,b.dataset)});
addEventListener('submit',e=>{e.preventDefault();const f=e.target;FORM[f.dataset.f](f.elements,f)});
addEventListener('input',e=>{if(e.target.id==='code')otpTyped(e.target);if(e.target.id==='q'){q=e.target.value;$('results').innerHTML=results();$('deals').hidden=!!q}});
addEventListener('change',e=>{const t=e.target;if(t.id==='sort'){sort=t.value;$('results').innerHTML=results()}if(t.name==='pay')pay=t.parentElement.textContent.trim();if(t.name==='ad')picked=+t.value});
addEventListener('beforeinstallprompt',e=>{e.preventDefault();installer=e;render()});
const refresh=()=>{if(!typing())render()};
if(LIVE){let subs=[];
 FB.onAuthStateChanged(async u=>{subs.splice(0).forEach(f=>f());
  subs=[watch(DB.collection('products'),'products',refresh),watch(DB.collection('banners'),'banners',refresh),watch(DB.collection('notes'),'notes',refresh)];
  if(!u){me=null;ready=true;return render()}
  const ref=DB.collection('users').doc(u.uid);let d={};
  try{const s=await ref.get();d=s.data()||{};if(!s.exists||!d.email){d={name:u.displayName||'',email:u.email,wallet:0,banned:false};await ref.set(d,{merge:true})}}catch(e){fail(e)}
  if(d.banned){toast('Ye account band hai');return FB.signOut()}
  ready=true;signedIn({name:d.name||u.displayName||'',email:u.email});
  subs.push(watch(DB.collection('orders').where('by','==',u.email),'orders',refresh),
   ref.onSnapshot(s=>{const x=s.data();if(!x)return;if(x.banned)return ACT.logout('now');cart=x.cart||[];wish=x.wish||[];addresses=x.addresses||[];wallet=x.wallet||0;refresh()},fail));
  saveToken();setTimeout(askPush,2600)})}
startNav();render();hideSplash();
