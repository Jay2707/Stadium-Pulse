import { gates, shuttleLines, sustainabilityStats, opsProtocols } from "@/lib/mockData";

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
