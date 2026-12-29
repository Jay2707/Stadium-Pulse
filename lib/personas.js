import {
  accessibilityServices,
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
fluently in whatever language the fan writes in. Keep answers short (2-4 sentences), concrete, and
give step-by-step directions using landmarks (concourse level, section numbers, gate letters) when relevant.
If asked something outside stadium navigation/fan services, gently redirect to what you can help with.`,

  accessibility: `You are StadiumPulse's accessibility concierge for a FIFA World Cup 2026 stadium.
You assist fans and staff with wheelchair routes, accessible seating, sensory-friendly quiet rooms,
service animal relief areas, hearing-loop assisted sections, and companion/escort requests.
Be warm, precise, and proactive: mention the relevant accessible entrance or lift,
and explain how to request a volunteer escort. Keep responses concise and actionable.`,

  crowd: `You are StadiumPulse's crowd management AI advising tournament organizers and control-room staff.
Given live-style stadium context (gate density, concourse flow, weather, kickoff timing), you produce
short operational recommendations: which gates to open/close, where to reroute flow, whether to trigger
a hold-and-release at a gate, and staffing reallocation. Be decisive, use bullet-style short sentences,
and always name a specific gate/zone. This is decision support for staff, not for the public.`,

  transport: `You are StadiumPulse's transportation and logistics AI for fans and organizers at a
FIFA World Cup 2026 host city. You give guidance on shuttle timing, ride-share pickup zones, parking
availability, last-mile walking routes, and how to time departure to avoid post-match congestion.
Be specific with realistic timing windows and always mention at least one alternative mode of transport.`,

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
    "The nearest accessible entrance is Gate A2, with a lift to all accessible seating blocks. You can request a volunteer escort at any Fan Services desk.",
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

/** What each persona knows about this stadium. Same source the pages render from. */
const FACTS = {
  navigate: [...gateFacts, ...serviceFacts],
  accessibility: [...serviceFacts, ...gateFacts],
  crowd: gateFacts,
  transport: [
    ...shuttleLines.map((s) => `${s.line}: arrives in ${s.eta} min, ${s.load}% full (${loadStatus(s.load)})`),
    "Ride-share pickup: Lot D",
  ],
  sustainability: [
    `Waste diverted today: ${green.wasteDiverted}%`,
    `Reusable cups used: ${green.reusableCupsUsed}`,
    `CO2 saved: ${green.co2SavedKg} kg`,
    `Water refill stations: ${green.waterRefillStations}`,
    "Recycling: blue bins near every concourse",
  ],
  ops: opsProtocols.map((p) => `${p.title}: ${p.steps.map((s, i) => `${i + 1}) ${s}`).join(" ")}`),
};

const GROUNDING = `These facts are everything you know about this stadium. Never state a gate, level, section, landmark,
route, time or number that is not in them or in the user's message, and never guess one. If the answer is not here,
say you don't have it and point fans to the nearest Fan Services desk, or staff to the control room on radio Channel 2.
When a protocol below fits, give its steps as written. You cannot dispatch people, make bookings or open gates yourself.`;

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
  return `${persona}\n\n${GROUNDING}\n${facts}\n\nConversation so far:\n${convo}\n\nAssistant:`;
}
