import { memo } from "react";

function Panel({ eyebrow, title, children, className = "" }) {
  return (
    <section className={`border-t-2 border-fg pt-4 ${className}`}>
      {(eyebrow || title) && (
        <div className="mb-6 flex items-baseline justify-between gap-4">
          {title && <h2 className="sign text-xl">{title}</h2>}
          {eyebrow && <span className="shrink-0 text-sm text-muted">{eyebrow}</span>}
        </div>
      )}
      {children}
    </section>
  );
}

export default memo(Panel);
