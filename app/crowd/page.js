import AssistantChat from "@/components/AssistantChat";
import GateExplorer from "@/components/GateExplorer";
import PageHead from "@/components/PageHead";
import Panel from "@/components/Panel";

export default function CrowdPage() {
  return (
    <>
      <PageHead title="Crowd Management">
        Live gate density feeds directly into the GenAI advisor below, so control-room staff get
        decisions, not just dashboards.
      </PageHead>

      <GateExplorer />

      <div className="paper gutter grid grid-cols-1 py-16 md:py-28 lg:grid-cols-12">
        <Panel eyebrow="AI Advisor" title="Ask for a recommendation" className="lg:col-span-8 lg:col-start-3">
          <AssistantChat
            mode="crowd"
            placeholder="e.g. Gate B2 is at 91% — what should we do?"
            starter="I'm watching all 6 gates live. Ask me what to do about any bottleneck, or paste a density number and I'll recommend an action."
            quickPrompts={[
              "Gate B2 is at 91%, kickoff in 20 min",
              "Should we open an auxiliary gate?",
              "Post-match egress plan for South Upper",
            ]}
          />
        </Panel>
      </div>
    </>
  );
}
