import React, { useState, useEffect } from "react";
import { db } from "../../firebase";
import {
  collection,
  getDocs,
  addDoc,
  serverTimestamp,
} from "firebase/firestore";
import { Send, Bell, Database } from "lucide-react";

export default function FCMDashboard() {
  const [activeTab, setActiveTab] = useState("send");
  const [tokens, setTokens] = useState([]);
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");

  // ✅ Fetch FCM Tokens
  useEffect(() => {
    const fetchTokens = async () => {
      const snapshot = await getDocs(collection(db, "tokens"));
      const list = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setTokens(list);
    };
    fetchTokens();
  }, []);

  // ✅ Handle Send Message (to Firestore emails collection)
  const handleSend = async (e) => {
    e.preventDefault();
    if (!subject.trim() || !message.trim()) {
      alert("Please fill both Subject and Message fields!");
      return;
    }

    setSending(true);
    try {
      await addDoc(collection(db, "emails"), {
        subject,
        message,
        timestamp: serverTimestamp(),
      });

      setSuccessMsg("Message sent successfully!");
      setSubject("");
      setMessage("");
      setTimeout(() => setSuccessMsg(""), 4000);
    } catch (error) {
      console.error("❌ Error sending message:", error);
      alert("Failed to send message. Check console for details.");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white mt-14 to-blue-50 py-10 px-4 flex flex-col items-center">
      <h1 className="text-4xl font-bold text-red-700 mb-8">
        FCM Dashboard
      </h1>

      {/* Tabs */}
      <div className="flex gap-3 mb-8 flex-wrap justify-center">
        <button
          onClick={() => setActiveTab("send")}
          className={`px-4 py-2 rounded-lg font-semibold flex items-center gap-2 transition ${
            activeTab === "send"
              ? "bg-red-600 text-white"
              : "bg-gray-200 text-gray-700 hover:bg-gray-300"
          }`}
        >
          <Send size={18} /> Send FCM Message
        </button>
        <button
          onClick={() => setActiveTab("tokens")}
          className={`px-4 py-2 rounded-lg font-semibold flex items-center gap-2 transition ${
            activeTab === "tokens"
              ? "bg-red-600 text-white"
              : "bg-gray-200 text-gray-700 hover:bg-gray-300"
          }`}
        >
          <Database size={18} /> Collected FCM Tokens
        </button>
      </div>

      {/* Tab 1: Send Message */}
      {activeTab === "send" && (
        <form
          onSubmit={handleSend}
          className="w-full max-w-xl bg-white shadow-md rounded-2xl p-6 border border-gray-200"
        >
          <h2 className="text-2xl font-bold mb-4 flex items-center gap-2 text-zinc-900">
            <Bell size={22} /> Send FCM Notification
          </h2>

          {successMsg && (
            <div className="bg-green-100 text-green-800 px-4 py-2 rounded-lg mb-4">
              {successMsg}
            </div>
          )}

          <label className="block mb-3 font-medium text-gray-700">
            Subject
          </label>
          <input
            type="text"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-400 outline-none"
            placeholder="Enter message subject..."
          />

          <label className="block mt-5 mb-3 font-medium text-gray-700">
            Message
          </label>
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            rows="5"
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-400 outline-none resize-none"
            placeholder="Write your FCM message content here..."
          ></textarea>

          <button
            type="submit"
            disabled={sending}
            className={`mt-6 w-full flex justify-center items-center gap-2 font-semibold py-2 rounded-lg text-white transition ${
              sending ? "bg-gray-400 cursor-not-allowed" : "bg-red-600 hover:bg-red-700"
            }`}
          >
            {sending ? "Sending..." : "Send Message"}
          </button>
        </form>
      )}

      {/* Tab 2: Collected FCM Tokens */}
      {activeTab === "tokens" && (
        <div className="w-full max-w-5xl bg-white shadow-md rounded-2xl p-6 border border-gray-200 overflow-x-auto">
          <h2 className="text-2xl font-bold mb-4 text-zinc-900">
            Collected FCM Tokens ({tokens.length})
          </h2>
          {tokens.length === 0 ? (
            <p className="text-gray-600 text-center mt-10">No tokens found yet...</p>
          ) : (
            <table className="min-w-full text-sm border border-gray-300 rounded-lg">
              <thead className="bg-red-600 text-white">
                <tr>
                  <th className="p-3 text-left">Token</th>
                  <th className="p-3 text-left">Created At</th>
                </tr>
              </thead>
              <tbody>
                {tokens.map((t, i) => (
                  <tr
                    key={t.id}
                    className={`border-t ${
                      i % 2 === 0 ? "bg-gray-50" : "bg-white"
                    }`}
                  >
                    <td className="p-3 break-all">{t.id}</td>
                    <td className="p-3 text-gray-600">
                      {t.createdAt
                        ? new Date(t.createdAt).toLocaleString()
                        : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  );
}
