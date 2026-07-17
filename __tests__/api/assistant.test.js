/**
 * @jest-environment node
 */
import { POST } from "@/app/api/assistant/route";

function makeRequest(body, headers = {}) {
  return new Request("http://localhost/api/assistant", {
    method: "POST",
    headers: { "Content-Type": "application/json", ...headers },
    body: JSON.stringify(body),
  });
}

describe("/api/assistant", () => {
  const modes = [
    "navigate",
    "accessibility",
    "crowd",
    "transport",
    "sustainability",
    "ops",
  ];

  test.each(modes)("returns a non-empty reply for mode=%s", async (mode) => {
    const req = makeRequest({
      mode,
      history: [{ role: "user", text: "Hello, I need help." }],
    });
    const res = await POST(req);
    const data = await res.json();

    expect(res.status).toBe(200);
    expect(typeof data.reply).toBe("string");
    expect(data.reply.length).toBeGreaterThan(0);
  });

  test("falls back to navigate persona for an unknown mode", async () => {
    const req = makeRequest({
      mode: "not-a-real-mode",
      history: [{ role: "user", text: "Where is Gate B?" }],
    });
    const res = await POST(req);
    const data = await res.json();

    expect(res.status).toBe(200);
    expect(typeof data.reply).toBe("string");
  });

  test("returns 400 when the message history is empty", async () => {
    const req = makeRequest({ mode: "navigate", history: [] });
    const res = await POST(req);
    expect(res.status).toBe(400);
  });

  test("returns 400 when the last message has no text", async () => {
    const req = makeRequest({
      mode: "navigate",
      history: [{ role: "user", text: "" }],
    });
    const res = await POST(req);
    expect(res.status).toBe(400);
  });

  test("truncates messages longer than 500 characters instead of erroring", async () => {
    const longText = "a".repeat(2000);
    const req = makeRequest({
      mode: "navigate",
      history: [{ role: "user", text: longText }],
    });
    const res = await POST(req);
    expect(res.status).toBe(200);
  });

  test("degrades gracefully with a malformed JSON body", async () => {
    const req = new Request("http://localhost/api/assistant", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "{not valid json",
    });
    const res = await POST(req);
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(typeof data.reply).toBe("string");
  });

  test("rate limits after exceeding the request threshold from one IP", async () => {
    const ip = "203.0.113.9";
    let lastRes;
    for (let i = 0; i < 17; i++) {
      const req = makeRequest(
        { mode: "navigate", history: [{ role: "user", text: `msg ${i}` }] },
        { "x-forwarded-for": ip }
      );
      lastRes = await POST(req);
    }
    expect(lastRes.status).toBe(429);
  });
});
