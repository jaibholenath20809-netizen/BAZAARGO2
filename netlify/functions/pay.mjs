import admin from 'firebase-admin';
const SITE='https://wellcart.site',ZAP='https://pay.zapupi.com/api/';
const init=()=>admin.apps.length||admin.initializeApp({credential:admin.credential.cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT))});
const json=(s,o)=>new Response(JSON.stringify(o),{status:s,headers:{'Content-Type':'application/json'}});
const zap=async(path,body)=>(await fetch(ZAP+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({zap_key:process.env.ZAPUPI_KEY,...body})})).json();
const str=(v,n=40)=>String(v||'').slice(0,n);
// Order yahan tabhi banta hai jab ZapUPI status API payment pakka kare
async function verify(db,id){const ref=db.doc('payments/'+id),p=(await ref.get()).data();if(!p)return{paid:false};if(p.status==='paid')return{paid:true,oid:p.drafts[0].oid};
 const r=await zap('order-status',{order_id:id}),d=r.data||{},state=String(d.status||'').toLowerCase();
 // Bahar wala status sirf API call ka hai, payment ka status data ke andar
 if(state!=='success'||Number(d.amount)!==p.amount){console.log('zap status',JSON.stringify(r));return{paid:false}}
 await db.runTransaction(async t=>{if((await t.get(ref)).data().status==='paid')return;
  t.update(ref,{status:'paid',utr:str(d.utr)});p.drafts.forEach(o=>t.set(db.doc('orders/'+o.oid),o));t.set(db.doc('users/'+p.uid),{cart:[]},{merge:true})});
 return{paid:true,oid:p.drafts[0].oid}}
export default async req=>{
 if(req.method!=='POST')return json(405,{error:'POST only'});
 try{init();const db=admin.firestore(),url=new URL(req.url),text=await req.text();
  if(url.searchParams.has('webhook')){const id=(url.searchParams.get('webhook')||'').replace(/\W/g,'');if(id)await verify(db,id);return json(200,{status:'ok'})}
  let me;try{me=await admin.auth().verifyIdToken((req.headers.get('authorization')||'').slice(7))}catch{return json(401,{error:'login'})}
  const body=JSON.parse(text);
  if(body.action==='verify'){const id=String(body.payId).replace(/\W/g,''),p=(await db.doc('payments/'+id).get()).data();
   return p?.uid===me.uid?json(200,await verify(db,id)):json(403,{error:'not yours'})}
  const cod=body.action==='cod';
  if(!cod&&!process.env.ZAPUPI_KEY)return json(500,{error:'ZAPUPI_KEY Netlify mein nahi hai'});
  const user=(await db.doc('users/'+me.uid).get()).data();if(user?.banned)return json(403,{error:'Account band hai'});
  const items=(body.items||[]).slice(0,30),addr=str(body.addr,400),now=Date.now(),drafts=[];
  // Price browser se nahi, database se
  for(const[i,x]of items.entries()){const p=(await db.doc('products/'+Number(x.id)).get()).data(),n=Math.floor(Number(x.count));
   if(!p||!(n>=1&&n<=20))return json(400,{error:'Cart mein galat item hai'});
   if(p.stock!==undefined&&p.stock!==''&&n>Number(p.stock))return json(400,{error:p.name+' stock mein nahi hai'});
   drafts.push({oid:now+i,ids:[p.id],name:p.name,img:p.img||'',e:p.e||'',price:Number(p.price),mrp:Number(p.mrp||p.price),count:n,size:str(x.size),color:str(x.color),total:Number(p.price)*n})}
  const sum=drafts.reduce((s,o)=>s+o.total,0),off=body.coupon==='SAVE10'?Math.round(sum*.1):body.coupon==='FLAT50'&&sum>=499?50:0;
  if(!drafts.length||!addr||sum-off<1)return json(400,{error:'Cart ya address khali hai'});
  drafts.forEach(o=>Object.assign(o,{total:o.total-Math.round(off*o.total/sum),date:new Date().toLocaleDateString('en-IN',{timeZone:'Asia/Kolkata'}),status:'Order placed',payStatus:'Paid',stars:0,addr,pay:'Online (UPI)',by:me.email}));
  // COD order bhi server hi banata hai, taaki price koi badal na sake
  if(cod){const batch=db.batch();
   drafts.forEach(o=>{delete o.payStatus;o.pay='Cash on Delivery';batch.set(db.doc('orders/'+o.oid),o)});
   batch.set(db.doc('users/'+me.uid),{cart:[]},{merge:true});await batch.commit();
   return json(200,{oid:drafts[0].oid})}
  const id='WC'+now+Math.floor(Math.random()*1000),amount=drafts.reduce((s,o)=>s+o.total,0),back=`${SITE}/?pay=${id}`;
  await db.doc('payments/'+id).set({uid:me.uid,drafts,amount,status:'pending'});
  const r=await zap('create-order',{order_id:id,amount:String(amount),customer_mobile:(addr.match(/\b\d{10}\b/)||[''])[0],remark:'WellCart order',success_url:back,failed_url:back,timeout_url:back,webhook_url:`${SITE}/.netlify/functions/pay?webhook=${id}`});
  const link=r.payment_url||r.data?.payment_url;return link?json(200,{url:link}):json(502,{error:r.message||'ZapUPI error'});
 }catch(e){console.error(e);return json(500,{error:e.code||e.message})}
};
