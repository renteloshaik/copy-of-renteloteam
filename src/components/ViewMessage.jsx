import React, { useEffect, useState, useRef } from "react";
import { collection, onSnapshot, orderBy, query } from "firebase/firestore";
import { db } from "../../firebase";
import {
  Mail,
  Menu,
  Inbox,
  Star,
  Trash2,
  ChevronLeft,
  ChevronRight,
  ArrowLeft,
  RefreshCcw,
  StarOff,
  Search,
  RotateCcw,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function RTMail() {
  const [emails, setEmails] = useState([]);
  const [selectedEmail, setSelectedEmail] = useState(null);
  const [currentTab, setCurrentTab] = useState("inbox");
  const [starred, setStarred] = useState([]);
  const [trash, setTrash] = useState([]);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [menuExpanded, setMenuExpanded] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [page, setPage] = useState(0);
  const sidebarRef = useRef(null);
  const emailsPerPage = 20;

  useEffect(() => {
    const q = query(collection(db, "emails"), orderBy("timestamp", "desc"));
    const unsub = onSnapshot(q, (snapshot) => {
      const list = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setEmails(list);
    });
    return () => unsub();
  }, []);

  // Close sidebar when clicking outside on mobile
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (
        sidebarRef.current &&
        !sidebarRef.current.contains(e.target) &&
        sidebarOpen
      ) {
        setSidebarOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [sidebarOpen]);

  const inboxEmails = emails.filter((e) => !trash.find((t) => t.id === e.id));
  const starredEmails = starred;
  const trashedEmails = trash;

  const currentList =
    currentTab === "inbox"
      ? inboxEmails
      : currentTab === "starred"
      ? starredEmails
      : trashedEmails;

  const filtered = currentList.filter(
    (e) =>
      e.subject?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      e.message?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const start = page * emailsPerPage;
  const paginated = filtered.slice(start, start + emailsPerPage);

  const toggleStar = (email) => {
    if (starred.find((s) => s.id === email.id)) {
      setStarred(starred.filter((s) => s.id !== email.id));
    } else {
      setStarred([email, ...starred]);
    }
  };

  const moveToTrash = (email) => {
    if (!trash.find((t) => t.id === email.id)) {
      setTrash([email, ...trash]);
    }
    setStarred(starred.filter((s) => s.id !== email.id));
    setSelectedEmail(null);
  };

  const restoreFromTrash = (email) => {
    setTrash(trash.filter((t) => t.id !== email.id));
  };

  return (
    <div className="flex flex-col bg-gray-50 text-gray-800 h-[87vh] overflow-hidden shadow-sm mt-14">
      {/* 🔝 Header */}
      <header className="flex items-center justify-between bg-white border-b border-gray-200 px-3 sm:px-4 py-2 shadow-sm sticky top-0 z-20">
        <div className="flex items-center gap-2 sm:gap-3">
          {!selectedEmail && (
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-2 hover:bg-gray-100 rounded-full sm:hidden"
            >
              <Menu size={20} />
            </button>
          )}
          {selectedEmail && (
            <button
              onClick={() => setSelectedEmail(null)}
              className="p-2 hover:bg-gray-100 rounded-full"
            >
              <ArrowLeft size={20} />
            </button>
          )}
          <h1 className="text-base sm:text-lg font-semibold text-red-600 flex items-center gap-1 sm:gap-2">
            <Mail size={18} className="sm:w-5 sm:h-5" /> RT Mail
          </h1>
        </div>

        {!selectedEmail && (
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="relative w-40 sm:w-64">
              <Search
                size={16}
                className="absolute top-2.5 left-3 text-gray-400"
              />
              <input
                type="text"
                placeholder="Search mail"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-8 pr-3 py-1.5 sm:py-2 border rounded-full bg-gray-100 text-xs sm:text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-400"
              />
            </div>
            <button
              onClick={() => window.location.reload()}
              className="p-2 hover:bg-gray-100 rounded-full"
            >
              <RefreshCcw size={16} className="sm:w-5 sm:h-5" />
            </button>
          </div>
        )}
      </header>

      {/* 🧩 Content */}
      <div className="flex flex-1 overflow-hidden relative">
        {/* 📂 Sidebar */}
        <aside
          ref={sidebarRef}
          className={`fixed sm:static top-0 left-0 h-full sm:h-auto z-30 bg-white border-r border-gray-200 w-60 transform transition-transform duration-300 ease-in-out ${
            sidebarOpen ? "translate-x-0" : "-translate-x-full sm:translate-x-0"
          }`}
        >
          <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 sm:hidden">
            <h2 className="text-sm font-semibold text-gray-700">Menu</h2>
            <button
              onClick={() => setSidebarOpen(false)}
              className="p-2 hover:bg-gray-100 rounded-full"
            >
              <ChevronLeft size={18} />
            </button>
          </div>

          <nav className="p-3 text-gray-700 space-y-1">
            <button
              onClick={() => setMenuExpanded(!menuExpanded)}
              className="flex justify-between items-center w-full px-3 py-2 rounded-lg hover:bg-gray-100 text-gray-700"
            >
              <span className="flex items-center gap-2 font-medium">
                <Inbox size={18} /> All Mails
              </span>
              {menuExpanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
            </button>

            <AnimatePresence>
              {menuExpanded && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="pl-4 space-y-1"
                >
                  <button
                    onClick={() => {
                      setCurrentTab("inbox");
                      setSidebarOpen(false);
                    }}
                    className={`flex items-center w-full px-3 py-2 rounded-lg ${
                      currentTab === "inbox"
                        ? "bg-red-100 text-red-700 font-medium"
                        : "hover:bg-gray-100"
                    }`}
                  >
                    <Inbox size={18} className="mr-3" /> Inbox
                  </button>
                  <button
                    onClick={() => {
                      setCurrentTab("starred");
                      setSidebarOpen(false);
                    }}
                    className={`flex items-center w-full px-3 py-2 rounded-lg ${
                      currentTab === "starred"
                        ? "bg-red-100 text-red-700 font-medium"
                        : "hover:bg-gray-100"
                    }`}
                  >
                    <Star size={18} className="mr-3" /> Starred
                  </button>
                  <button
                    onClick={() => {
                      setCurrentTab("trash");
                      setSidebarOpen(false);
                    }}
                    className={`flex items-center w-full px-3 py-2 rounded-lg ${
                      currentTab === "trash"
                        ? "bg-red-100 text-red-700 font-medium"
                        : "hover:bg-gray-100"
                    }`}
                  >
                    <Trash2 size={18} className="mr-3" /> Trash
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </nav>
        </aside>

        {/* ✉️ Message Area */}
        <div className="flex-1 overflow-y-auto bg-white relative">
          <AnimatePresence mode="wait">
            {!selectedEmail ? (
              <motion.div
                key="list"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ duration: 0.25 }}
              >
                {paginated.length === 0 ? (
                  <p className="text-center text-gray-500 py-10">
                    No messages found.
                  </p>
                ) : (
                  paginated.map((email) => (
                    <div
                      key={email.id}
                      onClick={() => setSelectedEmail(email)}
                      className="flex justify-between items-center px-4 sm:px-5 py-3 border-b hover:bg-gray-50 cursor-pointer transition"
                    >
                      <div className="flex-1 overflow-hidden">
                        <h3 className="font-medium text-gray-800 truncate text-sm sm:text-base">
                          {email.subject || "No Subject"}
                        </h3>
                        <p className="text-xs sm:text-sm text-gray-600 truncate">
                          {email.message || "—"}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 ml-2 sm:gap-3 sm:ml-3">
                        {currentTab === "trash" ? (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              restoreFromTrash(email);
                            }}
                            className="hover:text-green-500 text-gray-400"
                          >
                            <RotateCcw size={16} />
                          </button>
                        ) : (
                          <>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                toggleStar(email);
                              }}
                              className="hover:text-yellow-500 text-gray-400"
                            >
                              {starred.find((s) => s.id === email.id) ? (
                                <Star
                                  className="fill-yellow-400 text-yellow-400"
                                  size={16}
                                />
                              ) : (
                                <StarOff size={16} />
                              )}
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                moveToTrash(email);
                              }}
                              className="hover:text-red-500 text-gray-400"
                            >
                              <Trash2 size={16} />
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </motion.div>
            ) : (
              <motion.div
                key="message"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.25 }}
                className="max-w-3xl mx-auto p-4 sm:p-6"
              >
                <h2 className="text-xl sm:text-2xl font-semibold text-gray-800 mb-2 break-words">
                  {selectedEmail.subject || "No Subject"}
                </h2>
                <p className="text-xs sm:text-sm text-gray-500 mb-4">
                  {selectedEmail.timestamp
                    ? new Date(
                        selectedEmail.timestamp?.seconds * 1000 ||
                          selectedEmail.timestamp
                      ).toLocaleString()
                    : "—"}
                </p>
                <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 sm:p-5 shadow-sm whitespace-pre-wrap leading-relaxed break-words text-gray-700">
                  {selectedEmail.message || "—"}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* 🔻 Footer */}
      <footer className="flex items-center justify-between bg-white border-t border-gray-200 px-3 sm:px-4 py-2 text-xs sm:text-sm text-gray-600">
        <span>
          {currentTab.charAt(0).toUpperCase() + currentTab.slice(1)} ·{" "}
          {filtered.length} messages
        </span>
        <div className="flex items-center gap-1 sm:gap-2">
          <button
            onClick={() => setPage((p) => Math.max(p - 1, 0))}
            disabled={page === 0}
            className={`p-1 sm:p-2 rounded-full ${
              page === 0 ? "text-gray-300" : "hover:bg-gray-100 text-gray-700"
            }`}
          >
            <ChevronLeft size={16} />
          </button>
          <button
            onClick={() =>
              setPage((p) =>
                p < Math.ceil(filtered.length / emailsPerPage) - 1 ? p + 1 : p
              )
            }
            disabled={(page + 1) * emailsPerPage >= filtered.length}
            className={`p-1 sm:p-2 rounded-full ${
              (page + 1) * emailsPerPage >= filtered.length
                ? "text-gray-300"
                : "hover:bg-gray-100 text-gray-700"
            }`}
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </footer>
    </div>
  );
}
