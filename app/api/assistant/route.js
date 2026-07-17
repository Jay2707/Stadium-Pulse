import { NextResponse } from "next/server";
import { getModel, callGroq } from "@/lib/gemini";
import { FALLBACKS, VALID_MODES, buildPrompt } from "@/lib/personas";

const MAX_MESSAGE_LENGTH = 500;
const MAX_HISTORY_ITEMS = 8;

// --- Simple in-memory rate limiter (per server instance) ---
// Not a substitute for a distributed limiter in production, but stops
// basic spam/abuse on a single deployment without extra infrastructure.
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 15;
const requestLog = new Map();

/**
 * @param {string} key - identifier to rate limit on (typically client IP)
 * @returns {boolean} true if the key has exceeded the request threshold
 */
function isRateLimited(key) {
  const now = Date.now();
  const timestamps = (requestLog.get(key) || []).filter(
    (t) => now - t < RATE_LIMIT_WINDOW_MS
  );
  timestamps.push(now);
  requestLog.set(key, timestamps);
  return timestamps.length > RATE_LIMIT_MAX_REQUESTS;
}

/** Trims and length-caps user-supplied text before it reaches any LLM prompt. */
function sanitizeText(text) {
  if (typeof text !== "string") return "";
  return text.slice(0, MAX_MESSAGE_LENGTH).trim();
}

/** Normalizes and validates the incoming chat history payload. */
function parseHistory(rawHistory) {
  const list = Array.isArray(rawHistory) ? rawHistory : [];
  return list.slice(-MAX_HISTORY_ITEMS).map((m) => ({
    role: m?.role === "assistant" ? "assistant" : "user",
    text: sanitizeText(m?.text),
  }));
}

/**
 * Resolves a reply using a three-tier provider chain: Gemini (primary),
 * Groq (fallback), then a static offline response — so the assistant
 * never returns an error to the fan/staff member using it.
 */
async function resolveReply(mode, prompt) {
  const model = getModel();
  if (model) {
    try {
      const result = await model.generateContent(prompt);
      const reply = result.response.text().trim();
      if (reply) return { reply, provider: "gemini" };
    } catch (err) {
      console.error("Gemini error, falling back:", err?.message || err);
    }
  }

  try {
    const groqReply = await callGroq(prompt);
    if (groqReply) return { reply: groqReply, provider: "groq" };
  } catch (err) {
    console.error("Groq fallback error:", err?.message || err);
  }

  return { reply: FALLBACKS[mode] || FALLBACKS.navigate, provider: "offline" };
}

export async function POST(req) {
  try {
    const ip =
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";

    if (isRateLimited(ip)) {
      return NextResponse.json(
        { reply: "Too many requests — please wait a moment before trying again." },
        { status: 429 }
      );
    }

    const body = await req.json();
    const mode = VALID_MODES.has(body?.mode) ? body.mode : "navigate";
    const history = parseHistory(body?.history);

    if (history.length === 0 || !history[history.length - 1].text) {
      return NextResponse.json(
        { reply: "Please type a message first." },
        { status: 400 }
      );
    }

    const prompt = buildPrompt(mode, history);
    const { reply, provider } = await resolveReply(mode, prompt);
    return NextResponse.json({ reply, provider });
  } catch (err) {
    console.error("Assistant route error:", err);
    return NextResponse.json(
      { reply: "Something went wrong reaching the AI service. Please try again in a moment." },
      { status: 200 }
    );
  }
}
