import AssistantChat from "@/components/AssistantChat";
import PageHead from "@/components/PageHead";
import Panel from "@/components/Panel";

const services = [
  { title: "Accessible Entrances", detail: "Gates A2, C1, D3 have step-free access with dedicated lifts." },
  { title: "Sensory-Friendly Room", detail: "Quiet room near Section 108 — reduced light and sound." },
  { title: "Hearing Loop Sections", detail: "Sections 104–112 broadcast commentary via induction loop." },
  { title: "Escort Requests", detail: "Request a volunteer escort from any Fan Services desk or via chat." },
];

export default function AccessibilityPage() {
  return (
    <>
      <PageHead title="Accessibility Concierge">
        Clear information plus a conversational assistant for anything that doesn&apos;t fit a static FAQ.
      </PageHead>

      <div className="paper gutter grid grid-cols-1 gap-16 py-16 md:py-24 lg:grid-cols-12">
        <Panel eyebrow="AI Concierge" title="Ask for help" className="lg:sticky lg:top-24 lg:col-span-5 lg:self-start">
          <AssistantChat
            mode="accessibility"
            placeholder="e.g. I need a wheelchair route to Section 114"
            starter="I can help with accessible routes, seating, sensory rooms, or arranging an escort. What do you need?"
            quickPrompts={[
              "Wheelchair route to Section 114",
              "Is there a quiet room nearby?",
              "Request an escort to Gate A2",
            ]}
          />
        </Panel>

        <Panel eyebrow="Reference" title="Accessibility services" className="lg:col-span-6 lg:col-start-7">
          {services.map((s) => (
            <div key={s.title} className="rise border-t border-line py-8 first-of-type:border-0 md:py-12">
              <h3 className="sign text-2xl">{s.title}</h3>
              <p className="mt-3 max-w-[44ch] text-lg text-muted">{s.detail}</p>
            </div>
          ))}
        </Panel>
      </div>
    </>
  );
}
