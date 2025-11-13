/* eslint-disable no-undef */
importScripts("https://www.gstatic.com/firebasejs/10.13.0/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/10.13.0/firebase-messaging-compat.js");

firebase.initializeApp({
  apiKey: "AIzaSyBiH11j52RnSfcApZXyMMMZNKd0gzVy99Y",
  authDomain: "zoomcar-notifications.firebaseapp.com",
  projectId: "zoomcar-notifications",
  storageBucket: "zoomcar-notifications.firebasestorage.app",
  messagingSenderId: "630323111316",
  appId: "1:630323111316:web:38447d7aaa1825be169b81",
});

const messaging = firebase.messaging();

messaging.onBackgroundMessage(function (payload) {
  console.log("📩 Received background message ", payload);
  const notificationTitle = payload.notification.title;
  const notificationOptions = {
    body: payload.notification.body,
    icon: "/logo192.png",
    sound: "/ding.mp3" // Only supported when installed as PWA
  };

  self.registration.showNotification(notificationTitle, notificationOptions);
});
