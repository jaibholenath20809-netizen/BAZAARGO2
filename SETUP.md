# BazaarGo 2.0

## Folder
- public/            Customer app (wellcart.site)
- public/admin/      Admin panel (wellcart.site/admin/)
- public/js/store.js, public/css/base.css : dono ka saanjha data aur theme
- netlify/functions/ Email OTP aur push server

## Deploy
Netlify ko GitHub repo se jodein (ya `npm install && npx netlify-cli deploy --prod`).
Sirf folder drag-and-drop karne par functions aam taur par deploy nahi hote.

## Netlify environment variables
- FIREBASE_SERVICE_ACCOUNT : Firebase > Project settings > Service accounts > private key (poori JSON)
- GMAIL_USER : OTP bhejne wala Gmail
- GMAIL_APP_PASSWORD : us Gmail ka App Password (2-Step Verification on karke)

## Firebase
- Authentication: Google aur Email/Password (admin ke liye) on, Authorized domain wellcart.site
- Admin user: username@bazaargo.app, aur Firestore mein admins/{uid} document
- Rules: `otps` collection client ke liye band rahe

## UI
- public/js/fx.js : splash, skeleton, animation, back button
- "Dobara back se exit" browser, installed PWA aur TWA ke liye hai. WebView APK mein Android ka back button
  webView.goBack() par juda hona chahiye, warna app seedha band ho sakti hai.

## Online payment (ZapUPI)
- Netlify environment variable ZAPUPI_KEY mein key daalein (code mein nahi).
- firestore.rules ko Firebase Console mein publish karein.
