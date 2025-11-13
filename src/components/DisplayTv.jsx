import React, { useEffect, useState } from "react";
import { collection, onSnapshot, orderBy, query } from "firebase/firestore";
import { db } from "../../firebase";

export default function DisplayTv() {
  const [emails, setEmails] = useState([]);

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

  if (!emails.length) {
    return (
      <div className="h-screen flex items-center justify-center bg-black text-white text-4xl">
        Waiting for messages...
      </div>
    );
  }

  const latest = emails[0];

  return (
    <div className="min-h-87 flex flex-col items-center justify-center text-red-700 text-center p-6 mt-14">
      <h1 className="text-3xl font-bold mb-6">{latest.subject}</h1>
      <p className="text-lg max-w-3xl text-black">{latest.message}</p>
    </div>
  );
}
