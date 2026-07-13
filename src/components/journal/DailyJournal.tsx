import { useEffect, useMemo, useState } from "react";
import type { Dayjs } from "dayjs";
import { useStore } from "../../store/useStore";
import { dayBlocks, statusBreakdown, averageMood, mostUsedCategory, focusHours } from "../../lib/stats";
import { BookOpen } from "lucide-react";

export default function DailyJournal({ days }: { days: Dayjs[] }) {
  const getJournal = useStore((s) => s.getJournal);
  const upsertJournal = useStore((s) => s.upsertJournal);
  const blocks = useStore((s) => s.blocks);
  const categories = useStore((s) => s.categories);
  const [activeIdx, setActiveIdx] = useState(0);
  const [text, setText] = useState("");

  const activeDate = days[activeIdx]?.format("YYYY-MM-DD");

  useEffect(() => {
    setText(getJournal(activeDate)?.notes ?? "");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeDate]);

  const summary = useMemo(() => {
    const db = dayBlocks(blocks, activeDate);
    const catId = (name: string) => categories.find((c) => c.name.toLowerCase() === name.toLowerCase())?.id;
    const studied = focusHours(db, [catId("study"), catId("college"), catId("reading")].filter(Boolean) as string[]);
    const worked = focusHours(db, [catId("project"), catId("organization")].filter(Boolean) as string[]);
    const exercised = focusHours(db, [catId("exercise")].filter(Boolean) as string[]);
    const rested = focusHours(db, [catId("rest")].filter(Boolean) as string[]);
    const { completedPct } = statusBreakdown(db);
    const mood = averageMood(db);
    const topCatId = mostUsedCategory(db);
    const topCat = categories.find((c) => c.id === topCatId)?.name ?? "—";
    return { studied, worked, exercised, rested, completedPct: db.length ? completedPct : 0, mood, topCat };
  }, [blocks, activeDate, categories]);

  return (
    <section className="rounded-2xl border border-hull-600 bg-hull-800/60 p-5">
      <div className="flex items-center gap-2 mb-4">
        <BookOpen size={17} className="text-teal-400" />
        <h2 className="font-display text-lg font-semibold text-fog-100">Daily Journal</h2>
      </div>
      <div className="flex gap-1 overflow-x-auto pb-1 mb-3">
        {days.map((d, i) => (
          <button
            key={d.format("YYYY-MM-DD")}
            onClick={() => setActiveIdx(i)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
              activeIdx === i ? "bg-brass-500 text-hull-950" : "text-fog-300 hover:bg-hull-700 border border-hull-600"
            }`}
          >
            {d.format("ddd D")}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-3 sm:grid-cols-7 gap-2 mb-4">
        {[
          { label: "Studied", value: `${summary.studied.toFixed(1)}h` },
          { label: "Worked", value: `${summary.worked.toFixed(1)}h` },
          { label: "Exercised", value: `${summary.exercised.toFixed(1)}h` },
          { label: "Rested", value: `${summary.rested.toFixed(1)}h` },
          { label: "Completed", value: `${summary.completedPct}%` },
          { label: "Mood avg", value: summary.mood ?? "—" },
          { label: "Top category", value: summary.topCat },
        ].map((s) => (
          <div key={s.label} className="rounded-lg border border-hull-700 bg-hull-900/60 px-2 py-1.5 text-center">
            <div className="text-[9px] uppercase tracking-wide text-fog-500">{s.label}</div>
            <div className="font-mono text-sm font-semibold text-fog-100">{s.value}</div>
          </div>
        ))}
      </div>

      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        onBlur={() => upsertJournal(activeDate, text)}
        placeholder="Write freely about your day — what happened, how you felt, what stood out…"
        rows={5}
        className="w-full rounded-lg bg-hull-900 border border-hull-600 px-3 py-2.5 text-sm text-fog-100 placeholder:text-fog-700 focus:outline-none focus:ring-2 focus:ring-brass-500 resize-none leading-relaxed"
      />
      <p className="text-[11px] text-fog-700 mt-2">Autosaves when you click away.</p>
    </section>
  );
}
