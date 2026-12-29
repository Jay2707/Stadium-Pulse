import AssistantChat from "@/components/AssistantChat";
import PageHead from "@/components/PageHead";
import Panel from "@/components/Panel";
import { loadStatus, shuttleLines } from "@/lib/mockData";

const HORIZON = 15; // minutes shown on the arrivals axis

export default function TransportPage() {
  return (
    <>
      <PageHead title="Transportation">
        Live shuttle ETAs and load, plus an AI planner that times your departure to dodge post-match crowds.
      </PageHead>

      <section aria-labelledby="shuttle-lines" className="border-t border-line">
        <div className="gutter flex items-baseline justify-between py-5">
          <h2 id="shuttle-lines" className="sign text-xl">Shuttle lines</h2>
          <span className="text-sm text-muted">Minutes to arrival</span>
        </div>
        {shuttleLines.map((s) => {
          const [line, destination] = s.line.split(" — ");
          return (
            <div key={s.line} data-status={loadStatus(s.load)} className="gutter grid grid-cols-[1fr_auto] items-center gap-x-8 gap-y-4 border-t border-line py-6 md:grid-cols-12">
              <div className="md:col-span-4">
                <h3 className="sign text-2xl">{destination}</h3>
                <p className="mt-2 text-muted">{line}, <span className="status">load {s.load}%</span></p>
              </div>
              {/* The vehicle sits as far from the stop as it is in minutes; its fill is its load. */}
              <div aria-hidden="true" className="relative h-8 max-md:order-last max-md:col-span-2 md:col-span-6">
                <span className="absolute inset-x-0 top-1/2 h-px bg-line" />
                <span className="absolute inset-y-0 right-0 w-px bg-fg" />
                <span className="fill absolute top-1/2 h-px bg-fg" style={{ right: 0, width: `${(s.eta / HORIZON) * 100}%` }} />
                <span className="absolute top-1/2 h-6 w-16 -translate-y-1/2 border border-fg bg-bg" style={{ right: `calc(${(s.eta / HORIZON) * 100}% - 4rem * ${s.eta / HORIZON})` }}>
                  <span className="status-fill block h-full" style={{ width: `${s.load}%` }} />
                </span>
              </div>
              <div className="text-right md:col-span-2">
                <span className="figure text-4xl">{s.eta}</span>
                <span className="ml-1 text-muted">min</span>
              </div>
            </div>
          );
        })}
      </section>

      <div className="paper gutter grid grid-cols-1 py-16 md:py-28 lg:grid-cols-12">
        <Panel eyebrow="AI Planner" title="Plan your trip" className="lg:col-span-7 lg:col-start-6">
          <AssistantChat
            mode="transport"
            placeholder="e.g. Best way back to downtown after the match?"
            starter="Tell me where you're headed and when the match ends — I'll suggest the fastest, least-congested option."
            quickPrompts={[
              "Best way to downtown after full time?",
              "Is parking Lot D still open?",
              "Ride-share pickup point?",
            ]}
          />
        </Panel>
      </div>
    </>
  );
}
