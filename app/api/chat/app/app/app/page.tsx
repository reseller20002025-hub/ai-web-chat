"use client";

import { useState } from "react";

export default function Page() {
  const [messages, setMessages] = useState<any[]>([]);
  const [input, setInput] = useState("");

  const sendMessage = async () => {
    if (!input) return;

    const userText = input;
    setMessages((m) => [...m, { role: "user", text: userText }]);
    setInput("");

    const res = await fetch("/api/chat", {
      method: "POST",
      body: JSON.stringify({ message: userText }),
    });

    const reader = res.body!.getReader();
    const decoder = new TextDecoder();

    let aiText = "";

    setMessages((m) => [...m, { role: "ai", text: "" }]);

    while (true) {
      const { value, done } = await reader.read();
      if (done) break;

      aiText += decoder.decode(value);

      setMessages((m) => {
        const copy = [...m];
        copy[copy.length - 1].text = aiText;
        return copy;
      });
    }
  };

  return (
    <div className="h-screen flex flex-col bg-black text-white">
      
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.map((m, i) => (
          <div key={i} className={m.role === "user" ? "text-right" : "text-left"}>
            <div className="inline-block p-3 rounded bg-zinc-800 max-w-xl">
              {m.text}
            </div>
          </div>
        ))}
      </div>

      <div className="p-3 flex gap-2 border-t border-zinc-800">
        <input
          className="flex-1 p-2 bg-zinc-900 rounded"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask something..."
        />
        <button
          onClick={sendMessage}
          className="bg-blue-600 px-4 rounded"
        >
          Send
        </button>
      </div>
    </div>
  );
}
