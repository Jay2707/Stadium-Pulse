import { GoogleGenerativeAI } from "@google/generative-ai";

let client = null;

export function getModel() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;
  if (!client) client = new GoogleGenerativeAI(apiKey);
  return client.getGenerativeModel({ model: "gemini-2.0-flash" });
}

// Fallback provider: Groq (OpenAI-compatible REST API, generous free tier).
// Used automatically if Gemini is unavailable, quota-limited, or errors out.
export async function callGroq(prompt) {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) return null;

  const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: "openai/gpt-oss-20b",
      messages: [{ role: "user", content: prompt }],
      // Reasoning tokens count toward the cap, so a tight one can leave no room for the answer.
      reasoning_effort: "low",
      max_tokens: 800,
      temperature: 0.3,
    }),
  });

  if (!res.ok) {
    throw new Error(`Groq API error: ${res.status}`);
  }
  const data = await res.json();
  return data.choices?.[0]?.message?.content?.trim() || null;
}

