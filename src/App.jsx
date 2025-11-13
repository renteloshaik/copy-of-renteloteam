import React, { Suspense, useEffect } from "react";
import { Routes, Route } from "react-router-dom";
import Header from "./components/Header";
import Footer from "./components/Footer";
import { messaging, db } from "../firebase.js";
import { getToken, onMessage } from "firebase/messaging";
import { collection, onSnapshot, orderBy, query, doc, setDoc } from "firebase/firestore";
import Logo from "./assests/logo.png";

// Lazy Imports
const Dashboard = React.lazy(() => import("./Dashboard"));
const TodayDrops = React.lazy(() => import("./components/TodayDrops"));
const ZoomcarTracker = React.lazy(() => import("./components/ZoomcarTracker"));
const ZoomcarVehicles = React.lazy(() => import("./components/ZoomcarVehicles"));
const PayPendingPage = React.lazy(() => import("./components/PayPendingPage"));
const PendingDrops = React.lazy(() => import("./components/PendingDrops"));
const VehicleSelection = React.lazy(() => import("./Checking/pages/VehicleSelection.jsx"));
const AddVehicle = React.lazy(() => import("./Checking/pages/AddVehicle.jsx"));
const EditVehicle = React.lazy(() => import("./Checking/pages/EditVehicle.jsx"));
const DisplayTv = React.lazy(() => import("./components/DisplayTv.jsx"));
const ViewMessages = React.lazy(() => import("./components/ViewMessage.jsx"));
const FCMDashboard = React.lazy(() => import("./components/FCMDashboard.jsx"));


const CallReports = React.lazy(() => import("./reports/CallReports.jsx"));
const ManagerTasks = React.lazy(() => import("./reports/ManagerTasks.jsx"));
const AgentTasks = React.lazy(() => import("./reports/TaskManager.jsx"));



// ✅ Save FCM Token to Firestore
async function saveTokenToFirestore(token) {
  if (!token) return;
  try {
    await setDoc(doc(db, "tokens", token), {
      createdAt: new Date().toISOString(),
    });
    console.log("✅ Token saved to Firestore:", token);
  } catch (err) {
    console.error("❌ Error saving token:", err);
  }
}

export default function App() {
  useEffect(() => {
    // ✅ Register Service Worker for FCM
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker
        .register("/firebase-messaging-sw.js")
        .then((reg) => console.log("✅ Service Worker registered:", reg))
        .catch((err) => console.error("❌ SW registration failed:", err));
    }

    // ✅ Ask for notification permission
    Notification.requestPermission().then((permission) => {
      if (permission === "granted") {
        getToken(messaging, {
          vapidKey:
            "BK8cduJZfwBxqh_9lrvgVAxU02cIh8VWjhKvy60-NwpRdVzeUcraIvvfo_lvpmiUI_6O68F1g6zafKtSKcfIMUI",
        })
          .then((token) => {
            console.log("✅ FCM Token:", token);
            saveTokenToFirestore(token);
          })
          .catch((err) => console.error("Error getting token:", err));
      } else {
        console.warn("🔕 Notifications permission denied");
      }
    });

    // ✅ Foreground FCM Message Listener
    onMessage(messaging, (payload) => {
      console.log("🔔 FCM Foreground Message:", payload);
      const { title, body } = payload.notification;

      // 🔊 Play notification sound
      const audio = new Audio("/ding.mp3");
      audio.play().catch((err) => console.warn("Autoplay blocked:", err));

      // ✅ Show browser notification
      new Notification(title, {
        body,
        icon: Logo,
      });
    });

    // ✅ Firestore real-time listener (for manual notifications)
    const q = query(collection(db, "emails"), orderBy("timestamp", "desc"));
    let latestTime = null;

    const unsub = onSnapshot(q, (snapshot) => {
      if (!snapshot.empty) {
        const newest = snapshot.docs[0].data();
        if (latestTime && newest.timestamp !== latestTime) {
          const audio = new Audio("/ding.mp3");
          audio.play().catch(() => {});
          new Notification("📩 New Email Alert", {
            body: `${newest.subject || "New message"} - ${
              newest.message?.slice(0, 100) || ""
            }`,
            icon: Logo,
          });
        }
        latestTime = newest.timestamp;
      }
    });

    return () => unsub();
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Header />
      <main className="flex-grow w-full mx-auto">
        <Suspense fallback={<div className="text-center mt-20">Loading...</div>}>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/today-drops" element={<TodayDrops />} />
            <Route path="/zoomcarbookings" element={<ZoomcarTracker />} />
            <Route path="/zoomcarvehicles" element={<ZoomcarVehicles />} />
            <Route path="/paypending" element={<PayPendingPage />} />
            <Route path="/pendingdrops" element={<PendingDrops />} />
            <Route path="/vehicles" element={<VehicleSelection />} />
            <Route path="/add" element={<AddVehicle />} />
            <Route path="/edit" element={<EditVehicle />} />
            <Route path="/tv" element={<DisplayTv />} />
            <Route path="/view-messages" element={<ViewMessages />} />
            <Route path="/fcm-dashboard" element={<FCMDashboard />} />
            <Route path="/vehicles" element={<vcDashboard />} />
            <Route path="/callreports" element={<CallReports />} />
            <Route path="/managertasks" element={<ManagerTasks />} />
            <Route path="/agenttasks" element={<AgentTasks />} />

          </Routes>
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
