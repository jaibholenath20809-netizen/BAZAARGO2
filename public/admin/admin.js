// Admin panel. Customer app se alag: apna page, apna login.
let admin=!LIVE&&load('in',false),ready=!LIVE,filter='All',editing=null,shown='';
const PAGES=[['dash','home','Dashboard'],['orders','box','Orders'],['products','grid','Products'],['banners','tag','Banners'],['notify','bell','Notifications'],['users','users','Users'],['staff','user','Staff'],['help','help','Help']];
const badge=s=>`<span class="badge ${s==='Delivered'?'ok':s==='Cancelled'?'bad':''}">${esc(s)}</span>`;
const none=t=>`<div class="panel empty">${icon('box')}<p class="mute">${t}</p></div>`;
const nextOf=s=>s==='Return requested'?'Returned':FLOW.indexOf(s)>=0?FLOW[FLOW.indexOf(s)+1]:'';
const confirmBtn=(a,v,label)=>`<button class="btn danger small" data-a="${a}" data-v="${esc(v)}">${label}</button>`;
const orderRow=o=>`<div class="panel row top-row">${pic(o,'thumb')}<div class="grow"><b>${esc(o.name)}</b> ${badge(o.status)}<br>${rs(o.total)} × ${o.count}${o.size?', size '+esc(o.size):''}<br><small class="mute">#BG${o.oid}, ${esc(o.date)}, ${esc(o.pay||'')} ${esc(o.payStatus||'')}<br>${esc(o.by||'')}<br>${esc(o.addr||'')}</small></div>${nextOf(o.status)?`<button class="btn small" data-a="advance" data-v="${o.oid}">${nextOf(o.status)==='Returned'?'Return approve':nextOf(o.status)+' karein'}</button>`:''}</div>`;
const field=(label,name,attr='',val='')=>`<label>${label}<input name="${name}" ${attr} value="${esc(val)}"></label>`;
const V={
 dash(){const o=S.orders,done=o.filter(x=>x.status==='Delivered');
  const stat=(to,v,l,f)=>`<a class="stat" href="#${to}" ${f?`data-a="filter" data-v="${f}"`:''}><b>${v}</b><span>${l}</span></a>`;
  return `<div class="stats">${stat('orders',rs(done.reduce((s,x)=>s+x.total,0)),'Delivered sales','Delivered')}${stat('orders',o.filter(x=>x.status==='Order placed').length,'Naye orders','Order placed')}${stat('orders',o.filter(x=>x.status==='Return requested').length,'Return requests','Return requested')}${stat('products',S.products.length,'Products')}${stat('users',S.users.length,'Users')}${stat('orders',o.length,'Total orders','All')}</div><h2>Taaze orders</h2>${o.slice(0,5).map(orderRow).join('')||none('Abhi koi order nahi')}`},
 orders(){const l=S.orders.filter(o=>filter==='All'||o.status===filter);
  return `<div class="chips">${['All',...FLOW,'Cancelled','Return requested','Returned'].map(s=>`<button class="chip ${s===filter?'on':''}" data-a="filter" data-v="${s}">${s} (${S.orders.filter(o=>s==='All'||o.status===s).length})</button>`).join('')}</div>${l.map(orderRow).join('')||none('Is list mein koi order nahi')}`},
 products(){const p=editing||{};
  return `<form data-f="product" class="panel form"><h2>${editing?'Product badlein':'Naya product'}</h2>${field('Naam','name','required',p.name)}${field('Price (₹)','price','type="number" min="1" required',p.price)}${field('MRP (₹)','mrp','type="number" min="1"',p.mrp)}<label>Category<select name="cat">${['Mobiles','Fashion','Electronics','Home'].map(c=>`<option ${p.cat===c?'selected':''}>${c}</option>`).join('')}</select></label>${field('Stock','stock','type="number" min="0"',p.stock)}${field('Cashback %','cash','type="number" min="0" max="100"',p.cash)}${field('Return ke din','days','type="number" min="0"',p.days??7)}${field('Warranty','warranty','placeholder="1 saal"',p.warranty)}${field('Sizes','sizes','placeholder="S,M,L"',p.sizes)}${field('Colours','colors','placeholder="Red,Blue"',p.colors)}<label class="full">Details<textarea name="details" rows="3">${esc(p.details)}</textarea></label><label class="full">Photos (5 tak)<input name="photos" type="file" accept="image/*" multiple></label><div class="full row"><button class="btn">${editing?'Changes save karein':'Product add karein'}</button>${editing?'<button type="button" class="btn ghost" data-a="cancelEdit">Cancel</button>':''}</div></form>
  <h2>Saare products (${S.products.length})</h2>${S.products.map(x=>`<div class="panel row">${pic(x,'thumb')}<div class="grow"><b>${esc(x.name)}</b><br>${rs(x.price)} <small class="mute">${esc(x.cat||'')}${x.stock!==undefined&&x.stock!==''?', stock '+esc(x.stock):''}</small></div><button class="btn ghost small" data-a="edit" data-v="${x.id}">Edit</button>${confirmBtn('delProduct',x.id,'Delete')}</div>`).join('')||none('Pehla product upar se add karein')}`},
 banners:()=>`<form data-f="banner" class="panel form"><h2>Naya banner</h2><label class="full">Text<input name="t" required></label><label class="full">Photo (optional)<input name="ph" type="file" accept="image/*"></label><div class="full"><button class="btn">Banner add karein</button></div></form>${S.banners.map(b=>`<div class="panel row">${b.img?pic(b,'thumb'):''}<b class="grow">${esc(b.t)}</b>${confirmBtn('delBanner',b.id,'Hatayein')}</div>`).join('')||none('Koi banner nahi')}`,
 notify:()=>`<form data-f="note" class="panel form"><h2>Offer notification bhejein</h2><label class="full">Title<input name="t" required maxlength="60"></label><label class="full">Message<input name="m" required maxlength="160"></label><label class="full">Kis product par khule<select name="pid">${S.products.map(p=>`<option value="${p.id}">${esc(p.name)}</option>`).join('')}</select></label><label class="full">Photo (optional)<input name="ph" type="file" accept="image/*"></label><div class="full"><button class="btn" ${S.products.length?'':'disabled'}>Sabko bhejein</button></div></form>${S.notes.map(n=>`<div class="panel row"><div class="grow"><b>${esc(n.t)}</b><br><span class="mute">${esc(n.m)}</span></div>${confirmBtn('delNote',n.nid,'Delete')}</div>`).join('')}`,
 users:()=>S.users.map(u=>`<details class="panel"><summary><b>${esc(u.name||u.email)}</b> ${u.banned?'<span class="badge bad">Banned</span>':''}<span class="mute"> Wallet ${rs(u.wallet)}</span></summary><p>${esc(u.email)}</p>${(u.addresses||[]).map(a=>`<p class="mute">${esc(a)}</p>`).join('')}<p>${S.orders.filter(o=>o.by===u.email).length} orders</p><form data-f="wallet" data-id="${esc(u.uid)}" class="row"><input name="v" type="number" placeholder="Jodne ko 100, ghatane ko -100" required aria-label="Amount"><button class="btn small">Wallet update</button></form>${confirmBtn('ban',u.uid,u.banned?'Unban karein':'Ban karein')}</details>`).join('')||none('Abhi koi user nahi'),
 staff:()=>`<form data-f="staff" class="panel form"><h2>Staff jodein</h2>${field('Naam','name','required')}${field('Email','mail','type="email" required')}${field('Role','role','required')}<div class="full"><button class="btn">Staff jodein</button></div></form>${S.staff.map(s=>`<div class="panel row"><div class="grow"><b>${esc(s.name)}</b>, ${esc(s.role)}<br><span class="mute">${esc(s.mail)}</span></div>${confirmBtn('delStaff',s.mail,'Hatayein')}</div>`).join('')}`,
 help:()=>S.help.map(h=>`<div class="panel row"><div class="grow"><b>${esc(h.by)}</b><br>${esc(h.t)}</div>${confirmBtn('delHelp',h.hid,'Ho gaya')}</div>`).join('')||none('Koi help message nahi')
};
const loginView=()=>`<div class="login"><form data-f="login" class="box"><img src="${LOGO}" alt=""><h1>BazaarGo Admin</h1><p class="mute">Store manage karne ke liye login karein</p><label>Username<input name="u" autocomplete="username" required></label><label>Password<input name="p" type="password" autocomplete="current-password" required></label><p class="bad" id="err" role="alert"></p><button class="btn wide">Login</button>${LIVE?'':'<p class="mute">Preview login: admin / Admin@123</p>'}</form></div>`;
function render(){const a=$('app');
 if(!ready)return a.innerHTML='<div class="login"><p>Load ho raha hai…</p></div>';
 if(!admin)return a.innerHTML=loginView();
 const page=PAGES.find(p=>p[0]===location.hash.slice(1))||PAGES[0];
 a.innerHTML=`<aside><div class="brand"><img src="${LOGO}" alt=""><span>Bazaar<b>Go</b></span></div><nav>${PAGES.map(p=>`<a href="#${p[0]}" class="${p===page?'on':''}">${icon(p[1])}<span>${p[2]}</span></a>`).join('')}</nav></aside><div class="main"><header><h1>${page[2]}</h1><div class="row">${themeSwitch()}<button class="btn ghost small" data-a="logout" aria-label="Logout">${icon('out')}</button></div></header><div class="content ${shown!==page[0]?'enter':''}">${V[page[0]]()}</div></div>`;shown=page[0];
 const n=a.querySelector('nav'),on=n.querySelector('.on');n.scrollLeft=on.offsetLeft-n.clientWidth/2+on.clientWidth/2}
