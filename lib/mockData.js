// bearing: degrees around the bowl, 0 = east, 90 = south
export const gates = [
  { id: "A1", zone: "North Lower", capacity: 62, bearing: 245 },
  { id: "A2", zone: "North Accessible", capacity: 38, bearing: 295 },
  { id: "B2", zone: "East Concourse", capacity: 91, bearing: 0 },
  { id: "C4", zone: "South Upper", capacity: 74, bearing: 90 },
  { id: "D1", zone: "West Lower", capacity: 55, bearing: 155 },
  { id: "D3", zone: "West Upper", capacity: 68, bearing: 205 },
];

export const shuttleLines = [
  { line: "Line 1 — Downtown Hub", eta: 6, load: 70 },
  { line: "Line 2 — Airport Express", eta: 14, load: 45 },
  { line: "Line 3 — North Transit Hub", eta: 4, load: 88 },
  { line: "Line 4 — Park & Ride West", eta: 9, load: 33 },
];

// Bands shared by the UI, the 3D model and the AI prompts.
export function loadStatus(percent) {
  if (percent >= 85) return "Critical";
  if (percent >= 70) return "Elevated";
  return "Normal";
}

export const accessibilityServices = [
  { title: "Accessible Entrances", detail: "Gates A2, C1, D3 have step-free access with dedicated lifts." },
  { title: "Sensory-Friendly Room", detail: "Quiet room near Section 108 — reduced light and sound." },
  { title: "Hearing Loop Sections", detail: "Sections 104–112 broadcast commentary via induction loop." },
  { title: "Escort Requests", detail: "Request a volunteer escort from any Fan Services desk." },
];

// Demo locations, like the rest of this file. Only the assistant reads them.
export const amenities = {
  seating: [
    "Sections 101–108: enter by Gate A1",
    "Sections 109–116: enter by Gate B2",
    "Sections 117–124: enter by Gate D1",
    "Sections 201–212: enter by Gate C4",
    "Sections 213–224: enter by Gate D3",
    "Step-free access to Sections 101–116: Gate A2",
  ],
  services: [
    "First aid posts: near Gate A1, Gate B2 and Gate D1",
    "Restrooms: near every gate; accessible restrooms near Gates A2 and D3",
    "Food stalls: near Gates A1, B2 and D1; vegan and halal options near Gate B2",
    "Fan Services desks: near Gates A2 and D1",
  ],
  parking: ["Parking Lot D: open, on the west side by Gate D1", "Ride-share pickup: Lot D"],
  refills: ["Water refill stations: near every gate"],
};

export const sustainabilityStats = {
  wasteDiverted: 76,
  reusableCupsUsed: 18400,
  co2SavedKg: 2340,
  waterRefillStations: 24,
};

export const opsProtocols = [
  {
    title: "Medical Emergency",
    steps: [
      "Radio control room on Channel 2 immediately.",
      "Do not move the individual unless in immediate danger.",
      "Send your zone code and nearest gate letter.",
      "Wait for medical team; keep the area clear.",
    ],
  },
  {
    title: "Lost Child",
    steps: [
      "Take the child to the nearest Fan Services desk.",
      "Log description + last known location in the shift app.",
      "Announce a coded page (never the child's name) via PA.",
      "Stay with the child until a guardian is verified.",
    ],
  },
  {
    title: "Severe Weather Hold",
    steps: [
      "Await control-room hold announcement before acting.",
      "Direct fans to nearest concourse, not open seating.",
      "Suspend concession gas equipment per safety protocol.",
      "Resume only after all-clear broadcast.",
    ],
  },
  {
    title: "Security Incident",
    steps: [
      "Do not intervene physically — observe and report.",
      "Radio security channel with location and description.",
      "Guide nearby fans away calmly, without alarming language.",
      "File incident report within 30 minutes of resolution.",
    ],
  },
];

// simple deterministic pseudo-random so server/client render match on first paint
export function seededVariance(seed, range = 6) {
  const x = Math.sin(seed * 999) * 10000;
  return Math.floor((x - Math.floor(x)) * range) - range / 2;
}

/** Id of the gate closest to a point on the ground plane. */
export function nearestGate(x, z) {
  const a = Math.atan2(z, x);
  let best = null;
  let bestGap = Infinity;
  for (const { id, bearing } of gates) {
    const d = a - (bearing * Math.PI) / 180;
    const gap = Math.abs(Math.atan2(Math.sin(d), Math.cos(d)));
    if (gap < bestGap) [best, bestGap] = [id, gap];
  }
  return best;
}
