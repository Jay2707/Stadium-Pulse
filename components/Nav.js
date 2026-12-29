"use client";
import { memo, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/", label: "Overview" },
  { href: "/navigate", label: "Wayfinding" },
  { href: "/crowd", label: "Crowd" },
  { href: "/accessibility", label: "Accessibility" },
  { href: "/transport", label: "Transport" },
  { href: "/sustainability", label: "Sustainability" },
  { href: "/ops", label: "Ops" },
];

function Nav() {
  const pathname = usePathname();
  const menu = useRef(null);

  useEffect(() => {
    menu.current?.close?.();
  }, [pathname]);

  const items = (className) =>
    links.map((l) => (
      <Link
        key={l.href}
        href={l.href}
        aria-current={pathname === l.href ? "page" : undefined}
        onClick={() => menu.current?.close?.()}
        className={className}
      >
        {l.label}
      </Link>
    ));

  return (
    <header className="gutter sticky top-0 z-30 flex h-[var(--nav)] items-center justify-between glass glass-flush">
      <Link href="/" className="sign text-lg" aria-label="StadiumPulse home">
        <span className="stretch-on-hover">StadiumPulse</span>
      </Link>

      <nav aria-label="Main navigation" className="hidden gap-7 lg:flex">
        {items("rule-link py-1 text-sm text-muted hover:text-fg aria-[current=page]:text-fg")}
      </nav>

      <button
        type="button"
        onClick={() => menu.current.showModal()}
        aria-haspopup="dialog"
        className="press -mr-3 min-h-11 px-3 font-medium lg:hidden"
      >
        Menu
      </button>
      <dialog
        ref={menu}
        aria-label="Menu"
        className="glass glass-flush gutter m-0 h-dvh max-h-none w-screen max-w-none overflow-y-auto pb-8"
      >
        <div className="flex h-[var(--nav)] items-center justify-end">
          <button type="button" onClick={() => menu.current.close()} className="press -mr-3 min-h-11 px-3 font-medium">
            Close
          </button>
        </div>
        <nav aria-label="Menu navigation" className="flex flex-col">
          {items("sign border-t border-line py-2.5 text-3xl text-muted hover:text-fg aria-[current=page]:text-fg")}
        </nav>
      </dialog>

      <span aria-hidden="true" className="scroll-progress absolute inset-x-0 -bottom-px h-px bg-fg supports-[not(animation-timeline:view())]:hidden motion-reduce:hidden" />
    </header>
  );
}

export default memo(Nav);
