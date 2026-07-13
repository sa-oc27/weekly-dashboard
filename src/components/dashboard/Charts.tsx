import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
} from "recharts";
import type { Category, TimeBlock } from "../../types";
import { dailyProductivity, hoursByCategory } from "../../lib/stats";
import { dayjs } from "../../lib/utils";

const TOOLTIP_STYLE = {
  background: "var(--color-hull-800)",
  border: "1px solid var(--color-hull-600)",
  borderRadius: 8,
  fontSize: 12,
  color: "var(--color-fog-100)",
};

export function ProductivityBarChart({ blocks, weekDates }: { blocks: TimeBlock[]; weekDates: string[] }) {
  const data = dailyProductivity(blocks, weekDates);
  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={data} barCategoryGap={18}>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--color-hull-700)" vertical={false} />
        <XAxis dataKey="label" tick={{ fill: "var(--color-fog-500)", fontSize: 11 }} axisLine={{ stroke: "var(--color-hull-600)" }} tickLine={false} />
        <YAxis tick={{ fill: "var(--color-fog-500)", fontSize: 11 }} axisLine={false} tickLine={false} width={30} />
        <Tooltip contentStyle={TOOLTIP_STYLE} cursor={{ fill: "var(--color-hull-700)" }} />
        <Bar dataKey="value" name="Completed %" radius={[6, 6, 0, 0]} fill="var(--color-brass-500)" />
      </BarChart>
    </ResponsiveContainer>
  );
}

export function CategoryPieChart({ blocks, categories }: { blocks: TimeBlock[]; categories: Category[] }) {
  const map = hoursByCategory(blocks);
  const data = Object.entries(map)
    .map(([id, hours]) => {
      const cat = categories.find((c) => c.id === id);
      return { name: cat?.name ?? id, value: Math.round(hours * 10) / 10, color: cat?.color ?? "#8c93a6" };
    })
    .sort((a, b) => b.value - a.value);

  if (data.length === 0) {
    return <div className="h-[220px] flex items-center justify-center text-sm text-fog-500">No data yet this week</div>;
  }

  return (
    <ResponsiveContainer width="100%" height={220}>
      <PieChart>
        <Pie data={data} dataKey="value" nameKey="name" innerRadius={50} outerRadius={80} paddingAngle={3}>
          {data.map((d, i) => (
            <Cell key={i} fill={d.color} stroke="var(--color-hull-800)" strokeWidth={2} />
          ))}
        </Pie>
        <Tooltip contentStyle={TOOLTIP_STYLE} formatter={(v) => [`${v}h`, ""]} />
      </PieChart>
    </ResponsiveContainer>
  );
}

export function MoodTrendChart({ blocks, weekDates }: { blocks: TimeBlock[]; weekDates: string[] }) {
  const MOOD_SCORE: Record<string, number> = {
    great: 5, good: 4, okay: 3, meh: 2.5, tired: 2.5, bad: 1.5, sad: 1, angry: 1,
  };
  const data = weekDates.map((date) => {
    const dayMoods = blocks.filter((b) => b.date === date && b.mood).map((b) => MOOD_SCORE[b.mood!] ?? 3);
    const avg = dayMoods.length ? dayMoods.reduce((a, b) => a + b, 0) / dayMoods.length : null;
    return { label: dayjs(date).format("ddd"), value: avg };
  });
  return (
    <ResponsiveContainer width="100%" height={220}>
      <LineChart data={data}>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--color-hull-700)" vertical={false} />
        <XAxis dataKey="label" tick={{ fill: "var(--color-fog-500)", fontSize: 11 }} axisLine={{ stroke: "var(--color-hull-600)" }} tickLine={false} />
        <YAxis domain={[0, 5]} tick={{ fill: "var(--color-fog-500)", fontSize: 11 }} axisLine={false} tickLine={false} width={24} />
        <Tooltip contentStyle={TOOLTIP_STYLE} />
        <Line type="monotone" dataKey="value" stroke="var(--color-teal-400)" strokeWidth={2} dot={{ r: 4, fill: "var(--color-teal-400)" }} connectNulls />
      </LineChart>
    </ResponsiveContainer>
  );
}

export function CategoryLegend({ blocks, categories }: { blocks: TimeBlock[]; categories: Category[] }) {
  const map = hoursByCategory(blocks);
  const data = Object.entries(map)
    .map(([id, hours]) => {
      const cat = categories.find((c) => c.id === id);
      return { name: cat?.name ?? id, hours: Math.round(hours * 10) / 10, color: cat?.color ?? "#8c93a6" };
    })
    .sort((a, b) => b.hours - a.hours);
  return (
    <div className="flex flex-wrap gap-x-4 gap-y-1.5 mt-2">
      {data.map((d) => (
        <div key={d.name} className="flex items-center gap-1.5 text-xs text-fog-300">
          <span className="h-2 w-2 rounded-full" style={{ backgroundColor: d.color }} />
          {d.name} <span className="font-mono text-fog-500">{d.hours}h</span>
        </div>
      ))}
    </div>
  );
}
