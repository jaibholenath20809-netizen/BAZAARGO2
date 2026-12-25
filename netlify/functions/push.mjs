import admin from 'firebase-admin';
const SITE='https://wellcart.site';
const init=()=>admin.apps.length||admin.initializeApp({credential:admin.credential.cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT))});
const out=(s,m)=>new Response(m,{status:s});
const titles={'Order placed':'🛍️ Order confirm ho gaya',Packed:'📦 Order pack ho gaya',Shipped:'🚚 Order ship ho gaya','Out for delivery':'🛵 Aaj delivery hogi',Delivered:'✅ Order deliver ho gaya',Cancelled:'❌ Order cancel ho gaya','Return requested':'↩️ Return request mil gayi',Returned:'💰 Return approve ho gaya'};
export default async req=>{
 try{init()}catch(e){return out(500,'FIREBASE_SERVICE_ACCOUNT Netlify mein nahi hai ya galat hai')}
 const db=admin.firestore();
 const img=new URL(req.url).searchParams.get('img');
 if(req.method==='GET'&&img){const d=(await db.doc('notes/'+img.replace(/\D/g,'')).get()).data();const m=d?.img?.match(/^data:(image\/\w+);base64,(.+)$/);
  return m?new Response(Buffer.from(m[2],'base64'),{headers:{'Content-Type':m[1]}}):out(404,'no image')}
 if(req.method!=='POST')return out(405,'POST only');
 let me;try{me=await admin.auth().verifyIdToken((req.headers.get('authorization')||'').slice(7))}catch{return out(401,'login')}
 try{
  const{type,id}=await req.json(),boss=(await db.doc('admins/'+me.uid).get()).exists,key=String(id).replace(/\D/g,'');
  let title,body,link=SITE,image,docs;
  if(type==='test'){title='BazaarGo test';body='Notification chal raha hai 🎉';docs=[await db.doc('users/'+me.uid).get()]}
  else if(type==='wallet'){if(!boss)return out(403,'admin only');const u=await db.doc('users/'+String(id).replace(/\//g,'')).get();if(!u.exists)return out(404,'no user');
   title='👛 Wallet update';body=`Aapka wallet balance ₹${u.data().wallet||0} hai`;link=`${SITE}/#account`;docs=[u]}
  else if(type==='broadcast'){if(!boss)return out(403,'admin only');const n=(await db.doc('notes/'+key).get()).data();if(!n)return out(404,'no note');
   title=n.t;body=n.m;link=`${SITE}/#p${n.id}`;if(n.img)image=`${SITE}/.netlify/functions/push?img=${key}`;docs=(await db.collection('users').get()).docs}
  else if(type==='order'){const o=(await db.doc('orders/'+key).get()).data();if(!o||(!boss&&o.by!==me.email))return out(403,'not yours');
   title=titles[o.status]||o.status;body=o.name;link=`${SITE}/#o${key}`;docs=(await db.collection('users').where('email','==',o.by).get()).docs}
  else return out(400,'unknown type');
  const owners=new Map();
  // Jiske paas app hai use sirf app par bhejo, Chrome par nahi
  const apps=new Set();
  docs.forEach(d=>{const u=d.data()||{},native=u.appTokens?.length>0;(native?u.appTokens:u.fcmTokens||[]).forEach(t=>{if(native)apps.add(t);owners.set(t,[...(owners.get(t)||[]),d.ref])})});
  const tokens=[...owners.keys()];let ok=0,fail=0,why='';
  const web={webpush:{headers:{Urgency:'high'},notification:{title,body,icon:`${SITE}/img/icon-192.png`,...(image&&{image})},fcmOptions:{link}}};
  const app={notification:{title,body,...(image&&{imageUrl:image})},data:{link},android:{priority:'high'}};
  for(const[list,msg,field]of[[tokens.filter(t=>!apps.has(t)),web,'fcmTokens'],[tokens.filter(t=>apps.has(t)),app,'appTokens']])
   for(let i=0;i<list.length;i+=500){const part=list.slice(i,i+500);
    const r=await admin.messaging().sendEachForMulticast({tokens:part,...msg});
    ok+=r.successCount;fail+=r.failureCount;
    await Promise.all(r.responses.flatMap((x,j)=>{if(x.success)return[];why=x.error.code;
     return why==='messaging/registration-token-not-registered'?owners.get(part[j]).map(ref=>ref.update({[field]:admin.firestore.FieldValue.arrayRemove(part[j])})):[]}))}
  return out(200,`devices ${tokens.length}, gaya ${ok}, fail ${fail}${why?' ('+why+')':''}`);
 }catch(e){console.error(e);return out(500,e.code||e.message)}
};
