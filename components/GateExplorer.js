"use client";
import { useState } from "react";
import Stadium from "@/components/Stadium";
import { gates, loadStatus } from "@/lib/mockData";

export default function GateExplorer() {
  const [selected, setSelected] = useState(null);
  return (
    <section className="relative overflow-clip border-t border-line pb-6 lg:py-10" aria-labelledby="gate-density">
      <Stadium
        variant="plan"
        selected={selected}
        className="sticky top-[var(--nav)] h-[56svh] min-h-[20rem] lg:absolute lg:inset-0 lg:h-full"
      />
      <div className="glass relative mx-3 -mt-10 overflow-hidden lg:ml-auto lg:mr-[clamp(1.25rem,4vw,4rem)] lg:mt-0 lg:w-[31rem]">
        <div className="flex items-baseline justify-between gap-4 px-6 py-5">
          <h2 id="gate-density" className="sign text-xl">Gate density</h2>
          <span className="text-sm text-muted">Select a gate to find it</span>
        </div>
        {gates.map((g) => {
          const label = loadStatus(g.capacity);
          const on = selected === g.id;
          return (
            <div key={g.id} data-on={on} data-status={label} className="board-row relative border-t border-[rgb(255_255_255/0.12)] px-6 py-4">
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
                  <span className={`status ${label === "Critical" ? "border border-current px-1.5 font-semibold" : ""}`}>{label}</span>
                </span>
              </div>
              <div
                className="mt-3 h-1.5 bg-[rgb(255_255_255/0.14)]"
                role="progressbar"
                aria-valuenow={g.capacity}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label={`Gate ${g.id} capacity`}
              >
                <div className="fill status-fill h-full" style={{ width: `${g.capacity}%` }} />
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
