import AssistantChat from "@/components/AssistantChat";
import PageHead from "@/components/PageHead";
import Panel from "@/components/Panel";
import { opsProtocols } from "@/lib/mockData";

export default function OpsPage() {
  return (
    <>
      <PageHead title="Ops Intelligence">
        Built for volunteers and venue staff mid-shift: fast protocol lookups and an AI assistant that
        answers &ldquo;what do I do if…&rdquo; in seconds.
      </PageHead>

      <div className="paper gutter grid grid-cols-1 gap-16 py-16 md:py-24 lg:grid-cols-12">
        <Panel eyebrow="Quick reference" title="Protocols" className="lg:col-span-7">
          {opsProtocols.map((p) => (
            <details key={p.title} className="group border-t border-line">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5">
                <h3 className="sign text-2xl">
                  <span className="stretch-on-hover">{p.title}</span>
                </h3>
                <span aria-hidden="true" className="relative h-5 w-5 shrink-0 transition-transform duration-500 group-open:rotate-45">
                  <span className="absolute inset-x-0 top-1/2 h-0.5 -translate-y-1/2 bg-fg" />
                  <span className="absolute inset-y-0 left-1/2 w-0.5 -translate-x-1/2 bg-fg" />
                </span>
              </summary>
              <ol className="pb-8">
                {p.steps.map((step, i) => (
                  <li key={i} className="grid grid-cols-[3rem_1fr] items-baseline py-2 text-lg">
                    <span aria-hidden="true" className="figure text-xl">{i + 1}</span>
                    {step}
                  </li>
                ))}
              </ol>
            </details>
          ))}
        </Panel>

        <Panel eyebrow="AI Assistant" title="Ask on-shift" className="lg:sticky lg:top-24 lg:col-span-4 lg:col-start-9 lg:self-start">
          <AssistantChat
            mode="ops"
            placeholder="e.g. A fan collapsed near Section 110, what do I do?"
            starter="I'm your shift assistant. Ask me any protocol question, or describe a situation and I'll give you the steps."
            quickPrompts={[
              "Fan collapsed near Section 110",
              "Found an unattended bag",
              "How do I log a lost child?",
            ]}
          />
        </Panel>
      </div>
    </>
  );
}
