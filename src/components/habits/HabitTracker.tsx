import { useState } from "react";
import type { Dayjs } from "dayjs";
import { useStore } from "../../store/useStore";
import { habitStreak } from "../../lib/stats";
import { Flame, Plus, Trash2, CheckSquare } from "lucide-react";

const COLORS = ["#e3a542", "#4fb6a8", "#5fbe8a", "#de6b52", "#9b7fd4", "#e39cc2"];

export default function HabitTracker({ days }: { days: Dayjs[] }) {
  const habits = useStore((s) => s.habits);
  const addHabit = useStore((s) => s.addHabit);
  const toggleHabit = useStore((s) => s.toggleHabit);
  const deleteHabit = useStore((s) => s.deleteHabit);
  const [name, setName] = useState("");
  const [adding, setAdding] = useState(false);

  function submit() {
    if (!name.trim()) return;
    addHabit(name.trim(), COLORS[habits.length % COLORS.length]);
    setName("");
    setAdding(false);
  }

  return (
    <section className="rounded-2xl border border-hull-600 bg-hull-800/60 p-5">
      <div className="flex items-center gap-2 mb-4">
        <CheckSquare size={17} className="text-foam-500" />
        <h2 className="font-display text-lg font-semibold text-fog-100">Habit Tracker</h2>
        <button
          onClick={() => setAdding((v) => !v)}
          className="ml-auto flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-fog-300 hover:bg-hull-700 border border-hull-600"
        >
          <Plus size={13} /> Habit
        </button>
      </div>

      {adding && (
        <div className="flex gap-2 mb-4">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && submit()}
            placeholder="e.g. Sleep before midnight"
            autoFocus
            className="flex-1 rounded-lg bg-hull-900 border border-hull-600 px-3 py-2 text-sm text-fog-100 focus:outline-none focus:ring-2 focus:ring-brass-500"
          />
          <button onClick={submit} className="px-3 py-2 rounded-lg bg-brass-500 text-hull-950 text-sm font-semibold hover:bg-brass-400">
            Add
          </button>
        </div>
      )}

      {habits.length === 0 ? (
        <p className="text-sm text-fog-700">No habits tracked yet. Add one to start building streaks.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm min-w-[480px]">
            <thead>
              <tr className="text-left text-fog-500 text-[11px]">
                <th className="pb-2 font-medium">Habit</th>
                {days.map((d) => (
                  <th key={d.format("YYYY-MM-DD")} className="pb-2 font-medium text-center w-9">
                    {d.format("dd")[0]}
                  </th>
                ))}
                <th className="pb-2 font-medium text-right">Streak</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {habits.map((h) => {
                const streak = habitStreak(h);
                return (
                  <tr key={h.id} className="group border-t border-hull-700">
                    <td className="py-2 pr-2 text-fog-100 font-medium whitespace-nowrap">
                      <span className="inline-block h-2 w-2 rounded-full mr-1.5" style={{ backgroundColor: h.color }} />
                      {h.name}
                    </td>
                    {days.map((d) => {
                      const key = d.format("YYYY-MM-DD");
                      const checked = !!h.checks[key];
                      return (
                        <td key={key} className="text-center">
                          <button
                            onClick={() => toggleHabit(h.id, key)}
                            className="h-6 w-6 rounded-md border transition-colors"
                            style={{
                              backgroundColor: checked ? h.color : "transparent",
                              borderColor: checked ? h.color : "var(--color-hull-600)",
                            }}
                          />
                        </td>
                      );
                    })}
                    <td className="text-right font-mono text-xs text-fog-300 whitespace-nowrap">
                      <Flame size={12} className="inline text-brass-400 -mt-0.5 mr-0.5" />
                      {streak.current}d
                    </td>
                    <td className="pl-2">
                      <button
                        onClick={() => deleteHabit(h.id)}
                        className="opacity-0 group-hover:opacity-100 text-fog-700 hover:text-coral-400 transition-opacity"
                      >
                        <Trash2 size={13} />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
