// Login: email → 6 digit OTP → (naye user ka) naam. Google login bhi.
const A={step:'email',email:'',code:'',busy:false,err:'',left:0};
let me=LIVE?null:load('me',null);
const HI={'Login or sign up':'लॉगिन या साइन अप','Email address':'ईमेल पता','Get OTP':'OTP भेजें','Continue with Google':'Google से जारी रखें','Skip for now':'अभी छोड़ें','Verify and continue':'जाँच कर आगे बढ़ें','Enter the OTP':'OTP डालें','Home':'होम','Categories':'श्रेणियाँ','Account':'खाता','Cart':'कार्ट','My orders':'मेरे ऑर्डर','Wishlist':'पसंद सूची','Add to cart':'कार्ट में डालें','Buy now':'अभी खरीदें','Saved addresses':'सेव किए पते','Notifications':'सूचनाएँ','Help and support':'मदद','Logout':'लॉग आउट','Theme':'थीम','Language':'भाषा','Place order':'ऑर्डर करें','Search for products':'सामान खोजें'};
let lang=load('lang','en');
const T=s=>lang==='hi'&&HI[s]||s;
const langSwitch=()=>`<div class="seg" role="group" aria-label="Language">${[['en','English'],['hi','हिंदी']].map(x=>`<button data-a="lang" data-v="${x[0]}" class="${lang===x[0]?'on':''}">${x[1]}</button>`).join('')}</div>`;
const G='<svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true"><path fill="#4285F4" d="M45 24.500c0-1.600-.1-2.800-.4-4H24v7.500h12c-.3 2-1.600 5-4.600 7l7 5.500c4.100-3.800 6.600-9.400 6.600-16z"/><path fill="#34A853" d="M24 46c5.900 0 10.900-2 14.500-5.300l-7-5.500c-1.900 1.300-4.400 2.200-7.500 2.200-5.700 0-10.600-3.800-12.300-9l-7.100 5.500C8.100 41 15.400 46 24 46z"/><path fill="#FBBC05" d="M11.700 28.400a13.500 13.500 0 010-8.800l-7.100-5.500a22 22 0 000 19.800z"/><path fill="#EA4335" d="M24 10.600c4 0 6.800 1.700 8.400 3.200l6.200-6C34.900 4.300 29.900 2 24 2 15.400 2 8.100 7 4.600 14.100l7.100 5.500c1.700-5.200 6.600-9 12.300-9z"/></svg>';
function loginView(){
 const busy=A.busy?'<span class="spin"></span>':'';
 let body;
 if(A.step==='email')body=`<h1>${T('Login or sign up')}</h1><p class="mute">Orders, wishlist aur offers ke liye</p>
  <form data-f="email" class="stack" novalidate><label class="field">${icon('mail')}<input name="email" type="email" inputmode="email" autocomplete="email" placeholder="${T('Email address')}" aria-label="${T('Email address')}" value="${esc(A.email)}" required></label>
  <p class="bad" role="alert">${esc(A.err)}</p><button class="btn sun wide" ${A.busy?'disabled':''}>${busy}${T('Get OTP')}</button></form>
  <div class="or"><span>ya</span></div><button class="btn ghost wide" data-a="google">${G}${T('Continue with Google')}</button>
  <button class="link" data-a="skip">${T('Skip for now')}</button>`;
 else if(A.step==='otp')body=`<h1>${T('Enter the OTP')}</h1><p class="mute">6 digit code bheja gaya<br><b class="who">${esc(A.email)}</b> <button class="link" data-a="editEmail">Badlein</button></p>
  <form data-f="otp" class="stack"><label class="otp"><input id="code" name="code" inputmode="numeric" autocomplete="one-time-code" maxlength="6" aria-label="6 digit OTP">${[0,1,2,3,4,5].map(()=>'<span></span>').join('')}</label>
  ${LIVE?'':`<p class="demo">Preview mode: email nahi jaata. Aapka OTP <b>${A.code}</b> hai.</p>`}
  <p class="bad" role="alert">${esc(A.err)}</p><button id="verify" class="btn sun wide" disabled>${busy}${T('Verify and continue')}</button></form>
  <p class="resend mute">Code nahi aaya? Spam folder dekhein. <button class="link" id="resend" data-a="resend" ${A.left?'disabled':''}>${A.left?`${A.left}s mein dobara bhejein`:'OTP dobara bhejein'}</button></p>`;
 else body=`<h1>Aapka naam kya hai?</h1><p class="mute">Delivery aur order updates mein yahi dikhega</p>
  <form data-f="name" class="stack"><label class="field">${icon('user')}<input name="name" autocomplete="name" placeholder="Poora naam" aria-label="Poora naam" required maxlength="60"></label><button class="btn sun wide">Shopping shuru karein</button></form>`;
 return `<div class="login"><div class="hero">${langSwitch()}${mark('img/icon-512.png')}<div class="brand">Bazaar<b>Go</b></div><p>Online shopping, seedha aapke ghar</p></div><div class="sheet">${body}
  ${A.step==='email'?`<ul class="perks"><li>${icon('box')}Order tracking</li><li>${icon('tag')}Naye offers</li><li>${icon('heart')}Wishlist</li></ul>`:''}</div></div>`;
}
const otpApi=async b=>{const r=await fetch('/.netlify/functions/otp',{method:'POST',body:JSON.stringify(b)});if(!r.ok)throw Error(r.status===404?'OTP server abhi deploy nahi hua':await r.text());return r};
async function requestOtp(){if(A.busy)return;A.busy=true;A.err='';render();
 try{if(LIVE)await otpApi({action:'send',email:A.email});else await new Promise(r=>setTimeout(r,700)),A.code=String(100000+crypto.getRandomValues(new Uint32Array(1))[0]%900000);A.step='otp';A.left=30}catch(e){A.err=e.message}
 A.busy=false;render();$('code')?.focus()}
async function verifyOtp(code){if(A.busy)return;A.busy=true;A.err='';document.activeElement?.blur();
 try{if(LIVE){const{token}=await(await otpApi({action:'verify',email:A.email,code})).json();A.busy=false;await FB.signInWithCustomToken(token)}
  else{await loader('OTP verify ho raha hai',800);if(code!==A.code)throw Error('OTP galat hai, dobara daalein');A.busy=false;const old=load('names',{})[A.email];signedIn({name:old||'',email:A.email})}}
 catch(e){A.busy=false;A.err=e.message;render();$('code')?.focus()}}
setInterval(()=>{if(!A.left)return;A.left--;const b=$('resend');if(b){b.disabled=A.left>0;b.textContent=A.left?`${A.left}s mein dobara bhejein`:'OTP dobara bhejein'}},1000);
function otpTyped(i){i.value=i.value.replace(/\D/g,'').slice(0,6);[...i.parentElement.querySelectorAll('span')].forEach((s,n)=>{s.textContent=i.value[n]||'';s.className=n===i.value.length?'cur':''});
 $('verify').disabled=i.value.length<6;if(i.value.length===6)verifyOtp(i.value)}
