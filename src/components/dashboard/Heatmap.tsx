import { useMemo } from "react";
import type { TimeBlock } from "../../types";
import { dayjs } from "../../lib/utils";

export default function Heatmap({ blocks }: { blocks: TimeBlock[] }) {
  const weeks = 14;
  const today = dayjs();
  const start = today.startOf("isoWeek").subtract(weeks - 1, "week");

  const hoursByDate = useMemo(() => {
    const map: Record<string, number> = {};
    for (const b of blocks) {
      if (b.status !== "completed") continue;
      map[b.date] = (map[b.date] ?? 0) + b.durationHours;
    }
    return map;
  }, [blocks]);

  const columns = useMemo(() => {
    return Array.from({ length: weeks }, (_, w) =>
      Array.from({ length: 7 }, (_, d) => start.add(w, "week").add(d, "day"))
    );
  }, [start]);

  function levelFor(hours: number) {
    if (hours <= 0) return 0;
    if (hours < 1.5) return 1;
    if (hours < 3) return 2;
    if (hours < 5) return 3;
    return 4;
  }

  const levelColor = [
    "var(--color-hull-700)",
    "color-mix(in srgb, var(--color-foam-500) 30%, var(--color-hull-700))",
    "color-mix(in srgb, var(--color-foam-500) 55%, var(--color-hull-700))",
    "color-mix(in srgb, var(--color-foam-500) 80%, var(--color-hull-700))",
    "var(--color-foam-500)",
  ];

  return (
    <div className="overflow-x-auto">
      <div className="flex gap-1 w-max">
        {columns.map((col, wi) => (
          <div key={wi} className="flex flex-col gap-1">
            {col.map((d) => {
              const key = d.format("YYYY-MM-DD");
              const hours = hoursByDate[key] ?? 0;
              const future = d.isAfter(today, "day");
              return (
                <div
                  key={key}
                  title={`${d.format("D MMM")} — ${hours ? hours + "h completed" : "no activity"}`}
                  className="h-3 w-3 rounded-sm"
                  style={{ backgroundColor: future ? "transparent" : levelColor[levelFor(hours)] }}
                />
              );
            })}
          </div>
        ))}
      </div>
      <div className="flex items-center gap-1.5 mt-2 text-[10px] text-fog-500">
        <span>Less</span>
        {levelColor.map((c, i) => (
          <span key={i} className="h-2.5 w-2.5 rounded-sm" style={{ backgroundColor: c }} />
        ))}
        <span>More</span>
      </div>
    </div>
  );
}
