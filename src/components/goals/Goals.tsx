import { useState } from "react";
import { useStore } from "../../store/useStore";
import type { Goal } from "../../types";
import { Target, Plus, Trash2 } from "lucide-react";

const TYPE_LABEL: Record<Goal["type"], string> = { weekly: "Weekly", monthly: "Monthly", yearly: "Yearly" };
const TYPE_COLOR: Record<Goal["type"], string> = {
  weekly: "var(--color-teal-500)",
  monthly: "var(--color-brass-500)",
  yearly: "var(--color-coral-500)",
};

export default function Goals({ weekKey, monthKey, yearKey }: { weekKey: string; monthKey: string; yearKey: string }) {
  const goals = useStore((s) => s.goals);
  const addGoal = useStore((s) => s.addGoal);
  const updateGoal = useStore((s) => s.updateGoal);
  const deleteGoal = useStore((s) => s.deleteGoal);
  const [adding, setAdding] = useState<Goal["type"] | null>(null);
  const [title, setTitle] = useState("");
  const [target, setTarget] = useState(1);
  const [unit, setUnit] = useState("hours");

  const relevant = goals.filter(
    (g) =>
      (g.type === "weekly" && g.weekKey === weekKey) ||
      (g.type === "monthly" && g.monthKey === monthKey) ||
      (g.type === "yearly" && g.yearKey === yearKey)
  );

  function submit(type: Goal["type"]) {
    if (!title.trim()) return;
    addGoal({
      title: title.trim(),
      type,
      target,
      progress: 0,
      unit,
      weekKey: type === "weekly" ? weekKey : undefined,
      monthKey: type === "monthly" ? monthKey : undefined,
      yearKey: type === "yearly" ? yearKey : undefined,
    });
    setTitle("");
    setTarget(1);
    setAdding(null);
  }

  return (
    <div className="grid md:grid-cols-3 gap-4">
      {(["weekly", "monthly", "yearly"] as const).map((type) => (
        <div key={type} className="rounded-2xl border border-hull-600 bg-hull-800/60 p-4">
          <div className="flex items-center gap-2 mb-3">
            <Target size={15} style={{ color: TYPE_COLOR[type] }} />
            <h3 className="font-display text-sm font-semibold text-fog-100">{TYPE_LABEL[type]} Goals</h3>
            <button
              onClick={() => setAdding(adding === type ? null : type)}
              className="ml-auto p-1 rounded-md text-fog-500 hover:bg-hull-700 hover:text-fog-100"
            >
              <Plus size={14} />
            </button>
          </div>

          {adding === type && (
            <div className="mb-3 space-y-2 rounded-lg border border-hull-600 bg-hull-900 p-2.5">
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Goal title"
                className="w-full rounded-md bg-hull-800 border border-hull-600 px-2 py-1.5 text-xs text-fog-100 focus:outline-none focus:ring-1 focus:ring-brass-500"
              />
              <div className="flex gap-1.5">
                <input
                  type="number"
                  value={target}
                  min={1}
                  onChange={(e) => setTarget(Number(e.target.value))}
                  className="w-16 rounded-md bg-hull-800 border border-hull-600 px-2 py-1.5 text-xs text-fog-100 font-mono focus:outline-none focus:ring-1 focus:ring-brass-500"
                />
                <input
                  value={unit}
                  onChange={(e) => setUnit(e.target.value)}
                  placeholder="unit"
                  className="flex-1 rounded-md bg-hull-800 border border-hull-600 px-2 py-1.5 text-xs text-fog-100 focus:outline-none focus:ring-1 focus:ring-brass-500"
                />
                <button
                  onClick={() => submit(type)}
                  className="px-2.5 rounded-md bg-brass-500 text-hull-950 text-xs font-semibold hover:bg-brass-400"
                >
                  Add
                </button>
              </div>
            </div>
          )}

          <div className="space-y-3">
            {relevant.filter((g) => g.type === type).length === 0 && (
              <p className="text-xs text-fog-700">No {type} goals yet.</p>
            )}
            {relevant
              .filter((g) => g.type === type)
              .map((g) => {
                const pct = Math.min(100, Math.round((g.progress / g.target) * 100));
                return (
                  <div key={g.id} className="group">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-medium text-fog-100 truncate">{g.title}</span>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <span className="text-[10px] font-mono text-fog-500">
                          {g.progress}/{g.target} {g.unit}
                        </span>
                        <button
                          onClick={() => deleteGoal(g.id)}
                          className="opacity-0 group-hover:opacity-100 text-fog-700 hover:text-coral-400 transition-opacity"
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                    </div>
                    <div className="h-1.5 rounded-full bg-hull-700 overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{ width: `${pct}%`, backgroundColor: TYPE_COLOR[type] }}
                      />
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={g.target}
                      value={g.progress}
                      onChange={(e) => updateGoal(g.id, { progress: Number(e.target.value) })}
                      className="w-full mt-1 accent-brass-500"
                    />
                  </div>
                );
              })}
          </div>
        </div>
      ))}
    </div>
  );
}
