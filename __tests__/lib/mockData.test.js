import { gates, nearestGate, shuttleLines, sustainabilityStats, opsProtocols } from "@/lib/mockData";

describe("mockData", () => {
  test("gates have valid capacity percentages", () => {
    expect(gates.length).toBeGreaterThan(0);
    gates.forEach((g) => {
      expect(g.capacity).toBeGreaterThanOrEqual(0);
      expect(g.capacity).toBeLessThanOrEqual(100);
      expect(g.id).toEqual(expect.any(String));
    });
  });

  test("shuttle lines have positive ETAs", () => {
    shuttleLines.forEach((s) => {
      expect(s.eta).toBeGreaterThan(0);
    });
  });

  test("sustainability stats are all non-negative numbers", () => {
    Object.values(sustainabilityStats).forEach((v) => {
      expect(typeof v).toBe("number");
      expect(v).toBeGreaterThanOrEqual(0);
    });
  });

  test("every ops protocol has a title and at least one step", () => {
    opsProtocols.forEach((p) => {
      expect(p.title.length).toBeGreaterThan(0);
      expect(p.steps.length).toBeGreaterThan(0);
    });
  });
});

// East is +x, south is +z.
const inZone = {
  North: (x, z) => z < 0,
  South: (x, z) => z > 0,
  East: (x) => x > 0,
  West: (x) => x < 0,
};

test("every gate owns seats, on the side of the ground its zone names", () => {
  const owned = {};
  for (let deg = 0; deg < 360; deg++) {
    const x = Math.cos((deg * Math.PI) / 180);
    const z = Math.sin((deg * Math.PI) / 180);
    (owned[nearestGate(x, z)] ??= []).push([x, z]);
  }
  gates.forEach((g) => {
    const seats = owned[g.id];
    const middle = seats.reduce(([a, b], [x, z]) => [a + x, b + z], [0, 0]);
    expect(inZone[g.zone.split(" ")[0]](...middle)).toBe(true);
  });
});
