import { gates, shuttleLines, sustainabilityStats } from "@/lib/mockData";

const busiest = gates.reduce((a, g) => (g.capacity > a.capacity ? g : a));
const nextShuttle = shuttleLines.reduce((a, s) => (s.eta < a.eta ? s : a));

const items = [
  `Gate ${busiest.id} at ${busiest.capacity}% capacity, reroute suggested`,
  `Shuttle ${nextShuttle.line.split(" — ")[0]} arriving in ${nextShuttle.eta} min`,
  "2 wheelchair escorts en route to Section 114",
  "Air quality good, 41 AQI",
  "12 languages active at the multilingual desk this hour",
  "3 lost items reunited today",
  `${sustainabilityStats.wasteDiverted}% of waste diverted this match day`,
  "Next kickoff in 3h 12m",
];

export default function TickerBar() {
  return (
    <div className="paper !bg-accent flex !text-bg h-[var(--ticker)] items-center overflow-hidden" aria-hidden="true">
      <div className="ticker-track flex whitespace-nowrap">
        {[...items, ...items].map((t, i) => (
          <span key={i} className="px-7 text-sm font-medium">
            {t}
          </span>
        ))}
      </div>
    </div>
  );
}