async function saveUser(uid,data){const u=S.users.find(x=>x.uid===uid);Object.assign(u,data);if(LIVE)await DB.collection('users').doc(uid).update(data).catch(fail);else keep('users',S.users);render()}
const twice=async(title,fn)=>{if(!await confirmBox(title,'Ye action wapas nahi hoga.','Haan'))return;fn();render();toast('Ho gaya')};
const ACT={
 theme:v=>{setTheme(v);render()},
 async logout(){if(!await confirmBox('Logout karein?','Admin panel se bahar ho jayenge.','Logout'))return;if(LIVE)FB.signOut();admin=false;keep('in',false);render()},
 filter:v=>{filter=v;render()},
 advance:async v=>{const o=S.orders.find(x=>String(x.oid)===v),p=put('orders',{...o,status:nextOf(o.status)});render();await p;const m=await sendPush('order',o.oid);if(m)toast(m)},
 edit:v=>{editing=prod(v);render();scrollTo(0,0)},cancelEdit(){editing=null;render()},
 delProduct:v=>twice('Product delete karein?',()=>del('products',v)),delBanner:v=>twice('Banner hatayein?',()=>del('banners',v)),delNote:v=>twice('Notification delete karein?',()=>del('notes',v)),
 delStaff:v=>twice('Staff hatayein?',()=>del('staff',v)),delHelp:v=>twice('Message band karein?',()=>del('help',v)),
 ban:v=>twice('User ka status badlein?',()=>saveUser(v,{banned:!S.users.find(u=>u.uid===v).banned}))
};
const FORM={
 async login(f){const u=f.u.value.trim().toLowerCase(),p=f.p.value;
  if(LIVE){try{await FB.signInWithEmailAndPassword(u+'@bazaargo.app',p)}catch(e){$('err').textContent='Username ya password galat hai'}return}
  if(u==='admin'&&p==='Admin@123'){admin=true;keep('in',true);render()}else $('err').textContent='Username ya password galat hai'},
 async product(f,form){const btn=form.querySelector('.btn');btn.disabled=true;
  const p={...editing||{id:Date.now(),e:'📦'}};for(const k of['name','price','mrp','cat','stock','cash','days','warranty','sizes','colors','details'])p[k]=f[k].value.trim();
  p.price=Number(p.price);const files=[...f.photos.files].slice(0,5);
  try{if(files.length){const i=await Promise.all(files.map(x=>shrink(x,420)));p.img=i[0];p.imgs=i.slice(1)}}catch(e){btn.disabled=false;return toast('Photo khul nahi rahi, dusri chunein')}
  editing=null;const job=put('products',p);form.reset();document.activeElement.blur();render();await job;toast('Product save ho gaya')},
 async banner(f,form){const file=f.ph.files[0],b={id:Date.now(),t:f.t.value.trim(),img:file?await shrink(file,900):''};put('banners',b);document.activeElement.blur();render();toast('Banner add ho gaya')},
 async note(f){const file=f.ph.files[0],n={nid:Date.now(),t:f.t.value.trim(),m:f.m.value.trim(),id:Number(f.pid.value),img:file?await shrink(file,600):''};
  const job=put('notes',n);document.activeElement.blur();render();await job;toast(await sendPush('broadcast',n.nid)||'Preview mein save ho gaya')},
 async wallet(f,form){const uid=form.dataset.id,u=S.users.find(x=>x.uid===uid);await saveUser(uid,{wallet:Math.max(0,(u.wallet||0)+Number(f.v.value))});document.activeElement.blur();render();const m=await sendPush('wallet',uid);toast(m||'Wallet update ho gaya')},
 staff(f){put('staff',{name:f.name.value.trim(),mail:f.mail.value.trim().toLowerCase(),role:f.role.value.trim()});document.activeElement.blur();render()}
};
addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b&&!b.disabled)ACT[b.dataset.a](b.dataset.v,b.dataset)});
addEventListener('submit',e=>{e.preventDefault();const f=e.target;FORM[f.dataset.f](f.elements,f)});
addEventListener('hashchange',()=>{editing=null;scrollTo(0,0);render()});
if(LIVE){let subs=[];FB.onAuthStateChanged(async u=>{subs.splice(0).forEach(f=>f());admin=false;
  if(u){try{admin=(await DB.collection('admins').doc(u.uid).get()).exists}catch(e){}if(!admin){toast('Is account ko admin access nahi hai');FB.signOut()}}
  ready=true;render();if(!admin)return;const r=()=>{if(!typing())render()};
  subs=['products','banners','notes','orders','staff','help'].map(c=>watch(DB.collection(c),c,r));
  subs.push(DB.collection('users').onSnapshot(s=>{S.users=s.docs.map(d=>({...d.data(),uid:d.id}));r()},fail))})}
render();
