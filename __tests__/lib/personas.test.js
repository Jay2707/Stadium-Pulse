import { FALLBACKS, VALID_MODES, buildPrompt } from "@/lib/personas";
import { accessibilityServices, amenities, gates, opsProtocols, shuttleLines, sustainabilityStats } from "@/lib/mockData";

const prompt = (mode) => buildPrompt(mode, [{ role: "user", text: "Where is Gate C4?" }]);

test.each([
  ["navigate", [...gates.map((g) => `Gate ${g.id}: ${g.zone}`), ...Object.values(amenities).flat()]],
  ["crowd", gates.map((g) => `${g.capacity}% full`)],
  ["accessibility", accessibilityServices.map((s) => s.detail)],
  ["transport", [...shuttleLines.map((s) => `${s.line}: arrives in ${s.eta} min`), ...amenities.parking]],
  ["sustainability", Object.values(sustainabilityStats).map(String)],
  ["ops", opsProtocols.flatMap((p) => p.steps)],
])("%s prompt carries the figures its page shows", (mode, facts) => {
  facts.forEach((f) => expect(prompt(mode)).toContain(f));
});

test("every mode forbids inventing stadium details and keeps the question last", () => {
  VALID_MODES.forEach((mode) => {
    expect(prompt(mode)).toMatch(/never guess/);
    expect(prompt(mode)).toMatch(/language of the user's latest message/);
    expect(prompt(mode)).toMatch(/Where is Gate C4\?\n\nAssistant:$/);
  });
});

test("only staff modes hear about the control-room radio channel", () => {
  const heard = [...VALID_MODES].filter((mode) => /Channel 2/.test(prompt(mode)));
  expect(heard.sort()).toEqual(["crowd", "ops"]);
});

test("offline answers and demo locations only name gates that exist", () => {
  const known = [...gates.map((g) => g.id), "C1"]; // C1: step-free entrance, not density-monitored
  [...Object.values(FALLBACKS), ...Object.values(amenities).flat()].forEach((text) => (text.match(/\b[A-D]\d\b/g) || []).forEach((id) => expect(known).toContain(id)));
});
