import { memo } from "react";

function StatCard({ label, value, unit, sub, className = "" }) {
  return (
    <div className={className}>
      <span className="text-base font-medium">{label}</span>
      <div className="flex items-baseline gap-2">
        <span className="figure text-4xl">{value}</span>
        {unit && <span className="sign text-xl text-muted">{unit}</span>}
      </div>
      {sub && <span className="text-sm text-muted">{sub}</span>}
    </div>
  );
}

export default memo(StatCard);
