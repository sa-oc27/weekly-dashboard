import type { LucideIcon } from "lucide-react";

export default function StatCard({
  icon: Icon,
  label,
  value,
  unit,
  accent = "var(--color-brass-500)",
}: {
  icon: LucideIcon;
  label: string;
  value: string | number;
  unit?: string;
  accent?: string;
}) {
  return (
    <div className="rivet-corners rounded-xl border border-hull-600 bg-hull-800/60 p-4 flex flex-col gap-2 min-w-0">
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-medium uppercase tracking-wide text-fog-500">{label}</span>
        <Icon size={15} style={{ color: accent }} />
      </div>
      <div className="flex items-baseline gap-1">
        <span className="font-mono text-2xl font-semibold text-fog-100">{value}</span>
        {unit && <span className="text-xs text-fog-500">{unit}</span>}
      </div>
    </div>
  );
}
