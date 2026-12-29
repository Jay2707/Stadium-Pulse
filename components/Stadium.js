"use client";
import { useEffect, useRef } from "react";
import { gates, loadStatus } from "@/lib/mockData";

/**
 * Canvas host for the 3D stadium. Decorative to assistive tech: every figure it
 * shows is also on the page as text.
 * @param {"tour"|"plan"} variant - tour follows page scroll, plan is the gate explorer
 * @param {string|null} selected - gate to focus in the plan variant
 */
export default function Stadium({ variant = "tour", selected = null, className = "" }) {
  const root = useRef(null);
  const canvas = useRef(null);
  const stadium = useRef(null);
  const selectedRef = useRef(selected);
  const dragX = useRef(0);
  const plan = variant === "plan";

  useEffect(() => {
    let cancelled = false;
    const el = root.current;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const onScroll = () => {
      const { top, height } = el.parentElement.getBoundingClientRect();
      const progress = ((el.getBoundingClientRect().top - top) / (height - el.offsetHeight)) * 4;
      stadium.current?.setProgress(progress);
      // Gate labels belong to the overhead chapter only.
      el.style.setProperty("--labels", Math.max(0, 1 - Math.abs(progress - 1) * 3));
    };
    const onPointer = (e) =>
      stadium.current?.setPointer((e.clientX / window.innerWidth) * 2 - 1, 1 - (e.clientY / window.innerHeight) * 2);

    import("@/lib/stadium")
      .then(({ createStadium }) => {
        if (cancelled) return;
        stadium.current = createStadium(canvas.current, { plan, still, labels: [...el.querySelectorAll("[data-gate]")] });
        if (plan) stadium.current.select(selectedRef.current);
        else onScroll();
        el.dataset.ready = "";
      })
      .catch((err) => console.warn("3D stadium unavailable, page continues without it:", err?.message || err));

    if (!plan) {
      window.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("pointermove", onPointer, { passive: true });
    }
    return () => {
      cancelled = true;
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onPointer);
      stadium.current?.dispose();
      stadium.current = null;
    };
  }, [plan]);

  useEffect(() => {
    selectedRef.current = selected;
    stadium.current?.select(selected);
  }, [selected]);

  return (
    <div
      ref={root}
      aria-hidden="true"
      className={`stadium overflow-hidden ${plan ? "cursor-grab active:cursor-grabbing touch-pan-y" : "pointer-events-none"} ${className}`}
      onPointerDown={(e) => {
        dragX.current = e.clientX;
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerMove={(e) => {
        if (!plan || !e.buttons) return;
        stadium.current?.turn((e.clientX - dragX.current) * -0.008);
        dragX.current = e.clientX;
      }}
    >
      <canvas ref={canvas} className="block h-full w-full" />
      {gates.map((g) => (
        <span
          key={g.id}
          data-gate={g.id}
          data-status={loadStatus(g.capacity)}
          className={`gate-label ${selected === g.id ? "is-selected" : ""}`}
          style={plan ? { opacity: 1 } : undefined}
        >
          {g.id} <b>{g.capacity}%</b>
        </span>
      ))}
    </div>
  );
}
