// Sirf Android app ke andar chalta hai; browser mein kuch nahi badalta
if(window.AndroidApp){
 armed=true; // exit toast ab Android dikhata hai
 window.appBack=()=>{
  if(closeModal){closeModal(false);return true}
  if(depth>0){history.back();return true}
  if(route()!=='home'){go('home',true);return true}
  return false};

 ACT.google=()=>AndroidApp.postMessage('google');
 window.onGoogleToken=t=>FB.signInWithCredential(firebase.auth.GoogleAuthProvider.credential(t))
  .catch(e=>{A.err='Google login nahi hua: '+(e.code||e.message);render()});
 window.onGoogleError=m=>{A.err='Google login nahi hua: '+m;render()};

 let appToken='';
 window.onAppToken=async t=>{const u=FB.currentUser;if(!u)return;appToken=t;
  try{await DB.collection('users').doc(u.uid).set({appTokens:firebase.firestore.FieldValue.arrayUnion(t)},{merge:true})}catch(e){fail(e)}};
 saveToken=async()=>AndroidApp.postMessage('push');
 askPush=async()=>{};
 ACT.checkPush=async()=>{if(!FB.currentUser)return toast('Pehle login karein');
  AndroidApp.postMessage('push');await wait(2500);toast(await sendPush('test',0)||'Token nahi mila')};

 const out=FB.signOut.bind(FB);
 FB.signOut=async()=>{const u=FB.currentUser;
  if(u&&appToken)await DB.collection('users').doc(u.uid).update({appTokens:firebase.firestore.FieldValue.arrayRemove(appToken)}).catch(()=>{});
  return out()};
}
