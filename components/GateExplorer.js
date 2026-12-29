"use client";
import { useState } from "react";
import Stadium from "@/components/Stadium";
import { gates } from "@/lib/mockData";

function status(capacity) {
  if (capacity >= 85) return "Critical";
  if (capacity >= 70) return "Elevated";
  return "Normal";
}

export default function GateExplorer() {
  const [selected, setSelected] = useState(null);
  return (
    <section className="grid border-y border-line lg:grid-cols-12" aria-labelledby="gate-density">
      <Stadium
        variant="plan"
        selected={selected}
        className="relative h-[56svh] min-h-[20rem] lg:col-span-7 lg:h-auto lg:min-h-[42rem]"
      />
      <div className="border-line max-lg:border-t lg:col-span-5 lg:border-l">
        <div className="flex items-baseline justify-between gap-4 px-6 py-5">
          <h2 id="gate-density" className="sign text-xl">Gate density</h2>
          <span className="text-sm text-muted">Select a gate to find it</span>
        </div>
        {gates.map((g) => {
          const label = status(g.capacity);
          const on = selected === g.id;
          return (
            <div key={g.id} data-on={on} className="board-row relative border-t border-line px-6 py-4">
              <div className="grid grid-cols-[5.5rem_1fr_auto] items-center gap-4">
                {/* The busier the gate, the tighter its name is squeezed. */}
                <button
                  type="button"
                  aria-pressed={on}
                  aria-label={`Gate ${g.id}, find on the model`}
                  onClick={() => setSelected(on ? null : g.id)}
                  className="figure text-left text-2xl after:absolute after:inset-0"
                  style={{ fontStretch: `${Math.round(140 - g.capacity * 0.85)}%` }}
                >
                  {g.id}
                </button>
                <span className="quiet">{g.zone}</span>
                <span className="text-right">
                  <span className="font-semibold tabular-nums">{g.capacity}%</span>{" "}
                  <span className={label === "Critical" ? "border border-current px-1.5 font-semibold" : "quiet"}>{label}</span>
                </span>
              </div>
              <div
                className="mt-3 h-1.5 border border-current"
                role="progressbar"
                aria-valuenow={g.capacity}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label={`Gate ${g.id} capacity`}
              >
                <div className="fill h-full bg-current" style={{ width: `${g.capacity}%` }} />
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
