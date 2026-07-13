import { useEffect, useState } from "react";
import { useStore } from "../../store/useStore";
import type { WeeklyReflection as WeeklyReflectionType } from "../../types";
import { NotebookPen } from "lucide-react";

const FIELDS: { key: keyof Omit<WeeklyReflectionType, "weekKey">; label: string; placeholder: string; full?: boolean }[] = [
  { key: "biggestAchievement", label: "Biggest achievement", placeholder: "What are you proudest of this week?" },
  { key: "wentWell", label: "What went well", placeholder: "Things that worked in your favor…" },
  { key: "wentWrong", label: "What went wrong", placeholder: "Where did things slip?" },
  { key: "lessonsLearned", label: "Lessons learned", placeholder: "What will you carry forward?" },
  { key: "problems", label: "Problems", placeholder: "Recurring blockers or friction points…" },
  { key: "solutions", label: "Solutions", placeholder: "How you solved them, or plan to…" },
  { key: "thingsToImprove", label: "Things to improve", placeholder: "Habits or systems to adjust…" },
  { key: "peopleToAppreciate", label: "People to appreciate", placeholder: "Who helped you this week?" },
  { key: "targetNextWeek", label: "Target for next week", placeholder: "What does success look like next week?" },
  { key: "notes", label: "Notes", placeholder: "Anything else worth logging…", full: true },
];

export default function WeeklyReflection({ weekKey }: { weekKey: string }) {
  const getReflection = useStore((s) => s.getReflection);
  const upsertReflection = useStore((s) => s.upsertReflection);
  const [draft, setDraft] = useState<WeeklyReflectionType>(getReflection(weekKey));

  useEffect(() => {
    setDraft(getReflection(weekKey));
  }, [weekKey, getReflection]);

  function update(key: keyof WeeklyReflectionType, value: string) {
    const next = { ...draft, [key]: value };
    setDraft(next);
  }

  function saveField(key: keyof WeeklyReflectionType) {
    upsertReflection(weekKey, { [key]: draft[key] } as Partial<WeeklyReflectionType>);
  }

  return (
    <section className="rounded-2xl border border-hull-600 bg-hull-800/60 p-5">
      <div className="flex items-center gap-2 mb-4">
        <NotebookPen size={17} className="text-brass-400" />
        <h2 className="font-display text-lg font-semibold text-fog-100">Weekly Reflection</h2>
        <span className="text-xs font-mono text-fog-500 ml-auto">{weekKey}</span>
      </div>
      <div className="grid sm:grid-cols-2 gap-4">
        {FIELDS.map((f) => (
          <div key={f.key} className={f.full ? "sm:col-span-2" : ""}>
            <label className="text-xs font-medium text-fog-500 mb-1 block">{f.label}</label>
            <textarea
              value={draft[f.key]}
              onChange={(e) => update(f.key, e.target.value)}
              onBlur={() => saveField(f.key)}
              placeholder={f.placeholder}
              rows={f.full ? 2 : 3}
              className="w-full rounded-lg bg-hull-900 border border-hull-600 px-3 py-2 text-sm text-fog-100 placeholder:text-fog-700 focus:outline-none focus:ring-2 focus:ring-brass-500 resize-none transition-shadow"
            />
          </div>
        ))}
      </div>
      <p className="text-[11px] text-fog-700 mt-3">Autosaves when you click away from a field.</p>
    </section>
  );
}
