import admin from 'firebase-admin';
import nodemailer from 'nodemailer';
import {createHmac,createHash,randomInt,randomBytes,timingSafeEqual} from 'node:crypto';
const init=()=>admin.apps.length||admin.initializeApp({credential:admin.credential.cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT))});
const out=(s,m)=>new Response(m,{status:s});
const sha=s=>createHash('sha256').update(s).digest('hex');
export default async(req,context)=>{
 if(req.method!=='POST')return out(405,'POST only');
 const{GMAIL_USER,GMAIL_APP_PASSWORD,FIREBASE_SERVICE_ACCOUNT}=process.env;
 if(!GMAIL_USER||!GMAIL_APP_PASSWORD||!FIREBASE_SERVICE_ACCOUNT)return out(500,'Email OTP setup adhoora hai');
 try{
  init();const db=admin.firestore(),b=await req.json(),email=String(b.email||'').trim().toLowerCase();
  if(email.length>200||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))return out(400,'Email sahi daalein');
  // Admin sirf password se login kare
  if(email.endsWith('@bazaargo.app'))return out(403,'Is email se OTP login nahi hota');
  const ref=db.doc('otps/'+sha(email)),hash=c=>createHmac('sha256',FIREBASE_SERVICE_ACCOUNT).update(email+':'+c).digest('hex'),now=Date.now(),hour=36e5;
  if(b.action==='send'){
   const ipRef=db.doc('otps/ip-'+sha(context?.ip||'?')),code=String(randomInt(100000,1000000));
   const err=await db.runTransaction(async t=>{
    const d=(await t.get(ref)).data()||{},p=(await t.get(ipRef)).data()||{};
    const sent=(d.sent||[]).filter(x=>now-x<hour),ips=(p.sent||[]).filter(x=>now-x<hour);
    if(sent.length&&now-sent.at(-1)<30000)return '30 second baad dobara try karein';
    if(sent.length>=5||ips.length>=20)return 'Bahut zyada OTP maange gaye, 1 ghante baad try karein';
    t.set(ref,{hash:hash(code),exp:now+10*60000,tries:0,sent:[...sent,now]});t.set(ipRef,{sent:[...ips,now]})});
   if(err)return out(429,err);
   try{await nodemailer.createTransport({service:'gmail',auth:{user:GMAIL_USER,pass:GMAIL_APP_PASSWORD.replace(/\s/g,'')}})
    .sendMail({from:{name:'BazaarGo',address:GMAIL_USER},to:email,subject:`${code} aapka BazaarGo OTP hai`,html:`<p>BazaarGo login OTP:</p><h1>${code}</h1><p>10 minute tak chalega. Kisi ko na batayein.</p>`})}
   catch(e){console.error(e);return out(502,'Email nahi gaya ('+(e.responseCode||e.code)+')')}
   return out(200,'ok')}
  if(b.action==='verify'){
   const good=await db.runTransaction(async t=>{const d=(await t.get(ref)).data();
    if(!d?.hash||now>d.exp||d.tries>=5)return false;
    const same=timingSafeEqual(Buffer.from(d.hash),Buffer.from(hash(String(b.code))));
    t.update(ref,same?{hash:''}:{tries:d.tries+1});return same});
   if(!good)return out(401,'OTP galat hai ya purana ho gaya');
   let u;try{u=await admin.auth().getUserByEmail(email)}catch(e){if(e.code!=='auth/user-not-found')throw e;u=await admin.auth().createUser({email,emailVerified:true})}
   if((await db.doc('admins/'+u.uid).get()).exists)return out(403,'Admin password se login karein');
   // Bina verify wala purana account: password badal do taaki koi aur usme na ghus sake
   if(!u.emailVerified){await admin.auth().updateUser(u.uid,{emailVerified:true,password:randomBytes(24).toString('base64')});await admin.auth().revokeRefreshTokens(u.uid)}
   return new Response(JSON.stringify({token:await admin.auth().createCustomToken(u.uid)}),{headers:{'Content-Type':'application/json'}})}
  return out(400,'unknown action');
 }catch(e){console.error(e);return out(500,'Server error: '+(e.code||e.message))}
};
