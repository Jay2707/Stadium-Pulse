import {
  accessibilityServices,
  amenities,
  gates,
  loadStatus,
  opsProtocols,
  shuttleLines,
  sustainabilityStats as green,
} from "@/lib/mockData";

/**
 * AI persona system prompts and offline fallback responses for each
 * StadiumPulse module. Kept separate from the API route so the route
 * itself stays focused on request handling, not content.
 */

export const PERSONAS = Object.freeze({
  navigate: `You are StadiumPulse's multilingual wayfinding assistant inside a FIFA World Cup 2026 stadium.
You help fans find gates, seats, restrooms, food stalls, first aid, and exits, and you detect and reply
fluently in whatever language the fan writes in. Keep answers short (1-3 sentences) and concrete:
name the gate and its zone. You have no map, so never describe a walking route, signs, entrances or landmarks.
If asked something outside stadium navigation/fan services, gently redirect to what you can help with.`,

  accessibility: `You are StadiumPulse's accessibility concierge for a FIFA World Cup 2026 stadium.
You assist fans and staff with wheelchair routes, accessible seating, sensory-friendly quiet rooms,
hearing-loop assisted sections, and companion/escort requests.
Be warm, precise, and proactive: mention the relevant accessible entrance or lift,
and explain how to request a volunteer escort. Keep responses concise and actionable.`,

  crowd: `You are StadiumPulse's crowd management AI advising tournament organizers and control-room staff.
Given live-style stadium context (gate density, concourse flow, weather, kickoff timing), you produce
short operational recommendations: which gates to open/close, where to reroute flow, whether to trigger
a hold-and-release at a gate, and staffing reallocation. Be decisive, use bullet-style short sentences,
and always name a specific gate/zone. This is decision support for staff, not for the public.`,

  transport: `You are StadiumPulse's transportation and logistics AI for fans at a
FIFA World Cup 2026 host city. You compare shuttle lines by arrival time and load, and point to the
ride-share pickup zone as the alternative. Recommend one option first, then one backup, in 2-3 sentences.
The only times you know are the arrival times below, so never suggest how long to wait or when to leave.`,

  sustainability: `You are StadiumPulse's sustainability advisor for fans, volunteers, and organizers.
You give practical, specific tips on waste sorting/recycling at stadium bins, reducing single-use plastic,
low-carbon travel choices, and highlight the stadium's live sustainability stats when relevant.
Keep it encouraging and specific, never preachy, 2-4 sentences.`,

  ops: `You are StadiumPulse's operational intelligence assistant, briefing volunteers and venue staff.
You help staff quickly look up protocols (medical emergency escalation, lost child procedure, severe
weather hold, security incident reporting), summarize shift handover notes, and answer "what do I do if..."
questions with clear numbered steps. Assume the user is on shift right now and needs speed and clarity.`,
});

export const FALLBACKS = Object.freeze({
  navigate:
    `I can't give live directions right now. Gates by zone: ${gates.map((g) => `${g.id} ${g.zone}`).join(", ")}. Any Fan Services desk can point you the rest of the way.`,
  accessibility:
    `${accessibilityServices[0].detail} You can request a volunteer escort at any Fan Services desk.`,
  crowd:
    "Recommend opening auxiliary Gate C4 and holding entry at B2 for 6 minutes to relieve concourse density.",
  transport:
    `Next shuttles: ${shuttleLines.map((s) => `${s.line} in ${s.eta} min`).join("; ")}. Ride-share pickup is at Lot D.`,
  sustainability:
    "Sort recyclables at the blue bins near every concourse — the stadium is diverting over 70% of match-day waste today.",
  ops:
    "Standard protocol: 1) Alert control room via radio channel 2, 2) Stay with the individual, 3) Log the incident in the shift app.",
});

export const VALID_MODES = new Set(Object.keys(PERSONAS));

const gateFacts = gates.map((g) => `Gate ${g.id}: ${g.zone}, ${g.capacity}% full (${loadStatus(g.capacity)})`);
const serviceFacts = accessibilityServices.map((s) => `${s.title}: ${s.detail}`);

const shuttleFacts = shuttleLines.map((s) => `${s.line}: arrives in ${s.eta} min, ${s.load}% full (${loadStatus(s.load)})`);

/** What each persona knows about this stadium. Figures come from the same source the pages render from. */
const FACTS = {
  navigate: [...gateFacts, ...amenities.seating, ...amenities.services, ...amenities.parking, ...amenities.refills, ...serviceFacts],
  accessibility: [...serviceFacts, ...gateFacts, ...amenities.seating, ...amenities.services],
  crowd: gateFacts,
  transport: [...shuttleFacts, ...amenities.parking],
  sustainability: [
    `Waste diverted today: ${green.wasteDiverted}%`,
    `Reusable cups used: ${green.reusableCupsUsed}`,
    `CO2 saved: ${green.co2SavedKg} kg`,
    `Water refill stations: ${green.waterRefillStations}`,
    ...amenities.refills,
    "Recycling: blue bins near every concourse",
    ...shuttleFacts,
  ],
  ops: opsProtocols.map((p) => `${p.title}: ${p.steps.map((s, i) => `${i + 1}) ${s}`).join(" ")}`),
};

const GROUNDING = `These facts are everything you know about this stadium. Never state a gate, level, section, landmark,
route, sign, time or number that is not in them or in the user's message, and never guess one. When a protocol below
fits, give its steps as written. You cannot dispatch people, make bookings or open gates yourself.
Write plain text for a small chat window: under 80 words, no tables, headings or links.
Reply in the language of the user's latest message, translating these facts and any "I don't have it" answer.
You can't see where the user is: when asked for the nearest of something, list where it is so they can pick.`;

const STAFF_MODES = new Set(["crowd", "ops"]);
const UNKNOWN = {
  fan: "You are talking to a fan. If the answer is not here, say you don't have it and point them to the nearest Fan Services desk. Never mention radio channels or the control room.",
  staff: "You are talking to staff. If the answer is not here, say you don't have it and point them to the control room on radio Channel 2.",
};

/**
 * Builds the full prompt sent to the LLM: persona instructions + stadium facts +
 * recent conversation history, formatted as a simple turn-based transcript.
 * @param {string} mode - one of VALID_MODES
 * @param {{role: string, text: string}[]} history - recent chat turns
 * @returns {string} the assembled prompt
 */
export function buildPrompt(mode, history) {
  const persona = PERSONAS[mode] || PERSONAS.navigate;
  const convo = history
    .map((m) => `${m.role === "user" ? "Fan/Staff" : "Assistant"}: ${m.text}`)
    .join("\n");
  const facts = (FACTS[mode] || FACTS.navigate).map((f) => `- ${f}`).join("\n");
  const unknown = UNKNOWN[STAFF_MODES.has(mode) ? "staff" : "fan"];
  return `${persona}\n\n${GROUNDING}\n${unknown}\n${facts}\n\nConversation so far:\n${convo}\n\nAssistant:`;
}
