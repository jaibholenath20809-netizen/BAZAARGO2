// ZapUPI: key sirf server par. Payment pakka hone tak order nahi banta, cart waisa hi rehta hai.
async function payApi(body){const u=FB.currentUser;const r=await fetch('/.netlify/functions/pay',{method:'POST',headers:{Authorization:'Bearer '+await u.getIdToken()},body:JSON.stringify(body)});const d=await r.json().catch(()=>({}));if(!r.ok)throw Error(d.error||(r.status===404?'Payment server deploy nahi hua':'Server '+r.status));return d}
// Popup tab tak rehta hai jab tak payment page na khul jaye
function busy(text){const d=document.createElement('div');d.className='loader';d.id='paybusy';d.setAttribute('role','status');d.innerHTML=`<div><span class="ring"><img src="img/icon-192.png" alt=""></span><p>${esc(text)}</p><span class="dots"><i></i><i></i><i></i></span></div>`;$('paybusy')?.remove();document.body.append(d)}
const idle=()=>$('paybusy')?.remove();
addEventListener('pageshow',e=>{if(e.persisted)idle()});
async function startPayment(){if(!LIVE||!FB.currentUser)return toast('Online payment sirf live app mein chalta hai');
 busy('Payment processing… checkout page khul raha hai');
 try{location.href=(await payApi({action:'create',coupon,addr:addresses[picked],items:lines().map(({p,n})=>({id:p.id,count:n,size:sizes[p.id]||'',color:colors[p.id]||''}))})).url}
 catch(e){idle();toast('Payment shuru nahi hua: '+e.message)}}
const payId=(new URLSearchParams(location.search).get('pay')||'').match(/^WC\d+/)?.[0];
if(payId&&LIVE){const stop=FB.onAuthStateChanged(async u=>{if(!u)return;stop();busy('Payment confirm ho raha hai…');
 try{let d;for(let i=0;i<4;i++){d=await payApi({action:'verify',payId});if(d.paid)break;await new Promise(r=>setTimeout(r,4000))}
  idle();history.replaceState(history.state,'',location.pathname+location.hash);
  if(!d.paid)return toast('Payment confirm nahi hua, order nahi bana. Paise kate hon to thodi der mein My Orders dekhein.',9000);
  cart=[];coupon='';keep('cart',cart);pay='Online (UPI)';go('success',true);sendPush('order',d.oid)}
 catch(e){idle();toast(e.message)}})}
