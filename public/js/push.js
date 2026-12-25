// Web push: token banana, app khula ho tab notification dikhana, aur check report
let installer=null,tokenFor='';
const canPush=()=>LIVE&&!!firebase.messaging&&'Notification' in window&&'serviceWorker' in navigator;
const NO_PUSH='Is browser/APK mein web notification support nahi hai';
async function makeToken(u){
 await navigator.serviceWorker.register('firebase-messaging-sw.js');const reg=await navigator.serviceWorker.ready;
 const t=await firebase.messaging().getToken({vapidKey:VAPID_KEY,serviceWorkerRegistration:reg});
 await DB.collection('users').doc(u.uid).set({fcmTokens:firebase.firestore.FieldValue.arrayUnion(t)},{merge:true});return t}
async function saveToken(){const u=canPush()&&FB.currentUser;if(!u||Notification.permission!=='granted'||tokenFor===u.uid)return;
 tokenFor=u.uid;try{await makeToken(u)}catch(e){tokenFor='';toast('Notification setup error: '+(e.code||e.message))}}
async function checkPush(){const log=[],add=t=>{log.push(t);toast(log.join('\n'))};
 try{
  if(!canPush())return add(LIVE?'❌ '+NO_PUSH:'Preview mein notification nahi chalte, live app mein check karein');
  if(await Notification.requestPermission()!=='granted')return add('❌ Permission band hai. Phone settings mein on karein');
  add('✅ Permission on hai');
  const u=FB.currentUser;if(!u)return add('❌ Pehle login karein');
  await makeToken(u);add('✅ Token save ho gaya');
  const r=await fetch('/.netlify/functions/push',{method:'POST',headers:{Authorization:'Bearer '+await u.getIdToken()},body:JSON.stringify({type:'test',id:0})});
  add((r.ok?'✅':'❌')+' Server '+r.status+': '+(r.status===404?'push function deploy nahi hua':(await r.text()).slice(0,200)));
 }catch(e){add('❌ '+(e.code||e.message))}}
// Server se push bhejwana (order update, offer, wallet)
async function sendPush(type,id){const u=LIVE&&FB.currentUser;if(!u)return'';
 try{const r=await fetch('/.netlify/functions/push',{method:'POST',headers:{Authorization:'Bearer '+await u.getIdToken()},body:JSON.stringify({type,id})});const t=(await r.text()).slice(0,200);return r.ok?t:'Push nahi gaya: '+r.status+' '+t}catch(e){return'Push nahi gaya: '+e.message}}
if(canPush()&&!window.FB_APP)firebase.messaging().onMessage(async m=>{const n=m.notification||{};toast((n.title||'')+'\n'+(n.body||''));
 try{const reg=await navigator.serviceWorker.ready;await reg.showNotification(n.title||'BazaarGo',{body:n.body,icon:'img/icon-192.png',image:n.image,data:{link:m.fcmOptions?.link}})}catch(e){}});
