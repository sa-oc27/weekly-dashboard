import { useMemo } from "react";
import { useStore } from "../../store/useStore";
import { blockStreak, totalHours } from "../../lib/stats";
import { dayjs } from "../../lib/utils";
import StatCard from "./StatCard";
import { Flame, Trophy, GraduationCap, CalendarDays, CalendarCheck2, ListChecks, XCircle, Gauge } from "lucide-react";

export default function StatisticsSummary() {
  const blocks = useStore((s) => s.blocks);
  const categories = useStore((s) => s.categories);

  const streak = useMemo(() => blockStreak(blocks), [blocks]);

  const studyCatIds = categories
    .filter((c) => ["study", "college", "project", "reading"].includes(c.name.toLowerCase()))
    .map((c) => c.id);

  const totalStudyHours = totalHours(blocks.filter((b) => studyCatIds.includes(b.categoryId) && b.status === "completed"));

  const startOfMonth = dayjs().startOf("month").format("YYYY-MM-DD");
  const monthlyStudyHours = totalHours(
    blocks.filter((b) => studyCatIds.includes(b.categoryId) && b.status === "completed" && b.date >= startOfMonth)
  );

  const startOfWeek = dayjs().startOf("isoWeek").format("YYYY-MM-DD");
  const weeklyStudyHours = totalHours(
    blocks.filter((b) => studyCatIds.includes(b.categoryId) && b.status === "completed" && b.date >= startOfWeek)
  );

  const tasksCompleted = blocks.filter((b) => b.status === "completed").length;
  const tasksMissed = blocks.filter((b) => b.status === "missed").length;
  const decided = tasksCompleted + tasksMissed;
  const avgProductivity = decided ? Math.round((tasksCompleted / decided) * 100) : 0;

  return (
    <section>
      <h2 className="font-display text-lg font-semibold text-fog-100 mb-3">All-time Statistics</h2>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <StatCard icon={Flame} label="Current streak" value={streak.current} unit="days" accent="var(--color-brass-400)" />
        <StatCard icon={Trophy} label="Longest streak" value={streak.longest} unit="days" accent="var(--color-brass-500)" />
        <StatCard icon={GraduationCap} label="Total study hrs" value={totalStudyHours.toFixed(0)} unit="hrs" accent="var(--color-teal-500)" />
        <StatCard icon={CalendarDays} label="This month" value={monthlyStudyHours.toFixed(0)} unit="hrs" accent="var(--color-teal-400)" />
        <StatCard icon={CalendarCheck2} label="This week" value={weeklyStudyHours.toFixed(0)} unit="hrs" accent="var(--color-foam-500)" />
        <StatCard icon={ListChecks} label="Tasks completed" value={tasksCompleted} accent="var(--color-foam-500)" />
        <StatCard icon={XCircle} label="Tasks missed" value={tasksMissed} accent="var(--color-coral-500)" />
        <StatCard icon={Gauge} label="Avg productivity" value={`${avgProductivity}%`} accent="var(--color-brass-500)" />
      </div>
    </section>
  );
}
