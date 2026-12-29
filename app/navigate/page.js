import AssistantChat from "@/components/AssistantChat";
import PageHead from "@/components/PageHead";
import Panel from "@/components/Panel";

// "Gate" as fans will ask for it. Three layers drift at different speeds on scroll.
const layers = [
  { drift: "4vw", cls: "text-muted", words: [["es", "Puerta"], ["fr", "Porte"], ["hi", "गेट"], ["de", "Tor"], ["pt", "Portão"]] },
  { drift: "-12vw", cls: "", words: [["pt", "Portão"], ["ar", "بوابة"], ["en", "Gate"], ["ja", "ゲート"], ["es", "Puerta"]] },
  { drift: "22vw", cls: "text-muted", words: [["ko", "게이트"], ["it", "Cancello"], ["fr", "Porte"], ["nl", "Poort"], ["hi", "गेट"]] },
];

export default function NavigatePage() {
  return (
    <>
      <PageHead title="Wayfinding & Multilingual Chat">
        Fans type in any language — Spanish, French, Portuguese, Hindi, Arabic, and more. The assistant
        replies in kind, with concrete directions using stadium landmarks.
      </PageHead>

      <div className="paper gutter grid grid-cols-1 py-16 md:py-24 lg:grid-cols-12">
        <Panel eyebrow="Live" title="Ask the wayfinding assistant" className="lg:col-span-8">
          <AssistantChat
            mode="navigate"
            placeholder="e.g. ¿Dónde está la puerta C? / Where's the nearest restroom?"
            starter="Hi! Ask me for directions to any gate, seat section, restroom, food stall, or first aid post — in your own language."
            quickPrompts={[
              "Where is Gate C4?",
              "¿Dónde puedo comprar comida vegana?",
              "Nearest first aid station?",
              "Comment aller au parking D?",
            ]}
          />
        </Panel>
      </div>

      <div aria-hidden="true" className="overflow-hidden py-16 md:py-28">
        {layers.map((l, i) => (
          <div key={i} style={{ "--drift": l.drift }} className={`drift sign -ml-[8vw] flex w-max gap-[4vw] text-4xl !leading-[1.15] ${l.cls}`}>
            {l.words.map(([lang, word]) => (
              <span key={lang} lang={lang}>{word}</span>
            ))}
          </div>
        ))}
      </div>
    </>
  );
}
