// Sirf UI: navigation, skeleton, loading aur animation
const mark=src=>`<div class="mark"><svg viewBox="0 0 160 160" aria-hidden="true"><circle class="swoosh" cx="80" cy="80" r="72"/><path class="spark" d="M132 26l10-12M142 40l14-6M118 18l3-14"/></svg><img src="${src}" alt=""></div>`;
const wait=ms=>new Promise(r=>setTimeout(r,ms));
async function loader(text,ms){const d=document.createElement('div');d.className='loader';d.setAttribute('role','status');
 d.innerHTML=`<div><span class="ring"><img src="img/icon-192.png" alt=""></span><p>${esc(text)}</p><span class="dots"><i></i><i></i><i></i></span></div>`;document.body.append(d);await wait(ms);d.classList.add('out');setTimeout(()=>d.remove(),220)}
function hideSplash(){const s=$('splash');if(!s)return;setTimeout(()=>{s.classList.add('out');setTimeout(()=>s.remove(),450)},Math.max(0,2200-performance.now()))}

// Navigation: tab se back = Home, Home par do baar back = bahar
let cur='home',depth=0,dir='fwd',armed=false,exitTimer=0;
const TABS=['home','cats','account','cart'];
const route=()=>location.hash.slice(1)||'home';
function moved(){bill=false;closeModal?.(false);scrollTo(0,0);render()}
function go(h,replace){const now=route();if(h===now)return render();
 if(h==='home'&&depth>0){dir='back';return history.go(-depth)}
 dir='fwd';
 if(replace||(TABS.includes(h)&&TABS.includes(now)&&now!=='home')||now==='login')history.replaceState({d:depth},'','#'+h);else history.pushState({d:++depth},'','#'+h);
 moved()}
const back=()=>{if(depth>0)history.back();else go('home',true)};
function arm(){if(armed||depth>0||route()!=='home')return;armed=true;history.replaceState({base:true},'','#home');history.pushState({d:0},'','#home')}
function startNav(){depth=history.state?.d||0;armed=history.state?.d===0;
 addEventListener('click',arm,true);
 addEventListener('popstate',e=>{const s=e.state;
  if(closeModal){closeModal(false);history.pushState({d:depth},'','#'+cur);return}
  if(s?.base&&route()==='home'){depth=0;armed=false;toast('Exit karne ke liye dobara back dabayein',2000);clearTimeout(exitTimer);exitTimer=setTimeout(arm,2000);dir='back';return render()}
  const d=s?.d??(s?.base?0:depth+1);if(!s)history.replaceState({d},'',location.hash);dir=d<depth?'back':'fwd';depth=d;moved()})}

// Skeleton: har screen pehli baar khulne par apna dhancha dikhati hai
const seen=new Set();let skTimer=0;
function needsSkeleton(h){if(seen.has(h)||['success','login','payment','address'].includes(h))return false;
 clearTimeout(skTimer);skTimer=setTimeout(()=>{seen.add(h);if(route()===h)render()},480);return true}
const bone=(c,n=1)=>`<span class="bone ${c}"></span>`.repeat(n);
function skeleton(h){const tiles=`<div class="grid">${`<div>${bone('square')}${bone('line')}${bone('line short')}</div>`.repeat(4)}</div>`;
 let body;
 if(h==='home'||h==='cats')body=`<div class="card cats">${`<div>${bone('dot')}${bone('line')}</div>`.repeat(5)}</div>${h==='home'?bone('hero-bone'):''}<div class="card">${bone('line short')}${tiles}</div>`;
 else if(/^p\d/.test(h))body=`<div class="card">${bone('square wide-bone')}</div><div class="card">${bone('line')}${bone('line short')}${bone('block')}</div><div class="card">${bone('line',3)}</div>`;
 else if(h==='account')body=`<div class="card row">${bone('dot')}<div class="grow">${bone('line')}${bone('line short')}</div></div><div class="card">${bone('menu-bone',5)}</div>`;
 else body=`<div class="card row">${bone('thumb-bone')}<div class="grow">${bone('line')}${bone('line short')}</div></div>`.repeat(4);
 return `<div class="skeleton" aria-busy="true" aria-label="Load ho raha hai">${bone('head-bone')}${body}</div>`}

// Screen badalne par hi entry animation chalti hai
let shownKey='',enterTimer=0;
function screen(a,key,html,cls){cur=route();const changed=key!==shownKey;shownKey=key;a.innerHTML=html;
 if(!changed){a.className=(cls||'');return}
 a.className=`${cls||''} enter ${dir}`;clearTimeout(enterTimer);enterTimer=setTimeout(()=>a.classList.remove('enter'),1100)}
const pop=sel=>document.querySelectorAll(sel).forEach(e=>e.classList.add('popped'));
// Product ki photo udkar cart mein jaati hai
function flyToCart(){const from=document.querySelector('.photo .pic,.gallery');if(!from)return()=>{};const r=from.getBoundingClientRect(),ghost=from.cloneNode(true);
 return()=>{const to=document.querySelector('.hbtn[href="#cart"]');if(!to||!ghost.animate)return;const t=to.getBoundingClientRect();ghost.classList.add('flying');
  ghost.style.cssText=`left:${r.left+r.width/2-60}px;top:${Math.max(60,r.top+r.height/2-60)}px`;document.body.append(ghost);
  const x=t.left-(r.left+r.width/2),y=t.top-Math.max(120,r.top+r.height/2);
  ghost.animate([{transform:'none',opacity:1},{transform:`translate(${x*.4}px,${y*.7}px) scale(.6)`,opacity:1,offset:.5},{transform:`translate(${x}px,${y}px) scale(.12)`,opacity:.3}],{duration:700,easing:'cubic-bezier(.4,0,.2,1)'}).onfinish=()=>{ghost.remove();pop('.hbtn i')}}}
const confetti=()=>`<div class="confetti" aria-hidden="true">${Array.from({length:28},(_,i)=>`<i style="left:${(i*37)%100}%;animation-delay:${(i%7)*.09}s;background:${['var(--sun)','var(--blue)','var(--ok)','#e3385c'][i%4]}"></i>`).join('')}</div>`;
async function askPush(){if(!canPush()||Notification.permission!=='default'||load('askedPush',false))return;keep('askedPush',true);
 if(await confirmBox('Notifications on karein?','Order updates aur naye offers sabse pehle paayein.','Allow karein','Abhi nahi')&&await Notification.requestPermission()==='granted')saveToken()}
