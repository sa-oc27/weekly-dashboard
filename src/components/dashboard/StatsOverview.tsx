import { useMemo } from "react";
import { useStore } from "../../store/useStore";
import { weekBlocks, totalHours, statusBreakdown, averageMood, focusHours, blockStreak } from "../../lib/stats";
import CompassGauge from "./CompassGauge";
import StatCard from "./StatCard";
import { Clock, Flame, Smile, Dumbbell, BookOpenCheck, Church, TimerOff } from "lucide-react";

export default function StatsOverview({ weekDates }: { weekDates: string[] }) {
  const blocks = useStore((s) => s.blocks);
  const categories = useStore((s) => s.categories);

  const wb = useMemo(() => weekBlocks(blocks, weekDates), [blocks, weekDates]);
  const total = totalHours(wb);
  const breakdown = statusBreakdown(wb);
  const mood = averageMood(wb);
  const streak = blockStreak(blocks);

  const catId = (name: string) => categories.find((c) => c.name.toLowerCase() === name.toLowerCase())?.id;
  const studyHours = focusHours(wb, [catId("study"), catId("college"), catId("project")].filter(Boolean) as string[]);
  const exerciseHours = focusHours(wb, [catId("exercise")].filter(Boolean) as string[]);
  const worshipHours = focusHours(wb, [catId("worship")].filter(Boolean) as string[]);
  const freeHours = focusHours(wb, [catId("rest"), catId("entertainment")].filter(Boolean) as string[]);

  return (
    <section className="grid lg:grid-cols-[auto_1fr] gap-4 items-stretch">
      <div className="rounded-2xl border border-hull-600 bg-hull-800/60 p-5 flex items-center justify-center">
        <CompassGauge value={breakdown.completedPct} label="Weekly productivity" sublabel={`${breakdown.completed}/${wb.length || 0} blocks`} />
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3">
        <StatCard icon={Clock} label="Total logged" value={total.toFixed(1)} unit="hrs" accent="var(--color-brass-500)" />
        <StatCard icon={BookOpenCheck} label="Study / project" value={studyHours.toFixed(1)} unit="hrs" accent="var(--color-teal-500)" />
        <StatCard icon={Dumbbell} label="Exercise" value={exerciseHours.toFixed(1)} unit="hrs" accent="var(--color-foam-500)" />
        <StatCard icon={Church} label="Worship" value={worshipHours.toFixed(1)} unit="hrs" accent="#e3d542" />
        <StatCard icon={TimerOff} label="Missed" value={`${breakdown.missedPct}%`} accent="var(--color-coral-500)" />
        <StatCard icon={Smile} label="Avg mood" value={mood ?? "—"} unit={mood ? "/5" : ""} accent="var(--color-teal-400)" />
        <StatCard icon={Flame} label="Streak" value={streak.current} unit="days" accent="var(--color-brass-400)" />
        <StatCard icon={Clock} label="Free time" value={freeHours.toFixed(1)} unit="hrs" accent="var(--color-fog-500)" />
      </div>
    </section>
  );
}
