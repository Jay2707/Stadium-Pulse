import Link from "next/link";
import Stadium from "@/components/Stadium";
import StatCard from "@/components/StatCard";
import { gates, loadStatus, shuttleLines, sustainabilityStats, opsProtocols } from "@/lib/mockData";

const avgLoad = Math.round(gates.reduce((a, g) => a + g.capacity, 0) / gates.length);
const busiest = gates.reduce((a, g) => (g.capacity > a.capacity ? g : a));
const nextShuttle = shuttleLines.reduce((a, s) => (s.eta < a.eta ? s : a));

const modules = [
  {
    href: "/navigate",
    title: "Wayfinding & Multilingual Chat",
    desc: "Fans ask in any language — get gate directions, seat finding, and stadium services instantly.",
    now: "12 languages active",
  },
  {
    href: "/crowd",
    title: "Crowd Management",
    desc: "Live gate density feeds a GenAI advisor that recommends reroutes before bottlenecks form.",
    now: `Gate ${busiest.id} at ${busiest.capacity}%`,
    status: loadStatus(busiest.capacity),
  },
  {
    href: "/accessibility",
    title: "Accessibility Concierge",
    desc: "Wheelchair routes, sensory rooms, and escort requests — answered with context, not scripts.",
    now: "3 step-free gates",
  },
  {
    href: "/transport",
    title: "Transportation",
    desc: "Shuttle ETAs, ride-share zones, and AI-timed departure advice to beat post-match gridlock.",
    now: `Next shuttle ${nextShuttle.eta} min`,
  },
  {
    href: "/sustainability",
    title: "Sustainability Tracker",
    desc: "Live diversion stats plus an AI coach nudging fans toward greener match-day choices.",
    now: `${sustainabilityStats.wasteDiverted}% waste diverted`,
  },
  {
    href: "/ops",
    title: "Ops Intelligence",
    desc: "Volunteers and staff get instant protocol lookups and shift-ready guidance under pressure.",
    now: `${opsProtocols.length} protocols ready`,
  },
];

const steps = [
  "Each module sends live-style stadium context (gate density, shuttle load, protocol type) into a mode-specific prompt.",
  "Google Gemini generates grounded, role-appropriate guidance. Fan-facing or staff-facing tone shifts per module, and Groq steps in if Gemini is unavailable.",
  "If no API key is configured, every module degrades gracefully to a realistic offline response, so the demo never breaks.",
];

// One full-height stop on the camera tour. The dark glass keeps text readable over the 3D scene.
function Chapter({ side, children }) {
  return (
    <div className={`gutter flex h-svh items-end pb-10 md:items-center md:pb-0 ${side === "right" ? "md:justify-end" : ""}`}>
      <div className="glass w-full p-6 md:w-[24rem] md:p-8">{children}</div>
    </div>
  );
}

export default function Overview() {
  return (
    <>
      <section className="relative" aria-label="Stadium tour">
        <Stadium className="sticky top-[var(--nav)] h-[calc(100svh-var(--nav))] w-full" />
        <div className="relative -mt-[calc(100svh-var(--nav))]">
          <div className="gutter flex h-[calc(100svh-var(--nav)-var(--ticker))] flex-col justify-end bg-gradient-to-t from-bg from-10% to-transparent to-75% pb-8 md:pb-14">
            <div className="grid items-end gap-6 lg:grid-cols-12">
              <h1 className="sign text-4xl lg:col-span-8 xl:col-span-9">One AI layer running under the whole stadium.</h1>
              <p className="max-w-[44ch] lg:col-span-4 xl:col-span-3">
                StadiumPulse gives fans, volunteers, and organizers a shared GenAI copilot — for finding a gate,
                clearing a bottleneck, requesting an escort, or catching the last shuttle out. Built for the scale
                of FIFA World Cup 2026.
              </p>
            </div>
          </div>
          <Chapter>
            <StatCard label="Avg. Gate Load" value={avgLoad} unit="%" sub={`Across ${gates.length} monitored gates. Every lit seat is a share of its gate's load.`} />
          </Chapter>
          <Chapter side="right">
            <StatCard label="Languages Active" value="12" sub="Wayfinding desk, last hour" />
          </Chapter>
          <Chapter>
            <StatCard label="Waste Diverted" value={sustainabilityStats.wasteDiverted} unit="%" sub="This match day" />
          </Chapter>
          <Chapter side="right">
            <StatCard label="Shuttle ETA" value={nextShuttle.eta} unit="min" sub={nextShuttle.line} />
          </Chapter>
        </div>
      </section>

      <section className="paper relative py-20 md:py-32">
        <h2 className="sign widen gutter mb-10 text-4xl md:mb-16">Modules</h2>
        <ul className="border-b border-line">
          {modules.map((m) => (
            <li key={m.href} className="border-t border-line">
              <Link href={m.href} data-status={m.status || "Normal"} className="board-row gutter grid items-baseline gap-x-8 gap-y-2 py-7 md:grid-cols-12 md:py-9">
                <h3 className="sign text-2xl md:col-span-6">
                  <span className="stretch-on-hover">{m.title}</span>
                </h3>
                <p className="quiet max-w-[42ch] md:col-span-4">{m.desc}</p>
                <span className="status font-semibold md:col-span-2 md:text-right">{m.now}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="gutter grid grid-cols-1 gap-12 py-20 md:py-32 lg:grid-cols-12">
        <h2 className="sign text-3xl lg:sticky lg:top-28 lg:col-span-5 lg:self-start">How the GenAI layer works</h2>
        <ol className="lg:col-span-6 lg:col-start-7">
          {steps.map((s, i) => (
            <li key={i} className="rise grid grid-cols-[4rem_1fr] border-t border-line py-8 md:grid-cols-[7rem_1fr] md:py-12">
              <span aria-hidden="true" className="figure text-3xl">{i + 1}</span>
              <p className="text-lg">{s}</p>
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}
