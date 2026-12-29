import AssistantChat from "@/components/AssistantChat";
import PageHead from "@/components/PageHead";
import Panel from "@/components/Panel";
import StatCard from "@/components/StatCard";
import { sustainabilityStats } from "@/lib/mockData";

export default function SustainabilityPage() {
  const s = sustainabilityStats;
  return (
    <>
      <PageHead title="Sustainability Tracker">
        Live match-day sustainability metrics, plus an AI coach with specific, judgment-free tips.
      </PageHead>

      <section aria-label="Match-day figures" className="gutter grid grid-cols-1 gap-x-8 gap-y-14 border-t border-line py-14 md:py-20 lg:grid-cols-12">
        <div className="lg:col-span-7 lg:row-span-3">
          <StatCard label="Waste Diverted" value={s.wasteDiverted} unit="%" />
          {/* 100 bins, one per percent */}
          <div aria-hidden="true" className="mt-8 grid max-w-3xl grid-cols-[repeat(20,1fr)] gap-1 md:gap-1.5">
            {Array.from({ length: 100 }, (_, i) => (
              <span key={i} className={`aspect-square border ${i < s.wasteDiverted ? "border-normal bg-normal" : "border-line"}`} />
            ))}
          </div>
        </div>
        <StatCard label="Reusable Cups Used" value={s.reusableCupsUsed.toLocaleString("en-US")} className="lg:col-span-5" />
        <StatCard label="CO₂ Saved" value={s.co2SavedKg.toLocaleString("en-US")} unit="kg" className="lg:col-span-4 lg:col-start-9" />
        <StatCard label="Refill Stations" value={s.waterRefillStations} className="lg:col-span-5 lg:col-start-8" />
      </section>

      <div className="paper gutter grid grid-cols-1 py-16 md:py-28 lg:grid-cols-12">
        <Panel eyebrow="AI Coach" title="Ask for a greener option" className="lg:col-span-7">
          <AssistantChat
            mode="sustainability"
            placeholder="e.g. Where do I recycle my cup?"
            starter="Ask me anything about recycling here, cutting plastic use, or the greenest way to get to the stadium."
            quickPrompts={[
              "Where's the nearest refill station?",
              "How do I sort recyclables here?",
              "Greenest way to reach the stadium?",
            ]}
          />
        </Panel>
      </div>
    </>
  );
}
