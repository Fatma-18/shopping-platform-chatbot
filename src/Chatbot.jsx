import React, { useState, useRef, useEffect } from "react";
import { MessageCircle, X, Send, Sparkles } from "lucide-react";

const C = {
  paper: "#F7F7F4", ink: "#171717", stone: "#E9E7E1",
  sage: "#5F6F52", muted: "#8A8A82", line: "#DEDCD5", white: "#FFFFFF",
};

/**
 * Floating ÉCRU chat assistant powered by Google Gemini.
 *
 * Talks to /api/chat (see api/chat.js) so the API key stays on the server.
 * Pass `products` in so the assistant can answer catalogue questions.
 */
export default function Chatbot({ products = [] }) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content:
        "Hi, I'm the ÉCRU assistant. I can help with our products, orders, shipping, returns, payment, or any feedback you have. How can I help?",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const scroller = useRef(null);

  // Auto-scroll to the latest message
  useEffect(() => {
    if (scroller.current) scroller.current.scrollTop = scroller.current.scrollHeight;
  }, [messages, loading, open]);

  // Build a compact product summary the model can reference
  const catalogueContext = products
    .map((p) => `- ${p.name} (${p.category}) — $${p.price}. ${p.desc}`)
    .join("\n");

  const systemPrompt = `You are the ÉCRU customer support assistant. ÉCRU is a modern minimal clothing brand. You ONLY help with topics related to ÉCRU and its business.

YOU CAN HELP WITH:
- Products (the catalogue below): styles, materials, sizing, availability, recommendations
- Orders: placing, tracking, modifying, cancelling
- Shipping: rates, timing, destinations, lost packages
- Returns, exchanges, refunds
- Payment: methods accepted, payment issues, billing questions
- Account: login, signup, password, profile
- Complaints, feedback, product reviews, quality concerns
- Store policies, sustainability, materials sourcing
- General questions about the ÉCRU brand and its services

YOU MUST DECLINE (politely, in one short sentence):
- General knowledge questions (history, science, news, definitions)
- Math, coding, homework, translations
- Weather, sports, entertainment, recipes
- Life advice, relationships, emotional support
- Other brands or comparison shopping outside ÉCRU
- Anything not connected to ÉCRU's business

When declining, say something like: "I'm just the ÉCRU assistant — I can only help with our products, orders, shipping, returns, payment and feedback. Is there anything ÉCRU-related I can help with?" Do not answer the off-topic question even partially. Do not roleplay as a different assistant.

Be concise (2–4 sentences), warm, and professional.

ÉCRU CATALOGUE:
${catalogueContext}

POLICIES:
- Shipping: free over $150, otherwise $12 flat; ships worldwide; carbon-neutral
- Returns: 30 days, free return shipping, item must be unworn with tags
- Payment: all major cards accepted; demo store, no real charges processed
- Materials: natural fibres (wool, merino, cotton, linen, silk, cashmere), ethically made`;

  const send = async () => {
    const text = input.trim();
    if (!text || loading) return;

    const next = [...messages, { role: "user", content: text }];
    setMessages(next);
    setInput("");
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ system: systemPrompt, messages: next }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || `Request failed (${res.status})`);
      }

      const data = await res.json();
      setMessages([...next, { role: "assistant", content: data.reply }]);
    } catch (e) {
      setError(e.message);
      setMessages([
        ...next,
        {
          role: "assistant",
          content:
            "Sorry — I couldn't reach the assistant just now. Please try again in a moment.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const onKey = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  };

  return (
    <>
      {/* Floating launcher button */}
      {!open && (
        <button
          onClick={() => setOpen(true)}
          aria-label="Open chat assistant"
          className="fixed bottom-6 right-6 flex h-14 w-14 items-center justify-center rounded-full shadow-lg transition hover:scale-105"
          style={{ backgroundColor: C.ink, color: C.white, zIndex: 50 }}
        >
          <MessageCircle size={22} strokeWidth={1.6} />
        </button>
      )}

      {/* Chat panel */}
      {open && (
        <div
          className="fixed bottom-6 right-6 flex flex-col shadow-2xl"
          style={{
            width: "min(380px, calc(100vw - 32px))",
            height: "min(560px, calc(100vh - 96px))",
            backgroundColor: C.paper,
            border: `1px solid ${C.line}`,
            zIndex: 50,
          }}
        >
          {/* Header */}
          <div
            className="flex items-center justify-between px-4 py-3"
            style={{ borderBottom: `1px solid ${C.line}`, backgroundColor: C.ink }}
          >
            <div className="flex items-center gap-2">
              <Sparkles size={15} style={{ color: C.sage }} />
              <span className="text-sm tracking-widest" style={{ color: C.white }}>
                ÉCRU ASSISTANT
              </span>
            </div>
            <button onClick={() => setOpen(false)} aria-label="Close chat">
              <X size={18} style={{ color: C.white }} />
            </button>
          </div>

          {/* Messages */}
          <div ref={scroller} className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
            {messages.map((m, i) => (
              <Bubble key={i} role={m.role} content={m.content} />
            ))}
            {loading && <Bubble role="assistant" content={<Typing />} />}
          </div>

          {error && (
            <div className="px-4 pb-2 text-xs" style={{ color: "#C0573C" }}>
              {error}
            </div>
          )}

          {/* Input */}
          <div className="flex items-center gap-2 px-3 py-3" style={{ borderTop: `1px solid ${C.line}` }}>
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={onKey}
              placeholder="Ask about ÉCRU…"
              disabled={loading}
              className="flex-1 bg-transparent px-2 py-2 text-sm outline-none"
              style={{ color: C.ink }}
            />
            <button
              onClick={send}
              disabled={loading || !input.trim()}
              aria-label="Send"
              className="flex h-9 w-9 items-center justify-center transition disabled:opacity-40"
              style={{ backgroundColor: C.ink, color: C.white }}
            >
              <Send size={15} />
            </button>
          </div>
        </div>
      )}
    </>
  );
}

function Bubble({ role, content }) {
  const isUser = role === "user";
  return (
    <div className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
      <div
        className="max-w-[80%] px-3 py-2 text-sm leading-relaxed"
        style={{
          backgroundColor: isUser ? C.ink : C.stone,
          color: isUser ? C.white : C.ink,
          whiteSpace: "pre-wrap",
        }}
      >
        {content}
      </div>
    </div>
  );
}

function Typing() {
  return (
    <span className="inline-flex items-center gap-1" style={{ color: C.muted }}>
      <Dot delay={0} />
      <Dot delay={150} />
      <Dot delay={300} />
    </span>
  );
}

function Dot({ delay }) {
  return (
    <span
      style={{
        width: 5,
        height: 5,
        borderRadius: "50%",
        backgroundColor: C.muted,
        display: "inline-block",
        animation: `ecruBlink 1s ${delay}ms infinite`,
      }}
    />
  );
}

// Inject the keyframes once
if (typeof document !== "undefined" && !document.getElementById("ecru-chat-anim")) {
  const s = document.createElement("style");
  s.id = "ecru-chat-anim";
  s.textContent = `@keyframes ecruBlink { 0%,80%,100% { opacity:.2 } 40% { opacity:1 } }`;
  document.head.appendChild(s);
}
