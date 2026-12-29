"use client";
import { useState, useRef, useEffect, useCallback } from "react";

// Prompts ask for plain text, but models still slip into markdown: turn it into lines this chat can show.
const plain = (text) =>
  text
    .replace(/^[ \t:|-]*-{3,}[ \t:|-]*$\n?/gm, "") // table rules, ---
    .replace(/^[ \t]*\|(.+)\|[ \t]*$/gm, (_, row) => `- ${row.split("|").map((c) => c.trim()).filter(Boolean).join(", ")}`)
    .replace(/^#{1,6}[ \t]+/gm, "")
    .replace(/^([ \t]*)\*[ \t]+/gm, "$1- ")
    .replace(/(?<!\*)\*([^*\n]+)\*(?!\*)/g, "$1")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

// **bold** is the one mark that is rendered.
const withBold = (text) => text.split("**").map((part, i) => (i % 2 ? <strong key={i}>{part}</strong> : part));

export default function AssistantChat({ mode, placeholder, starter, quickPrompts = [] }) {
  const [messages, setMessages] = useState([
    { role: "assistant", text: starter },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const logRef = useRef(null);

  // Scroll the conversation only; scrollIntoView would drag the whole page along.
  useEffect(() => {
    logRef.current.scrollTop = logRef.current.scrollHeight;
  }, [messages, loading]);

  const send = useCallback(
    async (text) => {
      const value = (text ?? input).trim();
      if (!value || loading) return;
      const next = [...messages, { role: "user", text: value }];
      setMessages(next);
      setInput("");
      setLoading(true);
      try {
        const res = await fetch("/api/assistant", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            mode,
            history: next.slice(-8).map((m) => ({ role: m.role, text: m.text })),
          }),
        });
        const data = await res.json();
        setMessages((cur) => [
          ...cur,
          {
            role: "assistant",
            text: plain(data.reply || "I couldn't reach the AI service just now — please try again."),
          },
        ]);
      } catch {
        setMessages((cur) => [
          ...cur,
          { role: "assistant", text: "The connection dropped before the assistant could answer. Please send that again." },
        ]);
      } finally {
        setLoading(false);
      }
    },
    [input, loading, mode, messages]
  );

  return (
    <div className="flex flex-col">
      <div
        ref={logRef}
        className="mb-5 max-h-[min(30rem,60svh)] space-y-4 overflow-y-auto overscroll-contain"
        role="log"
        aria-live="polite"
        aria-label="Conversation with AI assistant"
        tabIndex={0}
      >
        {messages.map((m, i) => (
          <div
            key={i}
            className={`message w-fit max-w-[88%] whitespace-pre-line break-words ${
              m.role === "user" ? "ml-auto bg-accent px-4 py-2.5 font-medium text-bg" : "text-lg"
            }`}
          >
            <span className="sr-only">{m.role === "user" ? "You said: " : "Assistant said: "}</span>
            {withBold(m.text)}
          </div>
        ))}
        {loading && (
          <div className="thinking message flex items-center text-muted">
            <i /><i /><i />
            <span className="ml-2">Thinking…</span>
          </div>
        )}
      </div>

      {quickPrompts.length > 0 && (
        <div className="mb-5 flex flex-wrap gap-2" role="group" aria-label="Suggested questions">
          {quickPrompts.map((q) => (
            <button
              key={q}
              type="button"
              onClick={() => send(q)}
              aria-label={`Ask: ${q}`}
              className="press min-h-11 border border-line px-3.5 py-2 text-left text-sm hover:border-accent hover:bg-accent hover:text-bg"
            >
              {q}
            </button>
          ))}
        </div>
      )}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          send();
        }}
        className="flex border-b-2 border-muted transition-colors focus-within:border-fg"
      >
        <label htmlFor="assistant-chat-input" className="sr-only">
          Type your message to the assistant
        </label>
        <input
          id="assistant-chat-input"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={placeholder}
          maxLength={500}
          autoComplete="off"
          className="min-w-0 flex-1 bg-transparent py-3.5 text-base outline-none placeholder:text-muted"
        />
        <button
          type="submit"
          disabled={loading}
          aria-label="Send message"
          className="press group flex min-h-11 items-center gap-2 px-4 font-semibold hover:bg-accent hover:text-bg disabled:opacity-50"
        >
          Send
          <svg aria-hidden="true" viewBox="0 0 16 16" className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M1 8h13M9 3l5 5-5 5" />
          </svg>
        </button>
      </form>
    </div>
  );
}
