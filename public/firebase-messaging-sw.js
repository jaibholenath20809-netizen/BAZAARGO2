importScripts('https://www.gstatic.com/firebasejs/10.14.1/firebase-app-compat.js','https://www.gstatic.com/firebasejs/10.14.1/firebase-messaging-compat.js','js/config.js');
firebase.initializeApp(firebaseConfig);
// App khula hone par dikhayi notification ka click
addEventListener('notificationclick',e=>{const link=e.notification.data?.link;if(!link)return;e.notification.close();e.waitUntil(clients.openWindow(link))});
// Console se bheja notification apne aap dikhta hai; click par campaign ka link khulta hai.
firebase.messaging();
